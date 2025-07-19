
'use server';

/**
 * @fileOverview A flow for masking Aadhar numbers within a PDF document.
 *
 * - maskAadharInPdf - A function that handles masking all pages of a PDF.
 * - MaskAadharInPdfInput - The input type for the maskAadharInPdf function.
 * - MaskAadharInPdfOutput - The return type for the maskAadharInPdf function.
 */

import { ai } from '@/ai/genkit';
import {
  MaskAadharInPdfInputSchema,
  MaskAadharInPdfOutputSchema,
  type MaskAadharInPdfInput,
  type MaskAadharInPdfOutput,
} from '@/lib/types';
import { PDFDocument, rgb } from 'pdf-lib';
import { locateAadharInImage } from './mask-aadhar';
import sharp from 'sharp';


export async function maskAadharInPdf(
  input: MaskAadharInPdfInput
): Promise<MaskAadharInPdfOutput> {
  return maskAadharInPdfFlow(input);
}

const maskAadharInPdfFlow = ai.defineFlow(
  {
    name: 'maskAadharInPdfFlow',
    inputSchema: MaskAadharInPdfInputSchema,
    outputSchema: MaskAadharInPdfOutputSchema,
  },
  async (input) => {
    const pdfBuffer = Buffer.from(
      input.pdfUri.substring(input.pdfUri.indexOf(',') + 1),
      'base64'
    );

    const pdfDoc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
    const pageCount = pdfDoc.getPageCount();

    for (let i = 0; i < pageCount; i++) {
        // To locate the Aadhar number, we still need to convert one page to an image for the LLM.
        // We'll only do this for the first page to find coordinates, then apply to all if needed,
        // or we can do it for each page. For now, let's process each page.
        
        // Create a temporary PDF with just the current page to render it.
        const tempDoc = await PDFDocument.create();
        const [copiedPage] = await tempDoc.copyPages(pdfDoc, [i]);
        tempDoc.addPage(copiedPage);
        const tempPdfBytes = await tempDoc.save();

        // Convert the single-page PDF to a PNG image buffer using sharp.
        const imageBuffer = await sharp(tempPdfBytes, { density: 200 }).png().toBuffer();
        const imageUri = `data:image/png;base64,${imageBuffer.toString('base64')}`;

        try {
            const location = await locateAadharInImage({ imageUri });
            if (location && location.found && location.box) {
                const page = pdfDoc.getPage(i);
                const { width: pageWidth, height: pageHeight } = page.getSize();
                const { width: imageWidth, height: imageHeight } = await sharp(imageBuffer).metadata();
                
                if (!imageWidth || !imageHeight) {
                    continue; // Skip if we can't get image dimensions
                }

                const { x, y, width, height } = location.box;

                // Scale the coordinates from the rendered image back to the PDF page size.
                const scaleX = pageWidth / imageWidth;
                const scaleY = pageHeight / imageHeight;

                const pdfX = x * scaleX;
                const pdfY = pageHeight - (y + height) * scaleY; // PDF Y-coordinates are from the bottom
                const pdfWidth = width * scaleX;
                const pdfHeight = height * scaleY;

                // Draw a black rectangle over the located Aadhar number
                page.drawRectangle({
                    x: pdfX,
                    y: pdfY,
                    width: pdfWidth,
                    height: pdfHeight,
                    color: rgb(0, 0, 0),
                });
            }
        } catch (e) {
            console.warn(`Could not find or mask Aadhar on page ${i + 1}. Skipping page.`, e);
            continue;
        }
    }

    const maskedPdfBytes = await pdfDoc.save();
    const maskedPdfUri = `data:application/pdf;base64,${maskedPdfBytes.toString(
      'base64'
    )}`;

    return { maskedPdfUri };
  }
);

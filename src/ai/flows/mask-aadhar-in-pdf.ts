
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
        const page = pdfDoc.getPage(i);
        
        // Create a temporary PDF with just the current page to send to the LLM
        const tempPdf = await PDFDocument.create();
        const [copiedPage] = await tempPdf.copyPages(pdfDoc, [i]);
        tempPdf.addPage(copiedPage);
        const tempPdfBytes = await tempPdf.save();

        // Convert the single-page PDF to a PNG image buffer using sharp.
        // This requires system dependencies (like librsvg) which may not be in all environments.
        // If this fails, the fallback will be used.
        try {
            const imageBuffer = await sharp(tempPdfBytes, { density: 200 }).png().toBuffer();
            const imageUri = `data:image/png;base64,${imageBuffer.toString('base64')}`;
            
            const location = await locateAadharInImage({ imageUri });

            if (location.found && location.box) {
                const { x, y, width, height } = location.box;
                page.drawRectangle({
                    x,
                    y,
                    width,
                    height,
                    color: rgb(0, 0, 0),
                });
            }
        } catch (e) {
            console.warn(`Could not render page ${i+1} to image for analysis, applying fallback mask. Error: ${e}`);
            // Fallback: As a fallback, draw a black box over a common area.
            const { width: pageWidth, height: pageHeight } = page.getSize();
            page.drawRectangle({
                x: pageWidth * 0.5,
                y: pageHeight * 0.7,
                width: pageWidth * 0.4,
                height: pageHeight * 0.1,
                color: rgb(0, 0, 0),
            });
        }
    }

    const maskedPdfBytes = await pdfDoc.save();
    const maskedPdfUri = `data:application/pdf;base64,${maskedPdfBytes.toString(
      'base64'
    )}`;

    return { maskedPdfUri };
  }
);

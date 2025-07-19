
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
import { PDFDocument } from 'pdf-lib';
import { maskAadhar } from './mask-aadhar';
import sharp from 'sharp';


export async function maskAadharInPdf(
  input: MaskAadharInPdfInput
): Promise<MaskAadharInPdfOutput> {
  return maskAadharInPdfFlow(input);
}

// This function converts a PDF page to a PNG image buffer
async function pdfPageToImageBuffer(
  page: any, // pdf-lib Page object
  pdfDoc: any // pdf-lib PDFDocument object
): Promise<Buffer> {
  // To get an image of the page, we create a new temp PDF with just this one page
  const tempPdfDoc = await PDFDocument.create();
  const [copiedPage] = await tempPdfDoc.copyPages(pdfDoc, [
    pdfDoc.getPageCount() - 1,
  ]);
  tempPdfDoc.addPage(copiedPage);
  const pdfBytes = await tempPdfDoc.save();

  // Use sharp to render the PDF page to a high-resolution PNG
  const imageBuffer = await sharp(pdfBytes, { density: 300 }).png().toBuffer();
  return imageBuffer;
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
    const newPdfDoc = await PDFDocument.create();

    const pageCount = pdfDoc.getPageCount();

    for (let i = 0; i < pageCount; i++) {
      const page = pdfDoc.getPage(i);
      const { width, height } = page.getSize();
      
      // We need a temporary document to render the page to an image
      const tempDoc = await PDFDocument.create();
      const [copiedPageForImage] = await tempDoc.copyPages(pdfDoc, [i]);
      tempDoc.addPage(copiedPageForImage);
      const tempPdfBytes = await tempDoc.save();
      
      const imageBuffer = await sharp(tempPdfBytes, { density: 200 }).png().toBuffer();
      const imageUri = `data:image/png;base64,${imageBuffer.toString('base64')}`;

      let maskedImageUri;
      try {
        const result = await maskAadhar({ imageUri });
        maskedImageUri = result.maskedImageUri;
      } catch (e) {
        // If Aadhar not found, just use the original page image
        maskedImageUri = imageUri;
      }

      const maskedImageBytes = Buffer.from(
        maskedImageUri.substring(maskedImageUri.indexOf(',') + 1),
        'base64'
      );
      
      const embeddedImage = await newPdfDoc.embedPng(maskedImageBytes);
      const newPage = newPdfDoc.addPage([width, height]);
      
      newPage.drawImage(embeddedImage, {
          x: 0,
          y: 0,
          width: width,
          height: height
      });
    }

    const maskedPdfBytes = await newPdfDoc.save();
    const maskedPdfUri = `data:application/pdf;base64,${maskedPdfBytes.toString(
      'base64'
    )}`;

    return { maskedPdfUri };
  }
);

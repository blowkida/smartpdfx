
'use server';

/**
 * @fileOverview A flow for compressing a PDF document.
 *
 * - compressPdf - Compresses a single PDF file.
 * - CompressPdfInput - The input type for the compressPdf function.
 * - CompressPdfOutput - The return type for the compressPdf function.
 */

import { ai } from '@/ai/genkit';
import {
  CompressPdfInputSchema,
  CompressPdfOutputSchema,
  type CompressPdfInput,
  type CompressPdfOutput,
} from '@/lib/types';
import { PDFDocument } from 'pdf-lib';

export async function compressPdf(
  input: CompressPdfInput
): Promise<CompressPdfOutput> {
  return compressPdfFlow(input);
}

const compressPdfFlow = ai.defineFlow(
  {
    name: 'compressPdfFlow',
    inputSchema: CompressPdfInputSchema,
    outputSchema: CompressPdfOutputSchema,
  },
  async (input) => {
    const originalBuffer = Buffer.from(
      input.pdfUri.substring(input.pdfUri.indexOf(',') + 1),
      'base64'
    );
    const originalSize = originalBuffer.length;

    try {
      // Load the document with pdf-lib
      const pdfDoc = await PDFDocument.load(originalBuffer, {
        // This option allows loading of PDFs with some forms of corruption
        // which can be common in unoptimized files.
        ignoreEncryption: true,
      });

      // Save the document with object stream compression enabled.
      // This is a standard PDF feature that groups objects into streams,
      // reducing file size without altering content.
      const compressedPdfBytes = await pdfDoc.save({ useObjectStreams: true });
      const compressedBuffer = Buffer.from(compressedPdfBytes);

      const compressedUri = `data:application/pdf;base64,${compressedBuffer.toString(
        'base64'
      )}`;

      return {
        compressedPdfUri: compressedUri,
        originalSize,
        compressedSize: compressedBuffer.length,
      };
    } catch (e: any) {
        console.error("PDF compression failed:", e.message);
        throw new Error("Failed to compress the PDF. The file might be corrupted or in an unsupported format.");
    }
  }
);

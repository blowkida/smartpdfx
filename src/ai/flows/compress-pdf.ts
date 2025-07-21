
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
    const { pdfUri } = input;
    const originalBuffer = Buffer.from(
      pdfUri.substring(pdfUri.indexOf(',') + 1),
      'base64'
    );
    const originalSize = originalBuffer.length;

    // This is an experimental approach using a multimodal model to re-render the PDF.
    // The model is asked to prioritize file size.
    const { output } = await ai.generate({
      model: 'googleai/gemini-2.0-flash',
      prompt: `Please re-render the following PDF document. Your goal is to reduce the file size as much as possible without significantly degrading visual quality.
      
      Document: {{media url=pdfUri}}`,
      input: { pdfUri },
      output: {
        format: 'pdf',
      },
    });

    if (!output || !output.media) {
      // Fallback: If the model fails, just save the PDF with pdf-lib, which can sometimes
      // optimize the file structure and reduce size slightly.
      try {
        const pdfDoc = await PDFDocument.load(originalBuffer, { ignoreEncryption: true });
        const savedBytes = await pdfDoc.save();
        const fallbackBuffer = Buffer.from(savedBytes);
        const compressedUri = `data:application/pdf;base64,${fallbackBuffer.toString('base64')}`;
        return {
            compressedPdfUri: compressedUri,
            originalSize: originalSize,
            compressedSize: fallbackBuffer.length,
        };
      } catch (e) {
          console.error("Fallback PDF compression failed:", e);
          throw new Error('The AI model failed to compress the PDF, and the fallback method also failed.');
      }
    }
    
    const compressedBuffer = Buffer.from(
        output.media.url.substring(output.media.url.indexOf(',') + 1),
        'base64'
    );
    
    const compressedUri = `data:application/pdf;base64,${compressedBuffer.toString(
      'base64'
    )}`;
    
    return {
      compressedPdfUri: compressedUri,
      originalSize,
      compressedSize: compressedBuffer.length,
    };
  }
);

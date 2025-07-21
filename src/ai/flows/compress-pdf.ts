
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
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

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

    // 1. Use the AI model to extract text content from the PDF.
    const llmResponse = await ai.generate({
      model: 'googleai/gemini-2.0-flash',
      prompt: `Extract all text from the following PDF document. Preserve page breaks by inserting '---PAGE_BREAK---' between the content of each page.
      
      Document: {{media url=pdfUri}}`,
      input: input, // Pass the flow's input to the generate call
    });

    const extractedText = llmResponse.text;

    if (!extractedText.trim() || extractedText.includes("I am sorry")) {
      throw new Error('Could not extract any text from the PDF. The document might be empty, image-based, or unreadable.');
    }
    
    // 2. Rebuild the PDF from scratch using pdf-lib for minimal size.
    const pdfDoc = await PDFDocument.create();
    const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const pagesText = extractedText.split('---PAGE_BREAK---');

    for (const pageText of pagesText) {
        const page = pdfDoc.addPage();
        const { width, height } = page.getSize();
        
        page.drawText(pageText, {
            x: 50,
            y: height - 4 * 50,
            font: timesRomanFont,
            size: 11,
            lineHeight: 14,
            maxWidth: width - 100,
            color: rgb(0, 0, 0),
        });
    }

    const compressedPdfBytes = await pdfDoc.save();
    const compressedBuffer = Buffer.from(compressedPdfBytes);
    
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

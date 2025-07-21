
'use server';

/**
 * @fileOverview A flow for converting a PDF to a Word document.
 * - pdfToWord - Converts a PDF to a DOCX file.
 */

import { ai } from '@/ai/genkit';
import {
  PdfToWordInputSchema,
  PdfToWordOutputSchema,
  type PdfToWordInput,
  type PdfToWordOutput,
} from '@/lib/types';

export async function pdfToWord(
  input: PdfToWordInput
): Promise<PdfToWordOutput> {
  return pdfToWordFlow(input);
}

const pdfToWordFlow = ai.defineFlow(
  {
    name: 'pdfToWordFlow',
    inputSchema: PdfToWordInputSchema,
    outputSchema: PdfToWordOutputSchema,
  },
  async (input) => {
    const { pdfUri } = input;

    const { output } = await ai.generate({
      model: 'googleai/gemini-2.0-flash',
      prompt: `Please convert the following PDF document into a Microsoft Word (DOCX) file. Preserve the layout, text formatting, images, and tables as accurately as possible.
      
      Document: {{media url=pdfUri}}`,
      input: { pdfUri },
      output: {
        format: 'docx',
      },
    });

    if (!output || !output.media || !output.media.url) {
        throw new Error("The AI model failed to convert the PDF to a Word document.");
    }
    
    return {
      docxUri: output.media.url,
    };
  }
);

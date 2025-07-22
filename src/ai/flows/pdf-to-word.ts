
'use server';

/**
 * @fileOverview A flow for converting a PDF to an editable Word document.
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
    const { output } = await ai.generate({
      model: 'googleai/gemini-2.0-flash',
      prompt: `You are a document conversion expert. Your task is to convert the provided PDF document into a high-fidelity, editable Microsoft Word (DOCX) document.

      Analyze the document page by page. Preserve the original layout, including columns, text formatting (bold, italics, etc.), images, and tables as accurately as possible. Ensure all text is extracted correctly and is editable in the final Word document.

      Generate a complete DOCX file that is a faithful and functional representation of the original PDF.`,
      output: {
        format: 'docx',
      },
      input: {
        ...input,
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

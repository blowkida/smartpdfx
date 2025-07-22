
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
    const { output } = await ai.generate({
      model: 'googleai/gemini-2.0-flash',
      prompt: [
        {text: `You are an expert document converter. Your task is to convert the provided PDF document into a high-fidelity, editable Microsoft Word (DOCX) file. 

        Please ensure the following:
        1.  **Preserve Layout**: Maintain the original layout, including columns, headers, footers, and page breaks.
        2.  **Retain Formatting**: Keep text formatting such as bold, italics, fonts (or the closest match), and colors.
        3.  **Include Images**: All images from the PDF must be included in their original positions.
        4.  **Recreate Tables**: Tables should be recreated as editable Word tables, not images.
        5.  **Full Content**: Ensure all pages and all content from the PDF are included in the final document.`},
        {media: {url: input.pdfUri}}
      ],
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


'use server';

/**
 * @fileOverview A flow for converting a PDF to a Word document.
 * - pdfToWord - Converts a PDF to a DOCX file by extracting text.
 */

import { ai } from '@/ai/genkit';
import {
  PdfToWordInputSchema,
  PdfToWordOutputSchema,
  type PdfToWordInput,
  type PdfToWordOutput,
} from '@/lib/types';
import { Document, Packer, Paragraph } from 'docx';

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
  async ({ pdfUri }) => {
    if (!pdfUri) {
      throw new Error('No PDF file was provided.');
    }

    // 1. Use AI to extract text from the PDF
    const { text } = await ai.generate({
      model: 'googleai/gemini-2.0-flash',
      prompt: [
        { text: 'Extract all text from the following PDF document. Preserve line breaks and paragraph structure as best as possible. If the document is empty or contains no text, return an empty string.' },
        { media: { url: pdfUri } },
      ],
    });

    if (!text.trim()) {
      throw new Error(
        'Could not extract any text from the PDF. It might be an image-only PDF.'
      );
    }
    
    // 2. Build a DOCX file from the extracted text
    const paragraphs = text.split('\n').map(
      (line) =>
        new Paragraph({
          text: line,
        })
    );

    const doc = new Document({
      sections: [
        {
          properties: {},
          children: paragraphs,
        },
      ],
    });

    const docxBuffer = await Packer.toBuffer(doc);
    const docxBase64 = docxBuffer.toString('base64');
    const docxUri = `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${docxBase64}`;

    return {
      docxUri,
    };
  }
);


'use server';

/**
 * @fileOverview A flow for converting a PDF to a Word document by extracting text.
 * - pdfToWord - Converts a PDF to an editable DOCX file.
 */

import { ai } from '@/ai/genkit';
import {
  PdfToWordInputSchema,
  PdfToWordOutputSchema,
  type PdfToWordInput,
  type PdfToWordOutput,
} from '@/lib/types';
import { Document, Packer, Paragraph } from 'docx';
import pdf from 'pdf-parse';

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
    const pdfBuffer = Buffer.from(
      pdfUri.substring(pdfUri.indexOf(',') + 1),
      'base64'
    );

    const data = await pdf(pdfBuffer);

    const doc = new Document({
      sections: [
        {
          properties: {},
          children: data.text.split('\n').map(line => new Paragraph(line.trim())),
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


'use server';

/**
 * @fileOverview A flow for converting PDF pages to JPG images.
 * - pdfToJpg - Converts each page of a PDF to a JPG image.
 */

import { ai } from '@/ai/genkit';
import {
  PdfToJpgInputSchema,
  PdfToJpgOutputSchema,
  type PdfToJpgInput,
  type PdfToJpgOutput,
} from '@/lib/types';
import * as pdfjsLib from 'pdfjs-dist';
import { createCanvas } from 'canvas';

// Set the workerSrc to avoid issues in Node.js environment
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

export async function pdfToJpg(
  input: PdfToJpgInput
): Promise<PdfToJpgOutput> {
  return pdfToJpgFlow(input);
}

const pdfToJpgFlow = ai.defineFlow(
  {
    name: 'pdfToJpgFlow',
    inputSchema: PdfToJpgInputSchema,
    outputSchema: PdfToJpgOutputSchema,
  },
  async ({ pdfUri }) => {
    const pdfData = Buffer.from(
      pdfUri.substring(pdfUri.indexOf(',') + 1),
      'base64'
    );
    const pdf = await pdfjsLib.getDocument({ data: pdfData }).promise;
    const imageUris: string[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 1.5 }); // Use a good scale for quality
      
      const canvas = createCanvas(viewport.width, viewport.height);
      const context = canvas.getContext('2d');

      await page.render({ canvasContext: context, viewport }).promise;

      const imageUri = canvas.toDataURL('image/jpeg', 0.9); // 0.9 quality
      imageUris.push(imageUri);
    }
    
    if (imageUris.length === 0) {
        throw new Error("Failed to extract any pages from the PDF.");
    }

    return { imageUris };
  }
);

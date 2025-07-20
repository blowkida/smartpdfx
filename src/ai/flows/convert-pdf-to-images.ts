
'use server';

/**
 * @fileOverview A flow for converting each page of a PDF document into an image.
 * - convertPdfToImages - Renders each page of a PDF as a PNG image.
 */

import { ai } from '@/ai/genkit';
import {
  ConvertPdfToImagesInputSchema,
  ConvertPdfToImagesOutputSchema,
  type ConvertPdfToImagesInput,
  type ConvertPdfToImagesOutput,
} from '@/lib/types';
import { PDFDocument } from 'pdf-lib';
import sharp from 'sharp';

// This is an experimental and simplified approach.
// A more robust solution would use a dedicated library like pdf-js on the client
// or a more powerful server-side renderer.
async function renderPage(pdfDoc: PDFDocument, pageNum: number): Promise<{buffer: Buffer, width: number, height: number}> {
  const newPdf = await PDFDocument.create();
  const [page] = await newPdf.copyPages(pdfDoc, [pageNum - 1]);
  newPdf.addPage(page);
  const pdfBytes = await newPdf.save();
  const { width, height } = page.getSize();
  
  // This uses an AI model to "view" the PDF page and render it as an image.
  // It's a creative workaround for server-side rendering without a full PDF engine.
  const llmResponse = await ai.generate({
      model: 'googleai/gemini-2.0-flash',
      prompt: `Please render the following PDF page as a high-resolution PNG image.
      PDF page: {{media url="data:application/pdf;base64,${Buffer.from(pdfBytes).toString('base64')}"}}`,
      config: {
          responseModalities: ['IMAGE'],
      },
  });

  const imagePart = llmResponse.output?.message.content.find(p => !!p.media);
  if (!imagePart || !imagePart.media?.url) {
    throw new Error(`Failed to render page ${pageNum}.`);
  }
  
  const imageUri = imagePart.media.url;
  const imageBuffer = Buffer.from(imageUri.substring(imageUri.indexOf(',') + 1), 'base64');
  
  return { buffer: imageBuffer, width, height };
}

export async function convertPdfToImages(
  input: ConvertPdfToImagesInput
): Promise<ConvertPdfToImagesOutput> {
  return convertPdfToImagesFlow(input);
}

const convertPdfToImagesFlow = ai.defineFlow(
  {
    name: 'convertPdfToImagesFlow',
    inputSchema: ConvertPdfToImagesInputSchema,
    outputSchema: ConvertPdfToImagesOutputSchema,
  },
  async (input) => {
    const pdfBuffer = Buffer.from(
      input.pdfUri.substring(input.pdfUri.indexOf(',') + 1),
      'base64'
    );
    const pdfDoc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
    const pageCount = pdfDoc.getPageCount();

    const imagePromises = [];
    for (let i = 1; i <= pageCount; i++) {
        imagePromises.push(renderPage(pdfDoc, i));
    }
    
    const renderedPages = await Promise.all(imagePromises);

    const imageUris = renderedPages.map(page => `data:image/png;base64,${page.buffer.toString('base64')}`);
    const pageDimensions = renderedPages.map(page => ({width: page.width, height: page.height}));
    
    return { imageUris, pageDimensions };
  }
);

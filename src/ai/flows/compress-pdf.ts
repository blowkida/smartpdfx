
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
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { z } from 'zod';

export async function compressPdf(
  input: CompressPdfInput
): Promise<CompressPdfOutput> {
  return compressPdfFlow(input);
}

const PageContentSchema = z.object({
  text: z.string().optional().describe('The text content of the page.'),
  imageDataUri: z.string().optional().describe('The image content of the page as a data URI.'),
});

const ExtractedContentSchema = z.object({
  pages: z.array(PageContentSchema).describe('An array representing the content of each page.'),
});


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

    // 1. Use the AI model to extract text and image content from the PDF.
    const { output } = await ai.generate({
      model: 'googleai/gemini-2.0-flash',
      output: { schema: ExtractedContentSchema },
      prompt: `You are a PDF processing expert. Extract the content from each page of the following PDF. For each page, provide the text content and a single data URI for the image content if present. If a page is only text, return the text. If it is only an image, return the imageDataUri. If it has both, return both.
      
Document: {{media url=pdfUri}}`,
      input: { pdfUri: input.pdfUri },
    });
    
    if (!output || !output.pages || output.pages.length === 0) {
      throw new Error('Could not extract any content from the PDF. The document might be empty or in an unsupported format.');
    }

    // 2. Rebuild the PDF from scratch using the extracted content.
    const pdfDoc = await PDFDocument.create();
    const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);

    for (const pageContent of output.pages) {
        const page = pdfDoc.addPage();
        const { width, height } = page.getSize();
        
        // Add image content if it exists
        if (pageContent.imageDataUri) {
            const imageBytes = Buffer.from(
                pageContent.imageDataUri.substring(pageContent.imageDataUri.indexOf(',') + 1), 'base64'
            );
            
            let image;
            if (pageContent.imageDataUri.startsWith('data:image/png')) {
                image = await pdfDoc.embedPng(imageBytes);
            } else { // Assume JPG or other embeddable format
                image = await pdfDoc.embedJpg(imageBytes);
            }

            const imageDims = image.scaleToFit(width, height);
            page.drawImage(image, {
                x: (width - imageDims.width) / 2,
                y: (height - imageDims.height) / 2,
                width: imageDims.width,
                height: imageDims.height,
            });
        }

        // Add text content if it exists
        if (pageContent.text) {
             page.drawText(pageContent.text, {
                x: 50,
                y: height - 50,
                font: timesRomanFont,
                size: 11,
                lineHeight: 14,
                maxWidth: width - 100,
                color: rgb(0, 0, 0),
            });
        }
    }
    
    // Using pdf-lib's save options inherently compresses the document.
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
  }
);

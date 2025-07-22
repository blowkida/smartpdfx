
'use server';

/**
 * @fileOverview A flow for converting a PDF to a Word document.
 * - pdfToWord - Converts a PDF to a DOCX file by rendering each page as an image.
 */

import { ai } from '@/ai/genkit';
import {
  PdfToWordInputSchema,
  PdfToWordOutputSchema,
  type PdfToWordInput,
  type PdfToWordOutput,
} from '@/lib/types';
import { convertPdfToImages } from './convert-pdf-to-images';
import { Document, Packer, Paragraph, ImageRun } from 'docx';
import sharp from 'sharp';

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
    // 1. Convert PDF to images
    const { imageUris } = await convertPdfToImages({ pdfUri: input.pdfUri });
    if (!imageUris || imageUris.length === 0) {
      throw new Error("Could not extract any pages from the PDF.");
    }

    const doc = new Document({
      sections: [],
    });
    
    const sections = await Promise.all(imageUris.map(async (imageUri) => {
        const imageBuffer = Buffer.from(
          imageUri.substring(imageUri.indexOf(',') + 1),
          'base64'
        );
        
        const image = sharp(imageBuffer);
        const metadata = await image.metadata();

        return {
            properties: {
                page: {
                    margin: {
                        top: 720,
                        right: 720,
                        bottom: 720,
                        left: 720,
                    },
                     size: {
                        width: metadata.width! * (720 / 96), // Convert pixels to twips (assuming 96 DPI)
                        height: metadata.height! * (720 / 96),
                    },
                },
            },
            children: [
                new Paragraph({
                    children: [
                        new ImageRun({
                            data: imageBuffer,
                            transformation: {
                                width: metadata.width!,
                                height: metadata.height!,
                            },
                        }),
                    ],
                }),
            ],
        };
    }));
    
    doc.addSection(sections[0]);
    for(let i = 1; i < sections.length; i++) {
        doc.addSection(sections[i]);
    }

    const docxBuffer = await Packer.toBuffer(doc);
    const docxBase64 = docxBuffer.toString('base64');
    const docxUri = `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${docxBase64}`;

    return {
      docxUri,
    };
  }
);

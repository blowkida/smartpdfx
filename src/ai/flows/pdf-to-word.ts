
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
  async ({ imageUris }) => {
    if (!imageUris || imageUris.length === 0) {
      throw new Error("No images were provided to create the Word document.");
    }

    const doc = new Document({
      sections: [],
    });
    
    // Create a section for each image
    const sections = await Promise.all(imageUris.map(async (imageUri, index) => {
        const imageBuffer = Buffer.from(
          imageUri.substring(imageUri.indexOf(',') + 1),
          'base64'
        );
        
        const image = sharp(imageBuffer);
        const metadata = await image.metadata();
        const width = metadata.width!;
        const height = metadata.height!;

        return {
            properties: {
                 // A4 page size in twips (1/1440 inch)
                 // Let's use the image dimensions to set the page size for better fit
                 page: {
                    size: {
                        width: width * (1440 / 96), // Assuming 96 DPI
                        height: height * (1440 / 96),
                    },
                     margin: {
                        top: 720,
                        right: 720,
                        bottom: 720,
                        left: 720,
                    },
                },
            },
            children: [
                new Paragraph({
                    children: [
                        new ImageRun({
                            data: imageBuffer,
                            transformation: {
                                // Fit image to page width, considering margins
                                width: (width * (1440 / 96)) - (720 * 2),
                                height: (height * (1440 / 96)) - (720 * 2),
                            },
                        }),
                    ],
                }),
            ],
        };
    }));

    // Add all sections to the document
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


'use server';

/**
 * @fileOverview A flow for converting a series of images to a Word document.
 * - pdfToWord - Converts a set of images to a DOCX file.
 */

import { ai } from '@/ai/genkit';
import {
  PdfToWordInputSchema,
  PdfToWordOutputSchema,
  type PdfToWordInput,
  type PdfToWordOutput,
} from '@/lib/types';
import { Document, Packer, Paragraph, ImageRun, PageBreak } from 'docx';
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
        throw new Error("No images were provided to convert.");
    }
    
    const doc = new Document({
        sections: [],
    });

    const imageSections = [];
    for (const imageUri of imageUris) {
        const imageBuffer = Buffer.from(
          imageUri.substring(imageUri.indexOf(',') + 1),
          'base64'
        );
        
        const imageMetadata = await sharp(imageBuffer).metadata();
        const width = imageMetadata.width || 600;
        const height = imageMetadata.height || 800;

        const imageRun = new ImageRun({
            data: imageBuffer,
            transformation: {
                width: width,
                height: height,
            },
        });

        imageSections.push(new Paragraph({ children: [imageRun] }));
        if (imageUris.indexOf(imageUri) < imageUris.length - 1) {
          imageSections.push(new Paragraph({ children: [new PageBreak()] }));
        }
    }
    
    doc.addSection({
        properties: {},
        children: imageSections
    });


    const buffer = await Packer.toBuffer(doc);
    const docxUri = `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${buffer.toString('base64')}`;
    
    return {
      docxUri,
    };
  }
);

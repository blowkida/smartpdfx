
'use server';

import {ai} from '@/ai/genkit';
import {PDFDocument} from 'pdf-lib';
import type {
  ConvertImagesToPdfInput,
  ConvertImagesToPdfOutput,
} from '@/lib/types';
import {
  ConvertImagesToPdfInputSchema,
  ConvertImagesToPdfOutputSchema,
} from '@/lib/types';

/**
 * @fileOverview A flow for converting images to a PDF document.
 *
 * - convertImagesToPdf - Converts a list of image data URIs to a single PDF.
 */

export async function convertImagesToPdf(
  input: ConvertImagesToPdfInput
): Promise<ConvertImagesToPdfOutput> {
  return convertImagesToPdfFlow(input);
}

const convertImagesToPdfFlow = ai.defineFlow(
  {
    name: 'convertImagesToPdfFlow',
    inputSchema: ConvertImagesToPdfInputSchema,
    outputSchema: ConvertImagesToPdfOutputSchema,
  },
  async ({imageUris}) => {
    const pdfDoc = await PDFDocument.create();

    for (const imageUri of imageUris) {
      try {
        const imageBytes = Buffer.from(
          imageUri.substring(imageUri.indexOf(',') + 1),
          'base64'
        );

        let image;
        if (imageUri.startsWith('data:image/png')) {
          image = await pdfDoc.embedPng(imageBytes);
        } else if (
          imageUri.startsWith('data:image/jpeg') ||
          imageUri.startsWith('data:image/jpg')
        ) {
          image = await pdfDoc.embedJpg(imageBytes);
        } else {
          console.warn(
            `Unsupported image type for: ${imageUri.substring(
              0,
              30
            )}... Skipping.`
          );
          continue; // Skip unsupported image types
        }

        const page = pdfDoc.addPage([image.width, image.height]);
        page.drawImage(image, {
          x: 0,
          y: 0,
          width: image.width,
          height: image.height,
        });
      } catch (e) {
        console.error(`Failed to process an image: ${e}`);
        // Continue to the next image even if one fails
        continue;
      }
    }

    const pdfBytes = await pdfDoc.save();
    const pdfBase64 = Buffer.from(pdfBytes).toString('base64');
    const pdfUri = `data:application/pdf;base64,${pdfBase64}`;

    return {pdfUri};
  }
);

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {PDFDocument} from 'pdf-lib';

/**
 * @fileOverview A flow for converting images to a PDF document.
 *
 * - convertImagesToPdf - Converts a list of image data URIs to a single PDF.
 * - ConvertImagesToPdfInput - The input type for the conversion flow.
 * - ConvertImagesToPdfOutput - The output type for the conversion flow.
 */

export const ConvertImagesToPdfInputSchema = z.object({
  imageUris: z
    .array(
      z
        .string()
        .describe(
          "An image as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
        )
    )
    .describe('An array of image data URIs to convert to a PDF.'),
});
export type ConvertImagesToPdfInput = z.infer<
  typeof ConvertImagesToPdfInputSchema
>;

export const ConvertImagesToPdfOutputSchema = z.object({
  pdfUri: z
    .string()
    .describe(
      "The resulting PDF file as a data URI with Base64 encoding. Format: 'data:application/pdf;base64,<encoded_data>'."
    ),
});
export type ConvertImagesToPdfOutput = z.infer<
  typeof ConvertImagesToPdfOutputSchema
>;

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
      const imageBytes = Buffer.from(
        imageUri.substring(imageUri.indexOf(',') + 1),
        'base64'
      );
      let image;
      if (imageUri.startsWith('data:image/jpeg')) {
        image = await pdfDoc.embedJpg(imageBytes);
      } else if (imageUri.startsWith('data:image/png')) {
        image = await pdfDoc.embedPng(imageBytes);
      } else {
        // Simple fallback for other types, pdf-lib might not support all.
        // Consider adding more explicit checks or error handling.
        console.warn(`Unsupported image type for: ${imageUri.substring(0, 30)}...`);
        continue;
      }
      
      const page = pdfDoc.addPage([image.width, image.height]);
      page.drawImage(image, {
        x: 0,
        y: 0,
        width: image.width,
        height: image.height,
      });
    }

    const pdfBytes = await pdfDoc.save();
    const pdfBase64 = Buffer.from(pdfBytes).toString('base64');
    const pdfUri = `data:application/pdf;base64,${pdfBase64}`;

    return {pdfUri};
  }
);

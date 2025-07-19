'use server';

/**
 * @fileOverview A flow for masking Aadhar numbers within an image.
 *
 * - maskAadharInImage - A function that handles masking an image.
 * - MaskAadharInImageInput - The input type for the maskAadharInImage function.
 * - MaskAadharInImageOutput - The return type for the maskAadharInImage function.
 */

import {ai} from '@/ai/genkit';
import {
  MaskAadharInImageInputSchema,
  MaskAadharInImageOutputSchema,
  type MaskAadharInImageInput,
  type MaskAadharInImageOutput,
} from '@/lib/types';
import sharp from 'sharp';
import {z} from 'zod';

const BoundingBoxSchema = z.object({
  x: z.number().describe('The x-coordinate of the top-left corner.'),
  y: z.number().describe('The y-coordinate of the top-left corner.'),
  width: z.number().describe('The width of the bounding box.'),
  height: z.number().describe('The height of the bounding box.'),
});

const AadharLocationSchema = z.object({
  box: BoundingBoxSchema,
});
const AadharLocationsSchema = z.array(AadharLocationSchema);

export async function maskAadharInImage(
  input: MaskAadharInImageInput
): Promise<MaskAadharInImageOutput> {
  return maskAadharInImageFlow(input);
}

const locateAadharPrompt = ai.definePrompt({
  name: 'locateAadharPrompt',
  input: {schema: z.object({imageUri: z.string()})},
  output: {schema: AadharLocationsSchema},
  prompt: `You are an expert at finding Aadhar numbers in images. Find the bounding box of the 12-digit Aadhar number in the image. The number is usually in the format XXXX XXXX XXXX. Provide the exact pixel coordinates (x, y, width, height) for the bounding box. If you do not find a number, return an empty array.
  
Image: {{media url=imageUri}}`,
  config: {
    model: 'googleai/gemini-2.0-flash',
  },
});

const maskAadharInImageFlow = ai.defineFlow(
  {
    name: 'maskAadharInImageFlow',
    inputSchema: MaskAadharInImageInputSchema,
    outputSchema: MaskAadharInImageOutputSchema,
  },
  async input => {
    const {imageUri} = input;
    const {output} = await locateAadharPrompt({imageUri});

    if (!output || output.length === 0) {
      throw new Error(
        'Could not detect an Aadhar number in the provided image.'
      );
    }

    const imageBuffer = Buffer.from(
      imageUri.substring(imageUri.indexOf(',') + 1),
      'base64'
    );
    const image = sharp(imageBuffer);
    const metadata = await image.metadata();

    const composites = output.map(loc => {
      // Add a small buffer to the mask to ensure full coverage
      const buffer = 5;
      const top = Math.max(0, Math.round(loc.box.y) - buffer);
      const left = Math.max(0, Math.round(loc.box.x) - buffer);
      const width = Math.round(loc.box.width) + buffer * 2;
      const height = Math.round(loc.box.height) + buffer * 2;

      return {
        input: {
          create: {
            width: width,
            height: height,
            channels: 4,
            background: {r: 0, g: 0, b: 0, alpha: 1},
          },
        },
        top: top,
        left: left,
      };
    });

    const maskedImageBuffer = await image
      .composite(composites)
      .toFormat(metadata.format || 'png')
      .toBuffer();

    const maskedImageUri = `data:image/${
      metadata.format || 'png'
    };base64,${maskedImageBuffer.toString('base64')}`;
    return {maskedImageUri};
  }
);

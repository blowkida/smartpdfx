
'use server';

/**
 * @fileOverview A flow for masking the Aadhar number on an image.
 *
 * - maskAadhar - A function that handles the Aadhar masking process.
 * - MaskAadharInput - The input type for the maskAadhar function.
 * - MaskAadharOutput - The return type for the maskAadhar function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import {
  MaskAadharInputSchema,
  MaskAadharOutputSchema,
  type MaskAadharInput,
  type MaskAadharOutput,
} from '@/lib/types';
import sharp from 'sharp';

export async function maskAadhar(
  input: MaskAadharInput
): Promise<MaskAadharOutput> {
  return maskAadharFlow(input);
}

// Define the schema for the bounding box of the first 8 digits of the Aadhar number
const AadharLocationSchema = z.object({
  box: z
    .object({
      x: z.number().describe('The x-coordinate of the top-left corner of the bounding box.'),
      y: z.number().describe('The y-coordinate of the top-left corner of the bounding box.'),
      width: z.number().describe('The width of the bounding box.'),
      height: z.number().describe('The height of the bounding box.'),
    })
    .optional(),
  found: z.boolean().describe('Whether an Aadhar number was found in the image.')
});

const maskAadharPrompt = ai.definePrompt({
  name: 'maskAadharPrompt',
  input: { schema: MaskAadharInputSchema },
  output: { schema: AadharLocationSchema },
  prompt: `You are a privacy protection expert. Your task is to find the 12-digit Aadhar number in the provided image.
The Aadhar number is a sequence of 12 digits, often formatted as XXXX XXXX XXXX.
If you find the Aadhar number, provide the bounding box coordinates (x, y, width, height) around ONLY the first 8 digits (XXXX XXXX).
The coordinates should be in pixels, relative to the top-left corner of the image.
Set 'found' to true if you locate the number, and false otherwise.

Image: {{media url=imageUri}}`,
  config: {
    model: 'googleai/gemini-2.0-flash'
  }
});

const maskAadharFlow = ai.defineFlow(
  {
    name: 'maskAadharFlow',
    inputSchema: MaskAadharInputSchema,
    outputSchema: MaskAadharOutputSchema,
  },
  async (input) => {
    const { output } = await maskAadharPrompt(input);

    if (!output || !output.found || !output.box) {
      throw new Error('Aadhar number not found in image.');
    }

    const { x, y, width, height } = output.box;

    const imageBuffer = Buffer.from(
      input.imageUri.substring(input.imageUri.indexOf(',') + 1),
      'base64'
    );

    const image = sharp(imageBuffer);
    
    // Create a black rectangle to composite over the number
    const mask = Buffer.from(
        `<svg><rect x="0" y="0" width="${Math.round(width)}" height="${Math.round(height)}" fill="black" /></svg>`
    );

    const maskedImageBuffer = await image
      .composite([
        {
          input: mask,
          left: Math.round(x),
          top: Math.round(y),
        },
      ])
      .toBuffer();
    
    const mimeType = input.imageUri.substring(input.imageUri.indexOf(':') + 1, input.imageUri.indexOf(';'));

    const maskedImageUri = `data:${mimeType};base64,${maskedImageBuffer.toString(
      'base64'
    )}`;

    return { maskedImageUri };
  }
);

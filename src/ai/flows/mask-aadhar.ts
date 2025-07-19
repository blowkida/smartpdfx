
'use server';

/**
 * @fileOverview A flow for masking the Aadhar number on an image by replacing the first 8 digits with 'X's.
 *
 * - maskAadhar - A function that handles the Aadhar image masking process.
 * - locateAadharInImage - A function that returns the location of the Aadhar number in an image.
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

// Define the schema for the location and properties of the first 8 digits of the Aadhar number
const AadharLocationSchema = z.object({
  box: z
    .object({
      x: z.number().describe('The x-coordinate of the top-left corner of the bounding box.'),
      y: z.number().describe('The y-coordinate of the top-left corner of the bounding box.'),
      width: z.number().describe('The width of the bounding box.'),
      height: z.number().describe('The height of the bounding box.'),
    })
    .optional(),
  found: z.boolean().describe('Whether an Aadhar number was found in the image.'),
  fontSize: z.number().optional().describe('The estimated font size of the Aadhar number in pixels.'),
  fontFamily: z.string().optional().describe('The estimated font family of the Aadhar number.'),
});

export type AadharLocation = z.infer<typeof AadharLocationSchema>;


const locateAadharPrompt = ai.definePrompt({
  name: 'locateAadharPrompt',
  input: { schema: MaskAadharInputSchema },
  output: { schema: AadharLocationSchema },
  prompt: `You are a privacy protection expert with OCR capabilities. Your task is to find the 12-digit Aadhar number in the provided image.
The Aadhar number is a sequence of 12 digits, often formatted as XXXX XXXX XXXX.

If you find the Aadhar number:
1. Provide the bounding box coordinates (x, y, width, height) around ONLY the first 8 digits (the first two blocks of four).
2. Estimate the font size in pixels and the font family (e.g., "monospace", "sans-serif").
3. Set 'found' to true.

If you do not find an Aadhar number, set 'found' to false and ignore the other fields.

Image: {{media url=imageUri}}`,
  config: {
    model: 'googleai/gemini-2.0-flash'
  }
});


export async function locateAadharInImage(input: MaskAadharInput): Promise<AadharLocation> {
    const { output } = await locateAadharPrompt(input);
    if (!output) {
        throw new Error("Failed to get a response from the AI model.");
    }
    return output;
}


const maskAadharFlow = ai.defineFlow(
  {
    name: 'maskAadharFlow',
    inputSchema: MaskAadharInputSchema,
    outputSchema: MaskAadharOutputSchema,
  },
  async (input) => {
    const location = await locateAadharInImage(input);

    if (!location.found || !location.box) {
      throw new Error('Aadhar number not found in image.');
    }

    const { x, y, width, height } = location.box;
    const fontSize = location.fontSize || height * 0.8; // Fallback font size
    const fontFamily = location.fontFamily || 'monospace'; // Fallback font family

    const imageBuffer = Buffer.from(
      input.imageUri.substring(input.imageUri.indexOf(',') + 1),
      'base64'
    );

    const image = sharp(imageBuffer);
    
    // Create an SVG to render the 'XXXX XXXX' text.
    // The viewbox is the same size as the detected bounding box for the first 8 digits.
    // We adjust y-coordinate for the text to align it vertically within the box.
    const maskText = Buffer.from(
        `<svg width="${Math.round(width)}" height="${Math.round(height)}">
           <style>
            .text { 
                font-size: ${fontSize}px; 
                font-family: ${fontFamily}; 
                fill: black;
            }
           </style>
           <text x="0" y="${fontSize}" class="text">XXXX XXXX</text>
         </svg>`
    );

    const maskedImageBuffer = await image
      .composite([
        {
          input: maskText,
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

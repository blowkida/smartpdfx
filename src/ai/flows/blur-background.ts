
'use server';

/**
 * @fileOverview A flow for blurring the background of a photo to create a portrait effect.
 *
 * - blurBackground - A function that handles the background blurring process.
 * - BlurBackgroundInput - The input type for the blurBackground function.
 * - BlurBackgroundOutput - The return type for the blurBackground function.
 */

import {ai} from '@/ai/genkit';
import {
  BlurBackgroundInputSchema,
  BlurBackgroundOutputSchema,
  type BlurBackgroundInput,
  type BlurBackgroundOutput,
  PeopleLocationsSchema,
} from '@/lib/types';
import sharp from 'sharp';
import { z } from 'zod';

export async function blurBackground(
  input: BlurBackgroundInput
): Promise<BlurBackgroundOutput> {
  return blurBackgroundFlow(input);
}

const locatePeoplePrompt = ai.definePrompt({
  name: 'locatePeoplePrompt',
  model: 'googleai/gemini-2.0-flash',
  input: {schema: z.object({imageUri: z.string()})},
  output: {schema: PeopleLocationsSchema},
  prompt: `You are an expert at finding people in images. Find the bounding box of every person in the image. Provide the exact pixel coordinates (x, y, width, height) for each bounding box. If you do not find any people, return an empty array.
  
Image: {{media url=imageUri}}`,
});


const blurBackgroundFlow = ai.defineFlow(
  {
    name: 'blurBackgroundFlow',
    inputSchema: BlurBackgroundInputSchema,
    outputSchema: BlurBackgroundOutputSchema,
  },
  async ({imageUri}) => {
    
    // 1. Find all people in the image
    const {output: peopleLocations} = await locatePeoplePrompt({imageUri});

    if (!peopleLocations || peopleLocations.length === 0) {
      // If no people found, just return the original image
      return {processedImageUri: imageUri};
    }
    
    const imageBuffer = Buffer.from(
      imageUri.substring(imageUri.indexOf(',') + 1),
      'base64'
    );
    
    const originalImage = sharp(imageBuffer);

    // 2. Create a fully blurred version of the background
    const blurredBackgroundBuffer = await originalImage.clone().blur(50).toBuffer();
    const blurredImage = sharp(blurredBackgroundBuffer);

    // 3. Extract the sharp, original people from the image
    const composites = await Promise.all(
        peopleLocations.map(async (loc) => {
            const region = {
                left: Math.round(loc.box.x),
                top: Math.round(loc.box.y),
                width: Math.round(loc.box.width),
                height: Math.round(loc.box.height),
            };
            
            // Extract the person from the original, sharp image
            const personBuffer = await originalImage.clone().extract(region).toBuffer();
            
            return {
                input: personBuffer,
                top: region.top,
                left: region.left,
            };
        })
    );

    // 4. Composite the sharp people onto the blurred background
    const finalImageBuffer = await blurredImage.composite(composites).png().toBuffer();
    const processedImageUri = `data:image/png;base64,${finalImageBuffer.toString('base64')}`;

    return {processedImageUri};
  }
);

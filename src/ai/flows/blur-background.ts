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
} from '@/lib/types';
import sharp from 'sharp';
import {z} from 'zod';
import { enhancePhoto } from './enhance-photo';

const SubjectLocationSchema = z.object({
  box: z.object({
    x: z.number().describe('The x-coordinate of the top-left corner.'),
    y: z.number().describe('The y-coordinate of the top-left corner.'),
    width: z.number().describe('The width of the bounding box.'),
    height: z.number().describe('The height of the bounding box.'),
  }),
});
const SubjectLocationsSchema = z.array(SubjectLocationSchema);

export async function blurBackground(
  input: BlurBackgroundInput
): Promise<BlurBackgroundOutput> {
  return blurBackgroundFlow(input);
}

const locateSubjectPrompt = ai.definePrompt({
  name: 'locateSubjectPrompt',
  model: 'googleai/gemini-2.0-flash',
  input: {schema: z.object({imageUri: z.string()})},
  output: {schema: SubjectLocationsSchema},
  prompt: `You are an expert at identifying the main subject (person or people) in an image. Find the bounding box of the most prominent person or group of people in the image. Provide the exact pixel coordinates (x, y, width, height) for a single bounding box that covers the entire subject. If you do not find a person, return an empty array.
  
Image: {{media url=imageUri}}`,
});

const blurBackgroundFlow = ai.defineFlow(
  {
    name: 'blurBackgroundFlow',
    inputSchema: BlurBackgroundInputSchema,
    outputSchema: BlurBackgroundOutputSchema,
  },
  async (input) => {
    const {imageUri} = input;
    const {output: subjectLocations} = await locateSubjectPrompt({imageUri});

    if (!subjectLocations || subjectLocations.length === 0) {
      throw new Error(
        'Could not detect a person in the provided image.'
      );
    }

    const imageBuffer = Buffer.from(
      imageUri.substring(imageUri.indexOf(',') + 1),
      'base64'
    );
    const image = sharp(imageBuffer);
    
    // Create a fully blurred version of the image
    const blurredImageBuffer = await image.clone().blur(25).toBuffer();
    
    const subjectBox = subjectLocations[0].box;
    const region = {
      left: Math.round(subjectBox.x),
      top: Math.round(subjectBox.y),
      width: Math.round(subjectBox.width),
      height: Math.round(subjectBox.height),
    };
    
    // Extract the sharp subject from the original image
    const sharpSubjectBuffer = await sharp(imageBuffer)
        .extract(region)
        .toBuffer();

    // Composite the sharp subject over the blurred background
    const finalImageBuffer = await sharp(blurredImageBuffer)
      .composite([
        {
          input: sharpSubjectBuffer,
          top: region.top,
          left: region.left,
        },
      ])
      .toBuffer();
      
    const finalImageUri = `data:image/png;base64,${finalImageBuffer.toString('base64')}`;

    // Apply HDR/Realistic enhancement
    const { enhancedPhotoUri } = await enhancePhoto({ photoUri: finalImageUri });

    return {processedImageUri: enhancedPhotoUri};
  }
);

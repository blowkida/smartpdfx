
'use server';

/**
 * @fileOverview A flow for detecting and blurring faces in an image.
 *
 * - blurFaceInImage - A function that handles blurring faces in an image.
 * - BlurFaceInImageInput - The input type for the blurFaceInImage function.
 * - BlurFaceInImageOutput - The return type for the blurFaceInImage function.
 */

import {ai} from '@/ai/genkit';
import {
  BlurFaceInImageInputSchema,
  BlurFaceInImageOutputSchema,
  type BlurFaceInImageInput,
  type BlurFaceInImageOutput,
} from '@/lib/types';
import sharp from 'sharp';
import {z} from 'zod';

const BoundingBoxSchema = z.object({
  x: z.number().describe('The x-coordinate of the top-left corner.'),
  y: z.number().describe('The y-coordinate of the top-left corner.'),
  width: z.number().describe('The width of the bounding box.'),
  height: z.number().describe('The height of the bounding box.'),
});

const FaceLocationsSchema = z.array(BoundingBoxSchema);

export async function blurFaceInImage(
  input: BlurFaceInImageInput
): Promise<BlurFaceInImageOutput> {
  return blurFaceInImageFlow(input);
}

const locateFacesPrompt = ai.definePrompt({
  name: 'locateFacesPrompt',
  model: 'googleai/gemini-2.0-flash',
  input: {schema: z.object({imageUri: z.string()})},
  output: {schema: FaceLocationsSchema},
  prompt: `You are an expert at finding human faces in images. Find the bounding box of every face in the image. Provide the exact pixel coordinates (x, y, width, height) for each bounding box, ensuring the box covers the entire face. If you do not find any faces, return an empty array.
  
Image: {{media url=imageUri}}`,
});

const blurFaceInImageFlow = ai.defineFlow(
  {
    name: 'blurFaceInImageFlow',
    inputSchema: BlurFaceInImageInputSchema,
    outputSchema: BlurFaceInImageOutputSchema,
  },
  async input => {
    const {imageUri} = input;
    const {output: faceLocations} = await locateFacesPrompt({imageUri});

    if (!faceLocations || faceLocations.length === 0) {
      return {
        blurredImageUri: imageUri,
        faceCount: 0,
      };
    }

    const imageBuffer = Buffer.from(
      imageUri.substring(imageUri.indexOf(',') + 1),
      'base64'
    );
    const image = sharp(imageBuffer);
    const metadata = await image.metadata();
    
    if (!metadata.width || !metadata.height) {
        throw new Error("Could not read image dimensions.");
    }

    const composites = await Promise.all(
        faceLocations.map(async (loc) => {
            // Add padding to the bounding box to ensure full coverage
            const paddingX = loc.width * 0.15;
            const paddingY = loc.height * 0.15;

            const region = {
                left: Math.max(0, Math.round(loc.x - paddingX)),
                top: Math.max(0, Math.round(loc.y - paddingY)),
                width: Math.min(metadata.width!, Math.round(loc.width + paddingX * 2)),
                height: Math.min(metadata.height!, Math.round(loc.height + paddingY * 2)),
            };

            // Clamp region to image boundaries
            if (region.left + region.width > metadata.width!) {
                region.width = metadata.width! - region.left;
            }
            if (region.top + region.height > metadata.height!) {
                region.height = metadata.height! - region.top;
            }

            // Extract the face, blur it, and prepare for compositing
            const blurredFaceBuffer = await image
                .clone()
                .extract(region)
                .blur(50) // Increased blur intensity
                .toBuffer();
            
            return {
                input: blurredFaceBuffer,
                top: region.top,
                left: region.left,
            };
        })
    );

    const blurredImageBuffer = await image
      .composite(composites)
      .toFormat('png')
      .toBuffer();

    const blurredImageUri = `data:image/png;base64,${blurredImageBuffer.toString('base64')}`;
    return {
      blurredImageUri,
      faceCount: faceLocations.length,
    };
  }
);

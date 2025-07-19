
'use server';

/**
 * @fileOverview A flow for removing the background from an image.
 *
 * - removeBackground - Removes the background from an image.
 * - RemoveBackgroundInput - The input type for the removeBackground function.
 * - RemoveBackgroundOutput - The return type for the removeBackground function.
 */

import { ai } from '@/ai/genkit';
import {
  RemoveBackgroundInputSchema,
  RemoveBackgroundOutputSchema,
  type RemoveBackgroundInput,
  type RemoveBackgroundOutput,
} from '@/lib/types';
import sharp from 'sharp';

export async function removeBackground(
  input: RemoveBackgroundInput
): Promise<RemoveBackgroundOutput> {
  return removeBackgroundFlow(input);
}

const removeBackgroundFlow = ai.defineFlow(
  {
    name: 'removeBackgroundFlow',
    inputSchema: RemoveBackgroundInputSchema,
    outputSchema: RemoveBackgroundOutputSchema,
  },
  async (input) => {
    const { media } = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: [
        {
          media: { url: input.imageUri },
        },
        {
          text: 'Isolate the main subject of this image. Make the background of the image transparent. The output should be a PNG with a transparent background, containing only the main subject from the original image.',
        },
      ],
      config: {
        responseModalities: ['IMAGE', 'TEXT'],
        safetySettings: [
            {
              category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
              threshold: 'BLOCK_NONE',
            },
            {
              category: 'HARM_CATEGORY_HARASSMENT',
              threshold: 'BLOCK_NONE',
            },
            {
              category: 'HARM_CATEGORY_HATE_SPEECH',
              threshold: 'BLOCK_NONE',
            },
            {
              category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
              threshold: 'BLOCK_NONE',
            },
        ]
      },
    });

    const uri = media?.url;
    if (!uri) {
      throw new Error('Image generation failed to produce an image.');
    }
    
    // The model might not return a PNG, so we ensure it is by converting.
    // We also explicitly add an alpha channel to guarantee transparency.
    const imageBuffer = Buffer.from(uri.substring(uri.indexOf(',') + 1), 'base64');
    const pngBuffer = await sharp(imageBuffer).ensureAlpha().png().toBuffer();
    const finalImageUri = `data:image/png;base64,${pngBuffer.toString('base64')}`;

    return { imageUri: finalImageUri };
  }
);

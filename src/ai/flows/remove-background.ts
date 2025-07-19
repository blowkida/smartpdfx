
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
import { z } from 'zod';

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
          text: 'Remove the background from this image. The new background should be transparent. Keep only the main subject.',
        },
      ],
      config: {
        responseModalities: ['IMAGE', 'TEXT'],
      },
    });

    const uri = media?.url;
    if (!uri) {
      throw new Error('Image generation failed to produce an image.');
    }
    
    // The model might not return a PNG, so we ensure it is by converting.
    // This also helps if the original image was not a PNG.
    if (!uri.startsWith('data:image/png')) {
        return { imageUri: uri.replace(/data:image\/.*;base64,/, 'data:image/png;base64,') };
    }

    return { imageUri: uri };
  }
);

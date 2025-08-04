
'use server';

/**
 * @fileOverview A flow for removing the background from an image using generative AI.
 *
 * - removeBackground - A function that handles the background removal process.
 * - RemoveBackgroundInput - The input type for the removeBackground function.
 * - RemoveBackgroundOutput - The return type for the removeBackground function.
 */

import {ai} from '@/ai/genkit';
import {
  RemoveBackgroundInputSchema,
  RemoveBackgroundOutputSchema,
  type RemoveBackgroundInput,
  type RemoveBackgroundOutput,
} from '@/lib/types';

export async function removeBackground(input: RemoveBackgroundInput): Promise<RemoveBackgroundOutput> {
  return removeBackgroundFlow(input);
}

const removeBackgroundFlow = ai.defineFlow(
  {
    name: 'removeBackgroundFlow',
    inputSchema: RemoveBackgroundInputSchema,
    outputSchema: RemoveBackgroundOutputSchema,
  },
  async ({imageUri}) => {
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: 'Remove the background from this image, making it transparent. The main subject should be perfectly preserved with clean, sharp edges. The output must be a PNG with a transparent background.',
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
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
        ],
      },
      input: {
        media: [{ url: imageUri }],
      }
    });

    if (!media || !media.url) {
      throw new Error('The AI failed to generate an image with the background removed.');
    }

    return {processedImageUri: media.url};
  }
);

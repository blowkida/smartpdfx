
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

export async function blurBackground(
  input: BlurBackgroundInput
): Promise<BlurBackgroundOutput> {
  return blurBackgroundFlow(input);
}

const blurBackgroundFlow = ai.defineFlow(
  {
    name: 'blurBackgroundFlow',
    inputSchema: BlurBackgroundInputSchema,
    outputSchema: BlurBackgroundOutputSchema,
  },
  async ({imageUri}) => {
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: [
        {text: 'Apply a professional portrait mode effect to this photo. Blur the background significantly while keeping the main subject perfectly sharp and in focus. Do not change the subject\'s appearance, clothing, or pose.'},
        {media: {url: imageUri}},
      ],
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
    });

    if (!media || !media.url) {
      throw new Error('The AI failed to generate an image with a blurred background.');
    }

    return {processedImageUri: media.url};
  }
);

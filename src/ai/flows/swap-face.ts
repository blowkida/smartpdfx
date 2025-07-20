
'use server';

/**
 * @fileOverview A flow for swapping a face from a source image onto a target image.
 *
 * - swapFace - A function that handles the face swapping process.
 * - SwapFaceInput - The input type for the swapFace function.
 * - SwapFaceOutput - The return type for the swapFace function.
 */

import {ai} from '@/ai/genkit';
import {
  SwapFaceInputSchema,
  SwapFaceOutputSchema,
  type SwapFaceInput,
  type SwapFaceOutput,
} from '@/lib/types';

export async function swapFace(input: SwapFaceInput): Promise<SwapFaceOutput> {
  return swapFaceFlow(input);
}

const swapFaceFlow = ai.defineFlow(
  {
    name: 'swapFaceFlow',
    inputSchema: SwapFaceInputSchema,
    outputSchema: SwapFaceOutputSchema,
  },
  async ({sourceImageUri, targetImageUri}) => {
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: [
        {text: 'This is the source face to use:'},
        {media: {url: sourceImageUri}},
        {
          text: 'Take the face from the source image and swap it onto the main subject in this target image. Preserve the style, lighting, and context of the target image.',
        },
        {media: {url: targetImageUri}},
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
      throw new Error('The AI failed to generate an image.');
    }

    return {swappedImageUri: media.url};
  }
);

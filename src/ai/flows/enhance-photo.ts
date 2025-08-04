
'use server';

/**
 * @fileOverview A flow for enhancing a photo using generative AI.
 *
 * - enhancePhoto - A function that handles the photo enhancement process.
 * - EnhancePhotoInput - The input type for the enhancePhoto function.
 * - EnhancePhotoOutput - The return type for the enhancePhoto function.
 */

import {ai} from '@/ai/genkit';
import {
  EnhancePhotoInputSchema,
  EnhancePhotoOutputSchema,
  type EnhancePhotoInput,
  type EnhancePhotoOutput,
} from '@/lib/types';

export async function enhancePhoto(input: EnhancePhotoInput): Promise<EnhancePhotoOutput> {
  return enhancePhotoFlow(input);
}

const enhancePhotoFlow = ai.defineFlow(
  {
    name: 'enhancePhotoFlow',
    inputSchema: EnhancePhotoInputSchema,
    outputSchema: EnhancePhotoOutputSchema,
  },
  async ({photoUri}) => {
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: [
        {text: 'Enhance this photo to look more professional. Improve the lighting, color balance, and sharpness. Apply subtle skin smoothing but keep it looking natural. Do not crop the image.'},
        {media: {url: photoUri}},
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
      throw new Error('The AI failed to generate an enhanced image.');
    }

    return {enhancedPhotoUri: media.url};
  }
);

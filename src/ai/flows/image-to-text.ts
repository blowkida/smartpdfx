
'use server';

/**
 * @fileOverview A flow for extracting text from an image (OCR).
 *
 * - imageToText - A function that handles extracting text from an image.
 * - ImageToTextInput - The input type for the imageToText function.
 * - ImageToTextOutput - The return type for the imageToText function.
 */

import { ai } from '@/ai/genkit';
import {
  ImageToTextInputSchema,
  ImageToTextOutputSchema,
  type ImageToTextInput,
  type ImageToTextOutput,
} from '@/lib/types';
import { z } from 'zod';

export async function imageToText(
  input: ImageToTextInput
): Promise<ImageToTextOutput> {
  return imageToTextFlow(input);
}

const imageToTextFlow = ai.defineFlow(
  {
    name: 'imageToTextFlow',
    inputSchema: ImageToTextInputSchema,
    outputSchema: ImageToTextOutputSchema,
  },
  async (input) => {
    const { imageUri } = input;

    const llmResponse = await ai.generate({
      model: 'googleai/gemini-2.0-flash',
      prompt: [
        { text: 'Extract all text from the following image. If there is no text, return an empty string.' },
        { media: { url: imageUri } },
      ],
    });

    return {
      text: llmResponse.text,
    };
  }
);

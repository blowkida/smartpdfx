
'use server';

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import * as pdfjsLib from 'pdfjs-dist';

// It's recommended to host this worker file yourself
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

const ConvertPdfToImagesInputSchema = z.object({
  pdfUri: z
    .string()
    .describe(
      "A PDF as a data URI. Expected format: 'data:application/pdf;base64,<encoded_data>'."
    ),
});
type ConvertPdfToImagesInput = z.infer<typeof ConvertPdfToImagesInputSchema>;


const ConvertPdfToImagesOutputSchema = z.object({
    imageUris: z.array(z.string()).describe("An array of PNG images as data URIs."),
});
type ConvertPdfToImagesOutput = z.infer<typeof ConvertPdfToImagesOutputSchema>;

export async function convertPdfToImages(
  input: ConvertPdfToImagesInput
): Promise<ConvertPdfToImagesOutput> {
  return convertPdfToImagesFlow(input);
}

const convertPdfToImagesFlow = ai.defineFlow(
  {
    name: 'convertPdfToImagesFlow',
    inputSchema: ConvertPdfToImagesInputSchema,
    outputSchema: ConvertPdfToImagesOutputSchema,
  },
  async ({ pdfUri }) => {
    
     const { output } = await ai.generate({
      model: 'googleai/gemini-2.0-flash',
      prompt: `Convert each page of the following PDF to a separate PNG image.
      
      Document: {{media url=pdfUri}}`,
      output: {
        format: 'json',
        schema: z.object({
            images: z.array(z.string().describe("A base64 encoded PNG image.")),
        })
      },
    });

    if (!output || !output.json || !output.json.images) {
        throw new Error("The AI model failed to convert the PDF to images.");
    }
    
    return {
      imageUris: output.json.images.map(img => `data:image/png;base64,${img}`),
    };
  }
);

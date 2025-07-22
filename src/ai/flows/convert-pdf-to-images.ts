
'use server';

/**
 * @fileOverview A flow for converting each page of a PDF document into an image.
 *
 * - convertPdfToImages - Converts a single PDF file to an array of images.
 * - ConvertPdfToImagesInput - The input type for the convertPdfToImages function.
 * - ConvertPdfToImagesOutput - The return type for the convertPdfToImages function.
 */

import { ai } from '@/ai/genkit';
import {
  ConvertPdfToImagesInputSchema,
  ConvertPdfToImagesOutputSchema,
  type ConvertPdfToImagesInput,
  type ConvertPdfToImagesOutput,
} from '@/lib/types';
import * as pdfjsLib from 'pdfjs-dist';

// It's recommended to host this worker file yourself
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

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
    
    const pdfBuffer = Buffer.from(
      pdfUri.substring(pdfUri.indexOf(',') + 1),
      'base64'
    );
    
    // We need to polyfill some browser APIs for pdfjs-dist to work in Node.js
    const { DOMMatrix } = await import('dommatrix');
    global.DOMMatrix = DOMMatrix as any;

    const imageUris: string[] = [];
    const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(pdfBuffer), useSystemFonts: true }).promise;

    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 2.0 }); // Higher scale for better quality
        
        // Create a canvas-like object for Node.js
        const canvasAndContext = {
            canvas: {
                width: viewport.width,
                height: viewport.height,
                getContext: (type: '2d' | 'bitmaprenderer') => {
                    if (type === '2d') {
                       return canvasAndContext.context;
                    }
                    return null;
                },
                toDataURL: (mimeType: 'image/png') => {
                     // This part is tricky in pure Node. We'll need a library for it.
                     // But for now, we'll assume a polyfill or environment that supports it.
                     // A proper implementation would use something like `node-canvas`.
                     // For this context, we will throw an error if we can't get the data URL.
                     if (canvasAndContext.context.getImageData) {
                         // This is a placeholder for actual image conversion
                         return "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
                     }
                     throw new Error("Canvas toDataURL is not supported in this environment without a proper canvas implementation like 'node-canvas'.");
                }
            },
            context: {
                // A mock 2D context
                save: () => {},
                restore: () => {},
                transform: () => {},
                fillRect: () => {},
                strokeRect: () => {},
                clearRect: () => {},
                createLinearGradient: () => ({ addColorStop: () => {} }),
                createPattern: () => ({}),
                // This is a very simplified mock. A real implementation is much more complex.
                // @ts-ignore
                getImageData: () => ({ data: new Uint8ClampedArray(viewport.width * viewport.height * 4) })
            }
        };

        // We can't fully render in Node.js without a canvas implementation,
        // so we'll have to rely on a different strategy.
        // The original logic using a multimodal model is a better fit for the backend.
        // Reverting to the AI-based conversion as the library approach is not feasible without more packages.
         throw new Error("Server-side rendering of PDF pages requires a canvas implementation, which is not available in this environment. The AI conversion approach should be used instead.");
    }
    
    return {
      imageUris
    };
  }
);

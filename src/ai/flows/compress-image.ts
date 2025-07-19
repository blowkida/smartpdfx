
'use server';

import {ai} from '@/ai/genkit';
import type {
  CompressImageInput,
  CompressImageOutput,
} from '@/lib/types';
import {
  CompressImageInputSchema,
  CompressImageOutputSchema,
} from '@/lib/types';
import sharp from 'sharp';

/**
 * @fileOverview A flow for compressing an image to be under 99KB.
 *
 * - compressImage - Compresses a single image.
 */

export async function compressImage(
  input: CompressImageInput
): Promise<CompressImageOutput> {
  return compressImageFlow(input);
}

const TARGET_SIZE_KB = 99;
const TARGET_SIZE_BYTES = TARGET_SIZE_KB * 1024;

const compressImageFlow = ai.defineFlow(
  {
    name: 'compressImageFlow',
    inputSchema: CompressImageInputSchema,
    outputSchema: CompressImageOutputSchema,
  },
  async (input) => {
    const { imageUri } = input;
    const imageBuffer = Buffer.from(
      imageUri.substring(imageUri.indexOf(',') + 1),
      'base64'
    );
    const originalSize = imageBuffer.length;

    if (originalSize < TARGET_SIZE_BYTES) {
        return {
            compressedImageUri: imageUri,
            originalSize: originalSize,
            compressedSize: originalSize,
        };
    }
    
    let quality = 80;
    let compressedBuffer: Buffer;
    const image = sharp(imageBuffer);
    
    // Try to compress as JPEG first
    while (quality > 10) {
      compressedBuffer = await image.jpeg({ quality, mozjpeg: true }).toBuffer();
      if (compressedBuffer.length <= TARGET_SIZE_BYTES) {
        const compressedImageUri = `data:image/jpeg;base64,${compressedBuffer.toString('base64')}`;
        return {
          compressedImageUri,
          originalSize,
          compressedSize: compressedBuffer.length,
        };
      }
      quality -= 5;
    }
    
    // If JPEG compression is not enough, try WEBP
    quality = 80;
     while (quality > 10) {
      compressedBuffer = await image.webp({ quality }).toBuffer();
      if (compressedBuffer.length <= TARGET_SIZE_BYTES) {
        const compressedImageUri = `data:image/webp;base64,${compressedBuffer.toString('base64')}`;
        return {
          compressedImageUri,
          originalSize,
          compressedSize: compressedBuffer.length,
        };
      }
      quality -= 5;
    }

    // If still too large, return the smallest buffer we generated (last webp attempt)
    compressedBuffer = await image.webp({ quality: 10 }).toBuffer();
    const compressedImageUri = `data:image/webp;base64,${compressedBuffer.toString('base64')}`;
     return {
        compressedImageUri,
        originalSize,
        compressedSize: compressedBuffer.length,
    };

  }
);

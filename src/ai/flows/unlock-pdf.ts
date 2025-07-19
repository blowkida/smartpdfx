
'use server';

/**
 * @fileOverview A flow for unlocking password-protected PDF files.
 *
 * - unlockPdf - Removes the password from a PDF document.
 * - UnlockPdfInput - The input type for the unlockPdf function.
 * - UnlockPdfOutput - The return type for the unlockPdf function.
 */

import { ai } from '@/ai/genkit';
import {
  UnlockPdfInputSchema,
  UnlockPdfOutputSchema,
  type UnlockPdfInput,
  type UnlockPdfOutput,
} from '@/lib/types';
import { PDFDocument, PasswordError } from 'pdf-lib';

export async function unlockPdf(input: UnlockPdfInput): Promise<UnlockPdfOutput> {
  return unlockPdfFlow(input);
}

const unlockPdfFlow = ai.defineFlow(
  {
    name: 'unlockPdfFlow',
    inputSchema: UnlockPdfInputSchema,
    outputSchema: UnlockPdfOutputSchema,
  },
  async (input) => {
    const { pdfUri, password } = input;

    const pdfBuffer = Buffer.from(
      pdfUri.substring(pdfUri.indexOf(',') + 1),
      'base64'
    );
    
    try {
      // Load the document with the provided password
      const pdfDoc = await PDFDocument.load(pdfBuffer, {
        password: password,
      });

      // Save the document without a password to remove encryption
      const unlockedPdfBytes = await pdfDoc.save();

      const unlockedPdfBase64 = Buffer.from(unlockedPdfBytes).toString('base64');
      const unlockedPdfUri = `data:application/pdf;base64,${unlockedPdfBase64}`;

      return { unlockedPdfUri };
    } catch (e: any) {
        if (e instanceof PasswordError) {
             throw new Error("Incorrect password provided for the PDF.");
        }
        if (e.message && e.message.toLowerCase().includes('password')) {
            throw new Error("Incorrect password provided for the PDF.");
        }
        throw new Error("Failed to unlock the PDF. The file may be corrupted or not encrypted as expected.");
    }
  }
);

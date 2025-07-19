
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
import { PDFDocument } from 'pdf-lib';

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
      // Load the document with the provided password.
      // This will decrypt the document in memory.
      const pdfDoc = await PDFDocument.load(pdfBuffer, {
        password: password,
      });

      // Crucially, remove the encryption dictionary from the document's trailer.
      // If this is not done, pdf-lib will re-encrypt the document on save.
      pdfDoc.context.trailerInfo.encrypt = undefined;
      
      // Save the document. Since the encryption dictionary is removed, 
      // the new document will not be encrypted.
      const unlockedPdfBytes = await pdfDoc.save();

      const unlockedPdfBase64 = Buffer.from(unlockedPdfBytes).toString('base64');
      const unlockedPdfUri = `data:application/pdf;base64,${unlockedPdfBase64}`;

      return { unlockedPdfUri };
    } catch (e: any) {
        // pdf-lib can throw various errors for incorrect passwords or other issues.
        // We'll catch them and provide a user-friendly message.
        console.error("Unlocking failed:", e.message);
        throw new Error("Incorrect password or corrupted PDF. Please double-check the password and try again.");
    }
  }
);

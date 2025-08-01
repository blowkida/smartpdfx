
'use server';

/**
 * @fileOverview A flow for editing a PDF by adding text and images.
 *
 * - editPdf - A function that applies edits to a PDF document.
 */

import { ai } from '@/ai/genkit';
import {
  EditPdfInputSchema,
  EditPdfOutputSchema,
  type EditPdfInput,
  type EditPdfOutput,
} from '@/lib/types';
import { PDFDocument, rgb, StandardFonts, degrees } from 'pdf-lib';

export async function editPdf(input: EditPdfInput): Promise<EditPdfOutput> {
  return editPdfFlow(input);
}

const editPdfFlow = ai.defineFlow(
  {
    name: 'editPdfFlow',
    inputSchema: EditPdfInputSchema,
    outputSchema: EditPdfOutputSchema,
  },
  async (input) => {
    const { pdfUri, edits } = input;

    const pdfBuffer = Buffer.from(
      pdfUri.substring(pdfUri.indexOf(',') + 1),
      'base64'
    );

    const pdfDoc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });

    for (const edit of edits) {
      if (edit.pageIndex < 0 || edit.pageIndex >= pdfDoc.getPageCount()) {
        console.warn(`Invalid page index ${edit.pageIndex}, skipping edit.`);
        continue;
      }

      const page = pdfDoc.getPage(edit.pageIndex);
      const { height: pageHeight } = page.getSize();
      
      const y = pageHeight - edit.y - edit.height; // Convert y-coordinate from top-left to bottom-left

      if (edit.type === 'text') {
        const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
        page.drawText(edit.content, {
          x: edit.x,
          y: pageHeight - edit.y - (edit.fontSize || 12), // Adjust y for text baseline
          font: font,
          size: edit.fontSize || 12,
          color: rgb(0, 0, 0),
        });
      } else if (edit.type === 'image') {
        let imageBytes = Buffer.from(
          edit.content.substring(edit.content.indexOf(',') + 1),
          'base64'
        );

        let image;
        if(edit.content.startsWith('data:image/png')) {
            image = await pdfDoc.embedPng(imageBytes);
        } else if (edit.content.startsWith('data:image/jpeg')) {
             image = await pdfDoc.embedJpg(imageBytes);
        } else {
            console.warn(`Unsupported image type for edit on page ${edit.pageIndex}.`);
            continue;
        }

        page.drawImage(image, {
          x: edit.x,
          y: y,
          width: edit.width,
          height: edit.height,
          rotate: degrees(edit.rotation || 0)
        });
      }
    }

    const editedPdfBytes = await pdfDoc.save();
    const editedPdfUri = `data:application/pdf;base64,${Buffer.from(
      editedPdfBytes
    ).toString('base64')}`;

    return { editedPdfUri };
  }
);

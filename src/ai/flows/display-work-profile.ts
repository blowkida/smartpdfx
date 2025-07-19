'use server';

/**
 * @fileOverview A flow to display the caller's work profile details.
 *
 * - displayWorkProfile - A function that handles fetching and displaying the work profile.
 * - DisplayWorkProfileInput - The input type for the displayWorkProfile function.
 * - DisplayWorkProfileOutput - The return type for the displayWorkProfile function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DisplayWorkProfileInputSchema = z.object({
  phoneNumber: z
    .string()
    .describe('The phone number of the caller.'),
});
export type DisplayWorkProfileInput = z.infer<typeof DisplayWorkProfileInputSchema>;

const DisplayWorkProfileOutputSchema = z.object({
  designation: z.string().describe('The designation of the caller.'),
  companyName: z.string().describe('The company name of the caller.'),
  profileColor: z.string().describe('Color code based on work profile. e.g., rental cab = yellow, hospital = green.'),
});
export type DisplayWorkProfileOutput = z.infer<typeof DisplayWorkProfileOutputSchema>;

export async function displayWorkProfile(input: DisplayWorkProfileInput): Promise<DisplayWorkProfileOutput> {
  return displayWorkProfileFlow(input);
}

const prompt = ai.definePrompt({
  name: 'displayWorkProfilePrompt',
  input: {schema: DisplayWorkProfileInputSchema},
  output: {schema: DisplayWorkProfileOutputSchema},
  prompt: `You are an AI assistant designed to identify work profile details associated with a given phone number.

  Based on the phone number, infer the designation, company name, and a suitable profile color code that represents the caller's work. 

  Phone Number: {{{phoneNumber}}}
  Designation:
  Company Name:
  Profile Color:
  `,
});

const displayWorkProfileFlow = ai.defineFlow(
  {
    name: 'displayWorkProfileFlow',
    inputSchema: DisplayWorkProfileInputSchema,
    outputSchema: DisplayWorkProfileOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

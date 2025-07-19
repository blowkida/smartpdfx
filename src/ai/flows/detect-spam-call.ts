// src/ai/flows/detect-spam-call.ts
'use server';

/**
 * @fileOverview Automatically detect spam calls based on reported patterns, user feedback, and phone call transcripts.
 *
 * - detectSpamCall - A function that handles the spam call detection process.
 * - DetectSpamCallInput - The input type for the detectSpamCall function.
 * - DetectSpamCallOutput - The return type for the detectSpamCall function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectSpamCallInputSchema = z.object({
  transcript: z
    .string()
    .describe('The transcript of the phone call.'),
  callerId: z.string().describe('The caller ID of the phone call.'),
  communityReports: z
    .number()
    .describe('The number of community reports for the caller ID.'),
  userFeedback: z
    .string()
    .describe('User feedback on the phone call, if any.'),
});
export type DetectSpamCallInput = z.infer<typeof DetectSpamCallInputSchema>;

const DetectSpamCallOutputSchema = z.object({
  isSpam: z
    .boolean()
    .describe('Whether the phone call is likely to be spam.'),
  spamReason: z
    .string()
    .describe('The reason why the phone call is likely to be spam.'),
});
export type DetectSpamCallOutput = z.infer<typeof DetectSpamCallOutputSchema>;

export async function detectSpamCall(
  input: DetectSpamCallInput
): Promise<DetectSpamCallOutput> {
  return detectSpamCallFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectSpamCallPrompt',
  input: {schema: DetectSpamCallInputSchema},
  output: {schema: DetectSpamCallOutputSchema},
  prompt: `You are an AI agent specializing in detecting spam calls.

You will be given a phone call transcript, caller ID, community reports, and user feedback.

Based on this information, you will determine whether the phone call is likely to be spam.

Consider the following factors:

- Whether the transcript contains keywords or phrases commonly associated with spam calls
- Whether the caller ID is associated with known spam campaigns
- Whether there are a significant number of community reports for the caller ID
- Whether the user feedback indicates that the phone call is spam

Transcript: {{{transcript}}}
Caller ID: {{{callerId}}}
Community Reports: {{{communityReports}}}
User Feedback: {{{userFeedback}}}

Set the isSpam output field to true if the phone call is likely to be spam, and false otherwise.
Provide a brief explanation in the spamReason output field.

Ensure that the output is valid JSON.
`,
});

const detectSpamCallFlow = ai.defineFlow(
  {
    name: 'detectSpamCallFlow',
    inputSchema: DetectSpamCallInputSchema,
    outputSchema: DetectSpamCallOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

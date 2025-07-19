'use server';

/**
 * @fileOverview This file defines a Genkit flow to identify unknown phone numbers using community-based reporting and generative AI.
 *
 * - identifyUnknownCaller - A function that takes a phone number as input and returns information about the caller.
 * - IdentifyUnknownCallerInput - The input type for the identifyUnknownCaller function.
 * - IdentifyUnknownCallerOutput - The return type for the identifyUnknownCaller function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IdentifyUnknownCallerInputSchema = z.object({
  phoneNumber: z
    .string()
    .describe('The phone number to identify (e.g., +14155550000).'),
});
export type IdentifyUnknownCallerInput = z.infer<typeof IdentifyUnknownCallerInputSchema>;

const IdentifyUnknownCallerOutputSchema = z.object({
  isSpam: z
    .boolean()
    .describe('Whether the phone number is likely to be a spam call.'),
  callerType: z
    .string()
    .describe(
      'The identified type of caller, such as "telemarketer", "scammer", or "legitimate business".'
    ),
  communityReportsSummary: z
    .string()
    .describe(
      'A summary of community reports associated with this phone number, indicating if it is a source of spam, scams, or legitimate calls.'
    ),
  aiValidation: z
    .string()
    .describe(
      'AI validation of the community reports, assessing the reliability of the input and providing a confidence score.'
    ),
});
export type IdentifyUnknownCallerOutput = z.infer<typeof IdentifyUnknownCallerOutputSchema>;

export async function identifyUnknownCaller(input: IdentifyUnknownCallerInput): Promise<IdentifyUnknownCallerOutput> {
  return identifyUnknownCallerFlow(input);
}

const identifyUnknownCallerPrompt = ai.definePrompt({
  name: 'identifyUnknownCallerPrompt',
  input: {schema: IdentifyUnknownCallerInputSchema},
  output: {schema: IdentifyUnknownCallerOutputSchema},
  prompt: `You are an AI assistant designed to help users identify unknown phone numbers.

  Analyze the provided phone number and information from community reports to determine if the number is likely to be a spam call, a scam, or a legitimate business.

  Phone Number: {{{phoneNumber}}}

  Based on your analysis and community feedback, provide the following information:
  - isSpam: true or false based on if it is spam or not.
  - callerType: The identified type of caller (e.g., "telemarketer", "scammer", or "legitimate business").
  - communityReportsSummary: A summary of community reports associated with this phone number, indicating if it is a source of spam, scams, or legitimate calls.
  - aiValidation: AI validation of the community reports, assessing the reliability of the input and providing a confidence score. Provide the reason for your assessment.
  \nConsider the following:
  - High volume of negative reports indicate high likelihood of spam or scam.
  - Consistent reports of similar behavior (e.g., telemarketing, phishing) increase confidence.
  - Lack of reports or conflicting reports suggest the number may be legitimate or not widely used.
  `,
});

const identifyUnknownCallerFlow = ai.defineFlow(
  {
    name: 'identifyUnknownCallerFlow',
    inputSchema: IdentifyUnknownCallerInputSchema,
    outputSchema: IdentifyUnknownCallerOutputSchema,
  },
  async input => {
    const {output} = await identifyUnknownCallerPrompt(input);
    return output!;
  }
);

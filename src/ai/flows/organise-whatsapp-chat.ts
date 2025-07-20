
'use server';

/**
 * @fileOverview An AI flow for analyzing and organizing WhatsApp chat exports.
 *
 * - organiseWhatsappChat - Analyzes a chat history and returns a structured summary.
 * - OrganiseWhatsappChatInput - The input type for the flow.
 * - OrganiseWhatsappChatOutput - The return type for the flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import {
  OrganiseWhatsappChatInputSchema,
  OrganiseWhatsappChatOutputSchema,
  type OrganiseWhatsappChatInput,
  type OrganiseWhatsappChatOutput,
} from '@/lib/types';

export async function organiseWhatsappChat(
  input: OrganiseWhatsappChatInput
): Promise<OrganiseWhatsappChatOutput> {
  return organiseWhatsappChatFlow(input);
}

const organiseWhatsappChatPrompt = ai.definePrompt({
  name: 'organiseWhatsappChatPrompt',
  input: { schema: z.object({ chatContent: z.string() }) },
  output: { schema: OrganiseWhatsappChatOutputSchema },
  prompt: `You are an expert chat analyst. Your task is to analyze the provided WhatsApp chat export and provide a structured summary.

Analyze the following chat content:
---
{{{chatContent}}}
---

Based on the content, provide the following:
1.  **summary**: A concise, neutral summary of the entire conversation.
2.  **participants**: A list of all unique participant names found in the chat.
3.  **keyTopics**: An array of the top 5 most discussed topics.
4.  **statistics**:
    *   **totalMessages**: The total number of messages.
    *   **messagesByParticipant**: An array of objects, where each object contains 'participant' (string) and 'messageCount' (number).
    *   **mediaSharedCount**: The total count of shared media items (look for patterns like '<image omitted>', '<video omitted>', '<audio omitted>', etc.).
    *   **mostActiveDay**: The date with the highest number of messages, in YYYY-MM-DD format.

Please provide the output in the specified JSON format.
`,
});

const organiseWhatsappChatFlow = ai.defineFlow(
  {
    name: 'organiseWhatsappChatFlow',
    inputSchema: OrganiseWhatsappChatInputSchema,
    outputSchema: OrganiseWhatsappChatOutputSchema,
  },
  async (input) => {
    const { chatContent, removeLinks, removeMedia, removeLocations } = input;

    // Regex to detect the start of a new message in a WhatsApp chat export.
    // Handles formats like "M/D/YY, H:MM - ..." or "MM/DD/YY, HH:MM - ..."
    const messageStartRegex = /^\d{1,2}\/\d{1,2}\/\d{2,4},\s\d{1,2}:\d{2}\s-\s/;
    
    const urlRegex = /https?:\/\/[^\s]+/g;
    const mediaRegex = /<image omitted>|<video omitted>|<audio omitted>|<sticker omitted>|<document omitted>|<GIF omitted>/g;
    const locationRegex = /📍 Live location shared|📍 Location - [^\n]+/g;

    const lines = chatContent.split('\n');
    const messages: string[] = [];
    let currentMessage = '';

    // Group lines into complete messages
    for (const line of lines) {
      if (messageStartRegex.test(line) && currentMessage !== '') {
        messages.push(currentMessage);
        currentMessage = line;
      } else {
        currentMessage += (currentMessage ? '\n' : '') + line;
      }
    }
    if (currentMessage !== '') {
      messages.push(currentMessage);
    }
    
    // Filter out entire messages if they match the criteria
    const filteredMessages = messages.filter(message => {
        if (removeLinks && urlRegex.test(message)) {
            return false;
        }
        if (removeMedia && mediaRegex.test(message)) {
            return false;
        }
        if (removeLocations && locationRegex.test(message)) {
            return false;
        }
        return true;
    });

    const cleanedContent = filteredMessages.join('\n');

    const { output } = await organiseWhatsappChatPrompt({ chatContent: cleanedContent });
    if (!output) {
      throw new Error('The AI failed to analyze the chat. The content might be in an unsupported format.');
    }
    return output;
  }
);

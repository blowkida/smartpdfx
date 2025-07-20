
'use server';

/**
 * @fileOverview A flow for downloading videos from Instagram posts.
 * - downloadInstagramVideo - A function that extracts video details from an Instagram URL.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import {
  InstagramVideoDownloaderInputSchema,
  InstagramVideoDownloaderOutputSchema,
  type InstagramVideoDownloaderInput,
  type InstagramVideoDownloaderOutput,
} from '@/lib/types';
import fetch from 'node-fetch';

export async function downloadInstagramVideo(
  input: InstagramVideoDownloaderInput
): Promise<InstagramVideoDownloaderOutput> {
  return instagramVideoDownloaderFlow(input);
}

const instagramVideoDownloaderFlow = ai.defineFlow(
  {
    name: 'instagramVideoDownloaderFlow',
    inputSchema: InstagramVideoDownloaderInputSchema,
    outputSchema: InstagramVideoDownloaderOutputSchema,
  },
  async ({ postUrl }) => {
    // Note: This approach is fragile and may break if Instagram changes its HTML structure.
    // It relies on the AI model's ability to parse HTML and find the correct video URL.
    // A more robust solution would use an official API if one were available.

    // 1. Fetch the HTML content of the Instagram post
    const response = await fetch(postUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch Instagram post. Status: ${response.status}`);
    }
    const htmlContent = await response.text();

    // 2. Use an AI prompt to find the video URL and caption from the HTML
    const llmResponse = await ai.generate({
      prompt: `You are an expert web scraper. Analyze the following HTML content of an Instagram post and extract the direct video URL and the post's caption. The video URL is often found in a <meta property="og:video" ...> tag or embedded within a JSON script tag. The caption is usually found in a meta tag as well. If you cannot find a video URL, return an empty string for the videoUrl field.

HTML Content:
---
${htmlContent}
---
`,
      output: {
        schema: z.object({
          videoUrl: z.string().url().describe("The direct URL to the video file, likely ending in .mp4"),
          caption: z.string().optional().describe("The text caption of the post."),
        }),
      },
    });

    const extractedInfo = llmResponse.output;

    if (!extractedInfo || !extractedInfo.videoUrl) {
      throw new Error("Could not find a video URL in the provided Instagram post. The post may not contain a video or the page structure might have changed.");
    }
    
    // 3. Fetch the video content and convert it to a data URI
    const videoResponse = await fetch(extractedInfo.videoUrl);
    if (!videoResponse.ok) {
        throw new Error(`Failed to download the video file from the extracted URL. Status: ${videoResponse.status}`);
    }
    const videoBuffer = await videoResponse.buffer();
    const videoDataUri = `data:video/mp4;base64,${videoBuffer.toString('base64')}`;
    
    return {
      videoUrl: extractedInfo.videoUrl,
      videoDataUri: videoDataUri,
      caption: extractedInfo.caption,
    };
  }
);

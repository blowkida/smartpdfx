
'use server';

/**
 * @fileOverview A flow for downloading videos from Instagram posts and reels.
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
    // This approach uses a well-known API endpoint to get the post data as JSON.
    // It is more reliable than scraping the full HTML page.
    const jsonUrl = `${postUrl.split('?')[0]}?__a=1&__d=dis`;

    try {
      const response = await fetch(jsonUrl, {
        headers: {
            // Instagram may block requests without a user-agent.
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });
      if (!response.ok) {
        throw new Error(`Failed to fetch Instagram post data. Status: ${response.status}`);
      }

      const data: any = await response.json();
      
      // The path to the video URL and caption can vary.
      const postData = data.items && data.items[0];
      if (!postData) {
        throw new Error("Could not find post data in the JSON response.");
      }
      
      const videoUrl = postData.video_versions?.[0]?.url;
      const caption = postData.caption?.text;

      if (!videoUrl) {
        throw new Error("Video URL not found in the post data. The post might not be a video or the structure has changed.");
      }
      
      // Fetch the video content and convert it to a data URI
      const videoResponse = await fetch(videoUrl);
      if (!videoResponse.ok) {
          throw new Error(`Failed to download the video file from the extracted URL. Status: ${videoResponse.status}`);
      }
      const videoBuffer = await videoResponse.buffer();
      const videoDataUri = `data:video/mp4;base64,${videoBuffer.toString('base64')}`;
      
      return {
        videoUrl: videoUrl,
        videoDataUri: videoDataUri,
        caption: caption,
      };

    } catch (error: any) {
        console.error('Instagram downloader error:', error);
        throw new Error(`Failed to process Instagram URL. The post may be private, deleted, or you might be rate-limited. Please try again later. Error: ${error.message}`);
    }
  }
);

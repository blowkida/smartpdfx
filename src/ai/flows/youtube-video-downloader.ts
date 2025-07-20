
'use server';

/**
 * @fileOverview A flow for downloading videos from YouTube.
 * - getYoutubeVideoInfo - Gets information about a YouTube video.
 * - downloadYoutubeVideo - Downloads a specific format of a YouTube video.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import ytdl from 'ytdl-core';
import {
  YoutubeVideoDownloaderInputSchema,
  YoutubeVideoDownloaderOutputSchema,
  type YoutubeVideoDownloaderInput,
  type YoutubeVideoDownloaderOutput,
} from '@/lib/types';
import { PassThrough } from 'stream';

// This flow is split into two parts:
// 1. Get a list of available formats for a video.
// 2. Download the video in a specific format.

export async function getYoutubeVideoInfo(
  input: YoutubeVideoDownloaderInput
): Promise<YoutubeVideoDownloaderOutput> {
  return getYoutubeVideoInfoFlow(input);
}

export async function downloadYoutubeVideo(
  input: YoutubeVideoDownloaderInput
): Promise<YoutubeVideoDownloaderOutput> {
  return downloadYoutubeVideoFlow(input);
}

const getYoutubeVideoInfoFlow = ai.defineFlow(
  {
    name: 'getYoutubeVideoInfoFlow',
    inputSchema: YoutubeVideoDownloaderInputSchema.omit({ itag: true }),
    outputSchema: YoutubeVideoDownloaderOutputSchema.omit({ videoDataUri: true }),
  },
  async ({ videoUrl }) => {
    if (!ytdl.validateURL(videoUrl)) {
      throw new Error('Invalid YouTube URL provided.');
    }
    try {
      const info = await ytdl.getInfo(videoUrl);
      const formats = info.formats
        .filter(format => format.qualityLabel && (format.hasAudio || format.hasVideo))
        .map(format => ({
          itag: format.itag,
          qualityLabel: format.qualityLabel,
          container: format.container,
          hasVideo: format.hasVideo,
          hasAudio: format.hasAudio,
          mimeType: format.mimeType,
        }))
        // sort by quality, descending
        .sort((a, b) => (b.qualityLabel && a.qualityLabel) ? parseInt(b.qualityLabel) - parseInt(a.qualityLabel) : 0);

      return {
        videoDetails: {
          title: info.videoDetails.title,
          author: info.videoDetails.author.name,
          thumbnail: info.videoDetails.thumbnails[info.videoDetails.thumbnails.length - 1].url,
        },
        formats: formats,
      };
    } catch (error: any) {
      console.error('ytdl error:', error);
      throw new Error(`Failed to get video info from YouTube. The video may be private or age-restricted. Error: ${error.message}`);
    }
  }
);


const downloadYoutubeVideoFlow = ai.defineFlow(
  {
    name: 'downloadYoutubeVideoFlow',
    inputSchema: YoutubeVideoDownloaderInputSchema,
    outputSchema: YoutubeVideoDownloaderOutputSchema.pick({ videoDataUri: true }),
  },
  async ({ videoUrl, itag }) => {
     if (!ytdl.validateURL(videoUrl)) {
      throw new Error('Invalid YouTube URL provided.');
    }
    if (!itag) {
        throw new Error('No video format selected for download.');
    }

    try {
        const videoStream = ytdl(videoUrl, { filter: format => format.itag === itag });
        const info = await ytdl.getInfo(videoUrl);
        const format = info.formats.find(f => f.itag === itag);
        const mimeType = format?.mimeType?.split(';')[0] || 'video/mp4';

        const chunks: Buffer[] = [];
        const stream = new PassThrough();
        videoStream.pipe(stream);

        for await (const chunk of stream) {
            chunks.push(chunk as Buffer);
        }

        const videoBuffer = Buffer.concat(chunks);
        const videoDataUri = `data:${mimeType};base64,${videoBuffer.toString('base64')}`;

        return {
            videoDataUri,
        };

    } catch (error: any) {
        console.error('ytdl download error:', error);
        throw new Error(`Failed to download video from YouTube. Error: ${error.message}`);
    }
});


'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Download, Loader2, RefreshCw, AlertCircle, Youtube, ListVideo, DownloadCloud } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { YoutubeVideoDownloaderInput, YoutubeVideoDownloaderOutput } from '@/lib/types';
import { getYoutubeVideoInfo, downloadYoutubeVideo } from '@/ai/flows/youtube-video-downloader';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

export default function YoutubeVideoDownloaderPage() {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [selectedItag, setSelectedItag] = useState<number | null>(null);
  const [result, setResult] = useState<Omit<YoutubeVideoDownloaderOutput, 'videoDataUri'> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleGetVideoInfo = async () => {
    if (!url) {
      toast({ title: 'URL required', description: 'Please enter a YouTube video URL.', variant: 'destructive' });
      return;
    }
    if (!url.includes('youtube.com/') && !url.includes('youtu.be/')) {
      toast({ title: 'Invalid URL', description: 'Please enter a valid YouTube video URL.', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    setResult(null);
    setError(null);
    try {
      const input: YoutubeVideoDownloaderInput = { videoUrl: url };
      const infoResult = await getYoutubeVideoInfo(input);

      if (infoResult) {
        setResult(infoResult);
      } else {
        throw new Error('Could not retrieve video information.');
      }
    } catch (e: any) {
      console.error('Get info failed:', e);
      setError(e.message || 'Something went wrong. The video may be private, age-restricted, or unavailable.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleDownload = async (itag: number, container: string | null) => {
    if (!result) return;
    
    setSelectedItag(itag);
    setIsDownloading(true);
    try {
        const input: YoutubeVideoDownloaderInput = { videoUrl: url, itag: itag };
        const downloadResult = await downloadYoutubeVideo(input);

        if (downloadResult && downloadResult.videoDataUri) {
            const a = document.createElement('a');
            a.href = downloadResult.videoDataUri;
            
            const safeTitle = result.videoDetails.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
            const fileExtension = container || 'mp4';
            a.download = `${safeTitle}.${fileExtension}`;

            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } else {
            throw new Error('Download failed to return video data.');
        }

    } catch (error: any) {
        console.error('Download failed:', error);
        toast({
            title: 'Download Failed',
            description: error.message || 'An error occurred while downloading the video.',
            variant: 'destructive',
        });
    } finally {
        setIsDownloading(false);
        setSelectedItag(null);
    }
  }

  const handleReset = () => {
    setUrl('');
    setResult(null);
    setIsLoading(false);
    setIsDownloading(false);
    setError(null);
  };

  return (
    <main className="flex-1 p-6 md:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl font-bold font-headline">YouTube Video Downloader</h1>
        <p className="text-lg text-muted-foreground mt-2">
          Enter a YouTube URL to see available download formats.
        </p>
      </header>

      <div className="max-w-4xl mx-auto">
        <Card>
          <CardContent className="p-6 space-y-6">
            {!result && (
              <div className="flex flex-col gap-4">
                <div className="flex gap-2">
                  <Input
                    type="url"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    disabled={isLoading}
                    className="text-base"
                  />
                  <Button onClick={handleGetVideoInfo} disabled={isLoading || !url} className="px-6">
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Fetching...
                      </>
                    ) : 'Get Info'}
                  </Button>
                </div>
                
                {error && (
                   <Alert variant="destructive">
                     <AlertCircle className="h-4 w-4" />
                     <AlertTitle>Error Fetching Video</AlertTitle>
                     <AlertDescription>
                       {error}
                     </AlertDescription>
                   </Alert>
                )}
                
                {!error && (
                    <Alert variant="default">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Usage Notice</AlertTitle>
                      <AlertDescription>
                        This tool should be used for personal and fair use purposes only. Please respect copyright laws.
                      </AlertDescription>
                    </Alert>
                )}
              </div>
            )}
            
            {isLoading && !result && (
                 <div className="text-center p-8">
                    <Loader2 className="mx-auto h-12 w-12 text-primary animate-spin" />
                    <p className="mt-4 font-semibold">Analyzing URL and fetching video info...</p>
                    <p className="text-sm text-muted-foreground">This may take a moment.</p>
                </div>
            )}

            {result && (
              <div className="flex flex-col gap-6">
                <Card>
                    <CardHeader className="flex flex-col md:flex-row items-center gap-6 space-y-0">
                         <div className="w-full md:w-1/3 flex-shrink-0">
                           <Image
                            src={result.videoDetails.thumbnail}
                            alt={`Thumbnail for ${result.videoDetails.title}`}
                            width={320}
                            height={180}
                            className="rounded-lg object-cover"
                           />
                         </div>
                         <div className="flex-1">
                            <CardTitle className="text-xl mb-2">{result.videoDetails.title}</CardTitle>
                            <CardDescription>by {result.videoDetails.author}</CardDescription>
                         </div>
                    </CardHeader>
                    <CardContent>
                        <h3 className="font-semibold mb-4 flex items-center gap-2"><ListVideo className="w-5 h-5" /> Available Formats</h3>
                        <div className="border rounded-lg overflow-hidden">
                           <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Quality</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead className="text-right">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {result.formats.map((format) => (
                                    <TableRow key={format.itag}>
                                        <TableCell>
                                            <Badge variant={format.hasVideo && format.hasAudio ? 'default' : 'secondary'}>
                                                {format.qualityLabel || 'Audio'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                          {format.hasVideo && 'Video'}
                                          {format.hasVideo && format.hasAudio && ' + '}
                                          {format.hasAudio && 'Audio'}
                                          {' '}(.{format.container})
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button 
                                              size="sm" 
                                              onClick={() => handleDownload(format.itag, format.container)}
                                              disabled={isDownloading}
                                            >
                                               {isDownloading && selectedItag === format.itag ? (
                                                 <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                               ) : (
                                                 <DownloadCloud className="mr-2 h-4 w-4" />
                                               )}
                                               Download
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                           </Table>
                        </div>
                    </CardContent>
                </Card>

                <div className="flex justify-center gap-4">
                  <Button size="lg" variant="outline" onClick={handleReset}>
                    <RefreshCw className="mr-2" />
                    Download Another Video
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

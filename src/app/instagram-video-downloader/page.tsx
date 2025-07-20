
'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Download, Loader2, RefreshCw, Link as LinkIcon, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { InstagramVideoDownloaderInput, InstagramVideoDownloaderOutput } from '@/lib/types';
import { downloadInstagramVideo } from '@/ai/flows/instagram-video-downloader';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

export default function InstagramVideoDownloaderPage() {
  const [url, setUrl] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
  const [result, setResult] = useState<InstagramVideoDownloaderOutput | null>(null);
  const { toast } = useToast();

  const handleDownload = async () => {
    if (!url) {
      toast({ title: 'URL required', description: 'Please enter an Instagram post or Reel URL.', variant: 'destructive' });
      return;
    }
    // Very basic URL validation
    if (!url.includes('instagram.com/')) {
        toast({ title: 'Invalid URL', description: 'Please enter a valid Instagram post or Reel URL.', variant: 'destructive' });
        return;
    }

    setIsDownloading(true);
    setResult(null);
    try {
      const input: InstagramVideoDownloaderInput = { postUrl: url };
      const downloadResult = await downloadInstagramVideo(input);

      if (downloadResult && downloadResult.videoDataUri) {
        setResult(downloadResult);
      } else {
        throw new Error('The downloader returned no video data. Please check the URL.');
      }
    } catch (error: any) {
      console.error('Download failed:', error);
      toast({
        title: 'An Error Occurred',
        description: error.message || 'Something went wrong. The post may be private, not contain a video, or you may be rate-limited.',
        variant: 'destructive',
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleFileDownload = () => {
    if (result) {
        const a = document.createElement('a');
        a.href = result.videoDataUri;
        a.download = 'instagram-video.mp4';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }
  }

  const handleReset = () => {
    setUrl('');
    setResult(null);
    setIsDownloading(false);
  };

  return (
    <main className="flex-1 p-6 md:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl font-bold font-headline">Instagram Video Downloader</h1>
        <p className="text-lg text-muted-foreground mt-2">
          Enter the URL of an Instagram post or Reel to download the video.
        </p>
      </header>

      <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="p-6 space-y-6">
            {!result && (
              <div className="flex flex-col gap-4">
                <div className="flex gap-2">
                    <Input
                      type="url"
                      placeholder="https://www.instagram.com/p/C..."
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      disabled={isDownloading}
                      className="text-base"
                    />
                    <Button onClick={handleDownload} disabled={isDownloading || !url} className="px-6">
                      {isDownloading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Fetching...
                        </>
                      ) : (
                        'Download'
                      )}
                    </Button>
                </div>
                 <Alert variant="default" className="mt-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Usage Notice</AlertTitle>
                    <AlertDescription>
                        This tool should be used for personal purposes only. Downloading content may violate Instagram's terms of service. Works best with public video posts and Reels.
                    </AlertDescription>
                </Alert>
              </div>
            )}

            {isDownloading && !result && (
                 <div className="text-center p-8">
                    <Loader2 className="mx-auto h-12 w-12 text-primary animate-spin" />
                    <p className="mt-4 font-semibold">Analyzing URL and fetching video...</p>
                    <p className="text-sm text-muted-foreground">This may take a moment.</p>
                </div>
            )}

            {result && (
              <div className="flex flex-col items-center gap-6">
                <div className="w-full max-w-md rounded-lg overflow-hidden border shadow-lg">
                    <video controls src={result.videoDataUri} className="w-full h-auto" />
                </div>

                {result.caption && (
                    <Card className="w-full max-w-md">
                        <CardHeader>
                            <CardTitle className="text-lg">Caption</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">{result.caption}</p>
                        </CardContent>
                    </Card>
                )}

                <div className="flex gap-4">
                  <Button size="lg" onClick={handleFileDownload}>
                    <Download className="mr-2" />
                    Save Video
                  </Button>
                  <Button size="lg" variant="outline" onClick={handleReset}>
                    <RefreshCw className="mr-2" />
                    Download Another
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

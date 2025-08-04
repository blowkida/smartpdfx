
"use client";

import { useState } from 'react';
import Image from "next/image";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UploadCloud, FileDown, Loader2, RefreshCw, Wand2, ArrowRight } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import type { EnhancePhotoInput, EnhancePhotoOutput } from '@/lib/types';
import { enhancePhoto } from '@/ai/flows/enhance-photo';
import { AllTools } from '@/components/all-tools';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

interface UploadedFile {
  file: File;
  preview: string;
}


const ToolDescription = () => (
    <div className="max-w-4xl mx-auto my-12 text-center">
        <Card className="p-6 md:p-8">
            <CardTitle className="text-2xl font-bold mb-4">AI Photo Enhancer</CardTitle>
            <CardContent className="space-y-4 text-muted-foreground">
                <p>
                    Transform your photos from good to great with our one-click AI Photo Enhancer. This powerful tool analyzes your image and automatically adjusts lighting, color balance, and sharpness to create a professional-quality result. It's perfect for improving everyday snapshots, social media profile pictures, or product photos without needing complex editing software.
                </p>
                <p>
                    <strong>How to Use:</strong> Simply upload your photo, and our AI will get to work. You'll see a clear before-and-after comparison of your image. If you like the result, you can download the high-resolution enhanced version instantly. It's that easy!
                </p>
                <p className="text-sm">
                    This free service is made possible by user support. A <Link href="#" className="text-primary font-bold hover:underline">Donation of just ₹1</Link> helps us maintain and improve these tools for everyone.
                </p>
            </CardContent>
        </Card>
    </div>
);


const FAQ = () => (
    <div className="max-w-4xl mx-auto mt-12">
        <h2 className="text-2xl font-bold text-center mb-6">Frequently Asked Questions</h2>
        <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
                <AccordionTrigger>What kind of enhancements does the AI perform?</AccordionTrigger>
                <AccordionContent>
                    Our AI model performs several adjustments to improve your photo. This includes correcting brightness and contrast, improving color saturation and vibrance, increasing sharpness and detail, and applying subtle skin smoothing to reduce minor blemishes while maintaining a natural look.
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
                <AccordionTrigger>Will the tool make my photo look unnatural or "fake"?</AccordionTrigger>
                <AccordionContent>
                    We've designed our AI to aim for natural-looking enhancements. The goal is to make your photo look like it was taken by a professional photographer, not to create an overly filtered or artificial image.
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
                <AccordionTrigger>Are my photos safe and private?</AccordionTrigger>
                <AccordionContent>
                    Yes, your privacy is our top priority. Your images are uploaded securely, processed by our AI, and then permanently deleted from our servers one hour after processing is complete. We do not view, share, or use your photos for any other purpose.
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    </div>
);


export default function PhotoEnhancerPage() {
  const [file, setFile] = useState<UploadedFile | null>(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [result, setResult] = useState<EnhancePhotoOutput | null>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const selectedFile = event.target.files[0];
      if (selectedFile.type.startsWith('image/')) {
        setFile({
          file: selectedFile,
          preview: URL.createObjectURL(selectedFile),
        });
        setResult(null);
      } else {
        toast({ title: "Invalid file type", description: "Please select an image file.", variant: "destructive" });
      }
    }
  };

  const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleEnhance = async () => {
    if (!file) {
      toast({ title: "No file selected", description: "Please select an image to enhance.", variant: "destructive" });
      return;
    }
    setIsEnhancing(true);
    setResult(null);
    try {
      const photoUri = await fileToDataUri(file.file);
      const input: EnhancePhotoInput = { photoUri };

      const enhanceResult = await enhancePhoto(input);

      if (enhanceResult) {
        setResult(enhanceResult);
      } else {
        throw new Error("Photo enhancement process returned no data.");
      }
    } catch (error: any) {
      console.error("Enhancement failed:", error);
      toast({
        title: "An Error Occurred",
        description: error.message || "Something went wrong while enhancing the photo. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleDownload = () => {
    if (result && file) {
      const originalFilename = file.file.name.substring(0, file.file.name.lastIndexOf('.'));
      const newFilename = `${originalFilename}-enhanced.png`;

      const a = document.createElement('a');
      a.href = result.enhancedPhotoUri;
      a.download = newFilename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const handleReset = () => {
    setFile(null);
    setResult(null);
    setIsEnhancing(false);
  };

  return (
    <>
    <main className="flex-1 p-6 md:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl font-bold font-headline">AI Photo Enhancer</h1>
        <p className="text-lg text-muted-foreground mt-2">
          Improve your photos with one click.
        </p>
      </header>
      
      <div className="max-w-6xl mx-auto">
        <Card>
          <CardContent className="p-6">
            {!file && (
              <div 
                className="border-2 border-dashed border-primary/50 rounded-lg p-12 text-center cursor-pointer hover:bg-muted transition-colors"
                onClick={() => document.getElementById('file-upload')?.click()}
              >
                <UploadCloud className="mx-auto h-12 w-12 text-primary" />
                <p className="mt-4 font-semibold text-primary">Drag & drop a photo here, or click to select a file</p>
                <p className="text-sm text-muted-foreground mt-1">Supports JPG, PNG, WEBP</p>
                <Input 
                  id="file-upload"
                  type="file" 
                  className="hidden" 
                  accept="image/*"
                  onChange={handleFileChange}
                />
              </div>
            )}

            {file && !result && (
              <div className="flex flex-col items-center gap-6">
                <div className="relative w-full max-w-md border rounded-lg overflow-hidden shadow-md">
                   <Image src={file.preview} alt="Original preview" width={600} height={400} className="w-full h-auto object-contain" />
                </div>
                <Button 
                  size="lg" 
                  onClick={handleEnhance}
                  disabled={isEnhancing}
                >
                  {isEnhancing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Enhancing...
                    </>
                   ) : <><Wand2 className="mr-2"/>Enhance Photo</>}
                </Button>
              </div>
            )}

            {result && file && (
                <div className="flex flex-col items-center gap-6">
                  <div className="w-full grid md:grid-cols-3 gap-6 items-center">
                      <div className="flex flex-col items-center gap-2">
                          <h3 className="text-lg font-semibold">Before</h3>
                          <div className="relative w-full max-w-xs border rounded-lg overflow-hidden shadow-md">
                              <Image src={file.preview} alt="Original" width={400} height={300} className="w-full h-auto object-contain" />
                          </div>
                      </div>

                      <ArrowRight className="h-8 w-8 text-primary hidden md:block mx-auto" />

                      <div className="flex flex-col items-center gap-2">
                          <h3 className="text-lg font-semibold">After</h3>
                          <div className="relative w-full max-w-xs border rounded-lg overflow-hidden shadow-md">
                              <Image src={result.enhancedPhotoUri} alt="Enhanced preview" width={400} height={300} className="w-full h-auto object-contain" />
                          </div>
                      </div>
                  </div>

                  <div className="mt-6 text-center space-x-4">
                      <Button size="lg" onClick={handleDownload}>
                          <FileDown className="mr-2" />
                          Download
                      </Button>
                      <Button size="lg" variant="outline" onClick={handleReset}>
                          <RefreshCw className="mr-2" />
                          Enhance Another
                      </Button>
                  </div>
                </div>
            )}
          </CardContent>
        </Card>
      </div>
       <ToolDescription />
       <FAQ />
    </main>
    <AllTools />
    </>
  );
}

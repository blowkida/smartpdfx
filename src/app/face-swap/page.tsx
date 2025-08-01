
"use client";

import { useState } from 'react';
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UploadCloud, FileDown, Loader2, RefreshCw, Wand2, ArrowRight } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import type { SwapFaceInput, SwapFaceOutput } from '@/lib/types';
import { swapFace } from '@/ai/flows/swap-face';
import { AllTools } from '@/components/all-tools';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

export const dynamic = 'force-dynamic';

interface UploadedFile {
  file: File;
  preview: string;
}

const FAQ = () => (
    <div className="max-w-4xl mx-auto mt-12">
        <h2 className="text-2xl font-bold text-center mb-6">Frequently Asked Questions</h2>
        <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
                <AccordionTrigger>How does AI Face Swap work?</AccordionTrigger>
                <AccordionContent>
                    Our tool uses a generative AI model. You provide a 'source' image with the face you want to use, and a 'target' image where you want to place that face. The AI identifies the face in the source image and intelligently blends it onto the main subject of the target image, matching lighting, skin tone, and perspective.
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
                <AccordionTrigger>Are my photos stored on your servers?</AccordionTrigger>
                <AccordionContent>
                    No, your privacy is extremely important. Your images are uploaded for processing and are immediately deleted from our servers after the face swap is complete. We do not store or share your photos.
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
                <AccordionTrigger>What kind of images work best for face swapping?</AccordionTrigger>
                <AccordionContent>
                    For the best results, use clear, high-quality images where the faces are well-lit and looking towards the camera. The AI works best when the angle and lighting of the source face are similar to the target image. Blurry or low-resolution images may produce less accurate results.
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    </div>
);


export default function FaceSwapPage() {
  const [sourceFile, setSourceFile] = useState<UploadedFile | null>(null);
  const [targetFile, setTargetFile] = useState<UploadedFile | null>(null);
  const [isSwapping, setIsSwapping] = useState(false);
  const [result, setResult] = useState<SwapFaceOutput | null>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, type: 'source' | 'target') => {
    if (event.target.files && event.target.files[0]) {
      const selectedFile = event.target.files[0];
      if (selectedFile.type.startsWith('image/')) {
        const fileData = {
          file: selectedFile,
          preview: URL.createObjectURL(selectedFile),
        };
        if (type === 'source') {
          setSourceFile(fileData);
        } else {
          setTargetFile(fileData);
        }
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

  const handleSwap = async () => {
    if (!sourceFile || !targetFile) {
      toast({ title: "Missing images", description: "Please provide both a source face and a target image.", variant: "destructive" });
      return;
    }
    setIsSwapping(true);
    setResult(null);
    try {
      const sourceImageUri = await fileToDataUri(sourceFile.file);
      const targetImageUri = await fileToDataUri(targetFile.file);
      const input: SwapFaceInput = { sourceImageUri, targetImageUri };

      const swapResult = await swapFace(input);

      if (swapResult) {
        setResult(swapResult);
      } else {
        throw new Error("Face swapping process returned no data.");
      }
    } catch (error: any) {
      console.error("Swapping failed:", error);
      toast({
        title: "An Error Occurred",
        description: error.message || "Something went wrong while swapping faces. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSwapping(false);
    }
  };

  const handleDownload = () => {
    if (result && targetFile) {
      const originalFilename = targetFile.file.name.substring(0, targetFile.file.name.lastIndexOf('.'));
      const newFilename = `${originalFilename}-swapped.png`;

      const a = document.createElement('a');
      a.href = result.swappedImageUri;
      a.download = newFilename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const handleReset = () => {
    setSourceFile(null);
    setTargetFile(null);
    setResult(null);
    setIsSwapping(false);
  };
  
  const UploadBox = ({ id, label, file, onChange }: { id: string, label: string, file: UploadedFile | null, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }) => (
    <div className="w-full flex flex-col items-center gap-2">
      <h3 className="font-semibold text-lg">{label}</h3>
      <Card
        className="w-full h-48 border-2 border-dashed border-primary/50 flex items-center justify-center text-center cursor-pointer hover:bg-muted transition-colors relative overflow-hidden"
        onClick={() => document.getElementById(id)?.click()}
      >
        {file ? (
          <Image src={file.preview} alt={`${label} preview`} layout="fill" objectFit="contain" />
        ) : (
          <div>
            <UploadCloud className="mx-auto h-8 w-8 text-primary" />
            <p className="mt-2 text-sm font-semibold text-primary">Click to upload</p>
          </div>
        )}
      </Card>
      <Input
        id={id}
        type="file"
        className="hidden"
        accept="image/*"
        onChange={onChange}
      />
    </div>
  );

  return (
    <>
    <main className="flex-1 p-6 md:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl font-bold font-headline">AI Face Swap</h1>
        <p className="text-lg text-muted-foreground mt-2">
          Swap any face onto any photo, seamlessly.
        </p>
      </header>
      
      <div className="max-w-6xl mx-auto">
        <Card>
          <CardContent className="p-6">
            {!result && (
              <div className='flex flex-col items-center gap-8'>
                <div className="w-full grid md:grid-cols-2 gap-8 items-start">
                    <UploadBox id="source-upload" label="Source Face" file={sourceFile} onChange={(e) => handleFileChange(e, 'source')} />
                    <UploadBox id="target-upload" label="Target Image" file={targetFile} onChange={(e) => handleFileChange(e, 'target')} />
                </div>
                <Button 
                  size="lg" 
                  onClick={handleSwap}
                  disabled={isSwapping || !sourceFile || !targetFile}
                >
                  {isSwapping ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Swapping Faces...
                    </>
                   ) : <><Wand2 className="mr-2"/>Swap Now</>}
                </Button>
              </div>
            )}

            {result && sourceFile && targetFile && (
                <div className="flex flex-col items-center gap-6">
                  <div className="w-full grid md:grid-cols-3 gap-6 items-center">
                      <div className="flex flex-col items-center gap-2">
                          <h3 className="text-lg font-semibold">Source + Target</h3>
                          <div className="relative w-full max-w-xs border rounded-lg overflow-hidden shadow-md">
                              <Image src={targetFile.preview} alt="Target" width={400} height={300} className="w-full h-auto object-contain" />
                          </div>
                      </div>

                      <ArrowRight className="h-8 w-8 text-primary hidden md:block mx-auto" />

                      <div className="flex flex-col items-center gap-2">
                          <h3 className="text-lg font-semibold">Result</h3>
                          <div className="relative w-full max-w-xs border rounded-lg overflow-hidden shadow-md">
                              <Image src={result.swappedImageUri} alt="Swapped preview" width={400} height={300} className="w-full h-auto object-contain" />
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
                          Swap Another
                      </Button>
                  </div>
                </div>
            )}
          </CardContent>
        </Card>
      </div>
      <FAQ />
    </main>
    <AllTools />
    </>
  );
}

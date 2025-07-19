
"use client";

import { useState } from 'react';
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UploadCloud, FileDown, Loader2, RefreshCw, Wand2 } from "lucide-react";
import { removeBackground } from '@/ai/flows/remove-background';
import { useToast } from '@/hooks/use-toast';
import type { RemoveBackgroundInput, RemoveBackgroundOutput } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export const dynamic = 'force-dynamic';

interface UploadedFile {
  file: File;
  preview: string;
}

export default function RemoveBackgroundPage() {
  const [file, setFile] = useState<UploadedFile | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<RemoveBackgroundOutput | null>(null);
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

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      const droppedFile = event.dataTransfer.files[0];
      if (droppedFile.type.startsWith('image/')) {
        setFile({
          file: droppedFile,
          preview: URL.createObjectURL(droppedFile),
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

  const handleProcess = async () => {
    if (!file) {
        toast({ title: "No file selected", description: "Please select an image to process.", variant: "destructive" });
        return;
    }
    setIsProcessing(true);
    setResult(null);
    try {
      const imageUri = await fileToDataUri(file.file);
      const input: RemoveBackgroundInput = { imageUri };
      
      const processResult = await removeBackground(input);
      
      if (processResult && processResult.imageUri) {
        setResult(processResult);
      } else {
        throw new Error("Background removal returned no data.");
      }
    } catch (error) {
      console.error("Processing failed:", error);
      toast({
        title: "Processing Failed",
        description: "Something went wrong while removing the background. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };
  
  const handleDownload = () => {
    if (result && file) {
      const originalFilename = file.file.name.substring(0, file.file.name.lastIndexOf('.'));
      const newFilename = `${originalFilename}-no-bg.png`;
      
      const a = document.createElement('a');
      a.href = result.imageUri;
      a.download = newFilename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const handleReset = () => {
    setFile(null);
    setResult(null);
    setIsProcessing(false);
  };

  return (
    <main className="flex-1 p-6 md:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl font-bold font-headline">Background Remover</h1>
        <p className="text-lg text-muted-foreground mt-2">
          Automatically erase the background from any image.
        </p>
      </header>
      
      <div className="max-w-6xl mx-auto">
        <Card>
          <CardContent className="p-6">
            {!file && (
              <div 
                className="border-2 border-dashed border-primary/50 rounded-lg p-12 text-center cursor-pointer hover:bg-muted transition-colors"
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => document.getElementById('file-upload')?.click()}
              >
                <UploadCloud className="mx-auto h-12 w-12 text-primary" />
                <p className="mt-4 font-semibold text-primary">Drag & drop an image here, or click to select a file</p>
                <p className="text-sm text-muted-foreground mt-1">Supports JPG, PNG, WEBP, etc.</p>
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
                  onClick={handleProcess}
                  disabled={isProcessing}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Removing Background...
                    </>
                   ) : (
                    <>
                      <Wand2 className="mr-2 h-4 w-4" />
                      Remove Background
                    </>
                   )}
                </Button>
              </div>
            )}

            {result && file && (
              <div className="flex flex-col items-center gap-6">
                <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                  <div className="flex flex-col items-center gap-2">
                    <h3 className="text-lg font-semibold">Original</h3>
                    <div className="relative w-full max-w-xs border rounded-lg overflow-hidden shadow-md">
                       <Image src={file.preview} alt="Original preview" width={400} height={300} className="w-full h-auto object-contain" />
                    </div>
                  </div>

                  <div className="flex flex-col items-center gap-2">
                    <h3 className="text-lg font-semibold">Background Removed</h3>
                     <div className="relative w-full max-w-xs border rounded-lg overflow-hidden shadow-md" style={{ background: "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' width='32' height='32' fill='none'%3e%3cpath d='M0 0H16V16H0V0Z' fill='%23f0f0f0'/%3e%3cpath d='M16 16H32V32H16V16Z' fill='%23f0f0f0'/%3e%3cpath d='M0 16H16V32H0V16Z' fill='white'/%3e%3cpath d='M16 0H32V16H16V0Z' fill='white'/%3e%3c/svg%3e\") repeat" }}>
                      <Image src={result.imageUri} alt="Background removed preview" width={400} height={300} className="w-full h-auto object-contain" />
                    </div>
                  </div>
                </div>

                <div className="mt-8 text-center space-x-4">
                    <Button size="lg" onClick={handleDownload}>
                      <FileDown className="mr-2" />
                      Download (PNG)
                    </Button>
                    <Button size="lg" variant="outline" onClick={handleReset}>
                      <RefreshCw className="mr-2" />
                      Process Another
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

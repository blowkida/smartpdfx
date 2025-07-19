
"use client";

import { useState } from 'react';
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UploadCloud, FileDown, Loader2, ArrowRight, RefreshCw, ShieldCheck } from "lucide-react";
import { maskAadhar } from '@/ai/flows/mask-aadhar';
import { useToast } from '@/hooks/use-toast';
import type { MaskAadharInput, MaskAadharOutput } from '@/lib/types';

export const dynamic = 'force-dynamic';

interface UploadedFile {
  file: File;
  preview: string;
}

export default function MaskAadharPage() {
  const [file, setFile] = useState<UploadedFile | null>(null);
  const [isMasking, setIsMasking] = useState(false);
  const [result, setResult] = useState<MaskAadharOutput | null>(null);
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

  const handleMask = async () => {
    if (!file) {
        toast({ title: "No file selected", description: "Please select an image to mask.", variant: "destructive" });
        return;
    }
    setIsMasking(true);
    setResult(null);
    try {
      const imageUri = await fileToDataUri(file.file);
      const input: MaskAadharInput = { imageUri };
      
      const maskResult = await maskAadhar(input);
      
      if (maskResult && maskResult.maskedImageUri) {
        setResult(maskResult);
      } else {
        throw new Error("Masking returned no data.");
      }
    } catch (error) {
      console.error("Masking failed:", error);
      toast({
        title: "Masking Failed",
        description: "Could not detect an Aadhar number. Please try a clearer image.",
        variant: "destructive"
      });
    } finally {
      setIsMasking(false);
    }
  };
  
  const handleDownload = () => {
    if (result && file) {
      const originalFilename = file.file.name.substring(0, file.file.name.lastIndexOf('.'));
      const extension = file.file.name.substring(file.file.name.lastIndexOf('.') + 1);
      const newFilename = `${originalFilename}-masked.${extension}`;
      
      const a = document.createElement('a');
      a.href = result.maskedImageUri;
      a.download = newFilename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const handleReset = () => {
    setFile(null);
    setResult(null);
    setIsMasking(false);
  };

  return (
    <main className="flex-1 p-6 md:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl font-bold font-headline">Masked Aadhar</h1>
        <p className="text-lg text-muted-foreground mt-2">
          Protect your privacy by masking the number on your Aadhar card.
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
                <p className="mt-4 font-semibold text-primary">Drag & drop your Aadhar image here, or click to select</p>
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
                   <Image src={file.preview} alt="Original Aadhar preview" width={600} height={400} className="w-full h-auto object-contain" />
                </div>
                 <div className="text-center">
                    <p className="font-semibold">{file.file.name}</p>
                </div>
                <Button 
                  size="lg" 
                  onClick={handleMask}
                  disabled={isMasking}
                >
                  {isMasking ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Analyzing & Masking...
                    </>
                   ) : <><ShieldCheck className="mr-2"/> Mask Aadhar Number</>}
                </Button>
              </div>
            )}

            {result && file && (
              <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                <div className="flex flex-col items-center gap-2">
                  <h3 className="text-lg font-semibold">Original</h3>
                  <div className="relative w-full max-w-xs border rounded-lg overflow-hidden shadow-md">
                     <Image src={file.preview} alt="Original preview" width={400} height={300} className="w-full h-auto object-contain" />
                  </div>
                </div>

                <div className="flex flex-col items-center gap-4 my-8 md:my-0">
                    <ArrowRight className="h-8 w-8 text-primary" />
                </div>

                <div className="flex flex-col items-center gap-2">
                  <h3 className="text-lg font-semibold">Masked</h3>
                   <div className="relative w-full max-w-xs border rounded-lg overflow-hidden shadow-md">
                    <Image src={result.maskedImageUri} alt="Masked preview" width={400} height={300} className="w-full h-auto object-contain" />
                  </div>
                </div>
              </div>
            )}

            {result && (
              <div className="mt-8 text-center space-x-4">
                  <Button size="lg" onClick={handleDownload}>
                    <FileDown className="mr-2" />
                    Download Masked Image
                  </Button>
                  <Button size="lg" variant="outline" onClick={handleReset}>
                    <RefreshCw className="mr-2" />
                    Mask Another
                  </Button>
               </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

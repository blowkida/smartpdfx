
"use client";

import { useState } from 'react';
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UploadCloud, FileDown, Loader2, ArrowRight, RefreshCw, ShieldCheck, FileType } from "lucide-react";
import { maskAadhar } from '@/ai/flows/mask-aadhar';
import { maskAadharInPdf } from '@/ai/flows/mask-aadhar-in-pdf';
import { useToast } from '@/hooks/use-toast';
import type { MaskAadharInput, MaskAadharOutput } from '@/lib/types';
import type { MaskAadharInPdfInput, MaskAadharInPdfOutput } from '@/lib/types';


export const dynamic = 'force-dynamic';

interface UploadedFile {
  file: File;
  preview: string; // Data URI for images, or a placeholder for PDFs
  isPdf: boolean;
}

export default function MaskAadharPage() {
  const [file, setFile] = useState<UploadedFile | null>(null);
  const [isMasking, setIsMasking] = useState(false);
  const [result, setResult] = useState<MaskAadharOutput | MaskAadharInPdfOutput | null>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const selectedFile = event.target.files[0];
      processFile(selectedFile);
    }
  };
  
  const processFile = (selectedFile: File) => {
    const isImage = selectedFile.type.startsWith('image/');
    const isPdf = selectedFile.type === 'application/pdf';

    if (isImage) {
      setFile({
        file: selectedFile,
        preview: URL.createObjectURL(selectedFile),
        isPdf: false
      });
      setResult(null);
    } else if (isPdf) {
       setFile({
        file: selectedFile,
        preview: '', // No preview for PDF
        isPdf: true
      });
      setResult(null);
    } else {
      toast({ title: "Invalid file type", description: "Please select an image or PDF file.", variant: "destructive" });
    }
  }


  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      const droppedFile = event.dataTransfer.files[0];
      processFile(droppedFile);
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
        toast({ title: "No file selected", description: "Please select an image or PDF to mask.", variant: "destructive" });
        return;
    }
    setIsMasking(true);
    setResult(null);
    try {
      const fileUri = await fileToDataUri(file.file);
      
      let maskResult;
      if (file.isPdf) {
          const input: MaskAadharInPdfInput = { pdfUri: fileUri };
          maskResult = await maskAadharInPdf(input);
      } else {
          const input: MaskAadharInput = { imageUri: fileUri };
          maskResult = await maskAadhar(input);
      }
      
      if (maskResult && ('maskedImageUri' in maskResult || 'maskedPdfUri' in maskResult)) {
        setResult(maskResult);
      } else {
        throw new Error("Masking returned no data.");
      }
    } catch (error) {
      console.error("Masking failed:", error);
      toast({
        title: "Masking Failed",
        description: "Could not detect an Aadhar number. Please try a clearer image or a different file.",
        variant: "destructive"
      });
    } finally {
      setIsMasking(false);
    }
  };
  
  const handleDownload = () => {
    if (result && file) {
      const originalFilename = file.file.name.substring(0, file.file.name.lastIndexOf('.'));
      
      let downloadUrl;
      let extension;

      if ('maskedPdfUri' in result) {
          downloadUrl = result.maskedPdfUri;
          extension = 'pdf';
      } else if ('maskedImageUri' in result) {
          downloadUrl = result.maskedImageUri;
          extension = file.file.name.substring(file.file.name.lastIndexOf('.') + 1);
      } else {
          return;
      }

      const newFilename = `${originalFilename}-masked.${extension}`;
      
      const a = document.createElement('a');
      a.href = downloadUrl;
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
  
  const renderFilePreview = (file: UploadedFile, className: string) => {
      if (file.isPdf) {
          return (
              <div className={`flex flex-col items-center justify-center bg-muted/50 border rounded-lg ${className}`}>
                  <FileType className="w-16 h-16 text-primary" />
                  <p className="mt-2 text-sm font-semibold text-muted-foreground">{file.file.name}</p>
              </div>
          )
      }
      return (
         <div className={`relative border rounded-lg overflow-hidden shadow-md ${className}`}>
           <Image src={file.preview} alt="Original Aadhar preview" layout="fill" objectFit="contain" />
        </div>
      )
  }
  
  const renderResultPreview = (result: MaskAadharOutput | MaskAadharInPdfOutput, className: string) => {
      if ('maskedPdfUri' in result) {
           return (
              <div className={`flex flex-col items-center justify-center bg-muted/50 border rounded-lg ${className}`}>
                  <FileType className="w-16 h-16 text-green-600" />
                  <p className="mt-2 text-sm font-semibold text-muted-foreground">Masked PDF</p>
              </div>
          )
      }
      
      if ('maskedImageUri' in result) {
           return (
             <div className={`relative border rounded-lg overflow-hidden shadow-md ${className}`}>
                <Image src={result.maskedImageUri} alt="Masked preview" layout="fill" objectFit="contain" />
            </div>
           )
      }
      return null;
  }

  return (
    <main className="flex-1 p-6 md:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl font-bold font-headline">Masked Aadhar</h1>
        <p className="text-lg text-muted-foreground mt-2">
          Protect your privacy by masking the number on your Aadhar card image or PDF.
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
                <p className="mt-4 font-semibold text-primary">Drag & drop your Aadhar image or PDF here</p>
                <p className="text-sm text-muted-foreground mt-1">Supports JPG, PNG, WEBP, PDF</p>
                <Input 
                  id="file-upload"
                  type="file" 
                  className="hidden" 
                  accept="image/*,application/pdf"
                  onChange={handleFileChange}
                />
              </div>
            )}

            {file && !result && (
              <div className="flex flex-col items-center gap-6">
                {renderFilePreview(file, "w-full max-w-md h-64")}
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
                  {renderFilePreview(file, "w-full max-w-xs h-64")}
                </div>

                <div className="flex flex-col items-center gap-4 my-8 md:my-0">
                    <ArrowRight className="h-8 w-8 text-primary" />
                </div>

                <div className="flex flex-col items-center gap-2">
                  <h3 className="text-lg font-semibold">Masked</h3>
                   {renderResultPreview(result, "w-full max-w-xs h-64")}
                </div>
              </div>
            )}

            {result && (
              <div className="mt-8 text-center space-x-4">
                  <Button size="lg" onClick={handleDownload}>
                    <FileDown className="mr-2" />
                    Download Masked File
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

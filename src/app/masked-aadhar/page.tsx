
"use client";

import { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UploadCloud, FileDown, Loader2, RefreshCw, ShieldCheck, FileType, CheckCircle } from "lucide-react";
import { maskAadharInPdf } from '@/ai/flows/mask-aadhar-in-pdf';
import { useToast } from '@/hooks/use-toast';
import type { MaskAadharInPdfInput, MaskAadharInPdfOutput } from '@/lib/types';


export const dynamic = 'force-dynamic';

interface UploadedFile {
  file: File;
}

export default function MaskAadharPage() {
  const [file, setFile] = useState<UploadedFile | null>(null);
  const [isMasking, setIsMasking] = useState(false);
  const [result, setResult] = useState<MaskAadharInPdfOutput | null>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const selectedFile = event.target.files[0];
      processFile(selectedFile);
    }
  };
  
  const processFile = (selectedFile: File) => {
    if (selectedFile.type === 'application/pdf') {
       setFile({ file: selectedFile });
       setResult(null);
    } else {
      toast({ title: "Invalid file type", description: "Please select a PDF file.", variant: "destructive" });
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
        toast({ title: "No file selected", description: "Please select a PDF to mask.", variant: "destructive" });
        return;
    }
    setIsMasking(true);
    setResult(null);
    try {
      const fileUri = await fileToDataUri(file.file);
      
      const input: MaskAadharInPdfInput = { pdfUri: fileUri };
      const maskResult = await maskAadharInPdf(input);
      
      if (maskResult && maskResult.maskedPdfUri) {
        setResult(maskResult);
      } else {
        throw new Error("Masking returned no data or an invalid URI.");
      }
    } catch (error: any) {
      console.error("Masking failed:", error);
      toast({
        title: "Masking Failed",
        description: error.message || "Could not detect an Aadhar number. Please try a different file.",
        variant: "destructive"
      });
    } finally {
      setIsMasking(false);
    }
  };
  
  const handleDownload = () => {
    if (result && result.maskedPdfUri && file) {
      const originalFilename = file.file.name.substring(0, file.file.name.lastIndexOf('.'));
      const newFilename = `${originalFilename}-masked.pdf`;
      
      const a = document.createElement('a');
      a.href = result.maskedPdfUri;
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
        <h1 className="text-4xl font-bold font-headline">Mask Aadhar in PDF</h1>
        <p className="text-lg text-muted-foreground mt-2">
          Protect your privacy by masking the number in your Aadhar PDF.
        </p>
      </header>
      
      <div className="max-w-2xl mx-auto">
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
                <p className="mt-4 font-semibold text-primary">Drag & drop your Aadhar PDF here</p>
                <p className="text-sm text-muted-foreground mt-1">Supports PDF files only</p>
                <Input 
                  id="file-upload"
                  type="file" 
                  className="hidden" 
                  accept="application/pdf"
                  onChange={handleFileChange}
                />
              </div>
            )}

            {file && !result && (
              <div className="flex flex-col items-center gap-6">
                 <div className="flex flex-col items-center justify-center bg-muted/50 border rounded-lg p-8 w-full">
                    <FileType className="w-16 h-16 text-primary" />
                    <p className="mt-2 text-sm font-semibold text-muted-foreground">{file.file.name}</p>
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
               <div className="text-center flex flex-col items-center gap-4">
                 <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
                 <h2 className="text-2xl font-semibold mt-4">Masking Successful!</h2>
                 <p className="text-muted-foreground">The Aadhar number has been masked in {file.file.name}.</p>
                 <div className="mt-6 flex gap-4 justify-center">
                    <Button size="lg" onClick={handleDownload}>
                      <FileDown className="mr-2" />
                      Download Masked PDF
                    </Button>
                    <Button size="lg" variant="outline" onClick={handleReset}>
                      <RefreshCw className="mr-2" />
                      Mask Another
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

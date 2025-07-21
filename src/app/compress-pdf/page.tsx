
"use client";

import { useState, useMemo } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UploadCloud, FileDown, Loader2, ArrowRight, RefreshCw, FileType, CheckCircle, Minimize2 } from "lucide-react";
import { compressPdf } from '@/ai/flows/compress-pdf';
import { useToast } from '@/hooks/use-toast';
import type { CompressPdfInput, CompressPdfOutput } from '@/lib/types';
import { Badge } from '@/components/ui/badge';

export const dynamic = 'force-dynamic';

interface UploadedFile {
  file: File;
  name: string;
}

export default function CompressPdfPage() {
  const [file, setFile] = useState<UploadedFile | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [result, setResult] = useState<CompressPdfOutput | null>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const selectedFile = event.target.files[0];
       if (selectedFile.type === 'application/pdf') {
        setFile({ file: selectedFile, name: selectedFile.name });
        setResult(null);
      } else {
        toast({ title: "Invalid file type", description: "Please select a PDF file.", variant: "destructive" });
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
       if (droppedFile.type === 'application/pdf') {
        setFile({ file: droppedFile, name: droppedFile.name });
        setResult(null);
      } else {
        toast({ title: "Invalid file type", description: "Please select a PDF file.", variant: "destructive" });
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

  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  const handleCompress = async () => {
    if (!file) {
        toast({ title: "No file selected", description: "Please select a PDF to compress.", variant: "destructive" });
        return;
    }
    setIsCompressing(true);
    setResult(null);
    try {
      const pdfUri = await fileToDataUri(file.file);
      const input: CompressPdfInput = { pdfUri };
      
      const compressionResult = await compressPdf(input);
      
      if (compressionResult) {
        setResult(compressionResult);
      } else {
        throw new Error("Compression returned no data.");
      }
    } catch (error: any) {
      console.error("Compression failed:", error);
      toast({
        title: "Compression Failed",
        description: error.message || "Something went wrong while compressing your PDF. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsCompressing(false);
    }
  };
  
  const handleDownload = () => {
    if (result && file) {
      const originalFilename = file.name.substring(0, file.name.lastIndexOf('.'));
      const newFilename = `${originalFilename}-compressed.pdf`;
      
      const a = document.createElement('a');
      a.href = result.compressedPdfUri;
      a.download = newFilename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const handleReset = () => {
    setFile(null);
    setResult(null);
    setIsCompressing(false);
  };

  const compressionPercentage = useMemo(() => {
    if (!result || !result.originalSize) return 0;
    const reduction = result.originalSize - result.compressedSize;
    if (reduction <= 0) return 0;
    return Math.round((reduction / result.originalSize) * 100);
  }, [result]);

  return (
    <main className="flex-1 p-6 md:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl font-bold font-headline">Compress PDF</h1>
        <p className="text-lg text-muted-foreground mt-2">
          Reduce the file size of your PDF documents quickly and easily.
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
                <p className="mt-4 font-semibold text-primary">Drag & drop a PDF here</p>
                <p className="text-sm text-muted-foreground mt-1">or click to select a file</p>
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
                    <p className="mt-2 text-sm font-semibold text-muted-foreground">{file.name}</p>
                    <Badge variant="outline" className="mt-2">{formatBytes(file.file.size)}</Badge>
                </div>
                <Button 
                  size="lg" 
                  onClick={handleCompress}
                  disabled={isCompressing}
                >
                  {isCompressing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Compressing...
                    </>
                   ) : <><Minimize2 className="mr-2"/>Compress PDF</>}
                </Button>
              </div>
            )}

            {result && file && (
               <div className="text-center flex flex-col items-center gap-4">
                 <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
                 <h2 className="text-2xl font-semibold mt-4">Compression Successful!</h2>
                  {compressionPercentage > 0 ? (
                    <p className="text-muted-foreground">
                        Your file is now <span className="font-bold text-primary">{compressionPercentage}%</span> smaller.
                    </p>
                    ) : (
                    <p className="text-muted-foreground">The file size could not be reduced further.</p>
                    )
                  }
                 <div className="flex items-center gap-4 text-sm font-mono mt-2">
                    <span className="text-muted-foreground">{formatBytes(result.originalSize)}</span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground"/>
                    <span className="font-bold text-foreground">{formatBytes(result.compressedSize)}</span>
                 </div>
                 <div className="mt-6 flex gap-4">
                    <Button size="lg" onClick={handleDownload}>
                      <FileDown className="mr-2" />
                      Download Compressed PDF
                    </Button>
                    <Button size="lg" variant="outline" onClick={handleReset}>
                      <RefreshCw className="mr-2" />
                      Compress Another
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

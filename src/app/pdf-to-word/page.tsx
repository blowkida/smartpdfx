
"use client";

import { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UploadCloud, FileDown, Loader2, RefreshCw, FileType, CheckCircle, FileUp } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import * as pdfjsLib from 'pdfjs-dist';
import { Document, Packer, Paragraph } from 'docx';
import { saveAs } from 'file-saver';

// Set up the worker for pdfjs
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

export default function PdfToWordPage() {
  const [file, setFile] = useState<File | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const selectedFile = event.target.files[0];
       if (selectedFile.type === 'application/pdf') {
        setFile(selectedFile);
        setIsDone(false);
      } else {
        toast({ title: "Invalid file type", description: "Please select a PDF file.", variant: "destructive" });
      }
    }
  };

  const handleConvert = async () => {
    if (!file) {
        toast({ title: "No file selected", description: "Please select a PDF to convert.", variant: "destructive" });
        return;
    }
    setIsConverting(true);
    setIsDone(false);
    try {
      const fileBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: fileBuffer }).promise;
      const paragraphs: Paragraph[] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => 'str' in item ? item.str : '').join(' ');
        paragraphs.push(new Paragraph(pageText));
        // Add a page break after each page except the last one
        if (i < pdf.numPages) {
          paragraphs.push(new Paragraph({ children: [], properties: { pageBreakBefore: true } }));
        }
      }
      
      const doc = new Document({
        sections: [{ 
            properties: {},
            children: paragraphs,
        }],
      });

      const blob = await Packer.toBlob(doc);
      const originalFilename = file.name.substring(0, file.name.lastIndexOf('.'));
      const newFilename = `${originalFilename}.docx`;
      saveAs(blob, newFilename);

      setIsDone(true);
      toast({
        title: "Conversion Successful",
        description: "Your Word document has been downloaded.",
      });

    } catch (error: any) {
      console.error("Conversion failed:", error);
      toast({
        title: "Conversion Failed",
        description: error.message || "Something went wrong while converting your PDF. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsConverting(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setIsConverting(false);
    setIsDone(false);
  };

  return (
    <main className="flex-1 p-6 md:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl font-bold font-headline">PDF to Word</h1>
        <p className="text-lg text-muted-foreground mt-2">
          Convert your PDF to an editable Word file right in your browser.
        </p>
      </header>
      
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col items-center gap-6">
                {!file ? (
                   <div 
                    className="border-2 border-dashed border-primary/50 rounded-lg p-12 text-center cursor-pointer hover:bg-muted transition-colors w-full"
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
                ) : (
                  <>
                    <div className="flex flex-col items-center justify-center bg-muted/50 border rounded-lg p-8 w-full">
                        <FileType className="w-16 h-16 text-primary" />
                        <p className="mt-2 text-sm font-semibold text-muted-foreground">{file.name}</p>
                    </div>
                    
                    {!isDone ? (
                      <Button 
                        size="lg" 
                        onClick={handleConvert}
                        disabled={isConverting}
                      >
                        {isConverting ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Converting...
                          </>
                        ): <><FileUp className="mr-2"/>Convert & Download</>}
                      </Button>
                    ) : (
                       <div className="text-center flex flex-col items-center gap-4">
                         <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
                         <h2 className="text-2xl font-semibold mt-4">Conversion Successful!</h2>
                         <p className="text-muted-foreground">Your file has been downloaded.</p>
                       </div>
                    )}
                    
                    <Button size="lg" variant="outline" onClick={handleReset}>
                        <RefreshCw className="mr-2" />
                        Convert Another
                    </Button>
                  </>
                )}
              </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

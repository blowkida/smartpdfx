
"use client";

import { useState } from 'react';
import Image from "next/image";
import { Packer, Document, Paragraph } from 'docx';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from '@/components/ui/textarea';
import { UploadCloud, Loader2, RefreshCw, Wand2, Clipboard, ClipboardCheck, FileDown } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import type { ImageToTextInput, ImageToTextOutput } from '@/lib/types';
import { imageToText } from '@/ai/flows/image-to-text';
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
                <AccordionTrigger>What is OCR (Optical Character Recognition)?</AccordionTrigger>
                <AccordionContent>
                    OCR is a technology that converts different types of documents, such as scanned paper documents, PDF files or images captured by a digital camera into editable and searchable data. Our tool uses an advanced AI model to perform OCR on your images.
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
                <AccordionTrigger>How accurate is the text extraction?</AccordionTrigger>
                <AccordionContent>
                    Our AI-powered OCR is highly accurate, especially for clear, high-resolution images with standard fonts. However, accuracy can be affected by factors like image quality, complex fonts, or handwritten text. We recommend reviewing the extracted text for any critical applications.
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
                <AccordionTrigger>What happens to my images after I upload them?</AccordionTrigger>
                <AccordionContent>
                    Your privacy is our priority. Images are uploaded to our secure servers for processing and are permanently deleted one hour after the text has been extracted. We do not store or share your data.
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    </div>
);


export default function ImageToTextPage() {
  const [file, setFile] = useState<UploadedFile | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [result, setResult] = useState<ImageToTextOutput | null>(null);
  const [hasCopied, setHasCopied] = useState(false);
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

  const handleExtract = async () => {
    if (!file) {
      toast({ title: "No file selected", description: "Please select an image to process.", variant: "destructive" });
      return;
    }
    setIsExtracting(true);
    setResult(null);
    try {
      const imageUri = await fileToDataUri(file.file);
      const input: ImageToTextInput = { imageUri };
      
      const extractionResult = await imageToText(input);
      
      if (extractionResult) {
        setResult(extractionResult);
      } else {
        throw new Error("Text extraction returned no data.");
      }
    } catch (error: any) {
      console.error("Extraction failed:", error);
      toast({
        title: "An Error Occurred",
        description: error.message || "Something went wrong while extracting text. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsExtracting(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setResult(null);
    setIsExtracting(false);
    setHasCopied(false);
  };
  
  const handleCopyToClipboard = () => {
    if (result && result.text) {
      navigator.clipboard.writeText(result.text);
      setHasCopied(true);
      toast({ title: "Copied to clipboard!" });
      setTimeout(() => setHasCopied(false), 2000);
    }
  };

  const handleDownload = async () => {
    if (!result || !result.text) {
      toast({ title: "No text to download", description: "Please extract text from an image first.", variant: "destructive" });
      return;
    }

    const { saveAs } = (await import('file-saver'));

    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          new Paragraph({ text: result.text }),
        ],
      }],
    });

    Packer.toBlob(doc).then(blob => {
      saveAs(blob, "extracted-text.docx");
    });
  };

  return (
    <>
    <main className="flex-1 p-6 md:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl font-bold font-headline">Image to Text</h1>
        <p className="text-lg text-muted-foreground mt-2">
          Extract text from any image using AI.
        </p>
      </header>
      
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardContent className="p-6">
            <div className="grid md:grid-cols-2 gap-8 items-start">
              {/* Left Column: Upload and Image Preview */}
              <div className="flex flex-col gap-4">
                 {!file && (
                  <div 
                    className="border-2 border-dashed border-primary/50 rounded-lg p-12 text-center cursor-pointer hover:bg-muted transition-colors"
                    onClick={() => document.getElementById('file-upload')?.click()}
                  >
                    <UploadCloud className="mx-auto h-12 w-12 text-primary" />
                    <p className="mt-4 font-semibold text-primary">Click to upload an image</p>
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
                 {file && (
                    <div className="space-y-4">
                        <div className="relative w-full border rounded-lg overflow-hidden shadow-md">
                           <Image src={file.preview} alt="Uploaded preview" width={600} height={400} className="w-full h-auto object-contain" />
                        </div>
                        <Button 
                          className="w-full"
                          size="lg" 
                          onClick={handleExtract}
                          disabled={isExtracting}
                        >
                          {isExtracting ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Extracting Text...
                            </>
                           ) : <><Wand2 className="mr-2"/>Extract Text</>}
                        </Button>
                    </div>
                 )}
              </div>

              {/* Right Column: Text Result */}
              <div className="flex flex-col gap-4">
                <div className="relative">
                  <Textarea
                    placeholder={isExtracting ? "AI is reading the image..." : "Extracted text will appear here..."}
                    value={result?.text || ''}
                    readOnly
                    className="h-80 text-base"
                  />
                   {result && result.text && (
                     <Button
                       variant="ghost"
                       size="icon"
                       className="absolute top-2 right-2"
                       onClick={handleCopyToClipboard}
                       title="Copy to clipboard"
                     >
                       {hasCopied ? <ClipboardCheck className="h-5 w-5 text-green-500" /> : <Clipboard className="h-5 w-5" />}
                     </Button>
                   )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <Button 
                        className="w-full"
                        variant="secondary"
                        onClick={handleDownload}
                        disabled={!result || !result.text}
                    >
                      <FileDown className="mr-2" />
                      Download .docx
                    </Button>
                    <Button 
                        className="w-full"
                        variant="outline"
                        onClick={handleReset}
                        disabled={!file}
                    >
                      <RefreshCw className="mr-2" />
                      Start Over
                    </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      <FAQ />
    </main>
    <AllTools />
    </>
  );
}

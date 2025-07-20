
"use client";

import { useState, useRef, useEffect } from 'react';
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from '@/hooks/use-toast';
import { Camera, FileDown, Loader2, Trash2, X, AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { convertImagesToPdf } from '@/ai/flows/convert-images-to-pdf';

export default function PdfScannerPage() {
    const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
    const [capturedImages, setCapturedImages] = useState<string[]>([]);
    const [isCreatingPdf, setIsCreatingPdf] = useState(false);
    const [pdfUri, setPdfUri] = useState<string | null>(null);

    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { toast } = useToast();

    useEffect(() => {
        const getCameraPermission = async () => {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
            setHasCameraPermission(true);
    
            if (videoRef.current) {
              videoRef.current.srcObject = stream;
            }
          } catch (error) {
            console.error('Error accessing camera:', error);
            setHasCameraPermission(false);
            toast({
              variant: 'destructive',
              title: 'Camera Access Denied',
              description: 'Please enable camera permissions in your browser settings to use this feature.',
            });
          }
        };
    
        getCameraPermission();

        return () => {
            if (videoRef.current && videoRef.current.srcObject) {
                const stream = videoRef.current.srcObject as MediaStream;
                stream.getTracks().forEach(track => track.stop());
            }
        }
    }, [toast]);

    const handleCapture = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const context = canvas.getContext('2d');
            if(context) {
                context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
                const dataUri = canvas.toDataURL('image/jpeg');
                setCapturedImages(prev => [...prev, dataUri]);
            }
        }
    };

    const handleRemoveImage = (indexToRemove: number) => {
        setCapturedImages(prev => prev.filter((_, index) => index !== indexToRemove));
    };

    const handleCreatePdf = async () => {
        if (capturedImages.length === 0) {
            toast({ title: "No images captured", description: "Please capture at least one image to create a PDF.", variant: "destructive" });
            return;
        }
        setIsCreatingPdf(true);
        try {
            const result = await convertImagesToPdf({ imageUris: capturedImages });
            if (result.pdfUri) {
                setPdfUri(result.pdfUri);
            } else {
                throw new Error("PDF creation failed to return a URI.");
            }
        } catch (error: any) {
            toast({ title: "PDF Creation Failed", description: error.message || "An unknown error occurred.", variant: "destructive" });
        } finally {
            setIsCreatingPdf(false);
        }
    }

    const handleReset = () => {
        setCapturedImages([]);
        setPdfUri(null);
        setIsCreatingPdf(false);
    }
    
    const renderContent = () => {
        if(pdfUri) {
             return (
                <div className="text-center flex flex-col items-center gap-4">
                    <FileDown className="h-16 w-16 text-green-500 bg-green-500/10 p-2 rounded-full" />
                    <h2 className="text-2xl font-bold">PDF Created Successfully!</h2>
                    <p className="text-muted-foreground">Your scanned document is ready for download.</p>
                    <div className="flex gap-4 mt-4">
                        <Button size="lg" asChild>
                            <a href={pdfUri!} download={`scan-${new Date().toISOString()}.pdf`}>
                                <FileDown className="mr-2" /> Download PDF
                            </a>
                        </Button>
                        <Button size="lg" variant="outline" onClick={handleReset}>
                             Scan More
                        </Button>
                    </div>
                </div>
            )
        }

        return (
            <div className="grid md:grid-cols-12 gap-6 h-[70vh]">
                <div className="md:col-span-8 flex flex-col items-center gap-4">
                    <Card className="w-full aspect-video overflow-hidden relative">
                        <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                        {hasCameraPermission === false && (
                            <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center text-center p-4">
                                <AlertTriangle className="h-12 w-12 text-destructive mb-4" />
                                <h3 className="text-xl font-semibold">Camera Access Required</h3>
                                <p className="text-muted-foreground">Please grant camera permissions to use the scanner.</p>
                            </div>
                        )}
                    </Card>
                     <Button size="lg" onClick={handleCapture} disabled={!hasCameraPermission || isCreatingPdf}>
                        <Camera className="mr-2" /> Capture Page
                    </Button>
                </div>
                <div className="md:col-span-4 flex flex-col">
                    <h3 className="font-semibold text-lg mb-2">Scanned Pages ({capturedImages.length})</h3>
                    <ScrollArea className="flex-1 border rounded-lg bg-muted/50 p-2">
                         {capturedImages.length === 0 ? (
                            <div className="flex items-center justify-center h-full text-muted-foreground">
                                <p>No pages scanned yet.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-2">
                            {capturedImages.map((src, index) => (
                                <div key={index} className="relative group aspect-[3/4] overflow-hidden rounded-md">
                                    <Image src={src} alt={`Scan ${index + 1}`} layout="fill" objectFit="cover" />
                                     <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button variant="destructive" size="icon" onClick={() => handleRemoveImage(index)}>
                                            <Trash2 className="h-5 w-5" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                            </div>
                        )}
                        <ScrollBar orientation="vertical" />
                    </ScrollArea>
                    <Button className="w-full mt-4" size="lg" onClick={handleCreatePdf} disabled={capturedImages.length === 0 || isCreatingPdf}>
                        {isCreatingPdf ? <><Loader2 className="mr-2 animate-spin"/>Creating PDF...</> : 'Create PDF'}
                    </Button>
                </div>
                <canvas ref={canvasRef} className="hidden" />
            </div>
        )
    }

    return (
        <main className="flex-1 p-6 md:p-8 space-y-8">
            <header className="text-center">
                <h1 className="text-4xl font-bold font-headline">PDF Scanner</h1>
                <p className="text-lg text-muted-foreground mt-2">
                    Use your device's camera to scan documents directly to PDF.
                </p>
            </header>
            <div className="max-w-7xl mx-auto">
                <Card>
                    <CardContent className="p-6">
                        {renderContent()}
                    </CardContent>
                </Card>
            </div>
        </main>
    );
}

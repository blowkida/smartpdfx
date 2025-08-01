
"use client";

import { useState, useEffect, useRef } from 'react';
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from '@/components/ui/textarea';
import { UploadCloud, FileDown, Loader2, RefreshCw, Type, ImageIcon, Save, Trash2, Wand2 } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import { editPdf } from '@/ai/flows/edit-pdf';
import type { EditPdfInput, PdfEdit } from '@/lib/types';
import * as pdfjsLib from 'pdfjs-dist';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Rnd } from 'react-rnd';

type Stage = 'upload' | 'edit' | 'download';

interface PageToRender {
  src: string;
  pageNumber: number;
  width: number;
  height: number;
}

interface EditableItem {
    id: string;
    type: 'text' | 'image';
    pageIndex: number;
    x: number;
    y: number;
    width: number;
    height: number;
    content: string; // text content or image data URI
    fontSize?: number;
    rotation?: number;
}

export default function EditPdfPage() {
    const [stage, setStage] = useState<Stage>('upload');
    const [file, setFile] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [pages, setPages] = useState<PageToRender[]>([]);
    const [editableItems, setEditableItems] = useState<EditableItem[]>([]);
    const [activeItemId, setActiveItemId] = useState<string | null>(null);
    const [editedPdfUri, setEditedPdfUri] = useState<string | null>(null);

    const { toast } = useToast();
    
    useEffect(() => {
        pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;
    }, []);

    const arrayBufferFromFile = (file: File): Promise<ArrayBuffer> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (event) => resolve(event.target?.result as ArrayBuffer);
            reader.onerror = (error) => reject(error);
            reader.readAsArrayBuffer(file);
        });
    }

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            const selectedFile = event.target.files[0];
            if (selectedFile.type === 'application/pdf') {
                setFile(selectedFile);
            } else {
                toast({ title: "Invalid file type", description: "Please select a PDF file.", variant: "destructive" });
            }
        }
    };
    
    const renderPdfToImages = async (pdfFile: File) => {
        const pagesToRender: PageToRender[] = [];
        const pdfData = await arrayBufferFromFile(pdfFile);
        const pdf = await pdfjsLib.getDocument({ data: pdfData }).promise;

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const viewport = page.getViewport({ scale: 1.5 });
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            if (context) {
                await page.render({ canvasContext: context, viewport: viewport }).promise;
                pagesToRender.push({ 
                    src: canvas.toDataURL('image/png'), 
                    pageNumber: i,
                    width: viewport.width,
                    height: viewport.height
                });
            }
        }
        return pagesToRender;
    };

    const handlePdfUpload = async () => {
        if (!file) return;
        setIsLoading(true);
        try {
            const renderedPages = await renderPdfToImages(file);
            if (renderedPages.length > 0) {
                setPages(renderedPages);
                setStage('edit');
            } else {
                throw new Error("Failed to render PDF pages.");
            }
        } catch (error: any) {
            console.error("PDF Rendering failed", error);
            toast({ title: "Error processing PDF", description: error.message || "Could not convert PDF to images.", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };
    
    const addText = (pageIndex: number) => {
        const page = pages[pageIndex];
        setEditableItems(prev => [...prev, {
            id: `text-${Date.now()}`,
            type: 'text',
            pageIndex,
            x: page.width / 2 - 100,
            y: page.height / 2 - 25,
            width: 200,
            height: 50,
            content: "New Text",
            fontSize: 16
        }])
    }

    const addImage = (pageIndex: number, imageUri: string, img: HTMLImageElement) => {
        const page = pages[pageIndex];
        const aspectRatio = img.width / img.height;
        let width = 200;
        let height = 200 / aspectRatio;

        if (height > page.height - 40) {
            height = page.height - 40;
            width = height * aspectRatio;
        }

        setEditableItems(prev => [...prev, {
            id: `image-${Date.now()}`,
            type: 'image',
            pageIndex,
            x: page.width / 2 - width / 2,
            y: page.height / 2 - height / 2,
            width,
            height,
            content: imageUri,
        }])
    }

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, pageIndex: number) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const img = document.createElement('img');
                    img.onload = () => {
                       addImage(pageIndex, event.target?.result as string, img);
                    }
                    img.src = event.target?.result as string;
                }
                reader.readAsDataURL(file);
            } else {
                toast({ title: "Invalid file type", description: "Please upload an image.", variant: "destructive" });
            }
        }
         // Reset file input to allow re-uploading the same file
        e.target.value = '';
    }

    const updateItem = (id: string, newProps: Partial<EditableItem>) => {
        setEditableItems(prev => prev.map(item => item.id === id ? { ...item, ...newProps } : item));
    }
    
    const deleteActiveItem = () => {
        if (activeItemId) {
            setEditableItems(prev => prev.filter(item => item.id !== activeItemId));
            setActiveItemId(null);
        }
    }

    const fileToDataUri = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };

    const handleSaveChanges = async () => {
        if (!file) return;
        setIsLoading(true);

        try {
            const pdfUri = await fileToDataUri(file);
            // We need original PDF dimensions, so we reload it.
            const pdfData = await arrayBufferFromFile(file);
            const pdf = await pdfjsLib.getDocument({ data: pdfData }).promise;

            const edits: PdfEdit[] = await Promise.all(editableItems.map(async (item) => {
                const page = await pdf.getPage(item.pageIndex + 1);
                const originalViewport = page.getViewport({ scale: 1.0 });

                const renderedPage = pages[item.pageIndex];
                const scale = originalViewport.width / renderedPage.width;
                
                return {
                    type: item.type,
                    pageIndex: item.pageIndex,
                    content: item.content,
                    x: item.x * scale,
                    y: item.y * scale,
                    width: item.width * scale,
                    height: item.height * scale,
                    fontSize: item.fontSize ? item.fontSize * scale : undefined,
                    rotation: item.rotation
                };
            }));

            const input: EditPdfInput = { pdfUri, edits };
            const result = await editPdf(input);
            if (result.editedPdfUri) {
                setEditedPdfUri(result.editedPdfUri);
                setStage('download');
            }

        } catch (error: any) {
            toast({ title: "Saving Failed", description: error.message, variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    }
    
    const handleReset = () => {
        setStage('upload');
        setFile(null);
        setPages([]);
        setEditableItems([]);
        setActiveItemId(null);
        setEditedPdfUri(null);
        setIsLoading(false);
    }
    
    const renderContent = () => {
        switch(stage) {
            case 'upload': return (
                <div className="text-center">
                    <Card 
                        className="border-2 border-dashed border-primary/50 rounded-lg p-12 text-center cursor-pointer hover:bg-muted transition-colors"
                        onClick={() => document.getElementById('file-upload')?.click()}
                    >
                        <UploadCloud className="mx-auto h-12 w-12 text-primary" />
                        <p className="mt-4 font-semibold text-primary">Drag & drop a PDF here, or click to select</p>
                        <Input id="file-upload" type="file" className="hidden" accept="application/pdf" onChange={handleFileChange} />
                    </Card>
                    {file && (
                        <div className="mt-6 flex flex-col items-center gap-4">
                            <p className="font-semibold">Selected: {file.name}</p>
                            <Button size="lg" onClick={handlePdfUpload} disabled={isLoading}>
                                {isLoading ? <><Loader2 className="mr-2 animate-spin" />Processing...</> : "Start Editing"}
                            </Button>
                        </div>
                    )}
                </div>
            )
            case 'edit': 
                const activeItem = editableItems.find(item => item.id === activeItemId);
                return (
                <div className="grid md:grid-cols-12 gap-6 h-[75vh]">
                    <div className="md:col-span-3 lg:col-span-2 flex flex-col gap-4 p-4 border-r">
                        <h3 className="font-semibold text-lg text-center">Toolbar</h3>
                        <Button onClick={() => addText(0)}><Type className="mr-2"/> Add Text</Button>
                        <Button variant="outline" onClick={() => document.getElementById(`image-upload-0`)?.click()}>
                           <ImageIcon className="mr-2"/> Add Image
                        </Button>
                        <Input id={`image-upload-0`} type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 0)} />
                        
                        <div className="mt-auto pt-4 border-t">
                            {activeItem && (
                                <div className="space-y-4">
                                     <h4 className="font-semibold text-base">Edit Element</h4>
                                      {activeItem.type === 'text' && (
                                         <div className="space-y-2">
                                            <Label htmlFor="text-content">Text</Label>
                                            <Textarea id="text-content" value={activeItem.content} onChange={e => updateItem(activeItemId!, { content: e.target.value })} />
                                            <Label htmlFor="font-size">Font Size</Label>
                                            <Input id="font-size" type="number" value={activeItem.fontSize} onChange={e => updateItem(activeItemId!, { fontSize: Number(e.target.value) })} />
                                         </div>
                                     )}
                                     <Button variant="destructive" className="w-full" onClick={deleteActiveItem}><Trash2 className="mr-2"/> Delete</Button>
                                </div>
                            )}
                        </div>

                        <Button size="lg" className="w-full mt-4" onClick={handleSaveChanges} disabled={isLoading}>
                             {isLoading ? <><Loader2 className="mr-2 animate-spin" />Saving...</> : <><Save className="mr-2"/>Save Changes</>}
                        </Button>
                    </div>
                    <div className="md:col-span-9 lg:col-span-10">
                        <ScrollArea className="h-full w-full bg-muted/50 rounded-md">
                            <div className="p-4 space-y-4">
                            {pages.map((page, index) => (
                                <div key={index} id={`page-container-${index}`} className="relative shadow-lg mx-auto" style={{width: page.width, height: page.height}} onClick={() => setActiveItemId(null)}>
                                    <Image src={page.src} alt={`PDF Page ${index + 1}`} width={page.width} height={page.height} className="w-full h-auto" />
                                    {editableItems.filter(item => item.pageIndex === index).map(item => (
                                       <Rnd
                                        key={item.id}
                                        size={{ width: item.width, height: item.height }}
                                        position={{ x: item.x, y: item.y }}
                                        onDragStart={() => setActiveItemId(item.id)}
                                        onDragStop={(e, d) => { updateItem(item.id, { x: d.x, y: d.y }) }}
                                        onResizeStart={() => setActiveItemId(item.id)}
                                        onResizeStop={(e, direction, ref, delta, position) => {
                                            updateItem(item.id, {
                                                width: parseFloat(ref.style.width),
                                                height: parseFloat(ref.style.height),
                                                ...position,
                                            });
                                        }}
                                        onClick={(e) => { e.stopPropagation(); setActiveItemId(item.id) }}
                                        className={cn("border border-dashed", activeItemId === item.id ? "border-primary" : "border-transparent")}
                                        >
                                           {item.type === 'text' ? (
                                               <div className="w-full h-full cursor-move" style={{fontSize: item.fontSize, overflow: 'hidden'}}>{item.content}</div>
                                           ) : (
                                               <Image src={item.content} alt="Editable image" layout="fill" className="w-full h-full cursor-move object-contain"/>
                                           )}
                                       </Rnd>
                                    ))}
                                </div>
                            ))}
                            </div>
                        </ScrollArea>
                    </div>
                </div>
            )
            case 'download': return (
                <div className="text-center flex flex-col items-center gap-4">
                    <Wand2 className="h-16 w-16 text-green-500 bg-green-500/10 p-2 rounded-full" />
                    <h2 className="text-2xl font-bold">PDF Edited Successfully!</h2>
                    <p className="text-muted-foreground">Your edited document is ready for download.</p>
                    <div className="flex gap-4 mt-4">
                        <Button size="lg" asChild>
                            <a href={editedPdfUri!} download={file?.name.replace('.pdf', '-edited.pdf')}>
                                <FileDown className="mr-2" /> Download
                            </a>
                        </Button>
                        <Button size="lg" variant="outline" onClick={handleReset}>
                            <RefreshCw className="mr-2" /> Start Over
                        </Button>
                    </div>
                </div>
            )
        }
    }

    return (
        <main className="flex-1 p-6 md:p-8 space-y-8">
             <header className="text-center">
                <h1 className="text-4xl font-bold font-headline">PDF Editor</h1>
                <p className="text-lg text-muted-foreground mt-2">
                    Add text and images to your PDF documents with ease.
                </p>
            </header>
            <div className="max-w-7xl mx-auto">
                <Card>
                    <CardContent className="p-6 min-h-[70vh]">
                        {renderContent()}
                    </CardContent>
                </Card>
            </div>
        </main>
    )
}


"use client";

import { useState } from 'react';
import Image from "next/image";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FileDown, Loader2, RefreshCw, Wand2 } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import type { TextToImageInput, TextToImageOutput } from '@/lib/types';
import { textToImage } from '@/ai/flows/text-to-image';
import { AllTools } from '@/components/all-tools';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

const ToolDescription = () => (
    <div className="max-w-4xl mx-auto my-12 text-center">
        <Card className="p-6 md:p-8">
            <CardTitle className="text-2xl font-bold mb-4">AI Text-to-Image Generator</CardTitle>
            <CardContent className="space-y-4 text-muted-foreground">
                <p>
                    Unleash your creativity with our AI Image Generator. Simply describe the image you want to create, and our advanced AI will bring your vision to life in seconds. From photorealistic landscapes to fantastical characters, the possibilities are endless. This tool is perfect for artists, designers, marketers, or anyone looking to create unique, custom images without any artistic skill required.
                </p>
                <p>
                    <strong>How to Use:</strong> Type a descriptive prompt into the text box above. Be as detailed as you like (e.g., "A majestic lion with a crown of stars, photorealistic, cinematic lighting"). Click "Generate Image," and watch the AI work its magic. Once the image is generated, you can download it in high quality.
                </p>
                <p className="text-sm">
                    Running our AI models has real costs. If you find this tool useful, please consider a <Link href="#" className="text-primary font-bold hover:underline">Donation of just ₹1</Link> to help us keep this service free for everyone.
                </p>
            </CardContent>
        </Card>
    </div>
);


const FAQ = () => (
    <div className="max-w-4xl mx-auto mt-12">
        <h2 className="text-2xl font-bold text-center mb-6">Frequently Asked Questions</h2>
        <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
                <AccordionTrigger>How do I write a good prompt?</AccordionTrigger>
                <AccordionContent>
                    Good prompts are specific and descriptive. Instead of "a cat," try "a fluffy ginger cat sleeping on a stack of books in a cozy library, sunlight streaming through the window." Include details about the subject, setting, style (e.g., "oil painting," "3D render," "cartoon"), and mood.
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
                <AccordionTrigger>Can I use the generated images for commercial purposes?</AccordionTrigger>
                <AccordionContent>
                    Yes, the images you create are yours to use as you wish, including for commercial projects. Please be mindful of not creating images that could infringe on existing copyrights or trademarks.
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
                <AccordionTrigger>Why does my image sometimes look strange or not what I asked for?</AccordionTrigger>
                <AccordionContent>
                    Generative AI is a complex technology. Sometimes, it can misinterpret prompts or struggle with specific concepts like hands or complex text. If you're not happy with the result, try rephrasing your prompt, adding more detail, or simplifying your request. It often takes a few tries to get the perfect image.
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    </div>
);


export default function TextToImagePage() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<TextToImageOutput | null>(null);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({ title: "Prompt is empty", description: "Please enter a description for the image you want to create.", variant: "destructive" });
      return;
    }
    setIsGenerating(true);
    setResult(null);
    try {
      const input: TextToImageInput = { prompt };

      const generationResult = await textToImage(input);

      if (generationResult) {
        setResult(generationResult);
      } else {
        throw new Error("Image generation process returned no data.");
      }
    } catch (error: any) {
      console.error("Generation failed:", error);
      toast({
        title: "An Error Occurred",
        description: error.message || "Something went wrong while generating the image. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (result) {
      const newFilename = `${prompt.slice(0, 30).replace(/\s/g, '_')}.png`;

      const a = document.createElement('a');
      a.href = result.imageUri;
      a.download = newFilename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const handleReset = () => {
    setPrompt('');
    setResult(null);
    setIsGenerating(false);
  };

  return (
    <>
    <main className="flex-1 p-6 md:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl font-bold font-headline">Text to Image</h1>
        <p className="text-lg text-muted-foreground mt-2">
          Bring your ideas to life. Describe anything and watch AI create it.
        </p>
      </header>
      
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardContent className="p-6 space-y-6">
            <div className="space-y-2">
                <label htmlFor="prompt-input" className="font-medium">Enter your prompt</label>
                <Textarea 
                    id="prompt-input"
                    placeholder="e.g., A majestic lion with a crown of stars, photorealistic, cinematic lighting"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    rows={3}
                    disabled={isGenerating}
                />
            </div>
             <Button 
              size="lg" 
              className="w-full"
              onClick={handleGenerate}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
               ) : <><Wand2 className="mr-2"/>Generate Image</>}
            </Button>

             {(isGenerating || result) && (
                <div className="pt-6">
                    <h3 className="text-center text-lg font-semibold mb-4">Result</h3>
                    <div className="aspect-square w-full max-w-lg mx-auto bg-muted rounded-lg flex items-center justify-center">
                        {isGenerating && <Loader2 className="h-12 w-12 text-primary animate-spin" />}
                        {result && (
                            <Image 
                                src={result.imageUri} 
                                alt={prompt} 
                                width={512} 
                                height={512} 
                                className="rounded-lg shadow-md object-contain"
                            />
                        )}
                    </div>
                </div>
            )}
            
            {result && (
                <div className="mt-6 text-center space-x-4">
                  <Button size="lg" onClick={handleDownload}>
                      <FileDown className="mr-2" />
                      Download
                  </Button>
                  <Button size="lg" variant="outline" onClick={handleReset}>
                      <RefreshCw className="mr-2" />
                      Start Over
                  </Button>
                </div>
            )}

          </CardContent>
        </Card>
      </div>
       <ToolDescription />
       <FAQ />
    </main>
    <AllTools />
    </>
  );
}

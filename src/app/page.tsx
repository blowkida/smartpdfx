
"use client";

import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { tools } from "@/lib/data";
import Image from "next/image";
import { ArrowDownUp, FileSignature, Scissors, FileJson, RotateCcw } from "lucide-react";

export default function Home() {
  return (
    <main className="flex-1">
      <section className="relative w-full py-12 md:py-24 lg:py-32 xl:py-48 overflow-hidden">
        {/* Floating Icons */}
        <div className="absolute inset-0 -z-10">
            <ArrowDownUp className="absolute top-[10%] left-[5%] h-8 w-8 text-primary/30 rotate-12" />
            <FileSignature className="absolute top-[20%] right-[10%] h-10 w-10 text-blue-400/30 -rotate-6" />
            <Scissors className="absolute bottom-[15%] left-[20%] h-7 w-7 text-fuchsia-400/30 rotate-3" />
            <FileJson className="absolute bottom-[25%] right-[25%] h-9 w-9 text-indigo-400/30 rotate-12" />
            <RotateCcw className="absolute top-[60%] right-[15%] h-8 w-8 text-primary/30 -rotate-12" />
            <ArrowDownUp className="absolute top-[70%] left-[10%] h-6 w-6 text-fuchsia-400/30 rotate-6" />
        </div>

        <div className="container px-4 md:px-6">
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-12 xl:gap-16">
            <div className="flex flex-col justify-center space-y-4">
              <div className="space-y-4">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter bg-gradient-to-r from-primary via-fuchsia-500 to-indigo-600 bg-clip-text text-transparent">
                  Free Compress, Convert & Customize Files Online with SmartPDFx
                </h1>
                <p className="max-w-[600px] text-muted-foreground md:text-xl">
                  Edit PDFs, Mask Aadhaar, Remove Backgrounds, Convert, Compress, Sign & Edit – Smarter
                </p>
              </div>
            </div>
            <Image
              alt="Hero"
              className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last"
              data-ai-hint="digital tools files"
              height="310"
              src="https://placehold.co/550x310.png"
              width="550"
            />
          </div>
        </div>
      </section>

      <section className="w-full py-12 md:py-16 lg:py-20 bg-muted">
        <div className="container px-4 md:px-6">
          <header className="text-center mb-8 md:mb-12">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-headline">All the tools you’ll need</h2>
            <p className="text-base sm:text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
              Make your document and image workflows seamless.
            </p>
          </header>

          <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {tools.map((tool) => (
              <Link href={tool.href} key={tool.title} className="group">
                <Card
                  className="h-full hover:shadow-lg hover:-translate-y-1 transition-transform cursor-pointer bg-card/50 hover:bg-card"
                >
                  <CardHeader className="flex flex-row items-center gap-4">
                    <div className="p-3 bg-muted rounded-lg">
                      <tool.icon className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-base font-semibold">{tool.title}</CardTitle>
                      <CardDescription className="mt-1 text-xs">{tool.description}</CardDescription>
                    </div>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

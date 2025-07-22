
"use client";

import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { FileText, Compass, Scissors, FileJson, FileImage, ShieldQuestion, ArrowDownUp, ShieldOff, LockOpen, Users, Type, Share2, Youtube, FileSignature, RotateCcw, Minimize2, FileUp, ScanText } from "lucide-react";
import Link from "next/link";

const tools = [
  {
    title: "e-Sign PDF",
    description: "Sign a PDF online.",
    icon: FileSignature,
    color: "text-blue-500",
    href: "/e-sign",
  },
  {
    title: "Split PDF",
    description: "Split a PDF into multiple files.",
    icon: Scissors,
    color: "text-red-500",
    href: "/split-pdf",
  },
  {
    title: "Merge PDF",
    description: "Combine multiple PDFs into one.",
    icon: FileJson,
    color: "text-purple-500",
    href: "/merge-pdf",
  },
   {
    title: "Rotate PDF",
    description: "Rotate pages in your PDF.",
    icon: RotateCcw,
    color: "text-teal-500",
    href: "/rotate-pdf",
  },
   {
    title: "Compress PDF",
    description: "Reduce the size of your PDF.",
    icon: Minimize2,
    color: "text-green-500",
    href: "/compress-pdf",
  },
  {
    title: "JPG to PDF",
    description: "Convert JPG images to PDF.",
    icon: FileImage,
    color: "text-yellow-500",
    href: "/jpg-to-pdf",
  },
  {
    title: "PDF to JPG",
    description: "Convert PDF pages to JPG images.",
    icon: FileImage,
    color: "text-yellow-600",
    href: "/pdf-to-jpg",
  },
   {
    title: "PDF OCR",
    description: "Extract text from a PDF document.",
    icon: ScanText,
    color: "text-indigo-400",
    href: "/pdf-ocr",
  },
  {
    title: "Compress Image",
    description: "Compress an image to a smaller size.",
    icon: ArrowDownUp,
    color: "text-indigo-500",
    href: "/compress-image",
  },
   {
    title: "Unlock PDF",
    description: "Remove password from a PDF.",
    icon: LockOpen,
    color: "text-cyan-500",
    href: "/unlock-pdf",
  },
   {
    title: "Protect PDF",
    description: "Add a password to your PDF.",
    icon: ShieldQuestion,
    color: "text-orange-500",
    href: "/protect-pdf",
  },
  {
    title: "Mask Aadhar",
    description: "Mask Aadhar card for safety.",
    icon: ShieldOff,
    color: "text-pink-500",
    href: "/unmask-aadhar",
  },
    {
    title: "Face Swap",
    description: "Swap faces in any photo.",
    icon: Users,
    color: "text-teal-500",
    href: "/face-swap",
  },
  {
    title: "Image to Text",
    description: "Extract text from an image.",
    icon: Type,
    color: "text-lime-500",
    href: "/image-to-text",
  },
  {
    title: "WhatsApp Chat Organiser",
    description: "Analyse your WhatsApp chats.",
    icon: Users,
    color: "text-green-500",
    href: "/whatsapp-chat-organiser",
  },
  {
    title: "PDF to Word",
    description: "Convert PDF to editable Word document.",
    icon: FileUp,
    color: "text-blue-400",
    href: "/pdf-to-word",
  },
  {
    title: "PDF to PPT",
    description: "Convert PDF to PowerPoint presentation.",
    icon: FileUp,
    color: "text-orange-400",
    href: "/pdf-to-ppt",
  },
  {
    title: "PDF to Excel",
    description: "Convert PDF tables to Excel sheets.",
    icon: FileUp,
    color: "text-green-400",
    href: "/pdf-to-excel",
  },
];

export default function Home() {
  return (
    <main className="flex-1 p-6 md:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl font-bold font-headline">PDF Toolbox</h1>
        <p className="text-lg text-muted-foreground mt-2">
          Your one-stop shop for all PDF needs.
        </p>
      </header>

      <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {tools.map((tool) => (
          <Link href={tool.href} key={tool.title} className="group">
            <Card
              className="h-full hover:shadow-lg hover:-translate-y-1 transition-transform cursor-pointer"
            >
              <CardHeader className="flex flex-col items-center justify-center text-center">
                <div className="p-4 bg-muted rounded-full mb-4">
                  <tool.icon className={`h-8 w-8 ${tool.color}`} />
                </div>
                <CardTitle>{tool.title}</CardTitle>
                <CardDescription className="mt-1">{tool.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </section>
    </main>
  );
}

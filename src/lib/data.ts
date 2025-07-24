import { FileSignature, Scissors, FileJson, RotateCcw, Minimize2, LockOpen, ShieldQuestion, ShieldOff, FileUp, ScanText, FileImage, Users, Type, Video, Eraser, UserX, Share2, ArrowDownUp, Crop, Grid } from "lucide-react";

export const tools = [
  {
    title: "Compress PDF",
    description: "Reduce the size of your PDF.",
    icon: Minimize2,
    color: "text-red-500",
    href: "/compress-pdf",
    category: 'compress'
  },
  {
    title: "Compress Image",
    description: "Compress an image to a smaller size.",
    icon: ArrowDownUp,
    color: "text-indigo-500",
    href: "/compress-image",
    category: 'compress'
  },
  {
    title: "Merge PDF",
    description: "Combine multiple PDFs into one.",
    icon: FileJson,
    color: "text-purple-500",
    href: "/merge-pdf",
    category: 'organize'
  },
  {
    title: "Split PDF",
    description: "Split a PDF into multiple files.",
    icon: Scissors,
    color: "text-red-500",
    href: "/split-pdf",
    category: 'organize'
  },
   {
    title: "Rotate PDF",
    description: "Rotate pages in your PDF.",
    icon: RotateCcw,
    color: "text-teal-500",
    href: "/rotate-pdf",
    category: 'organize'
  },
  {
    title: "PDF to Word",
    description: "Convert PDF to editable Word.",
    icon: FileUp,
    color: "text-blue-400",
    href: "/pdf-to-word",
    category: 'convert_from_pdf'
  },
  {
    title: "PDF to PPT",
    description: "Convert PDF to PowerPoint.",
    icon: FileUp,
    color: "text-orange-400",
    href: "/pdf-to-ppt",
    category: 'convert_from_pdf'
  },
  {
    title: "PDF to Excel",
    description: "Convert PDF tables to Excel.",
    icon: FileUp,
    color: "text-green-400",
    href: "/pdf-to-excel",
    category: 'convert_from_pdf'
  },
  {
    title: "PDF to JPG",
    description: "Convert PDF pages to JPG images.",
    icon: FileImage,
    color: "text-yellow-600",
    href: "/pdf-to-jpg",
    category: 'convert_from_pdf'
  },
  {
    title: "JPG to PDF",
    description: "Convert JPG images to PDF.",
    icon: FileImage,
    color: "text-yellow-500",
    href: "/jpg-to-pdf",
    category: 'convert_to_pdf'
  },
  {
    title: "Image to Text (OCR)",
    description: "Extract text from an image.",
    icon: ScanText,
    color: "text-lime-500",
    href: "/image-to-text",
    category: 'convert_to_pdf'
  },
   {
    title: "PDF OCR",
    description: "Extract text from a PDF document.",
    icon: ScanText,
    color: "text-indigo-400",
    href: "/pdf-ocr",
    category: 'convert_to_pdf'
  },
  {
    title: "e-Sign PDF",
    description: "Sign a PDF online.",
    icon: FileSignature,
    color: "text-blue-500",
    href: "/e-sign",
    category: 'sign'
  },
  {
    title: "Unlock PDF",
    description: "Remove password from a PDF.",
    icon: LockOpen,
    color: "text-cyan-500",
    href: "/unlock-pdf",
    category: 'security'
  },
   {
    title: "Protect PDF",
    description: "Add a password to your PDF.",
    icon: ShieldQuestion,
    color: "text-orange-500",
    href: "/protect-pdf",
    category: 'security'
  },
  {
    title: "Mask Aadhar",
    description: "Mask Aadhar in PDF or Image.",
    icon: ShieldOff,
    color: "text-pink-500",
    href: "/unmask-aadhar",
    category: 'security'
  },
  {
    title: "Blur Face in Image",
    description: "Blur faces in any photo.",
    icon: UserX,
    color: "text-slate-500",
    href: "/blur-face",
    category: 'edit'
  },
  {
    title: "Face Swap",
    description: "Swap faces in any photo.",
    icon: Users,
    color: "text-teal-500",
    href: "/face-swap",
    category: 'edit'
  },
  {
    title: "Crop Video",
    description: "Crop to desired dimensions.",
    icon: Crop,
    color: "text-yellow-600",
    href: "/crop-video",
    category: 'edit'
  },
  {
    title: "Trim Video",
    description: "Cut your video files.",
    icon: Scissors,
    color: "text-red-600",
    href: "/trim-video",
    category: 'edit'
  },
   {
    title: "Remove Watermark",
    description: "Remove watermarks from videos.",
    icon: Eraser,
    color: "text-purple-600",
    href: "/remove-watermark",
    category: 'edit'
  },
  {
    title: "Blur Face in Video",
    description: "Blur faces in videos.",
    icon: UserX,
    color: "text-slate-600",
    href: "/blur-face-in-video",
    category: 'edit'
  },
  {
    title: "WhatsApp Chat Organiser",
    description: "Analyse your WhatsApp chats.",
    icon: Share2,
    color: "text-green-600",
    href: "/whatsapp-chat-organiser",
    category: 'social'
  },
];

export const toolCategories = [
    { id: 'compress', name: 'Compress' },
    { id: 'organize', name: 'Organize' },
    { id: 'convert_from_pdf', name: 'Convert from PDF' },
    { id: 'convert_to_pdf', name: 'Convert to PDF' },
    { id: 'sign', name: 'Sign' },
    { id: 'security', name: 'Security' },
    { id: 'edit', name: 'View & Edit' },
    { id: 'social', name: 'Social Media Tools' },
];

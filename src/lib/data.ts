import { FileSignature, Scissors, FileJson, RotateCcw, Minimize2, LockOpen, ShieldQuestion, ShieldOff, FileUp, ScanText, FileImage, Users, Type, Video, Eraser, UserX, Share2, ArrowDownUp, Crop } from "lucide-react";

export const tools = [
  {
    title: "e-Sign PDF",
    description: "Sign a PDF online.",
    icon: FileSignature,
    color: "text-blue-500",
    href: "/e-sign",
    category: 'pdf'
  },
  {
    title: "Split PDF",
    description: "Split a PDF into multiple files.",
    icon: Scissors,
    color: "text-red-500",
    href: "/split-pdf",
    category: 'pdf'
  },
  {
    title: "Merge PDF",
    description: "Combine multiple PDFs into one.",
    icon: FileJson,
    color: "text-purple-500",
    href: "/merge-pdf",
    category: 'pdf'
  },
   {
    title: "Rotate PDF",
    description: "Rotate pages in your PDF.",
    icon: RotateCcw,
    color: "text-teal-500",
    href: "/rotate-pdf",
    category: 'pdf'
  },
   {
    title: "Compress PDF",
    description: "Reduce the size of your PDF.",
    icon: Minimize2,
    color: "text-green-500",
    href: "/compress-pdf",
    category: 'pdf'
  },
  {
    title: "JPG to PDF",
    description: "Convert JPG images to PDF.",
    icon: FileImage,
    color: "text-yellow-500",
    href: "/jpg-to-pdf",
    category: 'pdf'
  },
  {
    title: "PDF to JPG",
    description: "Convert PDF pages to JPG images.",
    icon: FileImage,
    color: "text-yellow-600",
    href: "/pdf-to-jpg",
    category: 'pdf'
  },
   {
    title: "PDF OCR",
    description: "Extract text from a PDF document.",
    icon: ScanText,
    color: "text-indigo-400",
    href: "/pdf-ocr",
    category: 'pdf'
  },
   {
    title: "Unlock PDF",
    description: "Remove password from a PDF.",
    icon: LockOpen,
    color: "text-cyan-500",
    href: "/unlock-pdf",
    category: 'pdf'
  },
   {
    title: "Protect PDF",
    description: "Add a password to your PDF.",
    icon: ShieldQuestion,
    color: "text-orange-500",
    href: "/protect-pdf",
    category: 'pdf'
  },
  {
    title: "Mask Aadhar in PDF",
    description: "Mask Aadhar card in a PDF.",
    icon: ShieldOff,
    color: "text-pink-500",
    href: "/unmask-aadhar",
    category: 'pdf'
  },
    {
    title: "PDF to Word",
    description: "Convert PDF to editable Word.",
    icon: FileUp,
    color: "text-blue-400",
    href: "/pdf-to-word",
    category: 'pdf'
  },
  {
    title: "PDF to PPT",
    description: "Convert PDF to PowerPoint.",
    icon: FileUp,
    color: "text-orange-400",
    href: "/pdf-to-ppt",
    category: 'pdf'
  },
  {
    title: "PDF to Excel",
    description: "Convert PDF tables to Excel.",
    icon: FileUp,
    color: "text-green-400",
    href: "/pdf-to-excel",
    category: 'pdf'
  },
   {
    title: "Compress Image",
    description: "Compress an image to a smaller size.",
    icon: ArrowDownUp,
    color: "text-indigo-500",
    href: "/compress-image",
    category: 'image'
  },
  {
    title: "Blur Face in Image",
    description: "Blur faces in any photo.",
    icon: UserX,
    color: "text-slate-500",
    href: "/blur-face",
    category: 'image'
  },
  {
    title: "Face Swap",
    description: "Swap faces in any photo.",
    icon: Users,
    color: "text-teal-500",
    href: "/face-swap",
    category: 'image'
  },
  {
    title: "Image to Text",
    description: "Extract text from an image.",
    icon: Type,
    color: "text-lime-500",
    href: "/image-to-text",
    category: 'image'
  },
   {
    title: "Mask Aadhar in Image",
    description: "Mask Aadhar card in an image.",
    icon: ShieldOff,
    color: "text-pink-600",
    href: "/unmask-aadhar", // Note: This might need a separate page if functionality differs
    category: 'image'
  },
  {
    title: "Trim Video",
    description: "Cut your video files.",
    icon: Scissors,
    color: "text-red-600",
    href: "/trim-video",
    category: 'video'
  },
  {
    title: "Crop Video",
    description: "Crop to desired dimensions.",
    icon: Crop,
    color: "text-yellow-600",
    href: "/crop-video",
    category: 'video'
  },
   {
    title: "Remove Watermark",
    description: "Remove watermarks from videos.",
    icon: Eraser,
    color: "text-purple-600",
    href: "/remove-watermark",
    category: 'video'
  },
  {
    title: "Blur Face in Video",
    description: "Blur faces in videos.",
    icon: UserX,
    color: "text-slate-600",
    href: "/blur-face-in-video",
    category: 'video'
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
    { id: 'pdf', name: 'PDF Tools' },
    { id: 'image', name: 'Image Tools' },
    { id: 'video', name: 'Video Tools' },
    { id: 'social', name: 'Social Media Tools' }
];

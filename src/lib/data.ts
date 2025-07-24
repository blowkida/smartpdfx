import { FileSignature, Scissors, FileJson, RotateCcw, Minimize2, LockOpen, ShieldQuestion, ShieldOff, FileUp, ScanText, FileImage, Users, Type, Video, Eraser, UserX, Share2, ArrowDownUp, Crop, Grid, Heart } from "lucide-react";

export const tools = [
  {
    title: "Merge PDF",
    description: "Combine multiple PDFs into one.",
    icon: FileJson,
    href: "/merge-pdf",
    category: 'organize'
  },
  {
    title: "Split PDF",
    description: "Split a PDF into multiple files.",
    icon: Scissors,
    href: "/split-pdf",
    category: 'organize'
  },
   {
    title: "Rotate PDF",
    description: "Rotate pages in your PDF.",
    icon: RotateCcw,
    href: "/rotate-pdf",
    category: 'organize'
  },
  {
    title: "Compress PDF",
    description: "Reduce the size of your PDF.",
    icon: Minimize2,
    href: "/compress-pdf",
    category: 'organize',
    highlight: true,
  },
  {
    title: "PDF to Word",
    description: "Convert PDF to editable Word.",
    icon: FileUp,
    href: "/pdf-to-word",
    category: 'convert_from_pdf',
    highlight: true,
  },
  {
    title: "PDF to PPT",
    description: "Convert PDF to PowerPoint.",
    icon: FileUp,
    href: "/pdf-to-ppt",
    category: 'convert_from_pdf',
    highlight: true,
  },
  {
    title: "PDF to Excel",
    description: "Convert PDF tables to Excel.",
    icon: FileUp,
    href: "/pdf-to-excel",
    category: 'convert_from_pdf',
    highlight: true,
  },
  {
    title: "PDF to JPG",
    description: "Convert PDF pages to JPG images.",
    icon: FileImage,
    href: "/pdf-to-jpg",
    category: 'convert_from_pdf',
  },
  {
    title: "JPG to PDF",
    description: "Convert JPG images to PDF.",
    icon: FileImage,
    href: "/jpg-to-pdf",
    category: 'convert_to_pdf',
    highlight: true,
  },
   {
    title: "PDF OCR",
    description: "Extract text from a PDF document.",
    icon: ScanText,
    href: "/pdf-ocr",
    category: 'convert_to_pdf',
    highlight: true,
  },
    {
    title: "Image to Text (OCR)",
    description: "Extract text from an image.",
    icon: ScanText,
    href: "/image-to-text",
    category: 'convert_to_pdf',
    highlight: true,
  },
  {
    title: "e-Sign PDF",
    description: "Sign a PDF online.",
    icon: FileSignature,
    href: "/e-sign",
    category: 'edit'
  },
    {
    title: "Trim Video",
    description: "Cut your video files.",
    icon: Scissors,
    href: "/trim-video",
    category: 'edit'
  },
   {
    title: "Remove Watermark",
    description: "Remove watermarks from videos.",
    icon: Eraser,
    href: "/remove-watermark",
    category: 'edit'
  },
  {
    title: "Blur Face in Video",
    description: "Blur faces in videos.",
    icon: UserX,
    href: "/blur-face-in-video",
    category: 'edit'
  },
    {
    title: "Crop Video",
    description: "Crop to desired dimensions.",
    icon: Crop,
    href: "/crop-video",
    category: 'edit'
  },
  {
    title: "Unlock PDF",
    description: "Remove password from a PDF.",
    icon: LockOpen,
    href: "/unlock-pdf",
    category: 'security'
  },
   {
    title: "Protect PDF",
    description: "Add a password to your PDF.",
    icon: ShieldQuestion,
    href: "/protect-pdf",
    category: 'security'
  },
  {
    title: "Mask Aadhar",
    description: "Mask Aadhar in PDF or Image.",
    icon: ShieldOff,
    href: "/unmask-aadhar",
    category: 'security'
  },
  {
    title: "Blur Face in Image",
    description: "Blur faces in any photo.",
    icon: UserX,
    href: "/blur-face",
    category: 'security'
  },
  {
    title: "Face Swap",
    description: "Swap faces in any photo.",
    icon: Users,
    href: "/face-swap",
    category: 'social'
  },
  {
    title: "Compress Image",
    description: "Compress an image to a smaller size.",
    icon: ArrowDownUp,
    href: "/compress-image",
    category: 'social',
    highlight: true,
  },
  {
    title: "WhatsApp Chat Organiser",
    description: "Analyse your WhatsApp chats.",
    icon: Share2,
    href: "/whatsapp-chat-organiser",
    category: 'social'
  },
];

export const toolCategories = [
    { id: 'organize', name: 'Organize PDF' },
    { id: 'convert_from_pdf', name: 'Convert from PDF' },
    { id: 'convert_to_pdf', name: 'Convert to PDF' },
    { id: 'edit', name: 'Edit PDF & Video' },
    { id: 'security', name: 'PDF Security' },
    { id: 'social', name: 'Image & Social Tools' },
];

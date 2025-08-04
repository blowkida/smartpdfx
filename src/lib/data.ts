import { FileSignature, Scissors, FileJson, RotateCcw, Minimize2, LockOpen, ShieldQuestion, ShieldOff, FileUp, ScanText, FileImage, Users, Type, Video, Eraser, UserX, Share2, ArrowDownUp, Crop, Grid, Heart, MessageSquare, Pencil, Sparkles, Image as ImageIconLucide, Aperture } from "lucide-react";

export const toolCategories = [
    { id: 'compress', name: 'Compress' },
    { id: 'organize', name: 'Organize PDF' },
    { id: 'convert_from_pdf', name: 'Convert from PDF' },
    { id: 'convert_to_pdf', name: 'Convert to PDF' },
    { id: 'edit', name: 'Edit PDF & Video' },
    { id: 'security', name: 'PDF Security' },
    { id: 'ai_tools', name: 'AI Tools' },
];

export const tools = [
  // Compress
  {
    title: "Compress Image",
    description: "Compress an image to a smaller size.",
    icon: ArrowDownUp,
    href: "/compress-image",
    category: 'compress',
    color: '#ef4444' // red
  },
  {
    title: "Compress PDF",
    description: "Reduce the size of your PDF.",
    icon: Minimize2,
    href: "/compress-pdf",
    category: 'compress',
    color: '#ef4444' // red
  },
  {
    title: "Under 100kb image",
    description: "Resize image to under 100kb.",
    icon: ArrowDownUp,
    href: "/under-100kb-image",
    category: 'compress',
    color: '#ef4444' // red
  },
  {
    title: "Under 30kb image",
    description: "Resize image to under 30kb.",
    icon: ArrowDownUp,
    href: "/under-30kb-image",
    category: 'compress',
    color: '#ef4444' // red
  },
  {
    title: "30kb Signature Image",
    description: "Create a small signature image.",
    icon: ArrowDownUp,
    href: "/30kb-signature-image",
    category: 'compress',
    color: '#ef4444' // red
  },

  // Organize PDF
  {
    title: "Merge PDF",
    description: "Combine multiple PDFs into one.",
    icon: FileJson,
    href: "/merge-pdf",
    category: 'organize',
    color: '#64748b' // dusty blue
  },
  {
    title: "Split PDF",
    description: "Split a PDF into multiple files.",
    icon: Scissors,
    href: "/split-pdf",
    category: 'organize',
    color: '#64748b' // dusty blue
  },
   {
    title: "Rotate PDF",
    description: "Rotate pages in your PDF.",
    icon: RotateCcw,
    href: "/rotate-pdf",
    category: 'organize',
    color: '#64748b' // dusty blue
  },
  
  // Convert from PDF
  {
    title: "PDF to Word",
    description: "Convert PDF to editable Word.",
    icon: FileUp,
    href: "/pdf-to-word",
    category: 'convert_from_pdf',
    color: '#3b82f6' // blue
  },
  {
    title: "PDF to PPT",
    description: "Convert PDF to PowerPoint.",
    icon: FileUp,
    href: "/pdf-to-ppt",
    category: 'convert_from_pdf',
    color: '#f97316' // orange
  },
  {
    title: "PDF to Excel",
    description: "Convert PDF tables to Excel.",
    icon: FileUp,
    href: "/pdf-to-excel",
    category: 'convert_from_pdf',
    color: '#22c55e' // green
  },
  {
    title: "PDF to JPG",
    description: "Convert PDF pages to JPG images.",
    icon: FileImage,
    href: "/pdf-to-jpg",
    category: 'convert_from_pdf',
    color: '#ca8a04' // mud yellow
  },
  {
    title: "PDF OCR",
    description: "Extract text from a PDF document.",
    icon: ScanText,
    href: "/pdf-ocr",
    category: 'convert_from_pdf',
    color: '#ef4444' // red
  },
    {
    title: "Image to Text (OCR)",
    description: "Extract text from an image.",
    icon: ScanText,
    href: "/image-to-text",
    category: 'convert_from_pdf',
    color: '#ef4444' // red
  },

  // Convert to PDF
  {
    title: "JPG to PDF",
    description: "Convert JPG images to PDF.",
    icon: FileImage,
    href: "/jpg-to-pdf",
    category: 'convert_to_pdf',
    color: '#ca8a04' // mud yellow
  },
  {
    title: "Word to PDF",
    description: "Convert Word to PDF.",
    icon: FileImage,
    href: "/word-to-pdf",
    category: 'convert_to_pdf',
    color: '#3b82f6' // blue
  },
   {
    title: "Excel to PDF",
    description: "Convert Excel to PDF.",
    icon: FileImage,
    href: "/excel-to-pdf",
    category: 'convert_to_pdf',
    color: '#22c55e' // green
  },
  {
    title: "PPT to PDF",
    description: "Convert PowerPoint to PDF.",
    icon: FileImage,
    href: "/ppt-to-pdf",
    category: 'convert_to_pdf',
    color: '#f97316' // orange
  },
  
  // Edit PDF & Video
  {
    title: "Edit PDF",
    description: "Add text, images, or shapes.",
    icon: Pencil,
    href: "/edit-pdf",
    category: 'edit',
    color: '#0ea5e9' // sky blue
  },
  {
    title: "e-Sign PDF",
    description: "Sign a PDF online.",
    icon: FileSignature,
    href: "/e-sign",
    category: 'edit',
    color: '#0ea5e9' // sky blue
  },
    {
    title: "Trim Video",
    description: "Cut your video files.",
    icon: Scissors,
    href: "/trim-video",
    category: 'edit',
    color: '#0ea5e9' // sky blue
  },
   {
    title: "Remove Watermark",
    description: "Remove watermarks from videos.",
    icon: Eraser,
    href: "/remove-watermark",
    category: 'edit',
    color: '#0ea5e9' // sky blue
  },
  {
    title: "Blur Face in Video",
    description: "Blur faces in videos.",
    icon: UserX,
    href: "/blur-face-in-video",
    category: 'edit',
    color: '#0ea5e9' // sky blue
  },
    {
    title: "Crop Video",
    description: "Crop to desired dimensions.",
    icon: Crop,
    href: "/crop-video",
    category: 'edit',
    color: '#0ea5e9' // sky blue
  },

  // PDF Security
  {
    title: "Unlock PDF",
    description: "Remove password from a PDF.",
    icon: LockOpen,
    href: "/unlock-pdf",
    category: 'security',
    color: '#ec4899' // pink
  },
   {
    title: "Protect PDF",
    description: "Add a password to your PDF.",
    icon: ShieldQuestion,
    href: "/protect-pdf",
    category: 'security',
    color: '#ec4899' // pink
  },
  {
    title: "Mask Aadhar",
    description: "Mask Aadhar in PDF or Image.",
    icon: ShieldOff,
    href: "/unmask-aadhar",
    category: 'security',
    color: '#ec4899' // pink
  },
  {
    title: "Blur Face in Image",
    description: "Blur faces in any photo.",
    icon: UserX,
    href: "/blur-face",
    category: 'security',
    color: '#ec4899' // pink
  },
  // AI Tools
   {
    title: "Whatsapp Chat Organizer",
    description: "Analyze and summarize chats.",
    icon: MessageSquare,
    href: "/whatsapp-chat-organiser",
    category: 'ai_tools',
    color: '#10b981' // emerald
  },
  {
    title: "Face Swap",
    description: "Swap faces between two images.",
    icon: Share2,
    href: "/face-swap",
    category: 'ai_tools',
    color: '#10b981' // emerald
  },
  {
    title: "Photo Enhancer",
    description: "Improve photo quality with AI.",
    icon: Sparkles,
    href: "/photo-enhancer",
    category: 'ai_tools',
    color: '#10b981' // emerald
  },
  {
    title: "Text to Image",
    description: "Generate images from text.",
    icon: ImageIconLucide,
    href: "/text-to-image",
    category: 'ai_tools',
    color: '#10b981' // emerald
  },
  {
    title: "Remove Background",
    description: "Erase background from images.",
    icon: Eraser,
    href: "/remove-background",
    category: 'ai_tools',
    color: '#10b981' // emerald
  }
];

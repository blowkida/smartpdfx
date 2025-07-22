

"use client";

import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarContent,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Home,
  Settings,
  Image as ImageIcon,
  ChevronDown,
  ShieldCheck,
  FileCog,
  FilePlus,
  Scissors,
  RotateCcw,
  Minimize2,
  FileUp,
  FileSignature,
  Crop,
  Video,
  Eraser,
  Share2,
  UserX,
  ScanText,
} from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";

const useIsActive = (path: string) => {
    const pathname = usePathname();
    return pathname === path;
}

const useIsCategoryActive = (paths: string[]) => {
    const pathname = usePathname();
    return paths.some(path => pathname.startsWith(path));
}

const ImageTools = () => {
  const isActive = useIsCategoryActive(['/jpg-to-pdf', '/compress-image', '/blur-face', '/face-swap', '/image-to-text']);
  const [isOpen, setIsOpen] = useState(isActive);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton variant="ghost" className="w-full justify-start" isActive={isActive}>
            <ImageIcon className="w-5 h-5" />
            <span>Images</span>
            <ChevronDown className={cn("ml-auto h-4 w-4 transition-transform", isOpen && "rotate-180")} />
          </SidebarMenuButton>
        </CollapsibleTrigger>
      </SidebarMenuItem>
      <CollapsibleContent className="pl-8">
        <SidebarMenu className="py-1 gap-0">
          <SubMenuItem href="/jpg-to-pdf" label="JPG to PDF" />
          <SubMenuItem href="/compress-image" label="Compress Image" />
          <SubMenuItem href="/blur-face" label="Blur Face" />
          <SubMenuItem href="/face-swap" label="Face Swap" />
          <SubMenuItem href="/image-to-text" label="Image to Text" />
        </SidebarMenu>
      </CollapsibleContent>
    </Collapsible>
  );
};

const PDFTools = () => {
    const pdfToolPaths = [
        '/compress-pdf', '/merge-pdf', '/split-pdf', '/rotate-pdf', 
        '/protect-pdf', '/unlock-pdf', '/unmask-aadhar',
        '/pdf-to-word', '/pdf-to-ppt', '/pdf-to-jpg', '/pdf-to-excel',
        '/e-sign', '/pdf-ocr'
    ];
    const isActive = useIsCategoryActive(pdfToolPaths);
    const [isOpen, setIsOpen] = useState(isActive);

    const isOrganiseActive = useIsCategoryActive(['/merge-pdf', '/split-pdf', '/rotate-pdf']);
    const [isOrganiseOpen, setIsOrganiseOpen] = useState(isOrganiseActive);
    
    const isSecurityActive = useIsCategoryActive(['/protect-pdf', '/unlock-pdf', '/unmask-aadhar']);
    const [isSecurityOpen, setIsSecurityOpen] = useState(isSecurityActive);

    const isCompressActive = useIsCategoryActive(['/compress-pdf']);
    const [isCompressOpen, setIsCompressOpen] = useState(isCompressActive);
    
    const isConvertFromPdfActive = useIsCategoryActive(['/pdf-to-word', '/pdf-to-ppt', '/pdf-to-jpg', '/pdf-to-excel']);
    const [isConvertFromPdfOpen, setIsConvertFromPdfOpen] = useState(isConvertFromPdfActive);
    
    const isOcrActive = useIsCategoryActive(['/pdf-ocr']);
    const [isOcrOpen, setIsOcrOpen] = useState(isOcrActive);

    return (
        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
            <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                    <SidebarMenuButton variant="ghost" className="w-full justify-start" isActive={isActive}>
                        <FileCog className="w-5 h-5" />
                        <span>PDF Tools</span>
                        <ChevronDown className={cn("ml-auto h-4 w-4 transition-transform", isOpen && "rotate-180")} />
                    </SidebarMenuButton>
                </CollapsibleTrigger>
            </SidebarMenuItem>
            <CollapsibleContent className="pl-8">
                <SidebarMenu className="py-1 gap-0">
                   {/* e-Sign */}
                   <SubMenuItem href="/e-sign" label="e-Sign PDF" icon={FileSignature} isActive={useIsActive('/e-sign')} isSub />
                   {/* Compress */}
                    <Collapsible open={isCompressOpen} onOpenChange={setIsCompressOpen}>
                        <CollapsibleTrigger className="w-full">
                           <SubMenuItem href="#" label="Compress" icon={Minimize2} hasSubmenu isOpen={isCompressOpen} isActive={isCompressActive} isSub />
                        </CollapsibleTrigger>
                        <CollapsibleContent className="pl-8">
                           <SidebarMenu className="py-1 gap-0">
                                <SubMenuItem href="/compress-pdf" label="Compress PDF" isSubItem/>
                           </SidebarMenu>
                        </CollapsibleContent>
                    </Collapsible>
                    {/* Convert from PDF */}
                    <Collapsible open={isConvertFromPdfOpen} onOpenChange={setIsConvertFromPdfOpen}>
                        <CollapsibleTrigger className="w-full">
                           <SubMenuItem href="#" label="Convert from PDF" icon={FileUp} hasSubmenu isOpen={isConvertFromPdfOpen} isActive={isConvertFromPdfActive} isSub />
                        </CollapsibleTrigger>
                        <CollapsibleContent className="pl-8">
                           <SidebarMenu className="py-1 gap-0">
                                <SubMenuItem href="/pdf-to-word" label="PDF to Word" isSubItem />
                                <SubMenuItem href="/pdf-to-ppt" label="PDF to PPT" isSubItem />
                                <SubMenuItem href="/pdf-to-jpg" label="PDF to JPG" isSubItem />
                                <SubMenuItem href="/pdf-to-excel" label="PDF to Excel" isSubItem />
                           </SidebarMenu>
                        </CollapsibleContent>
                    </Collapsible>
                     {/* OCR */}
                    <Collapsible open={isOcrOpen} onOpenChange={setIsOcrOpen}>
                        <CollapsibleTrigger className="w-full">
                           <SubMenuItem href="#" label="OCR" icon={ScanText} hasSubmenu isOpen={isOcrOpen} isActive={isOcrActive} isSub />
                        </CollapsibleTrigger>
                        <CollapsibleContent className="pl-8">
                           <SidebarMenu className="py-1 gap-0">
                                <SubMenuItem href="/pdf-ocr" label="PDF OCR" isSubItem />
                           </SidebarMenu>
                        </CollapsibleContent>
                    </Collapsible>
                    {/* Organise */}
                    <Collapsible open={isOrganiseOpen} onOpenChange={setIsOrganiseOpen}>
                        <CollapsibleTrigger className="w-full">
                           <SubMenuItem href="#" label="Organise" icon={FilePlus} hasSubmenu isOpen={isOrganiseOpen} isActive={isOrganiseActive} isSub />
                        </CollapsibleTrigger>
                        <CollapsibleContent className="pl-8">
                           <SidebarMenu className="py-1 gap-0">
                                <SubMenuItem href="/merge-pdf" label="Merge PDF" isSubItem />
                                <SubMenuItem href="/split-pdf" label="Split PDF" isSubItem />
                                <SubMenuItem href="/rotate-pdf" label="Rotate PDF" isSubItem />
                           </SidebarMenu>
                        </CollapsibleContent>
                    </Collapsible>
                     {/* Security */}
                    <Collapsible open={isSecurityOpen} onOpenChange={setIsSecurityOpen}>
                        <CollapsibleTrigger className="w-full">
                           <SubMenuItem href="#" label="Security" icon={ShieldCheck} hasSubmenu isOpen={isSecurityOpen} isActive={isSecurityActive} isSub />
                        </CollapsibleTrigger>
                        <CollapsibleContent className="pl-8">
                           <SidebarMenu className="py-1 gap-0">
                                <SubMenuItem href="/protect-pdf" label="Protect PDF" isSubItem />
                                <SubMenuItem href="/unlock-pdf" label="Unlock PDF" isSubItem />
                                <SubMenuItem href="/unmask-aadhar" label="Mask Aadhar" isSubItem />
                           </SidebarMenu>
                        </CollapsibleContent>
                    </Collapsible>
                </SidebarMenu>
            </CollapsibleContent>
        </Collapsible>
    )
}

const VideoTools = () => {
  const isActive = useIsCategoryActive(['/trim-video', '/crop-video', '/remove-watermark', '/blur-face-in-video']);
  const [isOpen, setIsOpen] = useState(isActive);
  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton variant="ghost" className="w-full justify-start" isActive={isActive}>
            <Video className="w-5 h-5" />
            <span>Video</span>
            <ChevronDown className={cn("ml-auto h-4 w-4 transition-transform", isOpen && "rotate-180")} />
          </SidebarMenuButton>
        </CollapsibleTrigger>
      </SidebarMenuItem>
      <CollapsibleContent className="pl-8">
        <SidebarMenu className="py-1 gap-0">
          <SubMenuItem href="/trim-video" label="Trim Video" />
          <SubMenuItem href="/crop-video" label="Crop Video" />
          <SubMenuItem href="/remove-watermark" label="Remove Watermark" />
          <SubMenuItem href="/blur-face-in-video" label="Blur Face in Video" />
        </SidebarMenu>
      </CollapsibleContent>
    </Collapsible>
  );
};

const SocialMediaTools = () => {
  const isActive = useIsCategoryActive(['/whatsapp-chat-organiser']);
  const [isOpen, setIsOpen] = useState(isActive);
  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton variant="ghost" className="w-full justify-start" isActive={isActive}>
            <Share2 className="w-5 h-5" />
            <span>Social Media</span>
            <ChevronDown className={cn("ml-auto h-4 w-4 transition-transform", isOpen && "rotate-180")} />
          </SidebarMenuButton>
        </CollapsibleTrigger>
      </SidebarMenuItem>
      <CollapsibleContent className="pl-8">
        <SidebarMenu className="py-1 gap-0">
          <SubMenuItem href="/whatsapp-chat-organiser" label="Whatsapp Chat Organiser" />
        </SidebarMenu>
      </CollapsibleContent>
    </Collapsible>
  );
};

const SubMenuItem = ({ href, label, icon: Icon, hasSubmenu, isOpen, isActive, isSub, isSubItem }: { href: string; label: string; icon?: any; hasSubmenu?: boolean; isOpen?: boolean; isActive?:boolean; isSub?: boolean; isSubItem?: boolean;}) => {
    const isLinkActive = useIsActive(href);

    const buttonContent = (
         <>
          {Icon && <Icon className="w-4 h-4" />}
          <span>{label}</span>
          {hasSubmenu && <ChevronDown className={cn("ml-auto h-4 w-4 transition-transform", isOpen && "rotate-180")} />}
        </>
    );

    const commonClasses = "w-full justify-start text-muted-foreground hover:text-foreground transition-colors";
    const activeClasses = isLinkActive ? "text-foreground font-semibold" : "";
    const subActiveClasses = isActive ? "text-foreground font-semibold" : "";

    const button = (
        <SidebarMenuButton
          asChild
          isActive={isLinkActive || isActive}
          className={cn(commonClasses, isSub ? subActiveClasses : activeClasses, isSubItem ? 'pl-0' : '')}
          size="sm"
          variant="ghost"
        >
          {href === "#" ? <div>{buttonContent}</div> : <Link href={href}>{buttonContent}</Link>}
        </SidebarMenuButton>
    )

    return (
        <SidebarMenuItem>
            {button}
        </SidebarMenuItem>
    )
};


export function AppSidebar() {
  const pathname = usePathname();

  return (
    <>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 border border-primary/20 text-primary p-2 rounded-lg">
            <Eraser className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-semibold font-headline">Toolbox</h1>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu className="flex-1 p-4 pt-0 space-y-1">
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={pathname === "/"} className="w-full justify-start">
              <Link href="/">
                <Home className="w-5 h-5" />
                <span>Home</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>

          <ImageTools />
          <PDFTools />
          <VideoTools />
          <SocialMediaTools />

        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-4 border-t border-sidebar-border/50">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="w-full justify-start">
              <Settings className="w-5 h-5" />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  );
}

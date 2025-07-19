
"use client";

import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  FileText,
  Home,
  Settings,
  FileImage,
  ArrowDownUp,
  ScanFace,
  ChevronDown,
  ShieldOff,
  LockOpen,
} from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function AppSidebar() {
  const pathname = usePathname();
  const [isAadharOpen, setIsAadharOpen] = useState(pathname.startsWith('/masked-aadhar') || pathname.startsWith('/unmask-aadhar'));


  const menuItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/jpg-to-pdf", label: "JPG to PDF", icon: FileImage },
    { href: "/compress-image", label: "Images to 100kb", icon: ArrowDownUp },
    { href: "/unlock-pdf", label: "Unlock PDF", icon: LockOpen },
  ];

  return (
    <>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <div className="bg-primary text-primary-foreground p-2 rounded-lg">
            <FileText className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-semibold font-headline">PDF Toolbox</h1>
        </div>
      </SidebarHeader>
      <SidebarMenu className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              asChild
              isActive={pathname === item.href}
              className="w-full justify-start"
            >
              <Link href={item.href}>
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
         <Collapsible open={isAadharOpen} onOpenChange={setIsAadharOpen}>
            <SidebarMenuItem>
              <CollapsibleTrigger asChild>
                 <SidebarMenuButton
                    variant="ghost"
                    className="w-full justify-start"
                    isActive={pathname.startsWith('/masked-aadhar') || pathname.startsWith('/unmask-aadhar')}
                  >
                    <ScanFace className="w-5 h-5" />
                    <span>Aadhar Tools</span>
                    <ChevronDown className={cn("ml-auto h-4 w-4 transition-transform", isAadharOpen && "rotate-180")} />
                  </SidebarMenuButton>
              </CollapsibleTrigger>
            </SidebarMenuItem>
             <CollapsibleContent className="pl-4">
                <SidebarMenu className="py-1">
                    <SidebarMenuItem>
                        <SidebarMenuButton
                          asChild
                          isActive={pathname === '/masked-aadhar'}
                          className="w-full justify-start"
                          size="sm"
                        >
                          <Link href="/masked-aadhar">
                            <ScanFace className="w-4 h-4" />
                            <span>Mask Aadhar</span>
                          </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                          asChild
                          isActive={pathname === '/unmask-aadhar'}
                          className="w-full justify-start"
                           size="sm"
                        >
                          <Link href="/unmask-aadhar">
                            <ShieldOff className="w-4 h-4" />
                            <span>Remove Mask</span>
                          </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
             </CollapsibleContent>
        </Collapsible>
      </SidebarMenu>
      <SidebarFooter className="p-4 border-t">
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

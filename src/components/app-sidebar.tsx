
"use client";

import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  FileText,
  Home,
  Settings,
  FileImage,
  ArrowDownUp,
  ScanFace,
} from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";

export function AppSidebar() {
  const pathname = usePathname();

  const menuItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/jpg-to-pdf", label: "JPG to PDF", icon: FileImage },
    { href: "/compress-image", label: "Images to 100kb", icon: ArrowDownUp },
    { href: "/masked-aadhar", label: "Masked Aadhar", icon: ScanFace },
    // Add more tools here as they are built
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

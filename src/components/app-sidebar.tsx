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
} from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";

export function AppSidebar() {
  const pathname = usePathname();

  const menuItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/jpg-to-pdf", label: "JPG to PDF", icon: FileImage },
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
            <Link href={item.href} passHref legacyBehavior>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                className="w-full justify-start"
              >
                <a>
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </a>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
      <SidebarFooter className="p-4 border-t">
         <SidebarMenu>
            <SidebarMenuItem>
                 <SidebarMenuButton className="w-full justify-start">
                     <a>
                        <Settings className="w-5 h-5" />
                        <span>Settings</span>
                    </a>
                </SidebarMenuButton>
            </SidebarMenuItem>
         </SidebarMenu>
      </SidebarFooter>
    </>
  );
}

"use client";

import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  ShieldCheck,
  LayoutDashboard,
  History,
  Ban,
  UserCircle,
} from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";

export function AppSidebar() {
  const pathname = usePathname();

  const menuItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/history", label: "Call History", icon: History },
    { href: "/blocklist", label: "Block List", icon: Ban },
  ];

  return (
    <>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <div className="bg-primary text-primary-foreground p-2 rounded-lg">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-semibold font-headline">CallGuard</h1>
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
        <div className="flex items-center gap-3">
          <UserCircle className="w-8 h-8 text-muted-foreground" />
          <div className="text-sm">
            <p className="font-semibold">John Doe</p>
            <p className="text-muted-foreground">john.doe@example.com</p>
          </div>
        </div>
      </SidebarFooter>
    </>
  );
}

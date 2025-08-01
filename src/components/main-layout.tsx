"use client";

import { type ReactNode } from "react";
import { AppHeader } from "@/components/app-header";
import { AppFooter } from "./app-footer";
import { Breadcrumbs } from "./breadcrumbs";

export function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <Breadcrumbs />
      <main className="flex-1">{children}</main>
      <AppFooter />
    </div>
  );
}

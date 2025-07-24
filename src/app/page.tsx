
"use client";

import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { tools } from "@/lib/data";


export default function Home() {
  return (
    <main className="flex-1 p-4 sm:p-6 md:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold font-headline">Online File Conversion Tools</h1>
        <p className="text-base sm:text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
          Your one-stop shop for all file conversion and manipulation needs. Fast, secure, and easy to use.
        </p>
      </header>

      <section className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {tools.map((tool) => (
          <Link href={tool.href} key={tool.title} className="group">
            <Card
              className="h-full hover:shadow-lg hover:-translate-y-1 transition-transform cursor-pointer bg-card/50 hover:bg-card"
            >
              <CardHeader className="flex flex-row items-center gap-4">
                <div className="p-3 bg-muted rounded-lg">
                  <tool.icon className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-base font-semibold">{tool.title}</CardTitle>
                  <CardDescription className="mt-1 text-xs">{tool.description}</CardDescription>
                </div>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </section>
    </main>
  );
}

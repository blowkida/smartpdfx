
"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UploadCloud } from "lucide-react";

export default function UnmaskAadharPage() {
  return (
    <main className="flex-1 p-6 md:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl font-bold font-headline">Remove Mask from Aadhar</h1>
        <p className="text-lg text-muted-foreground mt-2">
          This tool is under construction.
        </p>
      </header>
      
      <div className="max-w-6xl mx-auto">
        <Card>
          <CardContent className="p-6">
              <div 
                className="border-2 border-dashed border-primary/50 rounded-lg p-12 text-center cursor-pointer hover:bg-muted transition-colors"
              >
                <UploadCloud className="mx-auto h-12 w-12 text-primary" />
                <p className="mt-4 font-semibold text-primary">Drag & drop your masked Aadhar file here</p>
                <p className="text-sm text-muted-foreground mt-1">Supports JPG, PNG, WEBP, PDF</p>
                <Input 
                  id="file-upload"
                  type="file" 
                  className="hidden" 
                  accept="image/*,application/pdf"
                  disabled
                />
                 <Button size="lg" className="mt-6" disabled>
                    Remove Mask (Coming Soon)
                 </Button>
              </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

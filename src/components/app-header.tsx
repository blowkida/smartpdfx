
"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Menu, Eraser, Grid, Heart, ChevronDown } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { tools, toolCategories } from '@/lib/data';
import { cn } from '@/lib/utils';
import { ScrollArea } from './ui/scroll-area';
import { ThemeSwitcher } from './theme-switcher';

const NavLink = ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) => {
    const pathname = usePathname();
    const isActive = pathname === href;
    return (
        <Link href={href} className={cn("text-sm font-medium transition-colors hover:text-primary", isActive ? "text-primary" : "text-muted-foreground", className)}>
            {children}
        </Link>
    );
};

const ToolsMegaMenu = () => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button variant="ghost" className="text-sm font-medium text-muted-foreground hover:text-primary data-[state=open]:bg-accent data-[state=open]:text-accent-foreground">
                    <Grid className="mr-2 h-4 w-4" /> All Tools <ChevronDown className={cn("ml-1 h-4 w-4 transition-transform", isOpen && "rotate-180")} />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-screen max-w-7xl mx-auto p-6 lg:p-8" align="center">
                <ScrollArea className="max-h-[80vh] h-[550px]">
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-4 pr-6">
                        {toolCategories.map(category => (
                            <div key={category.id} className="flex flex-col space-y-2">
                                <h3 className="text-sm font-semibold text-foreground mb-2">{category.name}</h3>
                                {tools.filter(tool => tool.category === category.id).map(tool => (
                                    <Link
                                        href={tool.href}
                                        key={tool.title}
                                        passHref
                                        onClick={() => setIsOpen(false)}
                                    >
                                        <div
                                            className="mega-menu-item cursor-pointer"
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.backgroundColor = tool.color;
                                                (e.currentTarget.querySelector('svg') as HTMLElement).style.color = 'white';
                                                (e.currentTarget.querySelector('span') as HTMLElement).style.color = 'white';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.backgroundColor = 'transparent';
                                                const icon = e.currentTarget.querySelector('svg') as HTMLElement;
                                                if (icon) icon.style.color = tool.color;
                                                (e.currentTarget.querySelector('span') as HTMLElement).style.color = 'hsl(var(--foreground))';
                                            }}
                                        >
                                            <tool.icon className="h-5 w-5 transition-colors" style={{ color: tool.color }} />
                                            <span className="text-sm font-medium transition-colors">{tool.title}</span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </PopoverContent>
        </Popover>
    );
};


const MobileNav = () => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Open Menu</span>
                </Button>
            </SheetTrigger>
            <SheetContent side="left">
                <SheetHeader>
                    <SheetTitle className="flex items-center gap-2">
                        <Eraser className="h-6 w-6 text-primary" />
                        <span>SmartPDFx</span>
                    </SheetTitle>
                </SheetHeader>
                <ScrollArea className="h-[calc(100vh-80px)] w-full pr-4">
                    <div className="flex flex-col space-y-4 py-4">
                        <Link href="/" onClick={() => setIsOpen(false)} className="text-lg font-medium">Home</Link>
                        {toolCategories.map(category => (
                             <div key={category.id}>
                                <h3 className="font-semibold text-foreground mb-2 mt-4">{category.name}</h3>
                                <div className="flex flex-col space-y-2">
                                {tools.filter(tool => tool.category === category.id).map(tool => (
                                    <Link href={tool.href} key={tool.title} onClick={() => setIsOpen(false)} className="flex items-center gap-3 rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground">
                                        <tool.icon className="h-5 w-5" style={{ color: tool.color }} />
                                        <span>{tool.title}</span>
                                    </Link>
                                ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </SheetContent>
        </Sheet>
    );
}

export function AppHeader() {
    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-14 items-center">
                <div className="mr-4 hidden md:flex">
                    <Link href="/" className="mr-6 flex items-center space-x-2">
                        <Eraser className="h-6 w-6 text-primary" />
                        <span className="hidden font-bold sm:inline-block">SmartPDFx</span>
                    </Link>
                    <nav className="flex items-center space-x-1 text-sm font-medium">
                        <ToolsMegaMenu />
                        <NavLink href="/edit-pdf" className="px-3 py-2">Edit PDF</NavLink>
                        <NavLink href="/compress-pdf" className="px-3 py-2">Compress PDF</NavLink>
                        <NavLink href="/pdf-to-word" className="px-3 py-2">PDF to Word</NavLink>
                        <NavLink href="/unmask-aadhar" className="px-3 py-2">Mask Aadhar</NavLink>
                        <NavLink href="/text-to-image" className="px-3 py-2">AI Image</NavLink>
                    </nav>
                </div>

                <div className="md:hidden">
                    <MobileNav />
                </div>
                
                <div className="flex flex-1 items-center justify-end gap-2">
                     <ThemeSwitcher />
                     <Button>
                        <Heart className="mr-2 h-4 w-4 fill-current"/>
                        Donate ₹ 1
                     </Button>
                </div>
            </div>
        </header>
    );
}

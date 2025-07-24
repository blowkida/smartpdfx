
"use client";

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Menu, Eraser, Heart } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { tools, toolCategories } from '@/lib/data';
import { cn } from '@/lib/utils';
import { ScrollArea } from './ui/scroll-area';

const NavLink = ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) => {
    const pathname = usePathname();
    const isActive = pathname === href;
    return (
        <Link href={href} className={cn("text-sm font-medium transition-colors hover:text-primary", isActive ? "text-primary" : "text-muted-foreground", className)}>
            {children}
        </Link>
    );
};

const ToolsDropdown = () => {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="text-sm font-medium text-muted-foreground hover:text-primary hover:bg-transparent -ml-3">
                    All Tools
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-64">
                <ScrollArea className="h-96">
                    {toolCategories.map(category => (
                        <DropdownMenuGroup key={category.id}>
                            <h3 className="px-2 py-1.5 text-sm font-semibold text-foreground">{category.name}</h3>
                            {tools.filter(tool => tool.category === category.id).map(tool => (
                                <Link href={tool.href} key={tool.title} passHref>
                                    <DropdownMenuItem className="flex items-center gap-2 cursor-pointer hover:!text-orange-500">
                                        <tool.icon className="h-4 w-4 text-orange-500 icon-orange" />
                                        <span>{tool.title}</span>
                                    </DropdownMenuItem>
                                </Link>
                            ))}
                        </DropdownMenuGroup>
                    ))}
                </ScrollArea>
            </DropdownMenuContent>
        </DropdownMenu>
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
                        <span>Toolbox</span>
                    </SheetTitle>
                </SheetHeader>
                <ScrollArea className="h-[calc(100vh-80px)] w-full pr-4">
                    <div className="flex flex-col space-y-4 py-4">
                        <Link href="/" onClick={() => setIsOpen(false)} className="text-lg font-medium">Home</Link>
                        {toolCategories.map(category => (
                             <div key={category.id}>
                                <h3 className="font-semibold text-foreground mb-2">{category.name}</h3>
                                <div className="flex flex-col space-y-2">
                                {tools.filter(tool => tool.category === category.id).map(tool => (
                                    <Link href={tool.href} key={tool.title} onClick={() => setIsOpen(false)} className="flex items-center gap-3 rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground">
                                        <tool.icon className="h-5 w-5 text-orange-500" />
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
                        <span className="hidden font-bold sm:inline-block">Toolbox</span>
                    </Link>
                    <nav className="flex items-center space-x-4 text-sm font-medium">
                        <ToolsDropdown />
                        <NavLink href="/compress-image">Compress</NavLink>
                        <NavLink href="/jpg-to-pdf">Convert</NavLink>
                        <NavLink href="/compress-image">100Kb Image</NavLink>
                        <NavLink href="/pdf-ocr">OCR PDF</NavLink>
                        <NavLink href="/e-sign">Sign</NavLink>
                    </nav>
                </div>

                <div className="md:hidden">
                    <MobileNav />
                </div>
                
                <div className="flex flex-1 items-center justify-end">
                     <Button>
                        <Heart className="mr-2 h-4 w-4 fill-current"/>
                        Donate ₹ 1
                     </Button>
                </div>
            </div>
        </header>
    );
}

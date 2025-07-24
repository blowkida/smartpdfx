
"use client";

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Menu, Eraser, Grid, Heart } from 'lucide-react';
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuList, NavigationMenuTrigger } from '@/components/ui/navigation-menu';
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

const MegaMenuItem = ({ tool }: { tool: (typeof tools)[number] }) => {
  const [isHovered, setIsHovered] = useState(false);

  const customStyle = {
    '--icon-color': tool.color,
    '--icon-hover-bg': tool.color,
  } as React.CSSProperties;

  return (
    <Link
      href={tool.href}
      passHref
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        style={customStyle}
        className={cn(
          'mega-menu-item group cursor-pointer',
        )}
      >
        <tool.icon
          className="h-5 w-5 transition-colors"
          style={{ color: isHovered ? '#fff' : tool.color }}
        />
        <span
          className="text-sm font-medium transition-colors"
          style={{ color: isHovered ? '#fff' : 'hsl(var(--foreground))' }}
        >
          {tool.title}
        </span>
      </div>
    </Link>
  );
};


const ToolsMegaMenu = () => {
    return (
        <NavigationMenu>
            <NavigationMenuList>
                <NavigationMenuItem>
                    <NavigationMenuTrigger className="text-sm font-medium text-muted-foreground hover:text-primary bg-transparent hover:bg-transparent focus:bg-transparent data-[state=open]:bg-transparent">
                        <Grid className="mr-2 h-4 w-4" /> All Tools
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                         <ScrollArea className="h-auto max-h-[70vh]">
                            <div className="p-4 w-[calc(100vw-2rem)] md:w-auto lg:w-[1200px] grid md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-x-4 gap-y-2">
                                {toolCategories.map(category => (
                                    <div key={category.id} className="flex flex-col space-y-1">
                                        <h3 className="px-2 py-1.5 text-sm font-semibold text-foreground">{category.name}</h3>
                                        {tools.filter(tool => tool.category === category.id).map(tool => (
                                            <Link
                                              href={tool.href}
                                              key={tool.title}
                                              passHref
                                            >
                                                <div
                                                    className="mega-menu-item cursor-pointer"
                                                    style={{ '--icon-color': tool.color } as React.CSSProperties}
                                                    onMouseEnter={(e) => {
                                                        e.currentTarget.style.backgroundColor = tool.color;
                                                        (e.currentTarget.querySelector('svg') as HTMLElement).style.color = 'white';
                                                        (e.currentTarget.querySelector('span') as HTMLElement).style.color = 'white';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.currentTarget.style.backgroundColor = 'transparent';
                                                        (e.currentTarget.querySelector('svg') as HTMLElement).style.color = tool.color;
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
                    </NavigationMenuContent>
                </NavigationMenuItem>
            </NavigationMenuList>
        </NavigationMenu>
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
                        <span className="hidden font-bold sm:inline-block">Toolbox</span>
                    </Link>
                    <nav className="flex items-center space-x-1 text-sm font-medium">
                        <ToolsMegaMenu />
                        <NavLink href="/compress-image" className="px-3 py-2">Compress</NavLink>
                        <NavLink href="/jpg-to-pdf" className="px-3 py-2">Convert</NavLink>
                        <NavLink href="/compress-image" className="px-3 py-2">100Kb Image</NavLink>
                        <NavLink href="/pdf-ocr" className="px-3 py-2">OCR PDF</NavLink>
                        <NavLink href="/e-sign" className="px-3 py-2">Sign</NavLink>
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

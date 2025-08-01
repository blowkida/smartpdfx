"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { Fragment } from "react";

// Function to convert a slug into a readable title
const formatSegment = (segment: string) => {
    if (!segment) return "";
    return segment
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
};

export function Breadcrumbs() {
    const pathname = usePathname();
    const segments = pathname.split('/').filter(Boolean);

    // Don't show breadcrumbs on the homepage
    if (pathname === '/') {
        return null;
    }

    return (
        <nav aria-label="Breadcrumb" className="bg-muted">
            <div className="container mx-auto px-4 md:px-6">
                <ol className="flex items-center space-x-2 h-12">
                    <li>
                        <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
                            <Home className="h-4 w-4" />
                            <span className="text-sm">Home</span>
                        </Link>
                    </li>
                    {segments.map((segment, index) => {
                        const href = `/${segments.slice(0, index + 1).join('/')}`;
                        const isLast = index === segments.length - 1;

                        return (
                            <Fragment key={href}>
                                <li>
                                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                </li>
                                <li>
                                    <Link 
                                        href={href}
                                        className={`text-sm font-medium ${isLast ? 'text-foreground' : 'text-muted-foreground hover:text-foreground transition-colors'}`}
                                        aria-current={isLast ? 'page' : undefined}
                                    >
                                        {formatSegment(segment)}
                                    </Link>
                                </li>
                            </Fragment>
                        );
                    })}
                </ol>
            </div>
        </nav>
    );
}

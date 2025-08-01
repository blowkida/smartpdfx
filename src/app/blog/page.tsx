
import type { BlogPost } from "@/lib/types";
import { promises as fs } from 'fs';
import path from 'path';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Insights, updates, and stories from the SmartPDFx team. Learn more about our PDF and image tools.',
};

async function getBlogs(): Promise<BlogPost[]> {
    const filePath = path.join(process.cwd(), 'blogs.json');
    try {
        const data = await fs.readFile(filePath, 'utf-8');
        return JSON.parse(data) as BlogPost[];
    } catch (error) {
        // If the file doesn't exist or is empty
        return [];
    }
}

export default async function BlogListPage() {
    const posts = await getBlogs();

    return (
        <main className="container mx-auto px-4 py-8 md:py-12">
            <header className="text-center mb-12">
                <h1 className="text-4xl md:text-5xl font-bold">Our Blog</h1>
                <p className="text-lg text-muted-foreground mt-2">Insights, updates, and stories from the SmartPDFx team.</p>
            </header>

            {posts.length > 0 ? (
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                    {posts.map((post) => (
                        <Link href={`/blog/${post.slug}`} key={post.slug} className="group">
                            <Card className="h-full overflow-hidden transition-all group-hover:shadow-xl group-hover:-translate-y-1">
                                <CardHeader className="p-0">
                                    <Image
                                        src={post.imageUrl}
                                        alt={post.title}
                                        width={600}
                                        height={400}
                                        className="w-full object-cover aspect-video"
                                    />
                                </CardHeader>
                                <CardContent className="p-6">
                                    <h2 className="text-2xl font-bold tracking-tight mb-2">{post.title}</h2>
                                    <div className="text-sm text-muted-foreground flex items-center gap-2 mb-4">
                                        <span>By {post.author}</span>
                                        <Badge variant="outline">{new Date(post.date).toLocaleDateString()}</Badge>
                                    </div>
                                    <p className="text-muted-foreground line-clamp-3">
                                        {post.content}
                                     </p>
                                      <span className="text-primary font-semibold mt-4 inline-block">
                                        Read more &rarr;
                                     </span>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 border-2 border-dashed rounded-lg">
                    <h2 className="text-2xl font-semibold">No posts yet</h2>
                    <p className="text-muted-foreground mt-2">Check back soon for updates!</p>
                </div>
            )}
        </main>
    );
}

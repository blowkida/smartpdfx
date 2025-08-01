
import type { BlogPost } from "@/lib/types";
import { promises as fs } from 'fs';
import path from 'path';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Metadata, ResolvingMetadata } from 'next';

type Props = {
  params: { slug: string }
}

async function getPost(slug: string): Promise<BlogPost | undefined> {
    const filePath = path.join(process.cwd(), 'blogs.json');
    try {
        const data = await fs.readFile(filePath, 'utf-8');
        const posts = JSON.parse(data) as BlogPost[];
        return posts.find(post => post.slug === slug);
    } catch (error) {
        return undefined;
    }
}

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const post = await getPost(params.slug);

  if (!post) {
    return {
      title: 'Post Not Found',
    }
  }

  const description = post.content.substring(0, 155).trim() + '...';

  return {
    title: post.title,
    description: description,
    openGraph: {
      title: post.title,
      description: description,
      images: [post.imageUrl],
    },
  }
}

export async function generateStaticParams() {
    const filePath = path.join(process.cwd(), 'blogs.json');
    try {
        const data = await fs.readFile(filePath, 'utf-8');
        const posts = JSON.parse(data) as BlogPost[];
        return posts.map(post => ({ slug: post.slug }));
    } catch (error) {
        return [];
    }
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
    const post = await getPost(params.slug);

    if (!post) {
        notFound();
    }

    return (
        <main className="container mx-auto max-w-4xl px-4 py-8 md:py-12">
            <article className="space-y-8">
                <div className="space-y-4">
                     <Link href="/blog" className="inline-flex items-center gap-2 text-primary hover:underline mb-4">
                        <ArrowLeft className="h-4 w-4" />
                        Back to all posts
                    </Link>
                    <h1 className="text-4xl md:text-5xl font-bold tracking-tight">{post.title}</h1>
                    <div className="flex items-center gap-4 text-muted-foreground">
                        <span>By {post.author}</span>
                        <Badge variant="secondary">{new Date(post.date).toLocaleDateString()}</Badge>
                    </div>
                </div>

                <Image
                    src={post.imageUrl}
                    alt={post.title}
                    width={1200}
                    height={675}
                    className="w-full rounded-lg border object-cover aspect-video"
                    priority
                />

                <div className="prose prose-lg dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: post.content.replace(/\n/g, '<br />') }} />

            </article>
        </main>
    )
}


import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { promises as fs } from 'fs';
import path from 'path';
import type { BlogPost } from "@/lib/types";
import { CreatePostForm } from "./_components/create-post-form";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";

async function getBlogs(): Promise<BlogPost[]> {
  const filePath = path.join(process.cwd(), 'blogs.json');
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data) as BlogPost[];
  } catch (error) {
    return [];
  }
}

export default async function AdminDashboardPage() {
    const posts = await getBlogs();

    return (
        <main className="flex min-h-screen flex-col items-center p-8 md:p-12 lg:p-24 bg-muted/40">
           <div className="w-full max-w-4xl space-y-8">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-3xl">Admin Dashboard</CardTitle>
                        <CardDescription>Create and manage your blog posts from here.</CardDescription>
                    </CardHeader>
                     <CardContent>
                         <Link href="/" className="text-primary hover:underline">
                            Go back to Home
                        </Link>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Create New Post</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <CreatePostForm />
                    </CardContent>
                </Card>

                 <Card>
                    <CardHeader>
                        <CardTitle>Existing Posts</CardTitle>
                        <CardDescription>You have {posts.length} post(s).</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {posts.length > 0 ? (
                            posts.map((post) => (
                               <div key={post.slug} className="flex items-start gap-4 p-4 border rounded-lg">
                                 <Image 
                                    src={post.imageUrl}
                                    alt={post.title}
                                    width={120}
                                    height={80}
                                    className="rounded-md object-cover"
                                 />
                                 <div className="flex-1">
                                    <h3 className="font-bold text-lg">{post.title}</h3>
                                    <div className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                                       <span>By {post.author}</span>
                                       <Badge variant="outline">{new Date(post.date).toLocaleDateString()}</Badge>
                                    </div>
                                     <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{post.content}</p>
                                     <Link href={`/blog/${post.slug}`} className="text-sm text-primary hover:underline mt-2 inline-block">
                                        Read more &rarr;
                                     </Link>
                                 </div>
                               </div>
                            ))
                        ) : (
                            <p>No posts yet. Create one above to get started!</p>
                        )}
                    </CardContent>
                </Card>
           </div>
        </main>
    );
}

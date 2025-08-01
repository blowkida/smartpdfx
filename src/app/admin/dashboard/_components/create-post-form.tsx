
"use client";

import { useState, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from '@/hooks/use-toast';
import { createPost } from '@/app/actions/blog';
import { Loader2, Image as ImageIcon, Sparkles, Bold, Italic, Underline, Strikethrough, AlignLeft, AlignCenter, AlignRight, AlignJustify, MoreHorizontal, Maximize, Code, Eye } from 'lucide-react';

const MenubarItem = ({ children }: { children: React.ReactNode }) => (
    <button type="button" className="px-3 py-1.5 text-sm rounded-md hover:bg-muted">{children}</button>
);

export function CreatePostForm() {
    const [isLoading, setIsLoading] = useState(false);
    const [content, setContent] = useState('');
    const { toast } = useToast();
    const formRef = useRef<HTMLFormElement>(null);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setIsLoading(true);

        const formData = new FormData(event.currentTarget);
        // We need to append the content manually because contentEditable is not a standard form input
        formData.set('content', content);

        const result = await createPost(formData);

        if (result?.error) {
            toast({
                title: "Error",
                description: result.error,
                variant: "destructive",
            });
        } else {
            toast({
                title: "Success",
                description: "Your blog post has been created!",
            });
            formRef.current?.reset();
            setContent(''); // Clear the editor content
        }

        setIsLoading(false);
    };
    
    const handleFormat = (command: string) => {
        document.execCommand(command, false);
    }

    return (
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" required />
            </div>
             <div className="space-y-4">
                <Label htmlFor="content-editor">Content</Label>
                <div className="flex items-center gap-2">
                    <Button type="button" variant="outline"><ImageIcon className="mr-2 h-4 w-4"/> Add Image</Button>
                    <Button type="button" variant="outline"><Sparkles className="mr-2 h-4 w-4"/> AI Writer</Button>
                </div>
                <div className="rounded-lg border bg-card">
                    <div className="p-2 border-b flex flex-wrap items-center gap-1">
                        <div className="flex items-center">
                            <MenubarItem>File</MenubarItem>
                            <MenubarItem>Edit</MenubarItem>
                            <MenubarItem>Insert</MenubarItem>
                            <MenubarItem>Format</MenubarItem>
                            <MenubarItem>Table</MenubarItem>
                        </div>
                        <div className="h-6 border-l mx-2"></div>
                        <div className="flex items-center gap-1">
                             <Button type="button" variant="ghost" size="icon" className="h-8 w-8"><Maximize className="h-4 w-4"/></Button>
                             <Button type="button" variant="ghost" size="icon" className="h-8 w-8"><Code className="h-4 w-4"/></Button>
                             <Button type="button" variant="ghost" size="icon" className="h-8 w-8"><Eye className="h-4 w-4"/></Button>
                             <div className="h-6 border-l mx-2"></div>
                             <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleFormat('bold')}><Bold className="h-4 w-4"/></Button>
                             <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleFormat('italic')}><Italic className="h-4 w-4"/></Button>
                             <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleFormat('underline')}><Underline className="h-4 w-4"/></Button>
                             <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleFormat('strikeThrough')}><Strikethrough className="h-4 w-4"/></Button>
                             <div className="h-6 border-l mx-2"></div>
                             <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleFormat('justifyLeft')}><AlignLeft className="h-4 w-4"/></Button>
                             <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleFormat('justifyCenter')}><AlignCenter className="h-4 w-4"/></Button>
                             <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleFormat('justifyRight')}><AlignRight className="h-4 w-4"/></Button>
                             <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleFormat('justifyFull')}><AlignJustify className="h-4 w-4"/></Button>
                             <div className="h-6 border-l mx-2"></div>
                             <Button type="button" variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4"/></Button>
                        </div>
                    </div>
                     <div 
                        id="content-editor"
                        contentEditable={true}
                        onInput={e => setContent(e.currentTarget.innerHTML)}
                        className="w-full min-h-[300px] p-4 focus:outline-none rounded-b-lg"
                        dangerouslySetInnerHTML={{ __html: content }}
                     >
                     </div>
                     {/* Hidden textarea to hold the HTML content for form submission */}
                     <Textarea 
                        name="content" 
                        value={content} 
                        readOnly
                        className="hidden"
                     />
                </div>
            </div>
             <div className="space-y-2">
                <Label htmlFor="author">Author</Label>
                <Input id="author" name="author" required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="image">Featured Image</Label>
                <Input id="image" name="image" type="file" required accept="image/*" />
            </div>
            <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Publishing...</> : "Publish Post"}
            </Button>
        </form>
    );
}

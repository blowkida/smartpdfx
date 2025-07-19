"use client";

import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { blockList as initialBlockList } from "@/lib/data";
import type { BlockedNumber } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Trash2 } from "lucide-react";

export default function BlockListPage() {
    const [blockedNumbers, setBlockedNumbers] = useState<BlockedNumber[]>(initialBlockList);
    const { toast } = useToast();
    
    const handleUnblock = (id: string, number: string) => {
        setBlockedNumbers(blockedNumbers.filter((item) => item.id !== id));
        toast({
            title: "Number Unblocked",
            description: `${number} has been removed from your block list.`,
        });
    };

    return (
        <main className="flex-1 p-6 md:p-8">
            <header className="mb-8">
                <h1 className="text-3xl font-bold font-headline">Block List</h1>
                <p className="text-muted-foreground">Manage the numbers you have manually blocked.</p>
            </header>
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Number</TableHead>
                                <TableHead>Name / Label</TableHead>
                                <TableHead>Date Added</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {blockedNumbers.length > 0 ? blockedNumbers.map((item) => (
                                <TableRow key={item.id}>
                                    <TableCell className="font-mono">{item.number}</TableCell>
                                    <TableCell>{item.name || "-"}</TableCell>
                                    <TableCell>{new Date(item.dateAdded).toLocaleDateString()}</TableCell>
                                    <TableCell className="text-right">
                                        <Button 
                                            variant="ghost" 
                                            size="icon" 
                                            onClick={() => handleUnblock(item.id, item.number)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                                        Your block list is empty.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </main>
    );
}

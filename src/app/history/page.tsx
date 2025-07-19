"use client";

import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, UserCircle } from "lucide-react";
import { callHistory as initialCallHistory } from "@/lib/data";
import type { Call } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

const StatusBadge = ({ status }: { status: Call['status'] }) => {
    switch (status) {
        case 'Spam':
            return <Badge variant="destructive">Spam</Badge>;
        case 'Blocked':
            return <Badge variant="secondary">Blocked</Badge>;
        case 'Identified':
            return <Badge variant="default">Identified</Badge>;
        default:
            return <Badge variant="outline">Unknown</Badge>;
    }
};

export default function CallHistoryPage() {
    const [calls, setCalls] = useState<Call[]>(initialCallHistory);
    const { toast } = useToast();

    const handleBlock = (number: string) => {
        toast({
            title: "Number Blocked",
            description: `${number} has been added to your block list.`,
        });
    };

    const handleReport = (number: string) => {
        toast({
            title: "Number Reported",
            description: `Thank you for reporting ${number}.`,
        });
    };
    
    return (
        <main className="flex-1 p-6 md:p-8">
            <header className="mb-8">
                <h1 className="text-3xl font-bold font-headline">Call History</h1>
                <p className="text-muted-foreground">Review your recent incoming, outgoing, and missed calls.</p>
            </header>
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Caller</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Time</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {calls.map((call) => (
                                <TableRow key={call.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-10 w-10">
                                                <AvatarImage src={call.avatar} data-ai-hint="person company" alt={call.caller} />
                                                <AvatarFallback><UserCircle className="h-5 w-5"/></AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-medium">{call.caller}</p>
                                                <p className="text-sm text-muted-foreground">{call.number}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>{call.type}</TableCell>
                                    <TableCell>{call.time}</TableCell>
                                    <TableCell><StatusBadge status={call.status} /></TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => handleBlock(call.number)}>Block Number</DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleReport(call.number)}>Report as Spam</DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </main>
    );
}

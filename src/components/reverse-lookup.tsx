"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, Search, UserCircle, Shield, Briefcase, FileText } from "lucide-react";
import { identifyUnknownCaller, IdentifyUnknownCallerOutput } from "@/ai/flows/identify-unknown-caller";
import { displayWorkProfile, DisplayWorkProfileOutput } from "@/ai/flows/display-work-profile";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

type Result = {
    identity: IdentifyUnknownCallerOutput;
    workProfile: DisplayWorkProfileOutput;
};

export function ReverseLookup() {
    const [phoneNumber, setPhoneNumber] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<Result | null>(null);
    const { toast } = useToast();

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!phoneNumber) {
            toast({
                title: "Error",
                description: "Please enter a phone number.",
                variant: "destructive",
            });
            return;
        }

        setLoading(true);
        setResult(null);

        try {
            const [identity, workProfile] = await Promise.all([
                identifyUnknownCaller({ phoneNumber }),
                displayWorkProfile({ phoneNumber }),
            ]);
            setResult({ identity, workProfile });
        } catch (error) {
            console.error(error);
            toast({
                title: "Error",
                description: "Failed to look up the number. Please try again.",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const renderResult = () => {
        if (loading) {
            return (
                <Card className="mt-6">
                    <CardContent className="p-6">
                        <div className="flex items-center space-x-4">
                            <Skeleton className="h-16 w-16 rounded-full" />
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-[250px]" />
                                <Skeleton className="h-4 w-[200px]" />
                            </div>
                        </div>
                        <div className="mt-6 space-y-4">
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-3/4" />
                        </div>
                    </CardContent>
                </Card>
            );
        }

        if (!result) {
            return null;
        }

        return (
            <Card className="mt-6 animate-in fade-in-50">
                <CardHeader>
                    <CardTitle className="flex items-start gap-4">
                        <Avatar className="h-16 w-16 border-4 shrink-0" style={{ borderColor: result.workProfile.profileColor || 'transparent' }}>
                            <AvatarImage data-ai-hint="person face" src={`https://placehold.co/128x128.png`} alt="Caller" />
                            <AvatarFallback><UserCircle className="h-8 w-8" /></AvatarFallback>
                        </Avatar>
                        <div>
                            <p>{result.workProfile.companyName}</p>
                            <p className="text-sm font-normal text-muted-foreground">{result.workProfile.designation}</p>
                        </div>
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center gap-2">
                        {result.identity.isSpam ? (
                            <Badge variant="destructive">Spam</Badge>
                        ) : (
                            <Badge variant="secondary">Verified</Badge>
                        )}
                        <p className="font-medium">{result.identity.callerType}</p>
                    </div>
                    
                    <div className="space-y-2">
                        <h4 className="font-semibold flex items-center gap-2"><FileText className="h-4 w-4 text-primary"/>Community Summary</h4>
                        <p className="text-muted-foreground text-sm">{result.identity.communityReportsSummary}</p>
                    </div>

                    <div className="space-y-2">
                        <h4 className="font-semibold flex items-center gap-2"><Shield className="h-4 w-4 text-primary"/>AI Validation</h4>
                        <p className="text-muted-foreground text-sm">{result.identity.aiValidation}</p>
                    </div>
                </CardContent>
            </Card>
        );
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Reverse Number Lookup</CardTitle>
                <CardDescription>Enter a phone number to identify the caller and check for spam reports.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-center gap-2">
                    <div className="relative w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input
                            type="tel"
                            placeholder="e.g., +14155550000"
                            className="pl-10 w-full"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            disabled={loading}
                        />
                    </div>
                    <Button type="submit" className="w-full sm:w-auto" disabled={loading}>
                        {loading ? (
                            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait</>
                        ) : (
                            "Look up"
                        )}
                    </Button>
                </form>
                {renderResult()}
            </CardContent>
        </Card>
    );
}

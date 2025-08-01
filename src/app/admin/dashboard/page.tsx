
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export default function AdminDashboardPage() {
    return (
        <main className="flex items-center justify-center min-h-screen bg-muted/40">
           <Card className="w-full max-w-md text-center">
                <CardHeader>
                    <CardTitle className="text-3xl">Admin Dashboard</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>Welcome, Admin!</p>
                    <p className="mt-4 text-sm text-muted-foreground">This is a placeholder page for your dashboard content.</p>
                     <Link href="/" className="text-primary hover:underline mt-6 inline-block">
                        Go back to Home
                    </Link>
                </CardContent>
            </Card>
        </main>
    );
}

"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Building2, CheckCircle2, AlertCircle, LogIn, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/components/providers/AuthProvider";

interface InvitePreview {
    email: string;
    role: string;
    companyName: string;
    status: string;
    expired: boolean;
}

const ROLE_LABELS: Record<string, string> = {
    admin: "Admin",
    legal: "Legal",
    finance: "Finance",
    operations: "Operations",
    viewer: "Viewer",
};

function JoinCompanyContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get("token");
    const { user, isAuthenticated, isLoading: authLoading } = useAuth();

    const [preview, setPreview] = useState<InvitePreview | null>(null);
    const [loading, setLoading] = useState(!!token);
    const [error, setError] = useState("");
    const [accepting, setAccepting] = useState(false);

    useEffect(() => {
        if (!token) return;
        let cancelled = false;

        (async () => {
            try {
                const res = await fetch(`/api/team/accept?token=${encodeURIComponent(token)}`, {
                    credentials: "include",
                });
                const data = await res.json();
                if (cancelled) return;
                if (!res.ok || !data.success) {
                    setError(data.error || "This invite link is invalid.");
                } else {
                    setPreview(data.data);
                }
            } catch {
                if (!cancelled) setError("Couldn't reach the server. Please try again.");
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [token]);

    const handleAccept = async () => {
        if (!token) return;
        setAccepting(true);
        setError("");
        try {
            const res = await fetch("/api/team/accept", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ token }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                setError(data.error || "Couldn't accept this invite.");
                setAccepting(false);
                return;
            }
            router.push("/dashboard");
        } catch {
            setError("Couldn't reach the server. Please try again.");
            setAccepting(false);
        }
    };

    // No token — this page's job is accepting invites, not browsing companies.
    if (!token) {
        return (
            <Card className="w-full max-w-md">
                <CardHeader className="text-center space-y-2">
                    <div className="mx-auto w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Building2 className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle>Join a company</CardTitle>
                    <CardDescription>
                        You need an invitation link from a company admin to join their workspace.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    <Button className="w-full" onClick={() => router.push("/create-company")}>
                        Create a new company instead
                    </Button>
                    <Button variant="outline" className="w-full" onClick={() => router.push("/login")}>
                        Back to login
                    </Button>
                </CardContent>
            </Card>
        );
    }

    if (loading || authLoading) {
        return (
            <div className="flex flex-col items-center gap-3 text-muted-foreground">
                <Loader2 className="w-6 h-6 animate-spin" />
                <p className="text-sm">Checking your invite...</p>
            </div>
        );
    }

    if (error && !preview) {
        return (
            <Card className="w-full max-w-md">
                <CardHeader className="text-center space-y-2">
                    <div className="mx-auto w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center">
                        <AlertCircle className="w-6 h-6 text-destructive" />
                    </div>
                    <CardTitle>Invite not found</CardTitle>
                    <CardDescription>{error}</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button variant="outline" className="w-full" onClick={() => router.push("/login")}>
                        Back to login
                    </Button>
                </CardContent>
            </Card>
        );
    }

    if (!preview) return null;

    if (preview.status === "active") {
        return (
            <Card className="w-full max-w-md">
                <CardHeader className="text-center space-y-2">
                    <div className="mx-auto w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                        <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                    </div>
                    <CardTitle>Already joined</CardTitle>
                    <CardDescription>This invite has already been accepted.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button className="w-full" onClick={() => router.push("/dashboard")}>
                        Go to dashboard
                    </Button>
                </CardContent>
            </Card>
        );
    }

    if (preview.expired) {
        return (
            <Card className="w-full max-w-md">
                <CardHeader className="text-center space-y-2">
                    <div className="mx-auto w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
                        <AlertCircle className="w-6 h-6 text-amber-600" />
                    </div>
                    <CardTitle>Invite expired</CardTitle>
                    <CardDescription>
                        This invite to join {preview.companyName} has expired. Ask an admin to resend it.
                    </CardDescription>
                </CardHeader>
            </Card>
        );
    }

    const redirect = `/join-company?token=${encodeURIComponent(token)}`;

    if (!isAuthenticated) {
        return (
            <Card className="w-full max-w-md">
                <CardHeader className="text-center space-y-2">
                    <div className="mx-auto w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Building2 className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle>Join {preview.companyName}</CardTitle>
                    <CardDescription>
                        You&apos;ve been invited as <Badge variant="secondary">{ROLE_LABELS[preview.role] || preview.role}</Badge>.
                        {" "}Log in or create an account with <strong>{preview.email}</strong> to accept.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    <Button
                        className="w-full"
                        onClick={() => router.push(`/login?redirect=${encodeURIComponent(redirect)}&email=${encodeURIComponent(preview.email)}`)}
                    >
                        <LogIn className="w-4 h-4 mr-1.5" /> Log in
                    </Button>
                    <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => router.push(`/signup?redirect=${encodeURIComponent(redirect)}&email=${encodeURIComponent(preview.email)}`)}
                    >
                        <UserPlus className="w-4 h-4 mr-1.5" /> Create an account
                    </Button>
                </CardContent>
            </Card>
        );
    }

    if (user && user.email.toLowerCase() !== preview.email.toLowerCase()) {
        return (
            <Card className="w-full max-w-md">
                <CardHeader className="text-center space-y-2">
                    <div className="mx-auto w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center">
                        <AlertCircle className="w-6 h-6 text-destructive" />
                    </div>
                    <CardTitle>Wrong account</CardTitle>
                    <CardDescription>
                        This invite was sent to <strong>{preview.email}</strong>, but you&apos;re logged in as {user.email}.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => router.push(`/login?redirect=${encodeURIComponent(redirect)}&email=${encodeURIComponent(preview.email)}`)}
                    >
                        Switch account
                    </Button>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="w-full max-w-md">
            <CardHeader className="text-center space-y-2">
                <div className="mx-auto w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>Join {preview.companyName}</CardTitle>
                <CardDescription>
                    You&apos;ll join as <Badge variant="secondary">{ROLE_LABELS[preview.role] || preview.role}</Badge>.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
                {error && <p className="text-sm text-destructive text-center">{error}</p>}
                <Button className="w-full" onClick={handleAccept} disabled={accepting}>
                    {accepting && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}
                    Accept & join
                </Button>
            </CardContent>
        </Card>
    );
}

export default function JoinCompanyPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
            <Suspense
                fallback={
                    <div className="flex flex-col items-center gap-3 text-muted-foreground">
                        <Loader2 className="w-6 h-6 animate-spin" />
                    </div>
                }
            >
                <JoinCompanyContent />
            </Suspense>
        </div>
    );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, FileText, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { forgotPassword } from "@/lib/api";

export default function ForgotPasswordPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.SyntheticEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        const result = await forgotPassword(email);

        if (result.success) {
            router.push(`/otp?email=${encodeURIComponent(email)}`);
        } else {
            setError(result.error || "Something went wrong. Please try again.");
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-sm">
            {/* Brand */}
            <div className="flex items-center gap-2.5 mb-10">
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                    <FileText className="w-4 h-4 text-primary-foreground" />
                </div>
                <span className="font-bold text-lg tracking-tight text-foreground">LegalOS</span>
            </div>

            {/* Heading */}
            <div className="mb-8">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-5">
                    <KeyRound className="w-6 h-6 text-primary" />
                </div>
                <h1 className="text-2xl font-bold text-foreground mb-1">Forgot your password?</h1>
                <p className="text-sm text-muted-foreground">
                    Enter your work email and we&apos;ll send you a verification code.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                    <div className="text-sm text-destructive bg-destructive/8 border border-destructive/20 rounded-lg px-3 py-2.5">
                        {error}
                    </div>
                )}

                <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-sm font-medium">Work email</Label>
                    <Input
                        id="email"
                        type="email"
                        placeholder="you@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="h-10"
                        required
                    />
                </div>

                <Button type="submit" className="w-full h-10" disabled={loading}>
                    {loading
                        ? <><Loader2 className="w-4 h-4 animate-spin" />Sending code...</>
                        : "Send verification code"
                    }
                </Button>
            </form>

            <Link
                href="/login"
                className="mt-6 flex items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to log in
            </Link>
        </div>
    );
}

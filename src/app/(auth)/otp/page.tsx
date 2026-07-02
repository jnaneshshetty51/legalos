"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2, FileText, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { forgotPassword, verifyOtp } from "@/lib/api";

function OtpForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const email = searchParams.get("email") || "";

    const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [error, setError] = useState("");
    const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

    useEffect(() => {
        if (!email) {
            router.replace("/forgot-password");
        }
    }, [email, router]);

    const handleDigitChange = (index: number, value: string) => {
        const clean = value.replace(/[^0-9]/g, "").slice(-1);
        setDigits((prev) => {
            const next = [...prev];
            next[index] = clean;
            return next;
        });
        if (clean && index < 5) {
            inputsRef.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace" && !digits[index] && index > 0) {
            inputsRef.current[index - 1]?.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        const pasted = e.clipboardData.getData("text").replace(/[^0-9]/g, "").slice(0, 6);
        if (pasted.length === 6) {
            e.preventDefault();
            setDigits(pasted.split(""));
            inputsRef.current[5]?.focus();
        }
    };

    const handleSubmit = async (e: React.SyntheticEvent) => {
        e.preventDefault();
        const otp = digits.join("");
        if (otp.length !== 6) {
            setError("Enter the 6-digit code");
            return;
        }
        setLoading(true);
        setError("");

        const result = await verifyOtp(email, otp);

        if (result.success && result.data?.resetToken) {
            router.push(`/reset-password?token=${encodeURIComponent(result.data.resetToken)}`);
        } else {
            setError(result.error || "Invalid code. Please try again.");
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setResending(true);
        setError("");
        const result = await forgotPassword(email);
        setResending(false);
        if (!result.success) {
            setError(result.error || "Couldn't resend the code. Please try again.");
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

            <div className="mb-8">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-5">
                    <ShieldCheck className="w-6 h-6 text-primary" />
                </div>
                <h1 className="text-2xl font-bold text-foreground mb-1">Enter verification code</h1>
                <p className="text-sm text-muted-foreground">
                    We sent a 6-digit code to{" "}
                    <span className="font-medium text-foreground">{email || "your email"}</span>
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                    <div className="text-sm text-destructive bg-destructive/8 border border-destructive/20 rounded-lg px-3 py-2.5">
                        {error}
                    </div>
                )}

                <div className="flex items-center justify-between gap-2">
                    {digits.map((digit, index) => (
                        <Input
                            key={index}
                            ref={(el: HTMLInputElement | null) => { inputsRef.current[index] = el; }}
                            inputMode="numeric"
                            autoComplete={index === 0 ? "one-time-code" : "off"}
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleDigitChange(index, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(index, e)}
                            onPaste={handlePaste}
                            className="h-12 w-11 text-center text-lg font-semibold"
                        />
                    ))}
                </div>

                <Button type="submit" className="w-full h-10" disabled={loading}>
                    {loading
                        ? <><Loader2 className="w-4 h-4 animate-spin" />Verifying...</>
                        : "Verify code"
                    }
                </Button>
            </form>

            <div className="mt-6 flex flex-col items-center gap-3">
                <button
                    type="button"
                    onClick={handleResend}
                    disabled={resending}
                    className="text-sm text-primary hover:underline font-medium disabled:opacity-50"
                >
                    {resending ? "Resending..." : "Resend code"}
                </button>
                <Link
                    href="/login"
                    className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to log in
                </Link>
            </div>
        </div>
    );
}

export default function OtpPage() {
    return (
        <Suspense>
            <OtpForm />
        </Suspense>
    );
}

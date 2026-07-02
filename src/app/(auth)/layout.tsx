import React from "react";

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-background flex">
            {/* Left Form Column */}
            <div className="flex-1 flex flex-col justify-center py-12 px-8 lg:px-16 xl:px-24">
                <div className="w-full max-w-md mx-auto">
                    {children}
                </div>
            </div>

            {/* Right Info Panel - Hidden on mobile */}
            <div className="hidden lg:flex lg:flex-1 lg:items-center lg:justify-center bg-gradient-to-br from-[#0D1119] via-[#0F1520] to-[#0B0F1A] border-l border-border relative overflow-hidden">
                {/* Background gradients */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_30%,rgba(99,102,241,0.18)_0%,transparent_60%)] pointer-events-none" />
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_80%,rgba(139,92,246,0.1)_0%,transparent_50%)] pointer-events-none" />

                <div className="relative z-10 max-w-md px-8">
                    {/* Header */}
                    <div className="mb-10">
                        <p className="text-xs font-bold tracking-widest uppercase text-primary mb-4">
                            Trusted by 2,000+ Indian startups
                        </p>
                        <h2 className="font-display text-3xl font-bold tracking-tight text-foreground mb-4">
                            Your legal department, minus the overhead.
                        </h2>
                        <p className="text-muted-foreground leading-relaxed">
                            Draft, review and track every agreement — with an AI that actually understands Indian company law.
                        </p>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4 mb-10">
                        <div className="bg-surface/50 border border-border/50 rounded-xl p-4">
                            <div className="font-display text-2xl font-bold text-primary mb-1">12,400+</div>
                            <div className="text-xs text-muted-foreground">contracts managed</div>
                        </div>
                        <div className="bg-surface/50 border border-border/50 rounded-xl p-4">
                            <div className="font-display text-2xl font-bold text-primary mb-1">₹840 Cr</div>
                            <div className="text-xs text-muted-foreground">contract value tracked</div>
                        </div>
                        <div className="bg-surface/50 border border-border/50 rounded-xl p-4">
                            <div className="font-display text-2xl font-bold text-primary mb-1">99.2%</div>
                            <div className="text-xs text-muted-foreground">compliance rate</div>
                        </div>
                    </div>

                    {/* Testimonials */}
                    <div className="space-y-4">
                        <div className="bg-surface/50 border border-border/50 rounded-xl p-5">
                            <p className="text-sm text-muted-foreground italic leading-relaxed mb-4">
                                &ldquo;LegalOS cut our contract turnaround from 11 days to under 48 hours.&rdquo;
                            </p>
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-violet flex items-center justify-center text-white font-bold text-sm">
                                    P
                                </div>
                                <div>
                                    <div className="text-sm font-semibold text-foreground">Priya Venkatesh</div>
                                    <div className="text-xs text-muted-foreground">CEO, AstraVeda Healthcare</div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-surface/50 border border-border/50 rounded-xl p-5">
                            <p className="text-sm text-muted-foreground italic leading-relaxed mb-4">
                                &ldquo;Our first funding round was far smoother with all our legal docs in one place.&rdquo;
                            </p>
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-violet flex items-center justify-center text-white font-bold text-sm">
                                    A
                                </div>
                                <div>
                                    <div className="text-sm font-semibold text-foreground">Arjun Mehta</div>
                                    <div className="text-xs text-muted-foreground">Co-founder, BluePeak Logistics</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
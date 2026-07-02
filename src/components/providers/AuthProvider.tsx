"use client";

import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import { useSession, signIn as nextAuthSignIn, signOut as nextAuthSignOut } from "next-auth/react";
import { User, login as apiLogin, signup as apiSignup, logout as apiLogout, getCurrentUser as apiGetCurrentUser } from "@/lib/api";

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;

    // Auth actions
    login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
    signup: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>;
    logout: () => Promise<void>;
    checkAuth: () => Promise<void>;

    // OAuth actions (using NextAuth)
    signInWithOAuth: (provider: "google" | "azure-ad", callbackUrl?: string) => Promise<void>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const { data: session, status: sessionStatus, update: updateSession } = useSession();
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState<User | null>(null);

    const isAuthenticated = !!session?.user || !!user;

    // Check if user is authenticated on mount
    const checkAuth = useCallback(async () => {
        setIsLoading(true);
        try {
            // First check NextAuth session
            if (session?.user) {
                setUser({
                    id: session.user.id,
                    email: session.user.email || "",
                    name: session.user.name || "",
                    emailVerified: false,
                });
                setIsLoading(false);
                return;
            }

            // Fall back to checking our own API
            const response = await apiGetCurrentUser();
            if (response.success && response.data) {
                setUser(response.data);
            } else {
                setUser(null);
            }
        } catch {
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    }, [session?.user]);

    // Login handler (credentials only)
    const login = useCallback(async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
        const response = await apiLogin(email, password);

        if (response.success && response.data?.user) {
            setUser(response.data.user);
            return { success: true };
        }

        return {
            success: false,
            error: response.error || 'Login failed. Please check your credentials.'
        };
    }, []);

    // Signup handler
    const signup = useCallback(async (email: string, password: string, name: string): Promise<{ success: boolean; error?: string }> => {
        const response = await apiSignup(email, password, name);

        if (response.success && response.data?.user) {
            setUser(response.data.user);
            return { success: true };
        }

        return {
            success: false,
            error: response.error || 'Signup failed. Please try again.'
        };
    }, []);

    // Logout handler
    const logout = useCallback(async (): Promise<void> => {
        // Sign out from NextAuth if using OAuth
        await nextAuthSignOut({ redirect: false });

        // Also call our API logout
        await apiLogout();
        setUser(null);
    }, []);

    // OAuth sign in handler
    const signInWithOAuth = useCallback(async (provider: "google" | "azure-ad", callbackUrl: string = "/dashboard") => {
        await nextAuthSignIn(provider, { callbackUrl });
    }, []);

    // Sign out handler
    const signOutHandler = useCallback(async () => {
        await nextAuthSignOut({ callbackUrl: "/login" });
        setUser(null);
    }, []);

    // Check auth on mount and when session changes
    useEffect(() => {
        if (sessionStatus !== "loading") {
            checkAuth();
        }
    }, [sessionStatus, checkAuth]);

    // Sync user from session
    useEffect(() => {
        if (session?.user) {
            setUser({
                id: session.user.id,
                email: session.user.email || "",
                name: session.user.name || "",
                emailVerified: false,
            });
        }
    }, [session]);

    return (
        <AuthContext.Provider
            value={{
                user,
                isLoading: isLoading || sessionStatus === "loading",
                isAuthenticated,
                login,
                signup,
                logout,
                checkAuth,
                signInWithOAuth,
                signOut: signOutHandler,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}

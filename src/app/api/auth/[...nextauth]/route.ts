import NextAuth, { type NextAuthOptions, type User as NextAuthUser } from "next-auth";
import { db, DbUser } from "@/lib/db";
import { verifyPassword } from "@/lib/auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import AzureADProvider from "next-auth/providers/azure-ad";

declare module "next-auth" {
    interface Session {
        user: {
            id: string;
            email: string;
            name: string;
        };
    }

    interface User {
        id: string;
        email: string;
        name: string;
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        id: string;
        email: string;
        name: string;
    }
}

// Find or create user by email
async function findOrCreateUser(
    email: string,
    name: string,
    passwordHash?: string,
    oauthProvider?: string,
    oauthId?: string
): Promise<DbUser | null> {
    const existingUser = db.users.findByEmail(email);

    if (existingUser) {
        // If user exists and trying to link OAuth, return the existing user
        // OAuth accounts can be linked by email
        return existingUser;
    }

    // Create new user
    if (!passwordHash && !oauthProvider) {
        return null;
    }

    const newUser = db.users.create({
        email,
        name,
        passwordHash: passwordHash || "",
        emailVerified: !!oauthProvider, // OAuth emails are pre-verified
    });

    return newUser;
}

export const authOptions: NextAuthOptions = {
    providers: [
        // Google OAuth Provider
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID || "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
            authorization: {
                params: {
                    prompt: "consent",
                    access_type: "offline",
                    response_type: "code",
                },
            },
        }),

        // Microsoft Azure AD Provider
        AzureADProvider({
            clientId: process.env.MICROSOFT_CLIENT_ID || "",
            clientSecret: process.env.MICROSOFT_CLIENT_SECRET || "",
            authorization: {
                params: {
                    prompt: "consent",
                    access_type: "offline",
                    response_type: "code",
                },
            },
        }),

        // Credentials Provider for email/password login
        CredentialsProvider({
            name: "credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials): Promise<NextAuthUser | null> {
                if (!credentials?.email || !credentials?.password) {
                    return null;
                }

                const user = db.users.findByEmail(credentials.email);
                if (!user || !user.passwordHash) {
                    return null;
                }

                const isValid = await verifyPassword(credentials.password, user.passwordHash);
                if (!isValid) {
                    return null;
                }

                return {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                };
            },
        }),
    ],

    session: {
        strategy: "jwt",
        maxAge: 7 * 24 * 60 * 60, // 7 days
    },

    pages: {
        signIn: "/login",
        error: "/login",
    },

    callbacks: {
        // Called when JWT is created or updated
        async jwt({ token, user, account }) {
            // Initial sign in
            if (user) {
                token.id = user.id;
                token.email = user.email;
                token.name = user.name;
            }

            // OAuth sign in - store provider info
            if (account) {
                token.provider = account.provider;
                token.providerAccountId = account.providerAccountId;
            }

            return token;
        },

        // Called when session is accessed
        async session({ session, token }) {
            if (token) {
                session.user.id = token.id;
                session.user.email = token.email;
                session.user.name = token.name;
            }
            return session;
        },

        // Called when user signs in with OAuth
        async signIn({ user, account, profile }): Promise<boolean> {
            if (!account || !user.email) {
                return false;
            }

            const provider = account.provider;
            const name = user.name || "User";

            // Determine full name from profile
            let fullName = name;
            if (provider === "google" && profile) {
                fullName = (profile as { name?: string; given_name?: string; family_name?: string }).name || name;
            } else if (provider === "azure-ad" && profile) {
                fullName = (profile as { name?: string; displayName?: string }).displayName || name;
            }

            const result = await findOrCreateUser(
                user.email,
                fullName,
                undefined,
                provider,
                account.providerAccountId
            );

            if (!result) {
                return false;
            }

            // Update user object with correct ID
            user.id = result.id;
            user.name = result.name;

            return true;
        },
    },

    debug: process.env.NODE_ENV === "development",
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };

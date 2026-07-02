// API client for LegalOS frontend
// Handles all API calls to the backend with consistent error handling

export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
}

export interface User {
    id: string;
    email: string;
    name: string;
    emailVerified: boolean;
    createdAt?: string;
}

export interface AuthResponse {
    user: User;
    token: string;
}

// Base fetch options
const baseFetchOptions: RequestInit = {
    headers: {
        'Content-Type': 'application/json',
    },
    credentials: 'include', // Important for httpOnly cookies
};

// Handle API response and parse JSON
async function handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    try {
        const data = await response.json();
        return {
            success: response.ok,
            ...data,
        };
    } catch {
        return {
            success: false,
            error: 'Failed to parse server response',
        };
    }
}

// Login user
export async function login(email: string, password: string): Promise<ApiResponse<AuthResponse>> {
    try {
        const response = await fetch('/api/auth/login', {
            ...baseFetchOptions,
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        return handleResponse<AuthResponse>(response);
    } catch (error) {
        console.error('Login error:', error);
        return {
            success: false,
            error: 'Network error. Please check your connection.',
        };
    }
}

// Signup user
export async function signup(email: string, password: string, name: string): Promise<ApiResponse<AuthResponse>> {
    try {
        const response = await fetch('/api/auth/signup', {
            ...baseFetchOptions,
            method: 'POST',
            body: JSON.stringify({ email, password, name }),
        });
        return handleResponse<AuthResponse>(response);
    } catch (error) {
        console.error('Signup error:', error);
        return {
            success: false,
            error: 'Network error. Please check your connection.',
        };
    }
}

// Logout user
export async function logout(): Promise<ApiResponse<null>> {
    try {
        const response = await fetch('/api/auth/logout', {
            ...baseFetchOptions,
            method: 'POST',
        });
        return handleResponse<null>(response);
    } catch (error) {
        console.error('Logout error:', error);
        return {
            success: false,
            error: 'Network error. Please check your connection.',
        };
    }
}

// Get current authenticated user
export async function getCurrentUser(): Promise<ApiResponse<User>> {
    try {
        const response = await fetch('/api/auth/me', {
            ...baseFetchOptions,
            method: 'GET',
        });
        return handleResponse<User>(response);
    } catch (error) {
        console.error('Get current user error:', error);
        return {
            success: false,
            error: 'Network error. Please check your connection.',
        };
    }
}

// Request a password reset code
export async function forgotPassword(email: string): Promise<ApiResponse<{ email: string }>> {
    try {
        const response = await fetch('/api/auth/forgot-password', {
            ...baseFetchOptions,
            method: 'POST',
            body: JSON.stringify({ email }),
        });
        return handleResponse<{ email: string }>(response);
    } catch (error) {
        console.error('Forgot password error:', error);
        return {
            success: false,
            error: 'Network error. Please check your connection.',
        };
    }
}

// Verify the OTP sent during the forgot-password flow
export async function verifyOtp(email: string, otp: string): Promise<ApiResponse<{ resetToken: string }>> {
    try {
        const response = await fetch('/api/auth/otp/verify', {
            ...baseFetchOptions,
            method: 'POST',
            body: JSON.stringify({ email, otp }),
        });
        return handleResponse<{ resetToken: string }>(response);
    } catch (error) {
        console.error('Verify OTP error:', error);
        return {
            success: false,
            error: 'Network error. Please check your connection.',
        };
    }
}

// Reset password using the token issued after OTP verification
export async function resetPassword(token: string, password: string): Promise<ApiResponse<AuthResponse>> {
    try {
        const response = await fetch('/api/auth/reset-password', {
            ...baseFetchOptions,
            method: 'POST',
            body: JSON.stringify({ token, password }),
        });
        return handleResponse<AuthResponse>(response);
    } catch (error) {
        console.error('Reset password error:', error);
        return {
            success: false,
            error: 'Network error. Please check your connection.',
        };
    }
}

export interface CompanySummary {
    id: string;
    name: string;
}

// List companies owned by the current user
export async function listCompanies(): Promise<ApiResponse<{ data: CompanySummary[]; total: number }>> {
    try {
        const response = await fetch('/api/companies', {
            ...baseFetchOptions,
            method: 'GET',
        });
        return handleResponse<{ data: CompanySummary[]; total: number }>(response);
    } catch (error) {
        console.error('List companies error:', error);
        return {
            success: false,
            error: 'Network error. Please check your connection.',
        };
    }
}

export interface TeamInvitation {
    id: string;
    email: string;
    name: string;
    role: string;
    invitedAt: string;
    expiresAt: string;
    expired: boolean;
}

// List pending invitations for a company
export async function listTeamInvitations(companyId: string): Promise<ApiResponse<TeamInvitation[]>> {
    try {
        const response = await fetch(`/api/team/invite?companyId=${encodeURIComponent(companyId)}`, {
            ...baseFetchOptions,
            method: 'GET',
        });
        return handleResponse<TeamInvitation[]>(response);
    } catch (error) {
        console.error('List team invitations error:', error);
        return {
            success: false,
            error: 'Network error. Please check your connection.',
        };
    }
}

// Invite one or more people to join a company
export async function inviteTeamMembers(
    companyId: string,
    emails: string[],
    role: string,
    message?: string
): Promise<ApiResponse<{
    invited: Array<{ id: string; email: string; role: string; token: string }>;
    skipped: Array<{ email: string; reason: string }>;
}>> {
    try {
        const response = await fetch('/api/team/invite', {
            ...baseFetchOptions,
            method: 'POST',
            body: JSON.stringify({ companyId, emails, role, message }),
        });
        return handleResponse(response);
    } catch (error) {
        console.error('Invite team members error:', error);
        return {
            success: false,
            error: 'Network error. Please check your connection.',
        };
    }
}

// Cancel a pending invitation
export async function cancelTeamInvite(id: string): Promise<ApiResponse<null>> {
    try {
        const response = await fetch(`/api/team/invite/${id}`, {
            ...baseFetchOptions,
            method: 'DELETE',
        });
        return handleResponse<null>(response);
    } catch (error) {
        console.error('Cancel team invite error:', error);
        return {
            success: false,
            error: 'Network error. Please check your connection.',
        };
    }
}

// Resend a pending invitation (refreshes its token and expiry)
export async function resendTeamInvite(id: string): Promise<ApiResponse<{ id: string; token: string; invitedAt: string }>> {
    try {
        const response = await fetch(`/api/team/invite/${id}`, {
            ...baseFetchOptions,
            method: 'PATCH',
        });
        return handleResponse<{ id: string; token: string; invitedAt: string }>(response);
    } catch (error) {
        console.error('Resend team invite error:', error);
        return {
            success: false,
            error: 'Network error. Please check your connection.',
        };
    }
}

# LegalOS MVP: 30 User Flows Implementation Plan

## Executive Summary

This plan details the phased implementation of the first 30 critical user flows for LegalOS MVP. Based on codebase analysis, approximately **60% of the foundational work is already complete** - auth UI, company setup wizard, AI/chat infrastructure, and API routes exist. The remaining 40% requires functional completion and feature enrichment.

---

## Current Status Assessment

### ✅ Already Built (Foundation Complete)

| Category | Component | Status | Location |
|----------|-----------|--------|----------|
| **Auth** | Login page with email/password + SSO buttons | UI Complete | `src/app/(auth)/login/page.tsx` |
| **Auth** | Signup page with email/password + SSO buttons | UI Complete | `src/app/(auth)/signup/page.tsx` |
| **Auth** | AuthProvider with login/signup/logout/checkAuth | Complete | `src/components/providers/AuthProvider.tsx` |
| **Auth** | Auth API routes (signup, login, logout, me) | Complete | `src/app/api/auth/*` |
| **Auth** | Password hashing, JWT tokens, cookies | Complete | `src/lib/auth.ts` |
| **Company** | 11-step company setup wizard | Complete | `src/app/(onboarding)/create-company/page.tsx` |
| **Company** | CompanyProvider with full CRUD | Complete | `src/components/providers/CompanyProvider.tsx` |
| **Company** | Indian ID validations (CIN, GSTIN, PAN, TAN, DIN) | Complete | `src/lib/company-data.ts` |
| **AI/Chat** | MiniMax API integration with streaming | Complete | `src/lib/ai/minimax.ts` |
| **AI/Chat** | AI prompts with action modes | Complete | `src/lib/ai/prompts.ts` |
| **AI/Chat** | Chat UI (sidebar, input, bubbles, context panel) | UI Complete | `src/app/(dashboard)/chat/page.tsx` |
| **API** | Companies, compliance, contracts, chat APIs | Scaffolded | `src/app/api/*` |

### ⚠️ Partially Built (UI Done, Logic Missing)

| Component | What's Missing | Priority |
|-----------|----------------|----------|
| Google OAuth | Buttons exist, OAuth flow not implemented | HIGH |
| Microsoft OAuth | Buttons exist, OAuth flow not implemented | HIGH |
| Forgot Password | Link exists but page doesn't exist | HIGH |
| Invite Team Member | UI concept exists in settings | MEDIUM |
| Join Company | Flow doesn't exist | MEDIUM |
| Onboarding Questionnaire | 11-step wizard exists, post-setup questionnaire doesn't | LOW |

### ❌ Not Built (Requires New Development)

| Component | Description | Priority |
|-----------|-------------|----------|
| OTP Login | Phone/email OTP verification flow | HIGH |
| Document Upload in Chat | File upload for AI analysis | HIGH |
| Save Conversation | Persist conversations to database | HIGH |
| Export Conversation | PDF/Markdown export | MEDIUM |
| Follow-up Conversation | Thread context management | HIGH |

---

## Phase 1: Authentication & Onboarding (Flows 1-10)

### 1.1 Sign up with Email ✅ ALREADY BUILT
- **Status**: Fully implemented
- **Files**: `src/app/(auth)/signup/page.tsx`, `src/app/api/auth/signup/route.ts`
- **Components**: Password strength indicator, form validation, error handling
- **Action**: No work required

### 1.2 Sign up with Google ❌需要完成
- **Status**: UI exists, OAuth flow not implemented
- **Priority**: HIGH
- **Effort**: Medium
- **Dependencies**: None
- **Tasks**:
  1. Create Google OAuth API route (`/api/auth/google`)
  2. Implement OAuth callback handler
  3. Add Google button click handler (currently just redirects to dashboard)
  4. Create user in DB if not exists, or return existing user
  5. Set auth cookie on successful OAuth
- **Files to modify**:
  - `src/app/(auth)/login/page.tsx`
  - `src/app/(auth)/signup/page.tsx`
  - New: `src/app/api/auth/google/route.ts`

### 1.3 Sign up with Microsoft ❌需要完成
- **Status**: UI exists, OAuth flow not implemented
- **Priority**: HIGH
- **Effort**: Medium
- **Dependencies**: Google OAuth implementation (similar pattern)
- **Tasks**:
  1. Create Microsoft OAuth API route (`/api/auth/microsoft`)
  2. Implement OAuth callback handler
  3. Add Microsoft button click handler
- **Files to modify**:
  - `src/app/(auth)/login/page.tsx`
  - `src/app/(auth)/signup/page.tsx`
  - New: `src/app/api/auth/microsoft/route.ts`

### 1.4 Login ✅ ALREADY BUILT
- **Status**: Fully implemented with email/password + SSO buttons
- **Files**: `src/app/(auth)/login/page.tsx`, `src/app/api/auth/login/route.ts`
- **Action**: No work required

### 1.5 Forgot Password ❌需要建造
- **Status**: Link exists in login page but forgot-password page doesn't exist
- **Priority**: HIGH
- **Effort**: Small
- **Dependencies**: Email service (can mock for MVP)
- **Tasks**:
  1. Create forgot-password page (`src/app/(auth)/forgot-password/page.tsx`)
  2. Create API route for sending reset email (`/api/auth/forgot-password`)
  3. Create reset-password page (`src/app/(auth)/reset-password/page.tsx`)
  4. Create API route for resetting password (`/api/auth/reset-password`)
  5. Add token validation logic
- **Files to create**:
  - `src/app/(auth)/forgot-password/page.tsx`
  - `src/app/(auth)/reset-password/page.tsx`
  - `src/app/api/auth/forgot-password/route.ts`
  - `src/app/api/auth/reset-password/route.ts`

### 1.6 OTP Login ❌需要建造
- **Status**: Not built
- **Priority**: HIGH
- **Effort**: Medium
- **Dependencies**: SMS/Email service
- **Tasks**:
  1. Create OTP login page (`src/app/(auth)/otp/page.tsx`)
  2. Create API route for sending OTP (`/api/auth/send-otp`)
  3. Create API route for verifying OTP (`/api/auth/verify-otp`)
  4. Implement OTP generation (6-digit, 5-minute expiry)
  5. Handle OTP resend logic
  6. Create/return user on successful OTP verification

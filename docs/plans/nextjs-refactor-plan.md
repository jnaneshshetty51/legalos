# LegalOS Next.js Refactor Plan

## Tech Stack
- **Framework:** Next.js 14+ with App Router
- **Styling:** Tailwind CSS + CSS Variables for theme
- **Components:** Shadcn UI (Radix primitives + Tailwind)
- **Icons:** Lucide React (consistent with existing)
- **State:** React Server Components + Client Components where needed
- **API:** Next.js API Routes with mock data

---

## Project Structure

```
legalos/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   ├── forgot-password/page.tsx
│   │   └── layout.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx          # Dashboard shell with sidebar
│   │   ├── page.tsx            # Dashboard home
│   │   ├── contracts/
│   │   │   ├── page.tsx        # Contracts list
│   │   │   ├── [id]/page.tsx   # Contract detail
│   │   │   └── new/page.tsx    # Create contract wizard
│   │   ├── chat/page.tsx       # AI Legal Chat
│   │   ├── compliance/
│   │   │   ├── page.tsx        # Compliance dashboard
│   │   │   └── calendar/page.tsx
│   │   ├── vault/
│   │   │   ├── page.tsx        # Document vault
│   │   │   └── [folder]/page.tsx
│   │   └── settings/
│   │       ├── page.tsx
│   │       └── company/page.tsx
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts
│   │   ├── contracts/route.ts
│   │   ├── chat/route.ts
│   │   ├── compliance/route.ts
│   │   └── upload/route.ts
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                     # Shadcn components
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── dropdown-menu.tsx
│   │   ├── tabs.tsx
│   │   ├── badge.tsx
│   │   ├── avatar.tsx
│   │   ├── toast.tsx
│   │   └── ...
│   ├── auth/
│   │   ├── login-form.tsx
│   │   ├── signup-form.tsx
│   │   ├── otp-input.tsx
│   │   └── auth-shell.tsx
│   ├── layout/
│   │   ├── sidebar.tsx
│   │   ├── topbar.tsx
│   │   ├── command-palette.tsx
│   │   └── breadcrumb.tsx
│   ├── contracts/
│   │   ├── contract-card.tsx
│   │   ├── contract-table.tsx
│   │   ├── contract-detail.tsx
│   │   ├── contract-wizard.tsx
│   │   ├── clause-list.tsx
│   │   └── version-history.tsx
│   ├── chat/
│   │   ├── chat-window.tsx
│   │   ├── message-bubble.tsx
│   │   ├── prompt-suggestions.tsx
│   │   └── chat-input.tsx
│   ├── compliance/
│   │   ├── compliance-stats.tsx
│   │   ├── deadline-list.tsx
│   │   ├── filing-timeline.tsx
│   │   └── calendar-view.tsx
│   ├── vault/
│   │   ├── file-grid.tsx
│   │   ├── file-list.tsx
│   │   ├── file-preview.tsx
│   │   └── folder-nav.tsx
│   └── shared/
│       ├── risk-badge.tsx
│       ├── status-badge.tsx
│       ├── health-gauge.tsx
│       ├── activity-feed.tsx
│       └── empty-state.tsx
├── lib/
│   ├── utils.ts               # cn() helper, formatters
│   ├── constants.ts           # NAV_ITEMS, CONTRACT_TYPES, etc.
│   ├── validators.ts          # Zod schemas
│   ├── types.ts               # TypeScript interfaces
│   └── mock-data.ts           # Mock data matching existing JSX
├── hooks/
│   ├── use-sidebar.ts
│   ├── use-command-palette.ts
│   ├── use-chat.ts
│   └── use-contracts.ts
├── styles/
│   └── theme.css              # CSS variables for design tokens
└── package.json
```

---

## Design System (From Existing JSX)

### Color Palette
```css
/* Primary */
--primary: #6366F1;
--primary-hover: #5b5ef0;
--violet: #8B5CF6;

/* Status */
--success: #10B981;
--warning: #F59E0B;
--danger: #F43F5E;
--info: #0EA5E9;

/* Dark Theme (default) */
--bg: #0B0D12;
--bg-2: #0F1218;
--surface: #14171F;
--surface-2: #1A1E27;
--surface-3: #21262F;
--border: #262B36;
--border-soft: #1D222B;
--track: #22272F;

/* Text */
--text: #E7E9EE;
--text-2: #A0A6B2;
--text-muted: #6A7180;

/* Light Theme */
--bg-light: #F6F7F9;
--bg-2-light: #FFFFFF;
--surface-light: #FFFFFF;
--surface-2-light: #F4F5F8;
--surface-3-light: #ECEEF2;
--border-light: #E4E7EC;
--text-light: #0F1320;
--text-2-light: #525A6B;
```

### Typography
```css
--font: 'Inter', system-ui, sans-serif;
--display: 'Inter Tight', sans-serif;
--mono: 'JetBrains Mono', monospace;

/* Scale */
--h1: 26px / 700 / -0.02em
--h2: 19px / 600 / -0.01em
--body: 14px / 400
--small: 12px / 400
```

### Spacing & Border Radius
```css
--r: 14px;        /* Default radius */
--r-sm: 9px;      /* Small radius */
--r-lg: 16px;     /* Large radius */

/* Shadows */
--shadow: 0 1px 2px rgba(0,0,0,.5), 0 12px 30px -12px rgba(0,0,0,.6);
```

---

## Component Migration Map

### From LegalOS.jsx → Next.js

| Original Component | New Location | Notes |
|-------------------|--------------|-------|
| `LegalOS` (root) | `app/(dashboard)/layout.tsx` | Split into Sidebar + Topbar |
| `Dashboard` | `app/(dashboard)/page.tsx` | Main dashboard |
| `Contracts` | `app/(dashboard)/contracts/page.tsx` | Contract list |
| `ContractDetail` | `app/(dashboard)/contracts/[id]/page.tsx` | Dynamic route |
| `AIAssistant` | `app/(dashboard)/chat/page.tsx` | Chat interface |
| `Compliance` | `app/(dashboard)/compliance/page.tsx` | Compliance dashboard |
| `Vault` | `app/(dashboard)/vault/page.tsx` | Document vault |
| `SettingsPage` | `app/(dashboard)/settings/page.tsx` | Settings |
| `CommandPalette` | `components/layout/command-palette.tsx` | Modal component |
| `HealthGauge` | `components/shared/health-gauge.tsx` | SVG component |
| `RiskDonut` | `components/shared/risk-donut.tsx` | SVG component |
| `Badge` helper | `components/ui/badge.tsx` | Shadcn Badge |
| `Avatar` helper | `components/ui/avatar.tsx` | Shadcn Avatar |
| `riskClass()` | `lib/utils.ts` | Utility function |
| `statusClass()` | `lib/utils.ts` | Utility function |

### From LegalOS-Auth.jsx → Next.js

| Original | New Location | Notes |
|----------|--------------|-------|
| `App` (root) | `app/(auth)/layout.tsx` | Auth layout with panel |
| `SignupEmail` | `app/(auth)/signup/page.tsx` | Email signup |
| `SignupGoogle` | `app/(auth)/signup/page.tsx` | Google OAuth |
| `SignupMicrosoft` | `app/(auth)/signup/page.tsx` | Microsoft OAuth |
| `Login` | `app/(auth)/login/page.tsx` | Login page |
| `ForgotPassword` | `app/(auth)/forgot-password/page.tsx` | Password reset |
| `OTPLogin` | `app/(auth)/login/page.tsx` | OTP flow |
| `InviteTeam` | `app/(dashboard)/settings/team/page.tsx` | Team settings |
| `CreateCompany` | `app/onboarding/create-company/page.tsx` | Onboarding |
| `JoinCompany` | `app/onboarding/join-company/page.tsx` | Join workspace |
| `Onboarding` | `app/onboarding/page.tsx` | Full onboarding flow |
| `AuthShell` | `components/auth/auth-shell.tsx` | Layout component |
| `Field` | `components/ui/input.tsx` | Shadcn Input |
| `Btn` | `components/ui/button.tsx` | Shadcn Button |
| `Logo` | `components/auth/logo.tsx` | LegalOS logo |
| `Icon` object | `components/icons.tsx` | SVG icon exports |

---

## Implementation Phases

### Phase 1: Project Setup (2 days)
- [ ] Initialize Next.js 14 project with App Router
- [ ] Configure Tailwind CSS with design tokens
- [ ] Install and configure Shadcn UI
- [ ] Set up project structure (folders, aliases)
- [ ] Create CSS variables theme system
- [ ] Configure lucide-react icons

### Phase 2: Shared Components (3 days)
- [ ] Build Shadcn UI base components (button, input, card, badge, avatar, dialog, tabs)
- [ ] Create shared components (RiskBadge, StatusBadge, EmptyState)
- [ ] Build layout components (Sidebar, Topbar, Breadcrumb)
- [ ] Create theme toggle (dark/light mode)
- [ ] Build CommandPalette component

### Phase 3: Auth Flow (3 days)
- [ ] Migrate AuthShell layout component
- [ ] Build Login page with email/password
- [ ] Build Signup page (email, Google, Microsoft options)
- [ ] Build Forgot Password flow
- [ ] Build OTP login flow
- [ ] Create API route for auth (mock)

### Phase 4: Dashboard (2 days)
- [ ] Build Dashboard layout with sidebar
- [ ] Migrate HealthGauge component
- [ ] Migrate RiskDonut component
- [ ] Build ActivityFeed component
- [ ] Build AI Suggestions panel
- [ ] Build Recent Contracts table

### Phase 5: Contracts Module (4 days)
- [ ] Build Contracts list page with filters
- [ ] Create ContractTable with sorting/filtering
- [ ] Build ContractDetail page with tabs (Review, Clauses, Versions)
- [ ] Build Contract Wizard (multi-step form)
- [ ] Create ClauseLibrary component
- [ ] Build VersionHistory timeline

### Phase 6: AI Chat (3 days)
- [ ] Build ChatWindow component
- [ ] Create MessageBubble (AI, user, tool cards)
- [ ] Build ChatInput with send button
- [ ] Create PromptSuggestions component
- [ ] Build ChatHistory sidebar
- [ ] Create API route for chat (mock AI responses)

### Phase 7: Compliance Module (2 days)
- [ ] Build ComplianceDashboard with stats
- [ ] Create ComplianceStats grid
- [ ] Build DeadlineList with status colors
- [ ] Create FilingTimeline component
- [ ] Build ComplianceCalendar view

### Phase 8: Document Vault (2 days)
- [ ] Build Vault layout with folder nav
- [ ] Create FileGrid view
- [ ] Create FileList view with toggle
- [ ] Build FilePreview panel
- [ ] Create file upload component
- [ ] Build folder management

### Phase 9: Settings & Onboarding (2 days)
- [ ] Build Settings page with tabs
- [ ] Create Profile settings
- [ ] Create Organization settings (CIN, GSTIN, etc.)
- [ ] Build Billing/Plan settings
- [ ] Build Team management (Invite flow)
- [ ] Create Onboarding wizard

### Phase 10: Polish & Integration (2 days)
- [ ] Add loading states and skeletons
- [ ] Add error boundaries
- [ ] Add toast notifications
- [ ] Add responsive design (mobile)
- [ ] Add keyboard shortcuts
- [ ] Test all user flows

---

## API Routes (Mock)

### Auth
```
POST /api/auth/login     → { email, password } → { user, token }
POST /api/auth/signup    → { email, password, name } → { user, token }
POST /api/auth/verify    → { email, code } → { verified }
POST /api/auth/forgot    → { email } → { sent }
POST /api/auth/reset     → { token, password } → { success }
```

### Contracts
```
GET  /api/contracts              → { contracts: Contract[] }
GET  /api/contracts/:id          → { contract: Contract }
POST /api/contracts              → { contract } → Contract
PUT  /api/contracts/:id          → { contract } → Contract
DELETE /api/contracts/:id        → { deleted }
POST /api/contracts/generate     → { type, fields } → Contract
POST /api/contracts/review       → { file } → Review
```

### Chat
```
POST /api/chat           → { message, context } → { response, confidence }
GET  /api/chat/history   → { messages: Message[] }
POST /api/chat/upload    → { file } → { extracted }
```

### Compliance
```
GET  /api/compliance           → { deadlines: Deadline[] }
GET  /api/compliance/calendar  → { events: CalendarEvent[] }
POST /api/compliance/remind    → { deadlineId } → { sent }
```

---

## Indian Legal Context (Preserved)

### Company Identifiers
- **CIN:** 21-character MCA format `U72900KA2022PTC161204`
- **GSTIN:** 15-digit format `29ABCDE1234F1Z5`
- **PAN:** 10-char alphanumeric `AABCB1234P`

### Compliance Types
- GST filings (GSTR-1, GSTR-3B)
- TDS/TCS
- ROC filings (Annual, Event-based)
- PF/ESI
- Professional Tax
- Director KYC (DIR-3)

### Financial Year
- April 1 to March 31
- Indian notation: FY 2025-26

### Currency
- ₹ (INR) with Indian comma notation: ₹48,00,000 = 4,800,000

---

## Migration Checklist

- [ ] Initialize Next.js project
- [ ] Configure Tailwind + Shadcn
- [ ] Create design tokens as CSS variables
- [ ] Build shared UI components
- [ ] Migrate auth flow
- [ ] Migrate dashboard
- [ ] Migrate contracts module
- [ ] Migrate AI chat
- [ ] Migrate compliance
- [ ] Migrate vault
- [ ] Add settings & onboarding
- [ ] Test all flows
- [ ] Responsive design pass
- [ ] Performance optimization

---

## File Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Pages | `page.tsx` | `contracts/page.tsx` |
| Layouts | `layout.tsx` | `dashboard/layout.tsx` |
| Components | `PascalCase.tsx` | `ContractCard.tsx` |
| Hooks | `camelCase.ts` | `useContracts.ts` |
| Utils | `camelCase.ts` | `formatters.ts` |
| Types | `types.ts` | `lib/types.ts` |
| Constants | `constants.ts` | `lib/constants.ts` |
| API Routes | `route.ts` | `contracts/route.ts` |

---

## Key Dependencies

```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "lucide-react": "^0.300.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.0.0",
    "@radix-ui/react-dialog": "^1.0.0",
    "@radix-ui/react-dropdown-menu": "^2.0.0",
    "@radix-ui/react-tabs": "^1.0.0",
    "@radix-ui/react-avatar": "^1.0.0",
    "@radix-ui/react-toast": "^1.0.0",
    "zod": "^3.22.0",
    "tailwindcss": "^3.4.0"
  }
}
# LegalOS — Enterprise Legal Management & Compliance OS for Indian Companies

> 📸 **Visual Tour & Project Stage Report**: Want to see what the project looks like without deploying? Check out the complete [**Project Visual Showcase & Status Report (26 Screen Captures)**](docs/PROJECT_STATUS.md).

LegalOS is an enterprise-grade legal management platform tailored for Indian companies and startups. It centralizes contract lifecycle management (CLM), AI-assisted contract review and risk scoring, MCA-21/GST/TDS statutory compliance tracking, eSign orchestration, and secure corporate document vaulting.

---

## 🚀 Key Modules & Capabilities

1. **Executive Dashboard**: Real-time legal health score gauge, contract risk distribution, upcoming MCA/GST statutory deadlines, and recent entity activities.
2. **Contract Lifecycle Management (CLM)**:
   - Dynamic contract drafting wizard with clause injection.
   - Rich interactive editor with version history, line diffing, and redline reviews.
   - Comprehensive repository with status workflows (Draft, In Review, Signed, Expiring).
3. **AI Legal Copilot & Review Engine**:
   - Automated contract risk scoring and missing clause detection.
   - Conversational AI legal assistant powered by MiniMax-M3 trained on Indian corporate jurisprudence.
   - Supreme Court, High Court, and NCLT precedent finder.
4. **Statutory Compliance & Corporate Policies**:
   - Indian corporate compliance calendar: MCA-21 (AOC-4, MGT-7), GST (GSTR-1, GSTR-3B), TDS (26Q), PF/ESI.
   - Indian corporate policy generator: POSH Act 2013, DPDP Act 2023, Whistleblower Policy, Code of Conduct.
5. **eSign & Secure Document Vault**:
   - Digital signature workflows supporting Aadhaar OTP eSign and DSC USB tokens.
   - Public counterparty signing portal and cryptographic certificate verification.
   - Encrypted document vault for constitutional filings, board resolutions, and intellectual property.

---

## 🛠️ Technology Stack

- **Framework**: Next.js 16 (App Router + Turbopack)
- **Frontend**: React 19, Tailwind CSS v4, Shadcn UI / Radix primitives, Lucide React
- **Backend & API**: Next.js Server Components, App Router API Routes, NextAuth.js
- **Database**: PostgreSQL with Prisma ORM (v7.8.0)
- **AI Engine**: MiniMax-M3 LLM API client, structured risk analyzer, Python LoRA fine-tuning pipeline
- **Testing & Tooling**: Puppeteer Core for automated headless visual audits, ESLint 9, TypeScript 5

---

## 📁 Repository Structure

```
legalos/
├── docs/
│   ├── PROJECT_STATUS.md       # Visual tour with 26 screen captures & stage evaluation
│   ├── screenshots/            # 26 high-resolution retina screen captures
│   └── plans/                  # Product architecture, fine-tuning, & MVP plans
├── prisma/
│   └── schema.prisma           # Prisma PostgreSQL multi-tenant schema
├── src/
│   ├── app/
│   │   ├── (auth)/             # Login, signup, otp, reset password
│   │   ├── (dashboard)/        # Dashboard, contracts, review, clauses, compliance, vault, chat, research, settings
│   │   ├── (marketing)/        # Landing page, public sign portal, certificate verification
│   │   ├── (onboarding)/       # Company creation (CIN/GSTIN/PAN), join company
│   │   └── api/                # REST endpoints for auth, company, contracts, AI chat, team, compliance
│   ├── components/             # Reusable UI components, wizards, editors, providers
│   ├── hooks/                  # Custom React hooks (useAI, useValidation)
│   └── lib/                    # Business logic, mock datasets, AI prompts, validations
└── scripts/
    └── take-screenshots.mjs    # Automated visual audit & screenshot generator
```

---

## 🏃 Running Locally

### 1. Prerequisites
- Node.js 18+
- npm or pnpm
- (Optional) Docker for local PostgreSQL

### 2. Setup & Installation
```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Start Next.js development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Generate Screenshots
```bash
node scripts/take-screenshots.mjs
```

Screenshots will be captured and saved directly into `docs/screenshots/`.

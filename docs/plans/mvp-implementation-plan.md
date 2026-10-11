# LegalOS MVP Implementation Plan

## First 30 Flows - Priority Implementation

---

## Module 1: Authentication & Onboarding (Flows 1-10)

**Current Status:** ✅ Mostly Complete in `LegalOS-Auth.jsx`

### Already Built
- [x] Sign up with email (signup-email)
- [x] Sign up with Google (signup-google)
- [x] Sign up with Microsoft (signup-microsoft)
- [x] Login (login)
- [x] Forgot password (forgot)
- [x] OTP login (otp)
- [x] Invite team member (invite)
- [x] Create company (create-company)
- [x] Join existing company (join-company)
- [x] Complete onboarding questionnaire (onboarding)

### Enhancements Needed
1. **Email verification flow** - Add actual email sending simulation
2. **Session persistence** - Save auth state to localStorage
3. **Role selection during invite** - Already exists, verify works correctly
4. **Onboarding data capture** - Save answers to company profile

**Priority:** Medium | **Effort:** 2-3 days

---

## Module 2: Company Setup (Flows 11-20)

**Current Status:** ⚠️ Partial - Basic form exists in `CreateCompany`

### Already Built
- [x] Add company details (partial - name, type, size, state)
- [x] Add CIN field (with validation hint)
- [x] Add GSTIN field
- [x] Add PAN field
- [x] Add registered office address

### Missing
- [ ] Upload CIN/GST certificate (file upload UI)
- [ ] Add directors (multi-director support)
- [ ] Add branches (multi-location support)
- [ ] Configure company type (already exists)
- [ ] Select industry (dropdown needed)
- [ ] Add employees (bulk import)
- [ ] Add legal contacts (address book)
- [ ] Configure compliance preferences (checkboxes)

**Data Structure Needed:**
```javascript
const COMPANY = {
  name: "",
  type: "", // Private Limited, LLP, OPC, etc.
  cin: "", // 21-char MCA number
  gstin: "", // 15-digit
  pan: "",
  industry: "",
  state: "",
  address: {
    street: "",
    city: "",
    pin: "",
    branches: []
  },
  directors: [],
  legalContacts: [],
  compliancePrefs: {
    gst: true,
    tds: true,
    roc: true,
    pf: true,
    esi: true
  }
};
```

**Priority:** High | **Effort:** 3-4 days

---

## Module 3: AI Legal Chat (Flows 21-30)

**Current Status:** ⚠️ Basic UI exists in `AIAssistant` component

### Already Built
- [x] Basic chat UI with message bubbles
- [x] AI assistant persona (Sparkles icon)
- [x] Prompt suggestions
- [x] Typing indicator

### Missing
- [ ] Ask legal question (connect to AI backend)
- [ ] Follow-up conversation (maintain context)
- [ ] Upload supporting document (file upload in chat)
- [ ] Ask about Indian laws (domain-specific responses)
- [ ] Ask employment questions
- [ ] Ask GST questions
- [ ] Ask contract questions
- [ ] Ask startup law questions
- [ ] Save conversation (persist to storage)
- [ ] Export conversation (download as PDF/txt)

**AI Prompt Categories:**
```javascript
const LEGAL_CATEGORIES = [
  { id: "employment", label: "Employment Law", icon: Users },
  { id: "gst", label: "GST & Tax", icon: Banknote },
  { id: "contracts", label: "Contracts", icon: FileText },
  { id: "startup", label: "Startup Law", icon: Sparkles },
  { id: "compliance", label: "Compliance", icon: Shield },
  { id: "general", label: "General Legal", icon: Scale }
];
```

**API Integration Pattern:**
```javascript
async function askLegalQuestion(question, context, category) {
  // POST to /api/chat
  // Body: { question, context, category, companyId }
  // Returns: { answer, confidence, sources, suggestedActions }
}
```

**Priority:** High | **Effort:** 5-7 days (including backend)

---

## Module 4: Contract Generation (Flows 31-40) - Next Priority

**Current Status:** ❌ Not Started

### Contract Types to Implement
1. Generate NDA (Mutual/One-way)
2. Generate Employment Agreement
3. Generate Freelancer Agreement
4. Generate Vendor Agreement
5. Generate Service Agreement
6. Generate SaaS Agreement
7. Generate Partnership Agreement
8. Generate Shareholder Agreement
9. Generate Consulting Agreement
10. Generate Custom Agreement

**Implementation Approach:**

```javascript
// Contract Generator Wizard Flow
const CONTRACT_WIZARD_STEPS = [
  { step: 1, title: "Select Type", component: "ContractTypeSelector" },
  { step: 2, title: "Parties", component: "PartyDetails" },
  { step: 3, title: "Terms", component: "TermsQuestionnaire" },
  { step: 4, title: "Clauses", component: "ClauseSelector" },
  { step: 5, title: "Preview", component: "ContractPreview" },
  { step: 6, title: "Download", component: "DownloadOptions" }
];
```

**Template Structure:**
```javascript
const CONTRACT_TEMPLATES = {
  nda: {
    name: "Non-Disclosure Agreement",
    type: "mutual | one-way",
    fields: [
      { name: "disclosing_party", label: "Disclosing Party", type: "text" },
      { name: "receiving_party", label: "Receiving Party", type: "text" },
      { name: "purpose", label: "Purpose of disclosure", type: "textarea" },
      { name: "duration", label: "Confidentiality period", type: "select" },
      { name: "jurisdiction", label: "Governing law", type: "select" }
    ],
    defaultClauses: ["confidentiality", "termination", "governing_law", "return_of_info"],
    outputFormats: ["docx", "pdf"]
  }
  // ... other templates
};
```

**Priority:** High | **Effort:** 7-10 days

---

## Module 5: Contract Review (Flows 51-60) - Upload & Analysis

**Current Status:** ❌ Not Started

### Features Needed
1. Upload contract (PDF/DOCX drag & drop)
2. OCR scanned PDF
3. AI clause extraction
4. AI risk analysis
5. Clause explanation (plain English)
6. Missing clause detection
7. Compare against best practices
8. Suggest improvements
9. Generate review report
10. Share report

**Upload Flow:**
```javascript
// Upload Component
const UPLOAD_STATES = {
  idle: "Drop file here or click to upload",
  uploading: "Uploading...",
  processing: "Analyzing document...",
  ready: "Review ready",
  error: "Upload failed"
};
```

**Analysis Output:**
```javascript
const CONTRACT_REVIEW = {
  id: "rev_xxx",
  documentName: "Vendor Agreement.pdf",
  uploadDate: "2024-01-15",
  ocrConfidence: 0.94,
  extractedClauses: [
    {
      id: "clause_1",
      title: "Payment Terms",
      risk: "low", // low | medium | high
      rawText: "Payment shall be due within 30 days...",
      explanation: "Standard payment terms - 30 days is reasonable",
      suggestions: []
    }
  ],
  missingClauses: ["indemnification", "limitation_of_liability"],
  overallRisk: "medium",
  recommendations: []
};
```

**Priority:** Medium | **Effort:** 5-7 days

---

## Recommended Implementation Order

```
Phase 1 (Week 1-2): Authentication + Onboarding Polish
├── Enhance onboarding data capture
├── Add session persistence
└── Email verification simulation

Phase 2 (Week 3-4): Company Setup Completion
├── File upload for certificates
├── Director management
├── Branch locations
└── Industry selection

Phase 3 (Week 5-7): AI Legal Chat Enhancement
├── Backend API integration
├── Document upload in chat
├── Conversation persistence
└── Category-based routing

Phase 4 (Week 8-10): Contract Generation
├── NDA generator (MVP first contract)
├── Employment agreement generator
└── Vendor agreement generator

Phase 5 (Week 11-13): Contract Review
├── PDF upload + OCR
├── Clause extraction
├── Risk analysis
└── Review reports
```

---

## Technical Architecture Notes

### Frontend Structure
```
src/
├── components/
│   ├── auth/           # Auth flow components
│   ├── chat/           # AI chat components
│   ├── contracts/      # Contract generation & review
│   ├── compliance/     # Compliance dashboard
│   └── common/         # Shared components
├── pages/
│   ├── dashboard.jsx
│   ├── contracts.jsx
│   ├── chat.jsx
│   ├── compliance.jsx
│   └── vault.jsx
├── hooks/
│   ├── useAuth.js
│   ├── useCompany.js
│   └── useChat.js
├── services/
│   ├── api.js          # API client
│   ├── ai.js           # AI service
│   └── storage.js      # Local storage
└── styles/
    └── theme.js        # CSS-in-JS theme
```

### API Endpoints (Future Backend)
```
POST /api/auth/signup
POST /api/auth/login
POST /api/auth/verify-email
POST /api/auth/forgot-password
POST /api/auth/reset-password

GET  /api/company
POST /api/company
PUT  /api/company/:id
POST /api/company/upload-certificate

POST /api/chat
GET  /api/chat/history
POST /api/chat/upload

POST /api/contracts/generate
POST /api/contracts/review
GET  /api/contracts/:id
PUT  /api/contracts/:id
DELETE /api/contracts/:id

GET  /api/compliance/calendar
GET  /api/compliance/deadlines
POST /api/compliance/remind
```

---

## File Naming Conventions

- Components: `PascalCase.jsx` (e.g., `ContractWizard.jsx`)
- Hooks: `camelCase.js` with `use` prefix (e.g., `useCompany.js`)
- Utils: `camelCase.js` (e.g., `formatters.js`)
- Styles: `theme.js` for shared theme constants
- Tests: `ComponentName.test.jsx`

---

## Indian Legal Context Reminders

- CIN format: `U72900KA2022PTC161204` (21 chars, MCA format)
- GSTIN format: `29ABCDE1234F1Z5` (15 digits)
- Financial Year: April – March (FY 2025-26)
- Currency: ₹ (INR) with Indian comma notation (₹48,00,000)
- Default jurisdiction: Karnataka/Bengaluru unless specified
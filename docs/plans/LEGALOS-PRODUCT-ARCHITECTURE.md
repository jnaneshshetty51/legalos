# LegalOS - Product Architecture v2

## Vision Statement

> "The AI Legal Operating System for Indian businesses—draft contracts, review agreements, manage compliance, and understand legal documents in plain English, all from one structured workspace."

**Core Principle:** AI is the interface layer, not the product itself. The real product is a structured workspace that manages every legal aspect of a business.

---

## Core Product Architecture

```
LegalOS
│
├── 🤖 AI Assistant (Home/Interface Layer)
├── 📄 Contracts
├── ✅ Compliance
├── 🏢 Companies
├── 📁 Documents/Vault
├── 📚 Legal Research
├── 📋 Templates
├── ⏰ Tasks
├── 🔔 Notifications
├── 👥 Team
├── 💳 Billing
└ ⚙️ Settings
```

---

## Module Breakdown

### Module 1: AI Legal Assistant (Home Screen)

**Philosophy:** Not just Q&A — AI performs actions.

```
┌─────────────────────────────────────────────────────────┐
│  Good Morning, Jnanesh                                  │
│  How can I help you today?                              │
│  ┌─────────────────────────────────────────────────┐   │
│  │ Ask Anything................. 🔍                │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  Suggested Actions:                                     │
│  ○ Review my NDA                                        │
│  ○ Create Employment Contract                           │
│  ○ Explain GST Notice                                   │
│  ○ Draft Vendor Agreement                               │
│  ○ Check ROC Due Dates                                  │
└─────────────────────────────────────────────────────────┘
```

**AI Actions (Buttons on every document):**
- Review | Rewrite | Shorten | Simplify | Translate | Compare | Generate | Summarize | Export | Share

---

### Module 2: Company Workspace

**One user → Multiple companies**

```
BrandMonk Technologies  ← Active
SpyGuard
AstraVeda Healthcare
Personal

Each company contains:
├── Company Profile (GST, PAN, CIN, Directors)
├── Employees
├── Compliance Calendar
├── Contracts
├── Policies
└── Legal Notices
```

**AI Memory per Company:**
- GST Number
- Jurisdiction
- Preferred Clauses
- Approved Templates
- Standard Notice Period
- Default Governing Law
- Default Arbitration City

---

### Module 3: Contract Workspace

**Every contract is an object with full lifecycle:**

```
Contract Object
├── ID, Status (Draft | Review | Sent | Signed | Expired | Archived | Renewing)
├── Summary
├── Parties
├── Clauses (extracted)
├── AI Analysis
├── Version History
├── Comments
├── Signatures
├── Expiry Date
├── Payments
├── Tasks
└── Related Documents
```

**Contract Lifecycle:**
```
Create → AI Questionnaire → Generate → Review → Edit → 
Internal Approval → Send → Sign → Store → Renew → Archive
```

**Clause Engine:**
Each contract is broken into blocks:
- Termination, Payment, Liability, Indemnity, Jurisdiction, IP, Warranty, Confidentiality, Force Majeure, Dispute Resolution

Each block has:
- Original text
- AI Summary
- Risk level
- Alternative versions
- Legal references

---

### Module 4: Compliance Center

**Like Linear/Jira for legal tasks:**

```
GST Return          Due        ← Click to complete
ROC Filing          Due        
Director KYC        Pending    
TDS                 Completed ✓
Labour Register     Pending    
```

**Each task contains:**
- Description
- Deadline
- Government link
- Documents required
- Responsible person
- Proof upload
- Status

**Compliance Calendar:**
```
July:    GST | ROC | Professional Tax
August:  PF | ESI
September: Annual Filing
```

---

### Module 5: Document Vault

**Google Drive + AI understanding**

**Folders:**
- Contracts, Invoices, GST, ROC, Policies, Legal Notices, Employee Records, Trademarks

**AI Search:**
"Find every agreement with Infosys" → Instant results

---

### Module 6: Legal Research

**Ask any legal question:**
"Can interns sign NDAs?"

**AI responds with:**
- Summary
- Relevant law
- Cases
- Practical advice

---

### Module 7: Template Library

**Categories:**
- Employment (Offer Letter, Appointment, Internship, Consultant)
- Business (NDA, MSA, SaaS, Service, Vendor, Partnership, Shareholder)
- Startup (ESOP, Founder Agreement, Investor NDA, SAFE, Term Sheet)
- HR (Exit Letter, Warning Letter, Salary Revision)
- Policies (Privacy, Cookie, Refund, Leave, POSH, Remote Work)

**Each template supports:**
Clone | Preview | Customize | Generate | Save Company Version

---

### Module 8: Team Workspace

**Roles:** Founder, Legal, HR, Finance, CA, External Lawyer

**Permissions per role:** View | Comment | Edit | Approve | Sign | Delete

---

### Module 9: Notifications Center

```
GST Due Tomorrow
Contract expires in 15 days
Director KYC pending
Vendor Agreement signed
Trademark Renewal next month
```

---

### Module 10: Dashboard

```
┌─────────────────────────────────────────────┐
│ Legal Health:  92%                          │
│ Contracts:     142                          │
│ Expiring:      8                            │
│ Compliance:    94%                          │
│ Pending:       4                            │
│ Risk:          Low                          │
└─────────────────────────────────────────────┘

Charts:
- Contract Types (pie)
- Monthly Compliance (bar)
- Legal Expenses (line)
- Risk Trend (area)
```

---

## Database Model

```
Users
├── id, email, name, password_hash, role, created_at
└── teams[] (many-to-many via TeamMembers)

Companies
├── id, name, type, gstin, pan, cin, state, address
├── industry, size, founded_date
└── ai_preferences (JSON - memory)

Teams
├── id, company_id, name, role
└── members[] (User references)

Contracts
├── id, company_id, name, type, status, parties
├── value, risk_score, expiry_date
├── created_by, created_at, updated_at
└── current_version_id

ContractVersions
├── id, contract_id, version_number
├── content, clauses (JSON), ai_analysis
├── created_by, created_at
└── change_summary

Clauses
├── id, contract_version_id, type, title
├── original_text, ai_summary, risk_level
├── alternatives (JSON), references
└── created_at

Documents
├── id, company_id, contract_id (nullable)
├── name, type, folder, tags[]
├── file_url, file_size, ocr_text
├── uploaded_by, uploaded_at
└── metadata (JSON)

Folders
├── id, company_id, name, parent_id
└── type (contracts | gst | roc | policies | etc.)

ComplianceTasks
├── id, company_id, type, title, description
├── deadline, status, documents_required
├── government_link, responsible_user_id
├── proof_url, completed_at
└── created_at

Templates
├── id, name, category, description
├── content, variables (JSON), clauses (JSON)
├── is_public, company_id (nullable)
└── usage_count

LegalNotices
├── id, company_id, type, source
├── received_date, deadline, status
├── ai_summary, suggested_reply
├── lawyer_review_status, submitted_at
└── attachments[]

AIConversations
├── id, user_id, company_id, context_type
├── messages (JSON), summary
└── created_at, updated_at

Notifications
├── id, user_id, company_id, type
├── title, message, read, action_url
└── created_at

AuditLogs
├── id, user_id, company_id, action
├── entity_type, entity_id
├── changes (JSON), ip_address
└── created_at
```

---

## Phase-wise Roadmap

### Phase 1: MVP (12 weeks)
1. AI Legal Chat with actions (not just Q&A)
2. Company Workspace (multi-company support)
3. Contract Generator (NDA, Employment, Vendor)
4. Contract Review (PDF upload + AI analysis)
5. Clause Risk Analysis
6. Document Vault with AI search
7. Template Library

### Phase 2: (8 weeks)
1. Compliance Dashboard
2. Compliance Calendar
3. E-signatures
4. Approval Workflows
5. Team Collaboration
6. AI Policy Generator

### Phase 3: (8 weeks)
1. Trademark & IP Management
2. Government filing assistance
3. Legal Notice Management
4. External lawyer collaboration
5. AI negotiation assistant
6. Advanced legal analytics

---

## AI Capabilities Required

### Contract Analysis
- OCR scanned PDFs
- Clause extraction and identification
- Risk scoring (0-100)
- Plain English translation
- Missing clause detection
- Comparison with best practices

### Contract Generation
- Guided questionnaire
- Template customization
- Clause selection/recommendation
- Multi-format export (DOCX, PDF)

### Legal Research
- Indian law knowledge base
- Case law references
- Practical guidance
- Escalation recommendations

### Compliance
- Deadline tracking
- Auto-reminders
- Document preparation
- Government portal links

---

## Indian Legal Context

### Company Types
- Private Limited (Pvt Ltd)
- LLP
- OPC
- Partnership
- Sole Proprietorship

### Identifiers
- **CIN:** 21-char MCA format (U72900KA2022PTC161204)
- **GSTIN:** 15-digit (29ABCDE1234F1Z5)
- **PAN:** 10-char alphanumeric

### Compliance Types
- GST (GSTR-1, GSTR-3B, GSTR-9)
- TDS/TCS
- ROC (Annual Filing, Event-based)
- PF/ESI
- Professional Tax
- Director KYC (DIR-3)
- Labour Law (Shops & Establishment)

### Financial
- Financial Year: April – March
- Currency: ₹ (INR) with Indian notation
- Default Jurisdiction: Karnataka/Bengaluru

---

## Design Principles

1. **AI as Interface** — Every action accessible via AI conversation
2. **Structured Workspace** — Everything organized by company, not just files
3. **Full Lifecycle** — Contracts tracked from creation to renewal
4. **Action-Oriented** — Compliance as tasks, not just calendar events
5. **Plain English** — Legal jargon explained simply
6. **Indian-First** — Built for Indian laws, formats, and business practices
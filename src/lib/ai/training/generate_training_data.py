#!/usr/bin/env python3
"""
LegalOS Training Data Generator
===============================
Generates instruction-tuning training data for LegalOS legal AI tasks.
"""

import json
import os
import random
from dataclasses import dataclass
from datetime import datetime
from typing import Any, Dict, List

# ==============================================================================
# CLAUSE LIBRARY DATA
# ==============================================================================

CLAUSE_LIBRARY = [
    {
        "id": "conf-001",
        "title": "Standard Confidentiality",
        "content": "CONFIDENTIALITY\n\n1. Definition: Confidential Information means any information disclosed including trade secrets, business plans, technical data.\n\n2. Obligations: Receiving Party agrees to: (a) hold in strict confidence; (b) not disclose to third parties; (c) use solely for Purpose; (d) protect with reasonable care.\n\n3. Exceptions: Does not apply to: (a) publicly available; (b) rightfully in possession; (c) independently developed; (d) rightfully obtained.\n\n4. Duration: Survives termination for three (3) years.",
        "riskLevel": "Low",
        "category": "Commercial",
        "keywords": ["confidential", "non-disclosure", "trade secret"],
        "references": [
            {"act": "Indian Contract Act, 1872", "section": "Section 17", "description": "Definition of fraud includes concealment"},
            {"act": "Information Technology Act, 2000", "section": "Section 72", "description": "Penalties for breach of confidentiality"}
        ]
    },
    {
        "id": "term-001",
        "title": "Standard Termination",
        "content": "TERMINATION\n\n1. Termination for Convenience: Either party may terminate with thirty (30) days' written notice.\n\n2. Termination for Cause: Either party may terminate immediately if: (a) material breach uncured within 30 days; (b) insolvency or bankruptcy; (c) cessation of business.\n\n3. Effect of Termination: (a) return Confidential Information; (b) rights terminate; (c) amounts owed become due.\n\n4. Survival: Confidentiality, Indemnification, Limitation of Liability survive termination.",
        "riskLevel": "Low",
        "category": "Commercial",
        "keywords": ["termination", "notice", "cure period"],
        "references": [
            {"act": "Indian Contract Act, 1872", "section": "Section 39", "description": "Obligor abandons performance"}
        ]
    },
    {
        "id": "pay-001",
        "title": "Standard Payment Terms",
        "content": "PAYMENT TERMS\n\n1. Fees: Client agrees to pay Service Provider fees set forth in Order Form.\n\n2. Payment Schedule: (a) invoices monthly in arrears; (b) due within 30 days; (c) in INR by bank transfer.\n\n3. Late Payment: (a) interest at 1.5% per month; (b) suspension after 10 days' notice if 15+ days overdue.\n\n4. Taxes: Fees exclusive of GST. Client responsible for applicable taxes.\n\n5. Invoice Details: Invoice number, date, description, amount, due date, and GSTIN.",
        "riskLevel": "Medium",
        "category": "Finance",
        "keywords": ["payment", "invoice", "gst", "late payment"],
        "references": [
            {"act": "Income Tax Act, 1961", "section": "Section 194J", "description": "TDS on professional services"},
            {"act": "CGST Act, 2017", "section": "Section 16", "description": "Input tax credit eligibility"}
        ]
    },
    {
        "id": "liab-001",
        "title": "Limitation of Liability",
        "content": "LIMITATION OF LIABILITY\n\n1. Cap on Liability: EXCEPT FOR INDEMNIFICATION, BREACH OF CONFIDENTIALITY, OR GROSS NEGLIGENCE, aggregate liability capped at fees paid in 12 months preceding claim.\n\n2. Consequential Damages: EXCEPT FOR INDEMNIFICATION, BREACH OF CONFIDENTIALITY, OR GROSS NEGLIGENCE, no liability for indirect, incidental, consequential, special, punitive damages.\n\n3. Exceptions: Limitations do not apply to: (a) death from negligence; (b) fraud; (c) breach of confidentiality; (d) indemnification.\n\n4. Fair Allocation: Parties acknowledge these limitations are fair allocation of risk.",
        "riskLevel": "High",
        "category": "Commercial",
        "keywords": ["liability", "cap", "consequential", "damages"],
        "references": [
            {"act": "Indian Contract Act, 1872", "section": "Section 73", "description": "Compensation for breach"},
            {"act": "Indian Contract Act, 1872", "section": "Section 74", "description": "Compensation with penalty"}
        ]
    },
    {
        "id": "ip-001",
        "title": "IP Assignment",
        "content": "INTELLECTUAL PROPERTY ASSIGNMENT\n\n1. Pre-Existing IP: Each party retains rights to IP owned prior to Agreement.\n\n2. Deliverables Assignment: Subject to payment, Service Provider assigns to Client all rights in Deliverables including all IP rights.\n\n3. Documentation: Service Provider agrees to execute documents to perfect Client's ownership.\n\n4. License to Tools: Service Provider grants non-exclusive, perpetual, royalty-free license to use any tools incorporated into Deliverables.\n\n5. Moral Rights: To extent permissible, Service Provider waives moral rights.\n\n6. Third-Party Components: Subject to applicable license terms.",
        "riskLevel": "Medium",
        "category": "Intellectual Property",
        "keywords": ["ip", "assignment", "copyright", "patent"],
        "references": [
            {"act": "Copyright Act, 1957", "section": "Section 2(d)", "description": "Definition of author"},
            {"act": "Patents Act, 1970", "section": "Section 10", "description": "Specifications of patent"}
        ]
    },
    {
        "id": "noncomp-001",
        "title": "Non-Competition",
        "content": "NON-COMPETITION\n\n1. During Term: Neither party shall engage in competing business without prior written consent.\n\n2. Post-Termination: For 6 months, restricted party shall not: (a) engage in competing business; (b) solicit customers; (c) recruit employees.\n\n3. Territory: Non-compete applies within India.\n\n4. Reasonableness: Parties acknowledge restrictions are reasonable and necessary.\n\n5. Savings Clause: If any provision unenforceable, modified to minimum extent necessary.",
        "riskLevel": "High",
        "category": "Employment",
        "keywords": ["non-compete", "restriction", "territory"],
        "references": [
            {"act": "Indian Contract Act, 1872", "section": "Section 27", "description": "Agreements in restraint of trade"},
            {"act": "Competition Act, 2002", "section": "Section 3", "description": "Anti-competitive agreements"}
        ]
    },
    {
        "id": "priv-001",
        "title": "Data Protection",
        "content": "DATA PROTECTION\n\n1. Data Processing: Service Provider processes personal data on behalf of Client. Client is data fiduciary under DPDP Act, 2023.\n\n2. Processing Instructions: Process only per Client's instructions and in compliance with DPDP Act.\n\n3. Security Measures: Implement: (a) encryption; (b) access controls; (c) security assessments; (d) incident response.\n\n4. Sub-Processor: No sub-processors without Client consent.\n\n5. Data Subject Rights: Assist Client in fulfilling data subject requests.\n\n6. Data Breach: Notify Client within 72 hours of breach.\n\n7. Return/Deletion: Upon termination, return or securely delete all personal data.",
        "riskLevel": "High",
        "category": "Privacy",
        "keywords": ["data protection", "personal data", "dpdp", "privacy"],
        "references": [
            {"act": "DPDP Act, 2023", "section": "Section 4", "description": "Notice and consent"},
            {"act": "Information Technology Act, 2000", "section": "Section 43A", "description": "Compensation for data failure"}
        ]
    },
    {
        "id": "jur-001",
        "title": "Governing Law",
        "content": "GOVERNING LAW AND JURISDICTION\n\n1. Governing Law: Governed by laws of India.\n\n2. Jurisdiction: Courts of Bengaluru, Karnataka shall have exclusive jurisdiction.\n\n3. Dispute Resolution: Any dispute first attempted through good-faith negotiations for 30 days.\n\n4. Arbitration: If not resolved: (a) in Bengaluru; (b) administered by ICAC; (c) by one arbitrator; (d) in English.\n\n5. Award: Arbitral award final and binding.\n\n6. Interim Relief: Either party may seek interim injunctive relief from courts.",
        "riskLevel": "Low",
        "category": "Litigation",
        "keywords": ["governing law", "jurisdiction", "arbitration", "dispute"],
        "references": [
            {"act": "Code of Civil Procedure, 1908", "section": "Section 20", "description": "Place of suing"},
            {"act": "Arbitration and Conciliation Act, 1996", "section": "Part I", "description": "Domestic arbitration"}
        ]
    },
    {
        "id": "emp-001",
        "title": "Probation Period",
        "content": "PROBATION\n\n1. Appointment: Employee appointed on probationary basis for 3 months from Date of Joining.\n\n2. Confirmation: Upon satisfactory completion, Employee confirmed in writing as permanent.\n\n3. Extension: Company may extend probation for 3 months upon written notice.\n\n4. Termination During Probation: Either party may terminate with 14 days' notice or salary in lieu.\n\n5. Assessment: Performance assessed at midpoint and end of probation.\n\n6. Benefits: Employee entitled to statutory benefits including ESI and PF contributions.",
        "riskLevel": "Low",
        "category": "Employment",
        "keywords": ["probation", "confirmation", "assessment"],
        "references": [
            {"act": "Industrial Employment (Standing Orders) Act, 1946", "section": "Schedule", "description": "Model Standing Orders"}
        ]
    },
    {
        "id": "emp-002",
        "title": "Leave Policy",
        "content": "LEAVE AND LEAVE POLICY\n\n1. Annual Leave: Employee entitled to 18 days paid annual leave per year.\n\n2. Sick Leave: Employee entitled to 12 days paid sick leave per year, not accumulative.\n\n3. Casual Leave: Employee entitled to 6 days casual leave per year.\n\n4. Public Holidays: Employee entitled to all gazetted public holidays.\n\n5. Maternity Leave: Female employees entitled to 26 weeks as per Maternity Benefit Act.\n\n6. Carry Forward: Annual leave may be carried forward up to 30 days maximum.\n\n7. Encashment: Upon termination, unused annual leave shall be encashed.",
        "riskLevel": "Low",
        "category": "Employment",
        "keywords": ["leave", "vacation", "sick", "maternity"],
        "references": [
            {"act": "Factories Act, 1948", "section": "Section 79", "description": "Annual leave with wages"},
            {"act": "Maternity Benefit (Amendment) Act, 2017", "section": "Section 5", "description": "Maternity leave duration"}
        ]
    },
    {
        "id": "indem-001",
        "title": "Mutual Indemnification",
        "content": "INDEMNIFICATION\n\n1. By Service Provider: Service Provider shall defend and indemnify Client from: (a) breach of warranties; (b) negligent acts; (c) Deliverables infringing IP rights.\n\n2. By Client: Client shall defend and indemnify Service Provider from: (a) breach of warranties; (b) negligent acts; (c) Client's use of Deliverables in violation.\n\n3. Procedure: Indemnified party shall: (a) promptly notify; (b) allow indemnifying party to control defense; (c) cooperate reasonably.\n\n4. Defense Costs: Indemnifying party pays defense costs as incurred.\n\n5. Settlement: No settlement without indemnified party's prior written consent.",
        "riskLevel": "Medium",
        "category": "Commercial",
        "keywords": ["indemnification", "defense", "hold harmless"],
        "references": [
            {"act": "Indian Contract Act, 1872", "section": "Section 73", "description": "Compensation for breach"}
        ]
    },
    {
        "id": "fm-001",
        "title": "Force Majeure",
        "content": "FORCE MAJEURE\n\n1. Definition: Neither party liable for failure due to Force Majeure Events beyond reasonable control including: (a) acts of God; (b) war; (c) revolution; (d) government action; (e) pandemic; (f) power failure; (g) natural disasters.\n\n2. Notice: Affected party shall: (a) promptly notify other party; (b) use reasonable efforts to mitigate.\n\n3. Duration: If continues for more than 60 days, either party may terminate upon written notice.\n\n4. Mitigation: Affected party shall resume performance as soon as practicable.",
        "riskLevel": "Low",
        "category": "Commercial",
        "keywords": ["force majeure", "pandemic", "act of god"],
        "references": [
            {"act": "Indian Contract Act, 1872", "section": "Section 56", "description": "Impossible and lawful agreements"}
        ]
    },
    {
        "id": "gst-001",
        "title": "GST Compliance",
        "content": "GST COMPLIANCE\n\n1. GST Registration: Each party represents valid GST registration. Notify other of any change within 7 days.\n\n2. Tax Invoices: Service Provider shall issue tax invoices meeting GST Act requirements including: (a) sequential invoice number; (b) GSTIN; (c) description and value; (d) GST rate and amount.\n\n3. E-Invoicing: Where applicable, generate e-invoices through GST portal.\n\n4. Input Tax Credit: Client entitled to claim input tax credit of GST on valid invoices.\n\n5. Compliance: Both parties shall comply with GST filing requirements. Records retained for 72 months.\n\n6. Penalty: Non-compliance may result in penalties including interest.",
        "riskLevel": "Medium",
        "category": "Compliance",
        "keywords": ["gst", "tax", "invoice", "compliance"],
        "references": [
            {"act": "CGST Act, 2017", "section": "Section 16", "description": "Input tax credit"},
            {"act": "CGST Act, 2017", "section": "Section 31", "description": "Tax invoice requirements"}
        ]
    },
    {
        "id": "tds-001",
        "title": "TDS Compliance",
        "content": "TDS COMPLIANCE\n\n1. TDS Deduction: Client shall deduct TDS on payments as per Income Tax Act, 1961. Rates: (a) Professional services: 10% under Section 194J; (b) Fees to directors: 10%.\n\n2. TDS Certificate: Client shall issue Form 16A within 15 days of TDS return due date.\n\n3. TDS Return: Client shall file TDS returns quarterly within due dates.\n\n4. Lower Deduction: If valid lower/no TDS certificate, deduct at specified rates.\n\n5. Payment Net of TDS: Payments made after deducting TDS.\n\n6. Service Provider Obligations: Provide PAN, claim credit in income tax return.",
        "riskLevel": "Medium",
        "category": "Compliance",
        "keywords": ["tds", "tax deduction", "withholding", "194j"],
        "references": [
            {"act": "Income Tax Act, 1961", "section": "Section 194J", "description": "TDS on professional fees"}
        ]
    },
    {
        "id": "sla-001",
        "title": "Service Level Agreement",
        "content": "SERVICE LEVEL AGREEMENT\n\n1. Service Availability: Service Provider guarantees 99.9% availability each calendar month, excluding scheduled maintenance.\n\n2. Scheduled Maintenance: 48 hours' prior notice. Performed during off-peak hours (2:00 AM - 6:00 AM IST).\n\n3. Downtime Credits: If fails to meet guarantee: (a) Client entitled to 5% credit for each 1% shortfall; (b) maximum credit 25%.\n\n4. Exclusions: Downtime caused by client's acts, force majeure, internet beyond control, or scheduled maintenance.\n\n5. Escalation: Level 1 - support email; Level 2 - escalation email; Level 3 - critical email (P1 only).",
        "riskLevel": "Medium",
        "category": "Technology",
        "keywords": ["sla", "uptime", "availability", "downtime"],
        "references": []
    },
    {
        "id": "warranty-001",
        "title": "Warranty Disclaimer",
        "content": "WARRANTY DISCLAIMER\n\n1. Disclaimer: EXCEPT AS EXPRESSLY SET FORTH, SERVICES AND DELIVERABLES PROVIDED AS IS WITHOUT WARRANTY. SERVICE PROVIDER DISCLAIMS ALL OTHER WARRANTIES INCLUDING IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR PURPOSE, AND NON-INFRINGEMENT.\n\n2. No Guarantee: Service Provider does not guarantee uninterrupted or error-free operation.\n\n3. Client Responsibilities: Client responsible for results obtained from use of Services.",
        "riskLevel": "Medium",
        "category": "Commercial",
        "keywords": ["warranty", "disclaimer", "as is"],
        "references": []
    },
    {
        "id": "entire-001",
        "title": "Entire Agreement",
        "content": "ENTIRE AGREEMENT\n\n1. Entire Agreement: This Agreement constitutes entire agreement and supersedes all prior agreements.\n\n2. Amendments: May not be amended except by written instrument signed by both parties.\n\n3. Waiver: No waiver of any breach shall be deemed waiver of subsequent breach.\n\n4. Severability: If any provision invalid, remaining provisions continue in full force.\n\n5. Counterparts: May be executed in counterparts.\n\n6. No Reliance: Parties acknowledge they have not relied on any representations other than expressly set forth.",
        "riskLevel": "Low",
        "category": "Commercial",
        "keywords": ["entire agreement", "amendment", "waiver", "severability"],
        "references": []
    }
]

# ==============================================================================
# CONTRACT TEMPLATES
# ==============================================================================

CONTRACT_TEMPLATES = [
    {
        "type": "NDA",
        "name": "Non-Disclosure Agreement",
        "clauses": ["confidentiality", "termination", "jurisdiction"],
        "variables": {
            "party1": ["TechNova Solutions Pvt. Ltd.", "BrandMonk Technologies Pvt. Ltd."],
            "party2": ["BrandMonk Technologies Pvt. Ltd.", "BluePeak Logistics Pvt. Ltd."],
            "purpose": ["evaluating partnership", "due diligence review", "technology collaboration"],
            "jurisdiction": ["Bengaluru, Karnataka", "Mumbai, Maharashtra"]
        }
    },
    {
        "type": "Employment",
        "name": "Employment Agreement",
        "clauses": ["termination", "confidentiality", "ip", "non-compete", "leave"],
        "variables": {
            "company": ["BrandMonk Technologies Pvt. Ltd."],
            "employee": ["Rohan Mehta", "Priya Sharma", "Amit Kumar"],
            "designation": ["Senior Software Engineer", "Product Manager", "Business Analyst"],
            "ctc": ["₹15,00,000", "₹12,00,000", "₹18,00,000"],
            "probation": ["3 months", "6 months"],
            "notice": ["30 days", "60 days"]
        }
    },
    {
        "type": "Service",
        "name": "Service Agreement",
        "clauses": ["payment", "termination", "liability", "confidentiality", "sla"],
        "variables": {
            "provider": ["TechNova Solutions Pvt. Ltd."],
            "client": ["BrandMonk Technologies Pvt. Ltd.", "AstraVeda Healthcare Pvt. Ltd."],
            "value": ["₹48,00,000", "₹12,50,000"],
            "billing": ["Monthly in advance", "Monthly in arrears"],
            "sla": ["99.5%", "99.9%", "99.99%"]
        }
    },
    {
        "type": "Vendor",
        "name": "Vendor Agreement",
        "clauses": ["payment", "termination", "quality", "delivery", "warranty"],
        "variables": {
            "vendor": ["Kaveri Textiles Pvt. Ltd.", "TechServ India Pvt. Ltd."],
            "company": ["BrandMonk Technologies Pvt. Ltd."],
            "value": ["₹22,00,000", "₹2,40,000"],
            "payment_terms": ["30 days", "45 days", "60 days"]
        }
    },
    {
        "type": "Consulting",
        "name": "Consulting Agreement",
        "clauses": ["payment", "termination", "ip", "confidentiality", "scope_of_work"],
        "variables": {
            "consultant": ["LexPro Advisors LLP", "InnoLabs Research Pvt. Ltd."],
            "company": ["BrandMonk Technologies Pvt. Ltd."],
            "engagement": ["Digital Transformation Advisory", "Legal Advisory"],
            "fee": ["₹3,60,000", "₹30,000 per month"]
        }
    }
]

# ==============================================================================
# INDIAN LEGAL TOPICS
# ==============================================================================

INDIAN_LEGAL_TOPICS = [
    {
        "topic": "GST Registration",
        "question": "What are the requirements for GST registration in India?",
        "answer": "Under the CGST Act, 2017, every supplier making taxable supplies must register under GST if their turnover exceeds ₹40 lakhs (₹20 lakhs for special category states). Registration requires: (1) PAN of business; (2) Aadhaar of authorized signatory; (3) Proof of business registration; (4) Bank account details; (5) Address proof. GSTIN is a 15-digit unique identification number. Registered persons must file GSTR-1 monthly/quarterly and GSTR-3B monthly.",
        "references": [
            {"act": "CGST Act, 2017", "section": "Section 22", "description": "Persons liable for registration"},
            {"act": "CGST Act, 2017", "section": "Section 25", "description": "Procedure for registration"}
        ]
    },
    {
        "topic": "TDS on Professional Services",
        "question": "What is the TDS rate for professional fees under Section 194J?",
        "answer": "Under Section 194J of the Income Tax Act, 1961, TDS is deductible at 10% on fees paid to residents for professional services. The threshold limit is ₹30,000 per payment. If PAN not provided, TDS is deducted at 20%. For fees to directors, 194J applies at 10%. TDS certificates (Form 16A) must be issued within 15 days. The deductee can claim credit of TDS in their income tax return.",
        "references": [
            {"act": "Income Tax Act, 1961", "section": "Section 194J", "description": "TDS on professional fees"},
            {"act": "Income Tax Act, 1961", "section": "Section 206AA", "description": "Requirement for PAN"}
        ]
    },
    {
        "topic": "Employment Termination",
        "question": "What are the legal requirements for termination of employment in India?",
        "answer": "Under the Industrial Employment (Standing Orders) Act, 1946, termination requirements include: (1) For probationers: 14-30 days notice or salary in lieu; (2) For confirmed employees: 1-3 months notice depending on standing orders; (3) For cause: No notice required for gross misconduct; (4) Gratuity payment mandatory after 5 years under Payment of Gratuity Act, 1972; (5) Service certificate must be issued within 7 working days; (6) Unused leave encashment must be paid.",
        "references": [
            {"act": "Industrial Employment (Standing Orders) Act, 1946", "section": "Schedule", "description": "Model standing orders"},
            {"act": "Payment of Gratuity Act, 1972", "section": "Section 4", "description": "Calculation of gratuity"}
        ]
    },
    {
        "topic": "Non-Compete Enforcement",
        "question": "Are non-compete clauses enforceable in India?",
        "answer": "Under Section 27 of the Indian Contract Act, 1872, agreements in restraint of trade are void. However, reasonable restrictions may be enforceable. Key factors: (1) Restraint must be reasonable - limited duration (6-12 months), geographic scope, and legitimate business interest; (2) Post-termination non-compete generally void unless supported by consideration; (3) Non-solicitation of customers is more enforceable; (4) Karnataka, Maharashtra, Delhi generally enforce 6-month non-compete for senior employees; (5) Sale of business non-compete is enforceable.",
        "references": [
            {"act": "Indian Contract Act, 1872", "section": "Section 27", "description": "Agreement in restraint of trade"},
            {"act": "Competition Act, 2002", "section": "Section 11", "description": "Sale of business exemption"}
        ]
    },
    {
        "topic": "Data Protection under DPDP",
        "question": "What are the obligations under India's DPDP Act, 2023?",
        "answer": "The Digital Personal Data Protection Act, 2023 establishes: (1) Notice: Clear consent before processing; (2) Purpose limitation: Data only for specified purposes; (3) Data minimization: Only collect necessary data; (4) Storage limitation: Retain only as long as necessary; (5) Security: Implement reasonable safeguards; (6) Data breach notification within 72 hours; (7) Data principal rights: Access, correction, erasure; (8) Cross-border transfer to notified countries; (9) Significant data fiduciaries face additional obligations.",
        "references": [
            {"act": "DPDP Act, 2023", "section": "Section 4", "description": "Notice and consent"},
            {"act": "DPDP Act, 2023", "section": "Section 8", "description": "Obligations of data fiduciary"}
        ]
    },
    {
        "topic": "GST Input Tax Credit",
        "question": "What are the conditions for claiming GST input tax credit?",
        "answer": "Under Section 16 of the CGST Act, 2017, ITC can be claimed when: (1) Tax invoice or debit note is in possession; (2) Goods/services received; (3) Supplier has filed GSTR-1 and taxes paid; (4) Tax not exceed output tax liability; (5) Returns filed under Section 39 (GSTR-3B); (6) Goods not specifically excluded (motor vehicles, food, healthcare). ITC on inputs sent for job work allowed under Rule 9. Capital goods ITC available with depreciation adjustment. Excess ITC must be reversed if recipient fails to pay supplier within 180 days.",
        "references": [
            {"act": "CGST Act, 2017", "section": "Section 16", "description": "Eligibility for taking ITC"},
            {"act": "CGST Act, 2017", "section": "Section 17", "description": "Apportionment of credit and blocked credits"}
        ]
    },
    {
        "topic": "Arbitration in India",
        "question": "What is the arbitration procedure under the Arbitration Act?",
        "answer": "Under the Arbitration and Conciliation Act, 1996: (1) Domestic arbitration with one or three arbitrators; (2) Arbitrator appointment as agreed or court appointment if disagree; (3) Seat of arbitration as agreed determines curial law; (4) Interim measures available under Section 9 or 17; (5) Award within 12 months (extendable by 6 months); (6) Challenge on grounds of fraud, corruption, violation of natural justice under Section 34; (7) Award enforceable as decree; (8) Emergency arbitration available for urgent relief.",
        "references": [
            {"act": "Arbitration and Conciliation Act, 1996", "section": "Part I", "description": "Domestic arbitration"},
            {"act": "Arbitration and Conciliation Act, 1996", "section": "Section 34", "description": "Setting aside arbitral award"}
        ]
    },
    {
        "topic": "Shareholder Agreement",
        "question": "What are key provisions in a shareholder agreement under Companies Act?",
        "answer": "Under the Companies Act, 2013, shareholder agreements govern: (1) Preferential allotment rights under Section 62 for new share issuance; (2) Transfer restrictions: Lock-in period for promoters (3 years for IPO under SEBI ICDR), right of first refusal, tag-along rights; (3) Anti-dilution protection via weighted average or full ratchet; (4) Liquidation preference: 1x-2x investment; (5) Drag-along rights allow majority to force minority sale; (6) Board composition rights under Section 151; (7) Reserved matters requiring investor consent; (8) Information rights: Annual accounts, quarterly MIS; (9) Exit provisions: IPO, strategic sale, buyback under Section 68.",
        "references": [
            {"act": "Companies Act, 2013", "section": "Section 62", "description": "Further issue of shares"},
            {"act": "Companies Act, 2013", "section": "Section 68", "description": "Power to purchase own securities"}
        ]
    }
]

# ==============================================================================
# SYSTEM PROMPTS
# ==============================================================================

SYSTEM_PROMPTS = {
    "clause_risk": """You are LegalOS, an AI assistant specialized in Indian legal document analysis. Your task is to analyze contract clauses and identify potential risks for Indian companies. Consider: Indian Contract Act, 1872 provisions, Companies Act, 2013 compliance, GST and taxation implications, and standard industry practices in India. Respond with a structured risk assessment.""",

    "contract_gen": """You are LegalOS, an AI assistant specialized in drafting legal documents for Indian companies. Your task is to generate legally sound contract clauses and documents. Consider: Indian Contract Act, 1872 requirements, Companies Act, 2013 provisions, GST implications on payment terms, and IT Act, 2000 for e-signatures. Generate professional, enforceable contracts suitable for Indian business context.""",

    "legal_research": """You are LegalOS, an AI assistant specialized in Indian legal research. Your task is to provide accurate legal research assistance for Indian law matters. Reference: Central statutes and amendments, Indian Kanoon judgments, Ministry of Corporate Affairs guidelines, GST Council decisions. Provide well-cited responses with relevant statutory provisions and case law."""
}

# ==============================================================================
# HELPER FUNCTIONS
# ==============================================================================

def generate_cin() -> str:
    """Generate a sample CIN."""
    letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    state_codes = ['DL', 'MH', 'KA', 'TN', 'GJ', 'UP']
    year = random.randint(2015, 2024)
    return f"{random.choice(letters)}{random.randint(10000, 99999)}{random.choice(state_codes)}{year}NR{random.randint(1, 9)}"

def generate_gstin() -> str:
    """Generate a sample GSTIN."""
    states = ['27', '29', '19', '22', '18']
    letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    return f"{random.choice(states)}{random.choice(letters)}{random.randint(10000, 99999)}{random.choice(letters)}{random.randint(1, 9)}{random.choice(letters)}Z{random.randint(0, 9)}"

# ==============================================================================
# TRAINING DATA GENERATOR
# ==============================================================================

@dataclass
class TrainingExample:
    system: str
    user: str
    assistant: str
    task_type: str

class TrainingDataGenerator:
    def __init__(self, seed: int = 42):
        random.seed(seed)
        self.clauses = CLAUSE_LIBRARY
        self.templates = CONTRACT_TEMPLATES
        self.legal_topics = INDIAN_LEGAL_TOPICS

    def generate_clause_risk_examples(self, count: int = 500) -> List[TrainingExample]:
        """Generate clause risk classification training examples."""
        examples = []
        question_templates = [
            "Analyze the following contract clause and identify its risk level: {text}",
            "What is the risk level of this clause? {text}",
            "Review this clause and provide a risk assessment: {text}",
            "Identify the risks in this contract provision: {text}",
            "Assess the risk factors in this clause: {text}",
            "Evaluate the following clause for potential risks to an Indian company: {text}",
            "What legal risks does this clause pose under Indian law? {text}",
            "Analyze this clause considering Indian Contract Act provisions: {text}",
        ]

        for _ in range(count):
            clause = random.choice(self.clauses)
            text_options = [
                clause["content"],
                f"[Clause: {clause['title']}]\n{clause['content']}",
                clause["content"].split("\n")[1] if "\n" in clause["content"] else clause["content"],
            ]
            clause_text = random.choice(text_options)
            question = random.choice(question_templates).format(text=clause_text)
            risk_level = clause["riskLevel"]
            risk_factors = self._get_risk_factors(clause)
            recommendations = self._get_recommendations(clause)
            references = self._format_references(clause.get("references", []))

            response = f"""Risk Assessment:

**Risk Level: {risk_level.upper()}**

**Risk Factors:**
{risk_factors}

**Recommendations:**
{recommendations}

**Relevant Legal References:**
{references}"""

            examples.append(TrainingExample(
                system=SYSTEM_PROMPTS["clause_risk"],
                user=question,
                assistant=response,
                task_type="clause_risk"
            ))

        return examples

    def generate_contract_gen_examples(self, count: int = 500) -> List[TrainingExample]:
        """Generate contract generation training examples."""
        examples = []
        generation_prompts = [
            "Generate a {ctype} clause for {context}.",
            "Draft the {ctype} section for a {ctype2} between {party1} and {party2}.",
            "Write a standard {ctype} clause with parameters: {params}.",
            "Create a {ctype} clause covering {topic}.",
        ]

        for _ in range(count):
            template = random.choice(self.templates)
            ctype = random.choice(["Confidentiality", "Termination", "Payment Terms", "SLA", "Non-Compete"])
            context = f"parties: {random.choice(template['variables'].get('party1', template['variables'].get('company', ['Company'])))}"
            party1 = template['variables'].get('party1', template['variables'].get('company', ['Party A']))[0]
            party2 = template['variables'].get('party2', template['variables'].get('employee', ['Party B']))[0]

            prompt_tpl = random.choice(generation_prompts)
            user_prompt = prompt_tpl.format(
                ctype=ctype,
                ctype2=template["type"],
                context=context,
                party1=party1,
                party2=party2,
                params="notice=30_days,jurisdiction=India",
                topic="standard commercial terms"
            )

            generated_clause = self._generate_clause_content(ctype, template)
            gstin = generate_gstin()

            response = f"""**{ctype.upper()} CLAUSE**

**Contract Type:** {template['type']}

**Clause Text:**
{generated_clause}

**Key Elements:**
- Parties: {party1}
- Applicable Jurisdiction: India
- GSTIN: {gstin}
- Complies with Indian Contract Act, 1872 and relevant statutes."""

            examples.append(TrainingExample(
                system=SYSTEM_PROMPTS["contract_gen"],
                user=user_prompt,
                assistant=response,
                task_type="contract_gen"
            ))

        return examples

    def generate_legal_research_examples(self, count: int = 400) -> List[TrainingExample]:
        """Generate legal research training examples."""
        examples = []
        research_prompts = [
            "What are the requirements for {topic} under Indian law?",
            "Guide me on {topic} compliance for Indian companies.",
            "What does Section {section} of {act} say about {topic}?",
            "Explain the legal framework for {topic} in India.",
            "What are the penalties for non-compliance with {topic}?",
        ]

        for topic_data in self.legal_topics:
            for _ in range(count // len(self.legal_topics)):
                prompt_tpl = random.choice(research_prompts)
                section = topic_data["references"][0]["section"].replace("Section ", "") if topic_data["references"] else "relevant"
                act = topic_data["references"][0]["act"] if topic_data["references"] else "applicable Act"

                user_prompt = prompt_tpl.format(
                    topic=topic_data["topic"],
                    section=section,
                    act=act
                )

                references_text = "\n".join([
                    f"- {ref['act']}, {ref['section']}: {ref['description']}"
                    for ref in topic_data["references"]
                ]) if topic_data["references"] else "- No specific statutory references"

                response = f"""{topic_data['answer']}

**Key Statutory References:**
{references_text}

**Summary:**
This analysis covers the legal requirements for {topic_data['topic']} in India. For specific situations, consultation with a qualified legal professional is recommended."""

                examples.append(TrainingExample(
                    system=SYSTEM_PROMPTS["legal_research"],
                    user=user_prompt,
                    assistant=response,
                    task_type="legal_research"
                ))

            # Add company-specific example
            if len(examples) < count:
                gstin = generate_gstin()
                cin = generate_cin()
                company_prompt = f"My company (CIN: {cin}, GSTIN: {gstin}) needs {topic_data['topic']} compliance. What steps should we take?"
                company_response = f"""For your company with CIN: {cin} and GSTIN: {gstin}, here are the specific compliance steps for {topic_data['topic']}:

**Immediate Actions Required:**
1. Review current processes against statutory requirements
2. Update internal policies and procedures
3. Ensure all required registrations and filings are in place
4. Train relevant staff on compliance requirements
5. Maintain proper documentation

**Applicable Law:**
{topic_data['answer'][:500]}

**Key References:**
{references_text}

**Timeline:**
- Immediate: Gap assessment and policy update
- 30 days: Staff training and process implementation
- Ongoing: Regular compliance monitoring

**Note:** Consult with a qualified Company Secretary or Advocate."""

                examples.append(TrainingExample(
                    system=SYSTEM_PROMPTS["legal_research"],
                    user=company_prompt,
                    assistant=company_response,
                    task_type="legal_research"
                ))

        return examples[:count]

    def _get_risk_factors(self, clause: Dict) -> str:
        """Extract risk factors."""
        risk_map = {
            "Low": ["Standard commercial terms", "Well-drafted provision", "No unusual restrictions", "Balanced risk allocation"],
            "Medium": ["May require negotiation", "Contains potentially burdensome obligations", "Requires careful review", "Compliance needs tracking"],
            "High": ["One-sided obligations", "Uncapped liabilities", "Difficult to enforce", "Restrictive covenants"],
            "Critical": ["Significant legal exposure", "May violate Contract Act", "Unlimited liability", "Requires immediate legal review"]
        }
        factors = risk_map.get(clause["riskLevel"], risk_map["Low"])
        return "\n".join([f"- {f}" for f in random.sample(factors, min(3, len(factors)))])

    def _get_recommendations(self, clause: Dict) -> str:
        """Get recommendations."""
        rec_map = {
            "Low": ["Accept as standard terms", "No modification required"],
            "Medium": ["Review specific parameters", "Negotiate where possible", "Ensure clear definitions"],
            "High": ["Negotiate more favorable terms", "Consider alternatives", "Seek legal counsel"],
            "Critical": ["Do not accept without modifications", "Immediate legal review required", "Request senior management approval"]
        }
        base_recs = rec_map.get(clause["riskLevel"], rec_map["Low"])
        additional = ["Ensure compliance with Indian Contract Act, 1872", "Verify GST implications"]
        all_recs = base_recs + random.sample(additional, min(2, len(additional)))
        return "\n".join([f"- {r}" for r in all_recs])

    def _format_references(self, references: List[Dict]) -> str:
        """Format legal references."""
        if not references:
            return "- No specific statutory references"
        return "\n".join([f"- {ref['act']}, {ref['section']}: {ref['description']}" for ref in references[:3]])

    def _generate_clause_content(self, clause_type: str, template: Dict) -> str:
        """Generate clause content."""
        clause_templates = {
            "Confidentiality": """The Receiving Party agrees to hold in strict confidence all Confidential Information disclosed by the Disclosing Party. The Receiving Party shall: (a) use Confidential Information solely for the Purpose; (b) not disclose to third parties without prior written consent; (c) protect using reasonable care. Obligations survive termination for 3 years.

This clause is subject to the Indian Contract Act, 1872 and Information Technology Act, 2000.""",

            "Termination": """Either party may terminate by providing 30 days' written notice. Either party may terminate immediately upon written notice if: (a) material breach uncured within 30 days; (b) insolvency or bankruptcy.

Upon termination: (a) return Confidential Information; (b) all rights terminate; (c) amounts owed become due. Survival provisions include Confidentiality, Indemnification, and Governing Law.

This complies with Section 39 and Section 63 of the Indian Contract Act, 1872.""",

            "Payment Terms": """Client agrees to pay Service Provider fees set forth in the Order Form. Invoices submitted monthly in arrears. Payment due within 30 days in INR by bank transfer.

Late payment: interest at 1.5% per month. Service Provider may suspend Services upon 10 days' notice if payment 15+ days overdue.

All fees exclusive of applicable GST. Client responsible for taxes excluding taxes on Service Provider's income. Complies with CGST Act, 2017.""",

            "SLA": """Service Provider guarantees 99.9% availability each calendar month, excluding scheduled maintenance with 48 hours' prior notice.

Downtime Credits: Client entitled to 5% credit for each 1% shortfall below guarantee; maximum credit 25% of monthly fee.

Exclusions: Downtime from client's acts, force majeure, internet beyond Service Provider's control, or scheduled maintenance.

Escalation: Level 1 - support email; Level 2 - escalation email; Level 3 - critical (P1 only).""",

            "Non-Compete": """During term and for 6 months following termination, the Employee shall not: (a) engage in competing business in India; (b) solicit customers; (c) recruit employees.

These restrictions are reasonable and necessary to protect legitimate business interests. If any provision unenforceable, modified to minimum extent necessary.

Note: Under Section 27 of Indian Contract Act, 1872, agreements in restraint of trade are void. This clause should be narrowly drafted."""
        }
        return clause_templates.get(clause_type, clause_templates["Confidentiality"])

    def save_jsonl(self, examples: List[TrainingExample], filepath: str) -> int:
        """Save training examples to JSONL file."""
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        count = 0
        with open(filepath, 'w', encoding='utf-8') as f:
            for ex in examples:
                record = {
                    "system": ex.system,
                    "user": ex.user,
                    "assistant": ex.assistant,
                    "task_type": ex.task_type
                }
                f.write(json.dumps(record, ensure_ascii=False) + '\n')
                count += 1
        return count

    def generate_all_datasets(self, output_dir: str) -> Dict[str, Any]:
        """Generate all training datasets and return statistics."""
        print("Generating Clause Risk Classification training data...")
        clause_risk_examples = self.generate_clause_risk_examples(600)
        clause_risk_count = self.save_jsonl(
            clause_risk_examples,
            os.path.join(output_dir, "clause_risk_training.jsonl")
        )

        print("Generating Contract Generation training data...")
        contract_gen_examples = self.generate_contract_gen_examples(550)
        contract_gen_count = self.save_jsonl(
            contract_gen_examples,
            os.path.join(output_dir, "contract_gen_training.jsonl")
        )

        print("Generating Legal Research training data...")
        legal_research_examples = self.generate_legal_research_examples(450)
        legal_research_count = self.save_jsonl(
            legal_research_examples,
            os.path.join(output_dir, "legal_research_training.jsonl")
        )

        # Calculate risk distribution for clause risk
        risk_distribution = {"low": 0, "medium": 0, "high": 0, "critical": 0}
        for ex in clause_risk_examples:
            if "**Risk Level: LOW**" in ex.assistant:
                risk_distribution["low"] += 1
            elif "**Risk Level: MEDIUM**" in ex.assistant:
                risk_distribution["medium"] += 1
            elif "**Risk Level: HIGH**" in ex.assistant:
                risk_distribution["high"] += 1
            elif "**Risk Level: CRITICAL**" in ex.assistant:
                risk_distribution["critical"] += 1

        # Category distribution
        category_distribution = {}
        for clause in self.clauses:
            cat = clause["category"]
            category_distribution[cat] = category_distribution.get(cat, 0) + 1

        summary = {
            "generated_at": datetime.now().isoformat(),
            "total_examples": clause_risk_count + contract_gen_count + legal_research_count,
            "task_breakdown": {
                "clause_risk": {
                    "count": clause_risk_count,
                    "file": "clause_risk_training.jsonl"
                },
                "contract_gen": {
                    "count": contract_gen_count,
                    "file": "contract_gen_training.jsonl"
                },
                "legal_research": {
                    "count": legal_research_count,
                    "file": "legal_research_training.jsonl"
                }
            },
            "clause_risk_analysis": {
                "risk_level_distribution": risk_distribution,
                "category_distribution": category_distribution,
                "source_clauses_count": len(self.clauses)
            },
            "indian_legal_context": {
                "identifier_formats": {
                    "cin_example": generate_cin(),
                    "gstin_example": generate_gstin()
                },
                "currency": "₹ (INR)",
                "financial_year": "April-March"
            }
        }

        return summary


# ==============================================================================
# MAIN EXECUTION
# ==============================================================================

def main():
    """Main function to generate all training data."""
    output_dir = "legalos/data/training"
    os.makedirs(output_dir, exist_ok=True)

    print("=" * 60)
    print("LegalOS Training Data Generator")
    print("=" * 60)

    generator = TrainingDataGenerator(seed=42)
    summary = generator.generate_all_datasets(output_dir)

    # Save summary
    summary_path = os.path.join(output_dir, "dataset_summary.json")
    with open(summary_path, 'w', encoding='utf-8') as f:
        json.dump(summary, f, indent=2, ensure_ascii=False)

    print("\n" + "=" * 60)
    print("Training Data Generation Complete!")
    print("=" * 60)
    print(f"\nGenerated Files:")
    print(f"  - clause_risk_training.jsonl: {summary['task_breakdown']['clause_risk']['count']} examples")
    print(f"  - contract_gen_training.jsonl: {summary['task_breakdown']['contract_gen']['count']} examples")
    print(f"  - legal_research_training.jsonl: {summary['task_breakdown']['legal_research']['count']} examples")
    print(f"  - dataset_summary.json: Statistics file")
    print(f"\nOutput Directory: {output_dir}")
    print(f"\nRisk Level Distribution (Clause Risk):")
    for level, count in summary['clause_risk_analysis']['risk_level_distribution'].items():
        print(f"  - {level}: {count}")
    print(f"\nCategory Distribution:")
    for cat, count in summary['clause_risk_analysis']['category_distribution'].items():
        print(f"  - {cat}: {count}")

if __name__ == "__main__":
    main()

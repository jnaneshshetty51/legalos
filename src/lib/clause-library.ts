/**
 * Clause Library for LegalOS
 * Contains all standard clauses with text, risk levels, and alternatives
 */

import type { RiskLevel } from "./types";

export type ClauseCategory =
    | "termination"
    | "payment"
    | "liability"
    | "ip"
    | "confidentiality"
    | "non_compete"
    | "non_solicitation"
    | "jurisdiction"
    | "data_protection"
    | "dispute_resolution"
    | "general";

export interface Clause {
    id: string;
    type: string; // Extended clause type
    name: string;
    description: string;
    riskLevel: RiskLevel;
    category: ClauseCategory;
    standardText: string;
    alternatives?: {
        name: string;
        text: string;
        riskLevel: RiskLevel;
        recommendation?: string;
    }[];
    jurisdictionVersions?: {
        jurisdiction: string;
        text: string;
    }[];
    aiSuggestions?: string[];
    references?: {
        act?: string;
        section?: string;
        description?: string;
    }[];
}

export const CLAUSE_LIBRARY: Clause[] = [
    // ============ Confidentiality Clauses ============
    {
        id: "confidentiality",
        type: "confidentiality",
        name: "Confidentiality",
        description: "Obligations to keep shared information private and not disclose to third parties",
        riskLevel: "low",
        category: "confidentiality",
        standardText: `
CONFIDENTIALITY

1. Definition of Confidential Information: "Confidential Information" means any and all information or data, whether oral, written, or in any other form, that is disclosed by one party (the "Disclosing Party") to the other party (the "Receiving Party"), including but not limited to:
   (a) trade secrets, inventions, patents, copyrights, and other intellectual property rights;
   (b) business plans, financial information, customer lists, and marketing strategies;
   (c) technical data, designs, drawings, specifications, and know-how;
   (d) any other information that the Disclosing Party designates as confidential or that the Receiving Party knows or reasonably should know is confidential.

2. Obligations of Receiving Party: The Receiving Party agrees to:
   (a) hold the Confidential Information in strict confidence;
   (b) not disclose the Confidential Information to any third party without the prior written consent of the Disclosing Party;
   (c) use the Confidential Information solely for the Purpose set forth in this Agreement;
   (d) protect the Confidential Information using the same degree of care it uses to protect its own confidential information, but in no event less than reasonable care.

3. Exceptions: The obligations of confidentiality shall not apply to information that:
   (a) is or becomes publicly available through no fault of the Receiving Party;
   (b) was rightfully in the possession of the Receiving Party prior to disclosure;
   (c) is independently developed by the Receiving Party without use of the Confidential Information;
   (d) is rightfully obtained by the Receiving Party from a third party without restriction on disclosure.

4. Duration: The obligations of confidentiality shall survive the termination or expiration of this Agreement for a period of {{confidentiality_period}} years.
    `.trim(),
        alternatives: [
            {
                name: "Standard (3 years post-termination)",
                text: "The obligations of confidentiality shall survive the termination or expiration of this Agreement for a period of three (3) years.",
                riskLevel: "low",
                recommendation: "Recommended for most business relationships"
            },
            {
                name: "Extended (5 years post-termination)",
                text: "The obligations of confidentiality shall survive the termination or expiration of this Agreement for a period of five (5) years.",
                riskLevel: "medium",
                recommendation: "Use when dealing with highly sensitive technology or trade secrets"
            },
            {
                name: "Perpetual",
                text: "The obligations of confidentiality shall survive the termination or expiration of this Agreement in perpetuity.",
                riskLevel: "high",
                recommendation: "Use with caution - may be difficult to enforce"
            }
        ],
        jurisdictionVersions: [
            {
                jurisdiction: "India",
                text: "This Confidentiality clause is subject to the Indian Contract Act, 1872, and the Information Technology Act, 2000, as applicable."
            }
        ],
        references: [
            { act: "Indian Contract Act, 1872", section: "Section 17", description: "Definition of fraud includes concealment of facts" },
            { act: "Information Technology Act, 2000", section: "Section 72", description: "Penalties for breach of confidentiality under SPA" }
        ]
    },

    // ============ Termination Clauses ============
    {
        id: "termination",
        type: "termination",
        name: "Termination",
        description: "Conditions under which the agreement can be ended by either party",
        riskLevel: "low",
        category: "termination",
        standardText: `
TERMINATION

1. Termination for Convenience: Either party may terminate this Agreement at any time without cause by providing {{notice_period}} days' written notice to the other party.

2. Termination for Cause: Either party may terminate this Agreement immediately upon written notice if:
   (a) the other party materially breaches any provision of this Agreement and fails to cure such breach within thirty (30) days after receiving written notice thereof;
   (b) the other party becomes insolvent, files for bankruptcy, or makes an assignment for the benefit of creditors;
   (c) the other party ceases to conduct business in the normal course.

3. Effect of Termination: Upon termination or expiration of this Agreement:
   (a) each party shall return or destroy all Confidential Information of the other party;
   (b) all rights and licenses granted hereunder shall immediately terminate;
   (c) any amounts owed by either party shall become immediately due and payable.

4. Survival: The following provisions shall survive termination: Confidentiality, Indemnification, Limitation of Liability, and Governing Law.
    `.trim(),
        alternatives: [
            {
                name: "Termination for Convenience (30 days)",
                text: "Either party may terminate this Agreement at any time without cause by providing thirty (30) days' written notice.",
                riskLevel: "low",
                recommendation: "Standard for service agreements"
            },
            {
                name: "Termination for Convenience (60 days)",
                text: "Either party may terminate this Agreement at any time without cause by providing sixty (60) days' written notice.",
                riskLevel: "low",
                recommendation: "Use for longer-term engagements"
            },
            {
                name: "Termination for Cause Only",
                text: "Neither party may terminate this Agreement except for material breach that remains uncured for thirty (30) days after written notice.",
                riskLevel: "medium",
                recommendation: "Use when continuity is critical"
            }
        ],
        references: [
            { act: "Indian Contract Act, 1872", section: "Section 39", description: "When obligor abandons performance before completion" },
            { act: "Indian Contract Act, 1872", section: "Section 63", description: "Promise to perform promise in different manner" }
        ]
    },

    // ============ Payment Clauses ============
    {
        id: "payment",
        type: "payment",
        name: "Payment Terms",
        description: "Terms for payment including amounts, timing, and consequences of non-payment",
        riskLevel: "medium",
        category: "payment",
        standardText: `
PAYMENT TERMS

1. Fees: The Client agrees to pay the Service Provider the fees set forth in the Order Form/Statement of Work, payable in accordance with the payment schedule specified therein.

2. Payment Schedule: Unless otherwise specified:
   (a) invoices shall be submitted monthly in arrears;
   (b) payment shall be due within {{payment_days}} days of the invoice date;
   (c) all payments shall be made in Indian Rupees (INR) by bank transfer to the account designated by Service Provider.

3. Late Payment: In the event of late payment:
   (a) interest shall accrue at the rate of 1.5% per month on the outstanding amount;
   (b) Service Provider may suspend performance of Services upon ten (10) days' written notice if payment is more than fifteen (15) days overdue.

4. Taxes: All fees are exclusive of applicable taxes (including GST). Client shall be responsible for payment of all such taxes, excluding taxes based on Service Provider's income.

5. Invoice Details: Each invoice shall include: (a) invoice number and date; (b) description of Services; (c) amount due; (d) payment due date; (e) Service Provider's GSTIN and bank details.
    `.trim(),
        alternatives: [
            {
                name: "Net 30 (Standard)",
                text: "Payment shall be due within thirty (30) days of invoice date.",
                riskLevel: "low",
                recommendation: "Standard for B2B transactions"
            },
            {
                name: "Net 45",
                text: "Payment shall be due within forty-five (45) days of invoice date.",
                riskLevel: "medium",
                recommendation: "Acceptable for larger enterprises"
            },
            {
                name: "Advance Payment (50%)",
                text: "50% of the total fee shall be payable in advance upon signing, and the remaining 50% upon completion.",
                riskLevel: "low",
                recommendation: "Recommended for new client relationships"
            }
        ],
        references: [
            { act: "Income Tax Act, 1961", section: "Section 194J", description: "TDS on professional/technical services" },
            { act: "CGST Act, 2017", section: "Section 16", description: "Input tax credit eligibility" }
        ]
    },

    // ============ Liability Clauses ============
    {
        id: "liability",
        type: "liability",
        name: "Limitation of Liability",
        description: "Caps and limitations on each party's liability for damages",
        riskLevel: "high",
        category: "liability",
        standardText: `
LIMITATION OF LIABILITY

1. Cap on Liability: EXCEPT FOR A PARTY'S INDEMNIFICATION OBLIGATIONS, BREACH OF CONFIDENTIALITY, OR GROSS NEGLIGENCE OR WILLFUL MISCONDUCT, IN NO EVENT SHALL EITHER PARTY'S AGGREGATE LIABILITY ARISING OUT OF OR RELATED TO THIS AGREEMENT EXCEED THE TOTAL FEES PAID OR PAYABLE BY CLIENT TO SERVICE PROVIDER DURING THE TWELVE (12) MONTH PERIOD IMMEDIATELY PRECEDING THE EVENT GIVING RISE TO SUCH LIABILITY.

2. Consequential Damages: EXCEPT FOR A PARTY'S INDEMNIFICATION OBLIGATIONS, BREACH OF CONFIDENTIALITY, OR GROSS NEGLIGENCE OR WILLFUL MISCONDUCT, IN NO EVENT SHALL EITHER PARTY BE LIABLE TO THE OTHER FOR ANY INDIRECT, INCIDENTAL, CONSEQUENTIAL, SPECIAL, PUNITIVE, OR EXEMPLARY DAMAGES, INCLUDING BUT NOT LIMITED TO LOSS OF PROFITS, REVENUE, GOODWILL, DATA, OR BUSINESS OPPORTUNITIES, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.

3. Exceptions: The limitations set forth in this Section shall not apply to:
   (a) death or personal injury caused by negligence;
   (b) fraud or fraudulent misrepresentation;
   (c) breach of confidentiality obligations;
   (d) indemnification obligations expressly set forth in this Agreement.

4. Fair Allocation: The parties acknowledge that the limitations in this Section are a fair allocation of risk between the parties and form an essential basis of the bargain between them.
    `.trim(),
        alternatives: [
            {
                name: "Standard Cap (12 months fees)",
                text: "Aggregate liability shall not exceed the fees paid in the twelve (12) months preceding the claim.",
                riskLevel: "medium",
                recommendation: "Standard market practice"
            },
            {
                name: "Higher Cap (24 months fees)",
                text: "Aggregate liability shall not exceed two times (2x) the fees paid in the twelve (12) months preceding the claim.",
                riskLevel: "medium",
                recommendation: "Use for higher-value engagements"
            },
            {
                name: "Uncapped (Not Recommended)",
                text: "There shall be no limitation on either party's aggregate liability.",
                riskLevel: "high",
                recommendation: "Not recommended - use with caution"
            }
        ],
        references: [
            { act: "Indian Contract Act, 1872", section: "Section 73", description: "Compensation for breach of contract" },
            { act: "Indian Contract Act, 1872", section: "Section 74", description: "Compensation for breach where penalty stipulated" }
        ]
    },

    // ============ Indemnity Clauses ============
    {
        id: "indemnity",
        type: "indemnity",
        name: "Indemnification",
        description: "Obligations to compensate the other party for losses arising from certain events",
        riskLevel: "medium",
        category: "liability",
        standardText: `
INDEMNIFICATION

1. Indemnification by Service Provider: Service Provider agrees to defend, indemnify, and hold harmless Client and its officers, directors, employees, and agents from and against any and all claims, damages, losses, costs, and expenses (including reasonable attorneys' fees) arising out of or relating to:
   (a) any breach of Service Provider's representations or warranties in this Agreement;
   (b) any negligent or wrongful act or omission of Service Provider in performing the Services;
   (c) any claim that the Deliverables infringe any third party's intellectual property rights.

2. Indemnification by Client: Client agrees to defend, indemnify, and hold harmless Service Provider and its officers, directors, employees, and agents from and against any and all claims, damages, losses, costs, and expenses (including reasonable attorneys' fees) arising out of or relating to:
   (a) any breach of Client's representations or warranties in this Agreement;
   (b) any negligent or wrongful act or omission of Client;
   (c) Client's use of the Deliverables in violation of this Agreement.

3. Procedure: The indemnified party shall: (a) promptly notify the indemnifying party of any claim; (b) allow the indemnifying party to control the defense and settlement; (c) cooperate reasonably in the defense.

4. Defense Costs: The indemnifying party shall pay defense costs as incurred, including reasonable attorneys' fees, prior to resolution.
    `.trim(),
        alternatives: [
            {
                name: "Mutual Indemnification (Standard)",
                text: "Both parties shall indemnify each other for their respective breaches and negligence.",
                riskLevel: "low",
                recommendation: "Recommended for balanced agreements"
            },
            {
                name: "One-way Indemnification",
                text: "Only Service Provider shall indemnify Client for claims arising from the Services.",
                riskLevel: "high",
                recommendation: "Use only when Service Provider has strong IP position"
            }
        ]
    },

    // ============ IP Clauses ============
    {
        id: "ip",
        type: "ip",
        name: "Intellectual Property",
        description: "Ownership and licensing of intellectual property created during the agreement",
        riskLevel: "medium",
        category: "ip",
        standardText: `
INTELLECTUAL PROPERTY

1. Pre-Existing IP: Each party shall retain all right, title, and interest in and to any intellectual property owned by such party prior to this Agreement or developed independently of this Agreement ("Pre-Existing IP").

2. Deliverables IP: Subject to full payment of all fees, Service Provider hereby assigns to Client all right, title, and interest in and to the Deliverables, including all intellectual property rights therein.

3. License to Service Provider Tools: Service Provider grants Client a non-exclusive, perpetual, royalty-free license to use any Service Provider tools, methodologies, or frameworks incorporated into the Deliverables solely as part of the Deliverables.

4. Feedback: Client may provide feedback on the Services or Deliverables. Service Provider shall own all rights to such feedback and may use it to improve its services.

5. Moral Rights: To the extent permissible under applicable law, Service Provider waives any moral rights in the Deliverables.

6. Third-Party Components: Any third-party software or components included in the Deliverables shall be subject to the applicable third-party license terms.
    `.trim(),
        alternatives: [
            {
                name: "Full IP Assignment (Client owns all)",
                text: "Service Provider hereby irrevocably assigns to Client all right, title, and interest in the Deliverables including all IP rights.",
                riskLevel: "medium",
                recommendation: "Recommended for custom software development"
            },
            {
                name: "License Only (Service Provider retains IP)",
                text: "Service Provider grants Client a non-exclusive, worldwide, perpetual license to use the Deliverables.",
                riskLevel: "high",
                recommendation: "Use when Service Provider wants to reuse components"
            },
            {
                name: "Joint Ownership",
                text: "The parties shall jointly own the Deliverables, with each party having an undivided interest.",
                riskLevel: "medium",
                recommendation: "Use for collaborative projects"
            }
        ],
        references: [
            { act: "Copyright Act, 1957", section: "Section 2(d)", description: "Definition of author and work" },
            { act: "Patents Act, 1970", section: "Section 10", description: "Specifications and drawings of patent" }
        ]
    },

    // ============ Non-Compete Clauses ============
    {
        id: "non_compete",
        type: "non_compete",
        name: "Non-Competition",
        description: "Restrictions on competing with the other party during and after the agreement",
        riskLevel: "high",
        category: "non_compete",
        standardText: `
NON-COMPETITION

1. Non-Compete During Term: During the term of this Agreement, neither party shall engage in any business that directly competes with the other party's principal business without prior written consent.

2. Non-Compete Post-Termination: For a period of {{non_compete_period}} months following the termination of this Agreement, the {{non_compete_party}} shall not:
   (a) engage in any business that competes with the other party's business in the Territory;
   (b) solicit or attempt to solicit any customer, client, or business partner of the other party;
   (c) recruit, solicit, or induce any employee of the other party to terminate their employment.

3. Territory: The non-compete restrictions shall apply within {{territory}}.

4. Reasonableness: The parties acknowledge that the restrictions in this Section are reasonable and necessary to protect the legitimate business interests of the parties.

5. Savings Clause: If any court of competent jurisdiction finds any provision of this Section unenforceable, such provision shall be modified to the minimum extent necessary to make it enforceable.
    `.trim(),
        alternatives: [
            {
                name: "Moderate (6 months, limited territory)",
                text: "Post-termination non-compete for 6 months within the same city.",
                riskLevel: "medium",
                recommendation: "Generally enforceable in India"
            },
            {
                name: "Extended (12 months, regional)",
                text: "Post-termination non-compete for 12 months within the same state.",
                riskLevel: "high",
                recommendation: "May be difficult to enforce"
            }
        ],
        references: [
            { act: "Indian Contract Act, 1872", section: "Section 27", description: "Agreements in restraint of trade" },
            { act: "Competition Act, 2002", section: "Section 3", description: "Anti-competitive agreements" }
        ]
    },

    // ============ Non-Solicitation Clauses ============
    {
        id: "non_solicitation",
        type: "non_solicitation",
        name: "Non-Solicitation",
        description: "Restrictions on soliciting employees or customers of the other party",
        riskLevel: "low",
        category: "non_solicitation",
        standardText: `
NON-SOLICITATION

1. Non-Solicitation of Employees: During the term of this Agreement and for a period of {{non_solicit_period}} months thereafter, neither party shall, directly or indirectly:
   (a) recruit, solicit, or attempt to solicit any employee or contractor of the other party who was involved in the performance or delivery of the Services;
   (b) induce or attempt to induce any such employee or contractor to leave their employment or engagement with the other party.

2. Non-Solicitation of Customers: During the term of this Agreement and for a period of {{non_solicit_period}} months thereafter, neither party shall, directly or indirectly:
   (a) solicit or attempt to solicit any customer or client of the other party for the purpose of providing services competitive with the Services;
   (b) interfere with the business relationship between the parties and any customer or client.

3. Exception: This restriction shall not apply to generalized advertising or recruiting efforts that are not specifically targeted at employees or customers of the other party.

4. Acknowledgment: The parties acknowledge that violation of this Section may cause irreparable harm and that monetary damages may be inadequate. Accordingly, either party may seek injunctive relief without proof of actual damages.
    `.trim(),
        alternatives: [
            {
                name: "Standard (6 months)",
                text: "Non-solicitation of employees and customers for 6 months post-termination.",
                riskLevel: "low",
                recommendation: "Standard and generally enforceable"
            },
            {
                name: "Extended (12 months)",
                text: "Non-solicitation of employees and customers for 12 months post-termination.",
                riskLevel: "medium",
                recommendation: "May be enforceable for senior employees"
            }
        ]
    },

    // ============ Jurisdiction Clauses ============
    {
        id: "jurisdiction",
        type: "jurisdiction",
        name: "Governing Law & Jurisdiction",
        description: "Choice of law and venue for disputes",
        riskLevel: "low",
        category: "jurisdiction",
        standardText: `
GOVERNING LAW AND JURISDICTION

1. Governing Law: This Agreement shall be governed by and construed in accordance with the laws of India, without regard to its conflict of laws principles.

2. Jurisdiction: Subject to the dispute resolution provisions below, the parties agree that the courts of {{jurisdiction}}, India shall have exclusive jurisdiction over any disputes arising out of or relating to this Agreement.

3. Dispute Resolution: Any dispute, controversy, or claim arising out of or relating to this Agreement shall first be attempted to be resolved through good-faith negotiations between the parties for a period of thirty (30) days.

4. Arbitration: If the dispute cannot be resolved through negotiations, either party may initiate arbitration. The arbitration shall be:
   (a) conducted in {{arbitration_city}}, India;
   (b) administered by {{arbitration_institution}} in accordance with its rules;
   (c) conducted by a panel of three (3) arbitrators (one appointed by each party and the third by the institution);
   (d) conducted in the English language.

5. Award: The arbitral award shall be final and binding upon the parties. Judgment upon the award may be entered in any court of competent jurisdiction.
    `.trim(),
        alternatives: [
            {
                name: "Court Litigation (Karnataka)",
                text: "Courts of Bengaluru, Karnataka shall have exclusive jurisdiction.",
                riskLevel: "low",
                recommendation: "Standard for Karnataka-based companies"
            },
            {
                name: "Arbitration (ICC)",
                text: "Disputes shall be submitted to ICC arbitration in Mumbai.",
                riskLevel: "low",
                recommendation: "Use for larger commercial disputes"
            },
            {
                name: "Arbitration (SIAC)",
                text: "Disputes shall be submitted to SIAC arbitration in Singapore.",
                riskLevel: "medium",
                recommendation: "Use for international parties"
            }
        ],
        jurisdictionVersions: [
            {
                jurisdiction: "Karnataka",
                text: "The courts of Bengaluru, Karnataka shall have exclusive jurisdiction over any disputes."
            },
            {
                jurisdiction: "Delhi",
                text: "The courts of New Delhi shall have exclusive jurisdiction over any disputes."
            },
            {
                jurisdiction: "Maharashtra",
                text: "The courts of Mumbai, Maharashtra shall have exclusive jurisdiction over any disputes."
            }
        ],
        references: [
            { act: "Code of Civil Procedure, 1908", section: "Section 20", description: "Place of suing for contracts" },
            { act: "Arbitration and Conciliation Act, 1996", section: "Part I", description: "Domestic arbitration" }
        ]
    },

    // ============ Notice Clauses ============
    {
        id: "notice",
        type: "notice",
        name: "Notices",
        description: "How official communications between parties should be sent",
        riskLevel: "low",
        category: "general",
        standardText: `
NOTICES

1. Method of Notice: All notices, requests, consents, and other communications required or permitted under this Agreement shall be in writing and shall be deemed to have been duly given:
   (a) when delivered personally to the recipient;
   (b) when sent by email to the recipient's designated email address, with confirmation of transmission;
   (c) one (1) business day after being sent by nationally recognized overnight courier; or
   (d) three (3) business days after being mailed by registered or certified mail, return receipt requested.

2. Addresses: Notices shall be sent to the following addresses (or to such other address as a party may designate by written notice to the other party):

   If to Service Provider:
   {{service_provider_address}}
   Attention: {{service_provider_notice_contact}}
   Email: {{service_provider_notice_email}}

   If to Client:
   {{client_address}}
   Attention: {{client_notice_contact}}
   Email: {{client_notice_email}}

3. Change of Address: Either party may change its address for notices by providing written notice to the other party in accordance with this Section.
    `.trim()
    },

    // ============ Data Protection Clauses ============
    {
        id: "data_protection",
        type: "data_protection",
        name: "Data Protection",
        description: "Handling and protection of personal data and sensitive information",
        riskLevel: "medium",
        category: "data_protection",
        standardText: `
DATA PROTECTION

1. Data Processing: In performing the Services, Service Provider may process personal data on behalf of Client. The parties agree that Client is the data controller and Service Provider is the data processor.

2. Processing Instructions: Service Provider shall process personal data only in accordance with: (a) Client's documented instructions; (b) the terms of this Agreement; and (c) applicable data protection laws.

3. Security Measures: Service Provider shall implement appropriate technical and organizational measures to protect personal data against unauthorized or unlawful processing and against accidental loss, destruction, damage, or theft, including:
   (a) encryption of personal data;
   (b) ability to ensure ongoing confidentiality, integrity, availability, and resilience;
   (c) ability to restore availability and access to personal data in a timely manner;
   (d) regular testing and evaluation of security measures.

4. Sub-processors: Service Provider shall not engage any sub-processor without Client's prior written consent. Service Provider shall impose equivalent data protection obligations on any approved sub-processors.

5. Data Subject Rights: Service Provider shall assist Client in fulfilling data subject requests and in complying with data protection obligations.

6. Data Breach: Service Provider shall notify Client of any personal data breach within forty-eight (48) hours of becoming aware of the breach.

7. Return/Deletion: Upon termination or expiration, Service Provider shall return or securely delete all personal data in accordance with Client's instructions.

8. Compliance: The parties shall comply with the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011, and other applicable data protection laws.
    `.trim(),
        references: [
            { act: "Information Technology Act, 2000", section: "Section 43A", description: "Compensation for failure to protect data" },
            { act: "SPDI Rules, 2011", section: "Rule 8", description: "Reasonable security practices" }
        ]
    },

    // ============ SLA Clauses ============
    {
        id: "sla",
        type: "sla",
        name: "Service Level Agreement",
        description: "Performance standards, uptime guarantees, and remedies for failure to meet standards",
        riskLevel: "medium",
        category: "general",
        standardText: `
SERVICE LEVEL AGREEMENT

1. Service Availability: Service Provider guarantees that the Software/Service shall be available {{uptime_sla}}% of the time in each calendar month, excluding scheduled maintenance windows.

2. Scheduled Maintenance: Service Provider shall provide at least forty-eight (48) hours' prior written notice of scheduled maintenance. Scheduled maintenance shall be performed during off-peak hours (between 2:00 AM and 6:00 AM IST).

3. Downtime Credits: If Service Provider fails to meet the uptime guarantee:
   (a) Client shall be entitled to a credit of {{downtime_credit}}% of the monthly fee for each 1% shortfall below the guaranteed uptime;
   (b) credits shall be applied to the next invoice;
   (c) maximum credit shall not exceed {{max_credit}}% of the monthly fee.

4. Exclusions: Downtime caused by: (a) client's acts or omissions; (b) force majeure events; (c) internet connectivity issues beyond Service Provider's control; or (d) scheduled maintenance, shall not count against the uptime guarantee.

5. Escalation: In the event of service disruption, Client may escalate through the following channels:
   Level 1: support@serviceprovider.com
   Level 2: escalation@serviceprovider.com
   Level 3: critical@serviceprovider.com (for P1 incidents only)
    `.trim(),
        alternatives: [
            {
                name: "Standard (99.9% uptime)",
                text: "Service Provider guarantees 99.9% uptime availability.",
                riskLevel: "medium",
                recommendation: "Standard for most SaaS applications"
            },
            {
                name: "Premium (99.99% uptime)",
                text: "Service Provider guarantees 99.99% uptime availability.",
                riskLevel: "high",
                recommendation: "Use for mission-critical applications"
            }
        ]
    },

    // ============ Force Majeure Clauses ============
    {
        id: "force_majeure",
        type: "force_majeure",
        name: "Force Majeure",
        description: "Excuses for non-performance due to events beyond reasonable control",
        riskLevel: "low",
        category: "general",
        standardText: `
FORCE MAJEURE

1. Definition: Neither party shall be liable for any failure or delay in performing its obligations under this Agreement where such failure or delay results from Force Majeure Events. "Force Majeure Event" means any event beyond the reasonable control of a party, including but not limited to:
   (a) acts of God, nature, or public enemy;
   (b) war, terrorism, or armed conflict;
   (c) revolution, riot, civil unrest, or public demonstration;
   (d) government action, embargo, or sanction;
   (e) epidemic, pandemic, or public health emergency;
   (f) power failure, grid failure, or telecommunications failure;
   (g) fire, flood, earthquake, or other natural disaster.

2. Notice: The affected party shall: (a) promptly notify the other party of the Force Majeure Event; and (b) use reasonable efforts to mitigate the effects of the Force Majeure Event.

3. Duration: If a Force Majeure Event continues for more than sixty (60) days, either party may terminate this Agreement upon written notice to the other party without liability.

4. Mitigation: The affected party shall use all reasonable efforts to resume performance as soon as practicable.
    `.trim(),
        references: [
            { act: "Indian Contract Act, 1872", section: "Section 56", description: "Impossible and lawful agreements" }
        ]
    },

    // ============ Assignment Clauses ============
    {
        id: "assignment",
        type: "assignment",
        name: "Assignment",
        description: "Restrictions and conditions for transferring rights and obligations",
        riskLevel: "low",
        category: "general",
        standardText: `
ASSIGNMENT

1. Restriction: Neither party may assign or transfer this Agreement or any of its rights or obligations hereunder without the prior written consent of the other party, except that either party may assign this Agreement to an affiliate or in connection with a merger, acquisition, or sale of all or substantially all of its assets.

2. Change of Control: In the event of a change of control of either party, the other party may terminate this Agreement upon thirty (30) days' written notice.

3. Successors: This Agreement shall be binding upon and inure to the benefit of the parties and their respective permitted successors and assigns.

4. Invalid Assignment: Any attempted assignment in violation of this Section shall be null and void.
    `.trim()
    },

    // ============ Entire Agreement Clauses ============
    {
        id: "entire_agreement",
        type: "entire_agreement",
        name: "Entire Agreement",
        description: "This agreement supersedes all prior discussions and agreements",
        riskLevel: "low",
        category: "general",
        standardText: `
ENTIRE AGREEMENT

1. Entire Agreement: This Agreement, including all exhibits, schedules, and other documents incorporated herein by reference, constitutes the entire agreement between the parties with respect to the subject matter hereof and supersedes all prior and contemporaneous agreements, understandings, negotiations, and discussions, whether oral or written.

2. Amendments: This Agreement may not be amended, modified, or supplemented except by a written instrument signed by authorized representatives of both parties.

3. Waiver: No waiver by either party of any breach or default of any provision of this Agreement shall be deemed a waiver of any subsequent breach or default.

4. Severability: If any provision of this Agreement is held to be invalid, illegal, or unenforceable, the remaining provisions shall continue in full force and effect.

5. Counterparts: This Agreement may be executed in counterparts, each of which shall be deemed an original and all of which together shall constitute one and the same instrument.

6. No Reliance: The parties acknowledge that they have not relied upon any representations or warranties other than those expressly set forth in this Agreement.
    `.trim()
    },

    // ============ Severability Clauses ============
    {
        id: "severability",
        type: "severability",
        name: "Severability",
        description: "If one provision is invalid, the rest remains in effect",
        riskLevel: "low",
        category: "general",
        standardText: `
SEVERABILITY

If any provision of this Agreement is held by a court of competent jurisdiction to be invalid, illegal, or unenforceable, the validity, legality, and enforceability of the remaining provisions shall not in any way be affected or impaired thereby. The parties shall use reasonable efforts to replace such invalid, illegal, or unenforceable provision with a valid provision that achieves, to the greatest extent possible, the economic, business, and other purposes of the original provision.
    `.trim()
    },

    // ============ Amendment Clauses ============
    {
        id: "amendment",
        type: "amendment",
        name: "Amendments",
        description: "How the agreement can be modified",
        riskLevel: "low",
        category: "general",
        standardText: `
AMENDMENTS

This Agreement may be amended, modified, or supplemented only by a written instrument signed by authorized representatives of both parties. No oral representations, course of dealing, or usage of trade shall be used to modify or contradict the terms of this Agreement.
    `.trim()
    },

    // ============ Return of Information Clauses ============
    {
        id: "return_of_info",
        type: "return_of_info",
        name: "Return of Information",
        description: "Obligations to return or destroy confidential information upon termination",
        riskLevel: "low",
        category: "confidentiality",
        standardText: `
RETURN OF CONFIDENTIAL INFORMATION

Upon termination or expiration of this Agreement, or upon the Disclosing Party's request, the Receiving Party shall:

1. promptly return to the Disclosing Party all documents, materials, and other tangible items containing or embodying the Confidential Information;

2. permanently delete all electronic copies of the Confidential Information from its systems, including backup and archival copies;

3. certify in writing to the Disclosing Party that it has complied with its obligations under this Section within ten (10) business days of the termination or the Disclosing Party's request.

Notwithstanding the foregoing, the Receiving Party may retain Confidential Information: (a) as required by applicable law or regulation; (b) for archival purposes in accordance with its standard backup and retention policies; or (c) as necessary for the exercise of its rights under this Agreement. Any retained Confidential Information shall remain subject to the confidentiality obligations set forth herein.
    `.trim()
    },

    // ============ Independent Contractor Clauses ============
    {
        id: "independent_contractor",
        type: "independent_contractor",
        name: "Independent Contractor",
        description: "Clarifies that the relationship is not an employment or partnership",
        riskLevel: "low",
        category: "general",
        standardText: `
INDEPENDENT CONTRACTOR

1. Relationship: The relationship between the parties is that of independent contractors. Nothing in this Agreement shall be construed to create a partnership, joint venture, agency, franchise, or employment relationship between the parties.

2. No Authority: Neither party shall have the authority to bind the other or to incur any obligation or liability on behalf of the other party, except as expressly provided herein.

3. No Employee Benefits: Service Provider/Freelancer shall not be entitled to any employee benefits, including but not limited to health insurance, provident fund, gratuity, or leave encashment, that are provided to employees of Client.

4. Taxes: Service Provider/Freelancer shall be solely responsible for payment of all taxes, including income tax, self-assessment tax, and any GST applicable, arising from payments received under this Agreement.

5. Representations: Service Provider/Freelancer represents and warrants that: (a) it is an independent contractor; (b) it has the necessary skills, expertise, and resources to perform the Services; (c) it shall be solely responsible for its acts and omissions.
    `.trim(),
        references: [
            { act: "Income Tax Act, 1961", section: "Section 194J", description: "TDS on professional fees" },
            { act: "CGST Act, 2017", section: "Section 9", description: "GST on supply of services" }
        ]
    },

    // ============ Scope of Work Clauses ============
    {
        id: "scope_of_work",
        type: "scope_of_work",
        name: "Scope of Work",
        description: "Defines the boundaries of services to be provided",
        riskLevel: "low",
        category: "general",
        standardText: `
SCOPE OF WORK

1. Services: Service Provider shall provide the services described in the Statement of Work ("SOW") attached hereto and incorporated by reference.

2. Deliverables: Service Provider shall deliver the deliverables specified in the SOW in accordance with the timeline set forth therein.

3. Change Request Process: Any changes to the Scope of Work must be agreed upon in writing by both parties through a Change Request form. If changes result in additional fees or time, these shall be mutually agreed upon before implementation.

4. Out of Scope: Services not expressly described in the SOW shall be deemed out of scope and shall require a separate agreement or change order.

5. Acceptance: Client shall have {{acceptance_period}} days from delivery to inspect and test the Deliverables. Client shall provide written acceptance or rejection with specific reasons. If no response is received within the acceptance period, Deliverables shall be deemed accepted.
    `.trim()
    },

    // ============ Quality Clauses ============
    {
        id: "quality",
        type: "quality",
        name: "Quality Standards",
        description: "Quality requirements and inspection rights",
        riskLevel: "low",
        category: "general",
        standardText: `
QUALITY STANDARDS

1. Quality Requirements: All goods and services provided under this Agreement shall: (a) conform to the specifications and standards set forth herein; (b) be fit for the purpose intended; (c) be of merchantable quality; (d) be free from defects in materials and workmanship.

2. Inspection: Client shall have the right to inspect and test all goods and services at any time during the term of this Agreement.

3. Defect Notification: Client shall notify Service Provider in writing of any defects or non-conformities within {{defect_notification_period}} days of discovery.

4. Remedy: Upon valid notification of defect, Service Provider shall, at its option: (a) repair or replace the defective goods or re-perform the defective services at no additional cost to Client; or (b) refund the fees paid for the defective goods or services.

5. Warranty Period: Unless otherwise specified, all goods and services are warranted for a period of {{warranty_period}} from acceptance.
    `.trim()
    },

    // ============ Delivery Clauses ============
    {
        id: "delivery",
        type: "delivery",
        name: "Delivery",
        description: "Terms for delivery of goods including risk and title transfer",
        riskLevel: "low",
        category: "general",
        standardText: `
DELIVERY

1. Delivery Schedule: Service Provider shall deliver the goods/services in accordance with the delivery schedule set forth in the Order Form/SOW.

2. Risk of Loss: Risk of loss or damage to the goods shall pass to Client upon delivery at the designated delivery location.

3. Delivery Documents: Service Provider shall provide all necessary shipping documents, bills of lading, and other documentation required for customs clearance (if applicable).

4. Acceptance: Client shall inspect the goods upon delivery. Client shall notify Service Provider of any visible damage or shortage within {{inspection_period}} days of delivery. If no such notification is received, goods shall be deemed accepted.

5. Title: Title to the goods shall pass to Client upon payment in full.

6. Liquidated Damages: Time is of the essence. If Service Provider fails to deliver within the specified delivery schedule, Service Provider shall pay liquidated damages at the rate of {{ld_rate}}% of the order value per week of delay, up to a maximum of {{ld_max}}% of the order value.
    `.trim(),
        references: [
            { act: "Sale of Goods Act, 1930", section: "Section 19", description: "Transfer of title" },
            { act: "Sale of Goods Act, 1930", section: "Section 21", description: "Risk prima facie passes with property" }
        ]
    },

    // ============ Partnership Governance Clauses ============
    {
        id: "partnership_governance",
        type: "partnership_governance",
        name: "Partnership Governance",
        description: "Management structure and decision-making in partnerships",
        riskLevel: "medium",
        category: "general",
        standardText: `
PARTNERSHIP GOVERNANCE

1. Management: The partners shall jointly manage the Partnership affairs. Each partner shall have equal rights in the management unless otherwise agreed.

2. Decision Making: Major decisions affecting the Partnership shall require the consent of all partners. Day-to-day operational decisions may be made by any partner.

3. Partner Meetings: The partners shall meet at least quarterly to review the Partnership's performance and make strategic decisions.

4. Bank Account: All Partnership funds shall be deposited in a designated bank account. All withdrawals exceeding {{withdrawal_threshold}} shall require two partners' signatures.

5. Accounts: Proper books of account shall be maintained and shall be open for inspection by all partners at any reasonable time.

6. Profit Distribution: Net profits shall be distributed among the partners in the ratio specified herein within thirty (30) days of the end of each financial quarter.
    `.trim()
    },

    // ============ Anti-Dilution Clauses ============
    {
        id: "anti_dilution",
        type: "anti_dilution",
        name: "Anti-Dilution Protection",
        description: "Protection for investors against dilution in future funding rounds",
        riskLevel: "high",
        category: "general",
        standardText: `
ANTI-DILUTION PROTECTION

1. Weighted Average Anti-Dilution: If the Company issues additional shares (or convertible securities) at a price per share (the "New Price") that is less than the price per share paid by Investor (the "Original Price"), the conversion price of the Investor's shares shall be adjusted according to the weighted average formula:

   Adjusted Price = (Original Price × Total Shares + New Price × New Shares) / (Total Shares + New Shares)

2. Broad-Based vs. Narrow-Based: The anti-dilution calculation shall be "broad-based," using the total number of shares outstanding (including all convertible securities) as the denominator.

3. Full Ratchet: As an alternative, if agreed, the conversion price shall be immediately reduced to the New Price upon any down-round issuance.

4. Exceptions: The anti-dilution protection shall not apply to: (a) shares issued under an employee stock option plan approved by the Board; (b) shares issued in connection with strategic partnerships or joint ventures; (c) shares issued upon conversion of convertible notes in their original terms.
    `.trim(),
        references: [
            { act: "Companies Act, 2013", section: "Section 62", description: "Issue of shares to existing shareholders" }
        ]
    },

    // ============ Liquidation Preference Clauses ============
    {
        id: "liquidation_preference",
        type: "liquidation_preference",
        name: "Liquidation Preference",
        description: "Priority of payment to investors in case of liquidation or exit",
        riskLevel: "high",
        category: "general",
        standardText: `
LIQUIDATION PREFERENCE

1. Definition of Liquidation Event: "Liquidation Event" shall include: (a) any voluntary or involuntary liquidation, dissolution, or winding up of the Company; (b) any merger, consolidation, or sale of all or substantially all of the Company's assets; (c) any acquisition resulting in a change of control.

2. Preference: In the event of a Liquidation Event, the Investor shall be entitled to receive, before any distribution to other shareholders, an amount equal to {{liquidation_multiplier}}x the Investment Amount (the "Preference Amount").

3. Participation: If after payment of the Preference Amount, additional proceeds remain, the Investor may participate in the distribution with other shareholders on an as-converted basis, unless the "non-participating" option is selected.

4. Seniority: The liquidation preference of the Investor shall be {{seniority}} to the liquidation preference of other shareholders.

5. Deemed Liquidation: If the Company undergoes a merger or acquisition at a valuation that results in the Investor receiving less than the Preference Amount, such transaction shall be deemed a Liquidation Event.
    `.trim(),
        references: [
            { act: "Companies Act, 2013", section: "Section 52", description: "Reduction of share capital" }
        ]
    },

    // ============ Voting Rights Clauses ============
    {
        id: "voting_rights",
        type: "voting_rights",
        name: "Voting Rights",
        description: "Shareholder voting powers and protective provisions",
        riskLevel: "medium",
        category: "general",
        standardText: `
VOTING RIGHTS

1. General Voting: Each share of the Company shall entitle the holder thereof to one vote on all matters submitted to the shareholders for vote.

2. Protective Provisions: The following actions shall require the prior written consent of the Investor (which consent shall not be unreasonably withheld):
   (a) change in the rights, preferences, or privileges of the Investor's shares;
   (b) authorize or issue any new class of securities senior to or on parity with the Investor's shares;
   (c) amend the Company's constitutional documents;
   (d) incur debt exceeding {{debt_threshold}};
   (e) enter into related party transactions exceeding {{rpt_threshold}};
   (f) change the size of the Board;
   (g) liquidate or dissolve the Company.

3. Board Representation: The Investor shall have the right to appoint {{board_seats}} member(s) to the Company's Board of Directors.

4. Information Rights: The Company shall provide the Investor with: (a) annual financial statements within 90 days of fiscal year end; (b) quarterly management accounts within 45 days of quarter end; (c) notice of material events within 10 business days.
    `.trim()
    },

    // ============ Drag-Along Clauses ============
    {
        id: "drag_along",
        type: "drag_along",
        name: "Drag-Along Rights",
        description: "Allows majority shareholders to force minority to join in a sale",
        riskLevel: "medium",
        category: "general",
        standardText: `
DRAG-ALONG RIGHTS

1. Trigger: If the Founders holding a majority of the Common Stock (on an as-converted basis) approve a Sale of the Company (a "Drag-Along Sale"), the Founders may require all other shareholders to vote in favor of and consent to such transaction.

2. Notice: The Founders shall provide at least twenty (20) days' prior written notice to the other shareholders of the proposed Drag-Along Sale.

3. Consideration: In a Drag-Along Sale, all shareholders shall receive the same form and amount of consideration per share, unless otherwise agreed by the parties.

4. Cooperation: All shareholders shall execute all documents reasonably required to consummate the Drag-Along Sale, including escrow agreements and representations and warranties.

5. Exceptions: The Drag-Along right shall not be exercised unless: (a) the transaction values the Company at no less than {{minimum_valuation}}; and (b) the Investor receives at least its Preference Amount in the transaction.
    `.trim()
    },

    // ============ Tag-Along Clauses ============
    {
        id: "tag_along",
        type: "tag_along",
        name: "Tag-Along Rights",
        description: "Allows minority shareholders to join in a sale being made by majority",
        riskLevel: "low",
        category: "general",
        standardText: `
TAG-ALONG RIGHTS

1. Trigger: If any shareholder (the "Selling Shareholder") proposes to transfer shares to a third party, the other shareholders (the "Tag-Along Holders") shall have the right (but not the obligation) to participate in such sale on the same terms and conditions.

2. Notice: The Selling Shareholder shall provide at least fifteen (15) days' prior written notice to the Tag-Along Holders, specifying the proposed transferee, the number of shares proposed to be transferred, and the terms of the proposed transfer.

3. Exercise: The Tag-Along Holders may exercise their tag-along right by delivering written notice within ten (10) days of receiving the notice, specifying the number of shares they wish to include in the transfer.

4. Pro-Ration: If the proposed transferee is unwilling to purchase all shares tendered by the Selling Shareholder and Tag-Along Holders, the number of shares sold shall be reduced pro-rata among all selling shareholders.

5. Restriction: If the Selling Shareholder does not offer to sell all shares tendered by the Tag-Along Holders on the same terms, the Selling Shareholder shall not be permitted to sell any shares to the proposed transferee.
    `.trim()
    },

    // ============ Probation Clauses ============
    {
        id: "probation",
        type: "probation",
        name: "Probation Period",
        description: "Terms for initial employment probation period",
        riskLevel: "low",
        category: "general",
        standardText: `
PROBATION

1. Appointment: The Employee's appointment shall be on a probationary basis for a period of {{probation_period}} from the Date of Joining.

2. Confirmation: Upon satisfactory completion of the probation period, the Employee shall be confirmed in writing as a permanent employee of the Company.

3. Extension: The Company may, at its sole discretion, extend the probation period for a further period of {{extension_period}} upon written notice to the Employee before the expiry of the original probation period.

4. Termination During Probation: Either party may terminate the employment during the probation period by providing {{notice_period_during_probation}} days' written notice or salary in lieu thereof.

5. Assessment: The Employee's performance shall be assessed at the midpoint and end of the probation period. The Employee must demonstrate satisfactory performance to be confirmed.
    `.trim(),
        references: [
            { act: "Industrial Employment (Standing Orders) Act, 1946", section: "Schedule", description: "Model Standing Orders for probationers" }
        ]
    },

    // ============ Leave Clauses ============
    {
        id: "leave",
        type: "leave",
        name: "Leave Policy",
        description: "Employee leave entitlements and accrual",
        riskLevel: "low",
        category: "general",
        standardText: `
LEAVE AND LEAVE POLICY

1. Annual Leave: The Employee shall be entitled to {{annual_leave_days}} days of paid leave per year, accruing at the rate of {{annual_leave_accrual}} days per month.

2. Sick Leave: The Employee shall be entitled to {{sick_leave_days}} days of paid sick leave per year, which shall not accumulate or be encashed.

3. Casual Leave: The Employee shall be entitled to {{casual_leave_days}} days of casual leave per year, which shall not accumulate beyond the year.

4. Holidays: The Employee shall be entitled to all public holidays as declared by the Central/State Government.

5. Carry Forward: Annual leave may be carried forward to the next year, subject to a maximum accumulation of {{max_leave_carry_forward}} days. Accrued leave beyond this limit shall be encashed at the end of the calendar year.

6. Encashment: Upon termination of employment, the Employee shall be entitled to encashment of all accrued and unused annual leave at the rate of {{encashment_rate}}.

7. Application: Leave must be applied for in advance and approved by the Employee's reporting manager.
    `.trim(),
        references: [
            { act: "Factories Act, 1948", section: "Section 79", description: "Annual leave with wages" },
            { act: "Karnataka Shops & Establishment Act, 1961", section: "Section 40", description: "Leave provisions" }
        ]
    },
];

// Helper functions
export function getClauseById(id: string): Clause | undefined {
    return CLAUSE_LIBRARY.find((c) => c.id === id);
}

export function getClausesByCategory(category: ClauseCategory): Clause[] {
    return CLAUSE_LIBRARY.filter((c) => c.category === category);
}

export function getClausesByRiskLevel(riskLevel: RiskLevel): Clause[] {
    return CLAUSE_LIBRARY.filter((c) => c.riskLevel === riskLevel);
}

export function getClauseText(id: string, options?: Record<string, string>): string {
    const clause = getClauseById(id);
    if (!clause) return "";

    let text = clause.standardText;
    if (options) {
        Object.entries(options).forEach(([key, value]) => {
            text = text.replace(new RegExp(`\\{\\{${key}\\}\\}`, "g"), value);
        });
    }
    return text;
}

export function getClauseRiskLevel(id: string): RiskLevel {
    const clause = getClauseById(id);
    return clause?.riskLevel || "low";
}

export function calculateContractRiskScore(clauseIds: string[]): number {
    let totalRisk = 0;
    let count = 0;

    clauseIds.forEach((id) => {
        const clause = getClauseById(id);
        if (clause) {
            switch (clause.riskLevel) {
                case "high":
                    totalRisk += 30;
                    break;
                case "medium":
                    totalRisk += 15;
                    break;
                default:
                    totalRisk += 5;
            }
            count++;
        }
    });

    return count > 0 ? Math.min(100, Math.round(totalRisk / count * 3)) : 0;
}

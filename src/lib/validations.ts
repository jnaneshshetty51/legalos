import { z } from 'zod';

/**
 * Indian State Codes mapping
 * Used for GSTIN and TAN validation
 */
export const INDIAN_STATE_CODES: Record<string, string> = {
    '01': 'Jammu & Kashmir',
    '02': 'Himachal Pradesh',
    '03': 'Punjab',
    '04': 'Chandigarh',
    '05': 'Uttarakhand',
    '06': 'Haryana',
    '07': 'Delhi',
    '08': 'Rajasthan',
    '09': 'Uttar Pradesh',
    '10': 'Bihar',
    '11': 'Sikkim',
    '12': 'Arunachal Pradesh',
    '13': 'Nagaland',
    '14': 'Manipur',
    '15': 'Mizoram',
    '16': 'Tripura',
    '17': 'Meghalaya',
    '18': 'Assam',
    '19': 'West Bengal',
    '20': 'Jharkhand',
    '21': 'Odisha',
    '22': 'Chhattisgarh',
    '23': 'Madhya Pradesh',
    '24': 'Gujarat',
    '25': 'Daman & Diu',
    '26': 'Dadra & Nagar Haveli',
    '27': 'Maharashtra',
    '28': 'Andhra Pradesh (old)',
    '29': 'Karnataka',
    '30': 'Goa',
    '31': 'Lakshadweep',
    '32': 'Kerala',
    '33': 'Tamil Nadu',
    '34': 'Puducherry',
    '35': 'Andhra Pradesh (new)',
    '36': 'Telangana',
};

/**
 * Validation result interface for pure validation functions
 */
export interface ValidationResult {
    isValid: boolean;
    error?: string;
    formatted?: string;
}

/**
 * Document validation result interface
 */
export interface DocumentValidationResult {
    isValid: boolean;
    error?: string;
    file?: File;
}

// ============================================================================
// CIN (Corporate Identification Number) Validation
// ============================================================================
// Format: LxxxxxWWWWWxxNxxxxx (21 characters)
// L = 1 letter (Company category)
// xxxxx = 5 digits (Year of Incorporation)
// WWWWW = 5 alphanumeric (Industry code)
// xx = 2 alphanumeric (City/ROC code)
// N = 1 letter (N for listed, U for unregistered)
// xxxxx = 5 digits (Company registration number)
// Example: L01100KA2010PTC096543

/**
 * Validates a Corporate Identification Number (CIN)
 * @param cin - The CIN string to validate
 * @returns ValidationResult with isValid, error message, and formatted value
 */
export function validateCIN(cin: string): ValidationResult {
    if (!cin) {
        return { isValid: false, error: 'CIN is required' };
    }

    const cleanCIN = cin.toUpperCase().replace(/\s/g, '');

    // Check length
    if (cleanCIN.length !== 21) {
        return {
            isValid: false,
            error: `CIN must be 21 characters long (current: ${cleanCIN.length})`
        };
    }

    // CIN regex pattern
    // L = 1 letter (category)
    // xxxxx = 5 digits (year)
    // WWWWW = 5 alphanumeric (industry code)
    // xx = 2 alphanumeric (city/ROC)
    // N = 1 letter (N=listed, U=unregistered)
    // xxxxx = 5 digits (registration number)
    const cinPattern = /^[A-Z]{1}[0-9]{5}[A-Z0-9]{5}[A-Z0-9]{2}[A-Z]{1}[0-9]{5}$/;

    if (!cinPattern.test(cleanCIN)) {
        return {
            isValid: false,
            error: 'Invalid CIN format. Expected: L01100KA2010PTC096543'
        };
    }

    // Validate year (positions 2-5)
    const year = parseInt(cleanCIN.substring(1, 5), 10);
    const currentYear = new Date().getFullYear();
    if (year < 1900 || year > currentYear) {
        return {
            isValid: false,
            error: `Year of incorporation must be between 1900 and ${currentYear}`
        };
    }

    // Validate listing status (position 18)
    const listingStatus = cleanCIN.charAt(17);
    if (!['N', 'U'].includes(listingStatus)) {
        return {
            isValid: false,
            error: 'Listing status must be N (listed) or U (unregistered)'
        };
    }

    return { isValid: true, formatted: cleanCIN };
}

/**
 * Returns the CIN format helper text
 */
export function getCINFormatHint(): string {
    return 'Format: L01100KA2010PTC096543 (21 characters)';
}

// ============================================================================
// GSTIN (Goods and Services Tax Identification Number) Validation
// ============================================================================
// Format: NNXXXXXNNNNXNNN (15 characters)
// NN = 2 digits (State code - 01-35)
// XXXXX = 5 alphanumeric (PAN part 1)
// NNNN = 4 alphanumeric (Entity number)
// N = 1 alphanumeric (Z by default)
// NNN = 3 alphanumeric (PAN part 2)
// Example: 29AABCU9603R1ZM

/**
 * Validates a Goods and Services Tax Identification Number (GSTIN)
 * @param gstin - The GSTIN string to validate
 * @returns ValidationResult with isValid, error message, and formatted value
 */
export function validateGSTIN(gstin: string): ValidationResult {
    if (!gstin) {
        return { isValid: false, error: 'GSTIN is required' };
    }

    const cleanGSTIN = gstin.toUpperCase().replace(/\s/g, '');

    // Check length
    if (cleanGSTIN.length !== 15) {
        return {
            isValid: false,
            error: `GSTIN must be 15 characters long (current: ${cleanGSTIN.length})`
        };
    }

    // GSTIN regex pattern
    // NN = 2 digits (state code 01-35)
    // XXXXX = 5 alphanumeric (PAN part 1)
    // NNNN = 4 alphanumeric (entity number)
    // N = 1 alphanumeric (Z default)
    // NNN = 3 alphanumeric (PAN part 2)
    const gstinPattern = /^(0[1-9]|[1-2][0-9]|3[0-5])[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

    if (!gstinPattern.test(cleanGSTIN)) {
        return {
            isValid: false,
            error: 'Invalid GSTIN format. Expected: 29AABCU9603R1ZM'
        };
    }

    // Validate state code
    const stateCode = cleanGSTIN.substring(0, 2);
    if (!INDIAN_STATE_CODES[stateCode]) {
        return {
            isValid: false,
            error: `Invalid state code: ${stateCode}`
        };
    }

    // Validate 10th character (should be Z or number representing entity type)
    const entityTypeChar = cleanGSTIN.charAt(9);
    const validEntityChars = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Z'];
    if (!validEntityChars.includes(entityTypeChar)) {
        return {
            isValid: false,
            error: 'Invalid entity type character at position 10'
        };
    }

    // Validate 15th character (check digit)
    const checkChar = cleanGSTIN.charAt(14);
    if (!/[0-9A-Z]/.test(checkChar)) {
        return {
            isValid: false,
            error: 'Invalid check digit at position 15'
        };
    }

    return { isValid: true, formatted: cleanGSTIN };
}

/**
 * Returns the GSTIN format helper text
 */
export function getGSTINFormatHint(): string {
    return 'Format: 29AABCU9603R1ZM (15 characters)';
}

/**
 * Extracts state name from GSTIN
 * @param gstin - Valid GSTIN string
 * @returns State name or null if invalid
 */
export function getStateFromGSTIN(gstin: string): string | null {
    if (!gstin || gstin.length < 2) return null;
    const stateCode = gstin.substring(0, 2);
    return INDIAN_STATE_CODES[stateCode] || null;
}

// ============================================================================
// PAN (Permanent Account Number) Validation
// ============================================================================
// Format: AAAAANNNNX (10 characters)
// AAAAA = 5 letters (Name abbreviation)
// NNNNN = 5 digits
// Example: AABCU9603R

/**
 * Validates a Permanent Account Number (PAN)
 * @param pan - The PAN string to validate
 * @returns ValidationResult with isValid, error message, and formatted value
 */
export function validatePAN(pan: string): ValidationResult {
    if (!pan) {
        return { isValid: false, error: 'PAN is required' };
    }

    const cleanPAN = pan.toUpperCase().replace(/\s/g, '');

    // Check length
    if (cleanPAN.length !== 10) {
        return {
            isValid: false,
            error: `PAN must be 10 characters long (current: ${cleanPAN.length})`
        };
    }

    // PAN regex pattern
    // AAAAA = 5 letters (name abbreviation)
    // NNNNN = 4 digits
    // N = 1 alphanumeric (check digit)
    const panPattern = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

    if (!panPattern.test(cleanPAN)) {
        return {
            isValid: false,
            error: 'Invalid PAN format. Expected: AABCU9603R'
        };
    }

    // Validate 4th and 5th characters (should be letters representing card holder type)
    // A = Association of Persons (AOP)
    // B = Body of Individuals (BOI)
    // C = Company
    // F = Firm
    // G = Government
    // H = Hindu Undivided Family (HUF)
    // L = Local Authority
    // J = Artificial Juridical Person
    // P = Partnership Firm
    // T = Trust (AOP)
    const holderType = cleanPAN.charAt(3);
    const validHolderTypes = ['A', 'B', 'C', 'F', 'G', 'H', 'L', 'J', 'P', 'T'];
    if (!validHolderTypes.includes(holderType)) {
        return {
            isValid: false,
            error: 'Invalid PAN holder type at position 4'
        };
    }

    return { isValid: true, formatted: cleanPAN };
}

/**
 * Returns the PAN format helper text
 */
export function getPANFormatHint(): string {
    return 'Format: AABCU9603R (10 characters)';
}

// ============================================================================
// TAN (Tax Deduction and Collection Account Number) Validation
// ============================================================================
// Format: NNNNxxxxN (10 characters)
// NNNN = 4 letters (TDS zone code)
// xxxx = 4 alphanumeric (Serial number)
// N = 1 letter
// Example: BLRP12345

/**
 * Validates a Tax Deduction and Collection Account Number (TAN)
 * @param tan - The TAN string to validate
 * @returns ValidationResult with isValid, error message, and formatted value
 */
export function validateTAN(tan: string): ValidationResult {
    if (!tan) {
        return { isValid: false, error: 'TAN is required' };
    }

    const cleanTAN = tan.toUpperCase().replace(/\s/g, '');

    // Check length
    if (cleanTAN.length !== 10) {
        return {
            isValid: false,
            error: `TAN must be 10 characters long (current: ${cleanTAN.length})`
        };
    }

    // TAN regex pattern
    // NNNN = 4 letters (TDS zone code)
    // xxxx = 4 alphanumeric (serial number)
    // N = 1 letter (check digit)
    const tanPattern = /^[A-Z]{4}[0-9A-Z]{4}[A-Z]{1}$/;

    if (!tanPattern.test(cleanTAN)) {
        return {
            isValid: false,
            error: 'Invalid TAN format. Expected: BLRP12345'
        };
    }

    // Validate 4th character is a letter (TDS zone code)
    const zoneCode = cleanTAN.substring(0, 4);
    if (!/^[A-Z]{4}$/.test(zoneCode)) {
        return {
            isValid: false,
            error: 'First 4 characters must be letters (TDS zone code)'
        };
    }

    return { isValid: true, formatted: cleanTAN };
}

/**
 * Returns the TAN format helper text
 */
export function getTANFormatHint(): string {
    return 'Format: BLRP12345 (10 characters)';
}

// ============================================================================
// DIN (Director Identification Number) Validation
// ============================================================================
// Format: NNxxxxxxxx (8 digits)
// N = Any 8 digit number assigned by MCA
// Example: 12345678

/**
 * Validates a Director Identification Number (DIN)
 * @param din - The DIN string to validate
 * @returns ValidationResult with isValid, error message, and formatted value
 */
export function validateDIN(din: string): ValidationResult {
    if (!din) {
        return { isValid: false, error: 'DIN is required' };
    }

    const cleanDIN = din.replace(/\s/g, '');

    // Check length
    if (cleanDIN.length !== 8) {
        return {
            isValid: false,
            error: `DIN must be 8 digits long (current: ${cleanDIN.length})`
        };
    }

    // DIN regex pattern - must be all digits
    if (!/^[0-9]{8}$/.test(cleanDIN)) {
        return {
            isValid: false,
            error: 'DIN must contain only 8 digits'
        };
    }

    // DIN cannot start with 0
    if (cleanDIN.startsWith('0')) {
        return {
            isValid: false,
            error: 'DIN cannot start with 0'
        };
    }

    // DIN should be a valid MCA-assigned number (basic check)
    const dinNumber = parseInt(cleanDIN, 10);
    if (dinNumber < 10000000) {
        return {
            isValid: false,
            error: 'DIN must be at least 8 digits starting from 10000000'
        };
    }

    return { isValid: true, formatted: cleanDIN };
}

/**
 * Returns the DIN format helper text
 */
export function getDINFormatHint(): string {
    return 'Format: 12345678 (8 digits)';
}

// ============================================================================
// Aadhaar Validation
// ============================================================================
// Format: NNNN NNNN NNNN (12 digits)
// Example: 1234 5678 9012

/**
 * Validates an Aadhaar Number
 * @param aadhaar - The Aadhaar string to validate
 * @returns ValidationResult with isValid, error message, and formatted value
 */
export function validateAadhaar(aadhaar: string): ValidationResult {
    if (!aadhaar) {
        return { isValid: true }; // Optional field
    }

    const cleanAadhaar = aadhaar.replace(/\s/g, '').replace(/-/g, '');

    // Check length
    if (cleanAadhaar.length !== 12) {
        return {
            isValid: false,
            error: `Aadhaar must be 12 digits long (current: ${cleanAadhaar.length})`
        };
    }

    // Aadhaar regex pattern - must be all digits
    if (!/^[0-9]{12}$/.test(cleanAadhaar)) {
        return {
            isValid: false,
            error: 'Aadhaar must contain only 12 digits'
        };
    }

    // Aadhaar validation - check for invalid patterns
    // Cannot have all same digits (e.g., 111111111111)
    const allSamePattern = /^(.)\1{11}$/;
    if (allSamePattern.test(cleanAadhaar)) {
        return {
            isValid: false,
            error: 'Invalid Aadhaar number'
        };
    }

    // Verify checksum using Verhoeff algorithm (simplified check)
    // First 11 digits are individual identity, 12th is check digit
    // Basic structure validation only for now
    const firstDigit = cleanAadhaar.charAt(0);
    if (firstDigit === '0') {
        return {
            isValid: false,
            error: 'Invalid Aadhaar number (cannot start with 0)'
        };
    }

    return { isValid: true, formatted: cleanAadhaar };
}

/**
 * Returns the Aadhaar format helper text
 */
export function getAadhaarFormatHint(): string {
    return 'Format: 123456789012 (12 digits)';
}

// ============================================================================
// Document Upload Validation
// ============================================================================

/**
 * Supported document types for company verification
 */
export const SUPPORTED_DOCUMENT_TYPES = {
    PDF: 'application/pdf',
    JPEG: 'image/jpeg',
    PNG: 'image/png',
} as const;

/**
 * Document upload constraints
 */
export const DOCUMENT_CONSTRAINTS = {
    MAX_SIZE_BYTES: 5 * 1024 * 1024, // 5MB
    MAX_SIZE_MB: 5,
    ALLOWED_TYPES: Object.values(SUPPORTED_DOCUMENT_TYPES),
} as const;

/**
 * Document types for company verification
 */
export const COMPANY_DOCUMENT_TYPES = {
    CIN_CERTIFICATE: 'cin_certificate',
    GST_CERTIFICATE: 'gst_certificate',
    PAN_CARD: 'pan_card',
    ADDRESS_PROOF: 'address_proof',
    INCORPORATION_CERTIFICATE: 'incorporation_certificate',
} as const;

/**
 * Validates a document file for upload
 * @param file - The file to validate
 * @param documentType - Optional document type for specific validation
 * @returns DocumentValidationResult with validation status
 */
export function validateDocument(
    file: File,
    documentType?: keyof typeof COMPANY_DOCUMENT_TYPES
): DocumentValidationResult {
    // Validate file type
    if (!DOCUMENT_CONSTRAINTS.ALLOWED_TYPES.includes(file.type as typeof SUPPORTED_DOCUMENT_TYPES[keyof typeof SUPPORTED_DOCUMENT_TYPES])) {
        return {
            isValid: false,
            error: `Invalid file type. Allowed types: PDF, JPEG, PNG`,
        };
    }

    // Validate file size
    if (file.size > DOCUMENT_CONSTRAINTS.MAX_SIZE_BYTES) {
        return {
            isValid: false,
            error: `File size exceeds ${DOCUMENT_CONSTRAINTS.MAX_SIZE_MB}MB limit`,
        };
    }

    // Validate file name length (some systems have limits)
    if (file.name.length > 255) {
        return {
            isValid: false,
            error: 'File name is too long (max 255 characters)',
        };
    }

    // Check for potentially dangerous characters in filename
    const dangerousPattern = /[<>:"/\\|?*]/;
    if (dangerousPattern.test(file.name)) {
        return {
            isValid: false,
            error: 'File name contains invalid characters',
        };
    }

    return {
        isValid: true,
        file,
    };
}

/**
 * Returns a human-readable document type label
 */
export function getDocumentTypeLabel(type: keyof typeof COMPANY_DOCUMENT_TYPES): string {
    const labels: Record<keyof typeof COMPANY_DOCUMENT_TYPES, string> = {
        CIN_CERTIFICATE: 'CIN Certificate',
        GST_CERTIFICATE: 'GST Registration Certificate',
        PAN_CARD: 'PAN Card',
        ADDRESS_PROOF: 'Address Proof',
        INCORPORATION_CERTIFICATE: 'Incorporation Certificate',
    };
    return labels[type] || type;
}

/**
 * Returns constraints for a specific document type
 */
export function getDocumentConstraints(type: keyof typeof COMPANY_DOCUMENT_TYPES): {
    maxSize: number;
    maxSizeMB: number;
    allowedTypes: readonly string[];
} {
    return {
        maxSize: DOCUMENT_CONSTRAINTS.MAX_SIZE_BYTES,
        maxSizeMB: DOCUMENT_CONSTRAINTS.MAX_SIZE_MB,
        allowedTypes: DOCUMENT_CONSTRAINTS.ALLOWED_TYPES,
    };
}

// ============================================================================
// Generic Validation Utilities
// ============================================================================

/**
 * Supported identifier types for validation
 */
export type IdentifierType = 'cin' | 'gstin' | 'pan' | 'tan' | 'din';

/**
 * Maps identifier type to validation function
 */
const VALIDATORS: Record<IdentifierType, (value: string) => ValidationResult> = {
    cin: validateCIN,
    gstin: validateGSTIN,
    pan: validatePAN,
    tan: validateTAN,
    din: validateDIN,
};

/**
 * Maps identifier type to format hint
 */
const FORMAT_HINTS: Record<IdentifierType, () => string> = {
    cin: getCINFormatHint,
    gstin: getGSTINFormatHint,
    pan: getPANFormatHint,
    tan: getTANFormatHint,
    din: getDINFormatHint,
};

/**
 * Generic validation function that validates an identifier by type
 * @param type - The identifier type
 * @param value - The value to validate
 * @returns ValidationResult
 */
export function validateIdentifier(type: IdentifierType, value: string): ValidationResult {
    const validator = VALIDATORS[type];
    if (!validator) {
        return { isValid: false, error: `Unknown identifier type: ${type}` };
    }
    return validator(value);
}

/**
 * Returns format hint for an identifier type
 */
export function getFormatHint(type: IdentifierType): string {
    const hint = FORMAT_HINTS[type];
    return hint ? hint() : `Format for ${type}`;
}

/**
 * Cleans and formats an identifier value
 * @param type - The identifier type
 * @param value - The raw value
 * @returns Formatted value or original if invalid
 */
export function formatIdentifier(type: IdentifierType, value: string): string {
    const result = validateIdentifier(type, value);
    return result.formatted || value;
}

// Auth validations
export const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const signupSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
        .regex(/[0-9]/, 'Password must contain at least one number'),
    name: z.string().min(2, 'Name must be at least 2 characters'),
});

export const forgotPasswordSchema = z.object({
    email: z.string().email('Invalid email address'),
});

export const verifyOtpSchema = z.object({
    email: z.string().email('Invalid email address'),
    otp: z.string().regex(/^[0-9]{6}$/, 'Enter the 6-digit code'),
});

export const resetPasswordSchema = z.object({
    token: z.string().min(1, 'Token is required'),
    password: z.string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
        .regex(/[0-9]/, 'Password must contain at least one number'),
});

// Company validations
export const companySchema = z.object({
    name: z.string().min(2, 'Company name is required'),
    legalName: z.string().min(2, 'Legal name is required'),
    brandName: z.string().min(2, 'Brand name is required'),
    companyType: z.enum([
        'private_limited', 'public_limited', 'llp', 'opc', 'partnership',
        'sole_proprietorship', 'section_8_company', 'trust', 'society', 'startup',
    ]),
    gstin: z.string().regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid GSTIN format').optional().or(z.literal('')),
    pan: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format').optional().or(z.literal('')),
    cin: z.string().regex(/^[A-Z]{1}[0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{6}[0-9]{6}$/, 'Invalid CIN format').optional().or(z.literal('')),
    state: z.string().min(2, 'State is required'),
    address: z.string().min(5, 'Address is required'),
    city: z.string().min(2, 'City is required'),
    pincode: z.string().regex(/^[0-9]{6}$/, 'Invalid pincode format'),
    industry: z.string().optional(),
    size: z.enum(['solo', '2-10', '11-50', '51-200', '200+']).optional(),
    foundedDate: z.string().optional(),
    aiPreferences: z.object({
        defaultJurisdiction: z.string().default('Delhi'),
        defaultArbitrationCity: z.string().default('New Delhi'),
        standardNoticePeriod: z.string().default('30 days'),
        preferredClauses: z.array(z.string()).default([]),
        approvedTemplates: z.array(z.string()).default([]),
    }).optional(),
});

export const updateCompanySchema = companySchema.partial();

// Contract validations
export const partySchema = z.object({
    name: z.string().min(2, 'Party name is required'),
    type: z.enum(['company', 'individual']),
    email: z.string().email().optional(),
    contact: z.string().optional(),
});

export const contractSchema = z.object({
    companyId: z.string().uuid('Invalid company ID'),
    name: z.string().min(2, 'Contract name is required'),
    type: z.enum(['nda', 'msa', 'employment', 'freelancer', 'vendor', 'service', 'saas', 'partnership', 'shareholder', 'consulting', 'lease', 'custom']),
    status: z.enum(['draft', 'review', 'sent', 'signed', 'expired', 'archived', 'renewing']).default('draft'),
    parties: z.array(partySchema).min(1, 'At least one party is required'),
    value: z.string().optional(),
    riskScore: z.number().min(0).max(100).optional(),
    expiryDate: z.string().optional(),
    owner: z.string().uuid('Invalid owner ID'),
    tags: z.array(z.string()).default([]),
});

export const updateContractSchema = contractSchema.partial().omit({ companyId: true });

export const contractVersionSchema = z.object({
    versionNumber: z.string().min(1, 'Version number is required'),
    content: z.string().min(1, 'Content is required'),
    clauses: z.array(z.object({
        id: z.string(),
        type: z.string(),
        title: z.string(),
        originalText: z.string(),
        aiSummary: z.string().optional(),
        riskLevel: z.enum(['low', 'medium', 'high']),
        alternatives: z.array(z.string()).optional(),
        references: z.array(z.string()).optional(),
        suggestions: z.array(z.string()).optional(),
    })).default([]),
    aiAnalysis: z.object({
        summary: z.string(),
        overallRiskScore: z.number(),
        keyIssues: z.array(z.string()),
        missingClauses: z.array(z.string()),
        recommendations: z.array(z.string()),
        plainEnglishExplanations: z.record(z.string(), z.string()),
    }).optional(),
    changeSummary: z.string().optional(),
});

// Chat validations
export const chatMessageSchema = z.object({
    role: z.enum(['user', 'ai', 'system', 'tool']),
    content: z.string().min(1, 'Message content is required'),
    attachments: z.array(z.string()).optional(),
    confidence: z.number().optional(),
    actions: z.array(z.object({
        type: z.string(),
        label: z.string(),
        result: z.unknown().optional(),
    })).optional(),
    metadata: z.record(z.string(), z.unknown()).optional(),
});

export const createConversationSchema = z.object({
    companyId: z.string().uuid('Invalid company ID'),
    title: z.string().min(1, 'Title is required'),
    contextType: z.enum(['contract', 'compliance', 'general', 'research']).optional(),
    contextId: z.string().optional(),
});

export const addMessageSchema = z.object({
    content: z.string().min(1, 'Message content is required'),
    attachments: z.array(z.string()).optional(),
});

// Compliance validations
export const complianceTaskSchema = z.object({
    companyId: z.string().uuid('Invalid company ID'),
    type: z.enum(['gst', 'tds', 'roc', 'pf', 'esi', 'professional_tax', 'labour', 'director_kyc', 'annual_filing']),
    title: z.string().min(2, 'Title is required'),
    description: z.string().min(10, 'Description is required'),
    deadline: z.string().refine((date) => !isNaN(Date.parse(date)), 'Invalid date format'),
    documentsRequired: z.array(z.string()).default([]),
    governmentLink: z.string().url().optional(),
    responsibleUserId: z.string().uuid('Invalid user ID'),
});

export const markComplianceSchema = z.object({
    status: z.enum(['pending', 'due', 'overdue', 'completed', 'upcoming']),
    proofUrl: z.string().url().optional(),
});

// Director validations
export const directorSchema = z.object({
    fullName: z.string().min(2, 'Full name is required'),
    din: z.string().regex(/^[1-9][0-9]{7}$/, 'Invalid DIN format (8 digits, cannot start with 0)'),
    pan: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format').optional().or(z.literal('')),
    email: z.string().email('Invalid email address'),
    phone: z.string().regex(/^[6-9][0-9]{9}$/, 'Invalid phone number (10 digits required)'),
    designation: z.enum(['managing_director', 'whole_time_director', 'independent_director', 'nominee_director', 'additional_director']),
    appointmentDate: z.string().optional().or(z.literal('')),
    dateOfBirth: z.string().optional().or(z.literal('')),
    aadhaarNumber: z.string().regex(/^[1-9][0-9]{11}$/, 'Invalid Aadhaar number').optional().or(z.literal('')),
    passportNumber: z.string().optional().or(z.literal('')),
    permanentAddress: z.string().min(5, 'Permanent address is required'),
    city: z.string().min(2, 'City is required'),
    state: z.string().min(2, 'State is required'),
    pincode: z.string().regex(/^[1-9][0-9]{5}$/, 'Invalid pincode format'),
    shareholdingPercentage: z.number().min(0).max(100).nullable().optional(),
    category: z.enum(['promoter', 'institutional', 'individual']),
});

export const updateDirectorSchema = directorSchema.partial();

// Team validations
export const TEAM_ROLES = ['admin', 'legal', 'finance', 'operations', 'viewer'] as const;

export const inviteTeamMembersSchema = z.object({
    companyId: z.string().uuid('Invalid company ID'),
    emails: z.array(z.string().email('Invalid email address'))
        .min(1, 'At least one email is required')
        .max(20, 'You can invite up to 20 people at a time'),
    role: z.enum(TEAM_ROLES),
    message: z.string().max(1000).optional(),
});

export const acceptInviteSchema = z.object({
    token: z.string().min(1, 'Token is required'),
});

// Pagination schema
export const paginationSchema = z.object({
    page: z.coerce.number().min(1).default(1),
    pageSize: z.coerce.number().min(1).max(100).default(20),
});

// Type exports
export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type CompanyInput = z.infer<typeof companySchema>;
export type UpdateCompanyInput = z.infer<typeof updateCompanySchema>;
export type ContractInput = z.infer<typeof contractSchema>;
export type UpdateContractInput = z.infer<typeof updateContractSchema>;
export type ContractVersionInput = z.infer<typeof contractVersionSchema>;
export type CreateConversationInput = z.infer<typeof createConversationSchema>;
export type AddMessageInput = z.infer<typeof addMessageSchema>;
export type ComplianceTaskInput = z.infer<typeof complianceTaskSchema>;
export type MarkComplianceInput = z.infer<typeof markComplianceSchema>;
export type InviteTeamMembersInput = z.infer<typeof inviteTeamMembersSchema>;
export type AcceptInviteInput = z.infer<typeof acceptInviteSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
export type DirectorInput = z.infer<typeof directorSchema>;
export type UpdateDirectorInput = z.infer<typeof updateDirectorSchema>;

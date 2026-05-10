import type {
  Organization,
  ApiKey,
  Employee,
  EmployeeValidation,
  AuditLog,
  WebhookConfig,
  BatchJob,
} from "./types";
import type { ExtractedField, ValidationCheck } from "@/app/types/validation";

// ─── Mock Organizations ────────────────────────────────────────────────────────

export const organizations: Organization[] = [
  {
    id: "org_metro_001",
    name: "Metro National Bank",
    email: "admin@metrobank.ph",
    passwordHash: "password123",
    industry: "Financial Services",
    plan: "enterprise",
    isActive: true,
    contactName: "Maria Santos",
    contactPhone: "+63 2 8888 1234",
    createdAt: "2025-01-10T08:00:00.000Z",
  },
  {
    id: "org_tech_002",
    name: "TechCorp Solutions",
    email: "admin@techcorp.ph",
    passwordHash: "password123",
    industry: "Information Technology",
    plan: "professional",
    isActive: true,
    contactName: "Jose Reyes",
    contactPhone: "+63 2 7777 5678",
    createdAt: "2025-03-15T10:30:00.000Z",
  },
];

// ─── Mock API Keys ─────────────────────────────────────────────────────────────

export const apiKeys: ApiKey[] = [
  // Metro National Bank keys
  {
    id: "key_metro_prod",
    orgId: "org_metro_001",
    name: "Production Key",
    key: "egov_b2b_metro_prod_a1b2c3d4e5f6g7h8",
    prefix: "egov_b2b_metro_prod",
    isActive: true,
    createdAt: "2025-01-10T08:05:00.000Z",
    lastUsedAt: "2026-05-03T07:12:00.000Z",
    expiresAt: null,
    permissions: ["validate", "read", "write"],
  },
  {
    id: "key_metro_sandbox",
    orgId: "org_metro_001",
    name: "Sandbox Key",
    key: "egov_b2b_metro_sandbox_z9y8x7w6v5u4t3s2",
    prefix: "egov_b2b_metro_sandbox",
    isActive: true,
    createdAt: "2025-01-12T09:00:00.000Z",
    lastUsedAt: "2026-04-28T14:20:00.000Z",
    expiresAt: "2026-12-31T23:59:59.000Z",
    permissions: ["validate", "read"],
  },
  {
    id: "key_metro_old",
    orgId: "org_metro_001",
    name: "Legacy Key (Revoked)",
    key: "egov_b2b_metro_legacy_r3v0k3d0000000000",
    prefix: "egov_b2b_metro_legacy",
    isActive: false,
    createdAt: "2025-01-10T08:05:00.000Z",
    lastUsedAt: "2025-11-20T10:00:00.000Z",
    expiresAt: null,
    permissions: ["validate"],
  },
  // TechCorp keys
  {
    id: "key_tech_prod",
    orgId: "org_tech_002",
    name: "Production Key",
    key: "egov_b2b_tech_prod_p9o8i7u6y5t4r3e2",
    prefix: "egov_b2b_tech_prod",
    isActive: true,
    createdAt: "2025-03-15T10:35:00.000Z",
    lastUsedAt: "2026-05-02T16:45:00.000Z",
    expiresAt: null,
    permissions: ["validate", "read", "write"],
  },
  {
    id: "key_tech_dev",
    orgId: "org_tech_002",
    name: "Development Key",
    key: "egov_b2b_tech_dev_d3v0d3v0d3v0d3v0",
    prefix: "egov_b2b_tech_dev",
    isActive: true,
    createdAt: "2025-03-20T11:00:00.000Z",
    lastUsedAt: "2026-05-01T09:30:00.000Z",
    expiresAt: "2027-03-20T11:00:00.000Z",
    permissions: ["validate", "read"],
  },
  {
    id: "key_tech_old",
    orgId: "org_tech_002",
    name: "Old CI Key (Revoked)",
    key: "egov_b2b_tech_ci_0123456789abcdef",
    prefix: "egov_b2b_tech_ci",
    isActive: false,
    createdAt: "2025-04-01T00:00:00.000Z",
    lastUsedAt: "2025-12-31T00:00:00.000Z",
    expiresAt: null,
    permissions: ["validate"],
  },
];

// ─── Mock Employees ────────────────────────────────────────────────────────────

export const employees: Employee[] = [
  // Metro National Bank employees
  {
    id: "emp_metro_001",
    orgId: "org_metro_001",
    employeeNumber: "MNB-2022-001",
    firstName: "Juan",
    lastName: "Dela Cruz",
    email: "juan.delacruz@metrobank.ph",
    department: "Operations",
    position: "Branch Manager",
    hireDate: "2022-03-01",
    isActive: true,
    requiredDocuments: ["national_id", "passport"],
    validationStatus: "complete",
    createdAt: "2025-01-15T08:00:00.000Z",
  },
  {
    id: "emp_metro_002",
    orgId: "org_metro_001",
    employeeNumber: "MNB-2022-002",
    firstName: "Maria",
    lastName: "Garcia",
    email: "maria.garcia@metrobank.ph",
    department: "Finance",
    position: "Senior Accountant",
    hireDate: "2022-05-15",
    isActive: true,
    requiredDocuments: ["national_id", "sss_id"],
    validationStatus: "complete",
    createdAt: "2025-01-15T08:05:00.000Z",
  },
  {
    id: "emp_metro_003",
    orgId: "org_metro_001",
    employeeNumber: "MNB-2023-003",
    firstName: "Roberto",
    lastName: "Lim",
    email: "roberto.lim@metrobank.ph",
    department: "IT",
    position: "Systems Engineer",
    hireDate: "2023-01-10",
    isActive: true,
    requiredDocuments: ["national_id", "drivers_license"],
    validationStatus: "pending",
    createdAt: "2025-02-01T09:00:00.000Z",
  },
  {
    id: "emp_metro_004",
    orgId: "org_metro_001",
    employeeNumber: "MNB-2023-004",
    firstName: "Ana",
    lastName: "Reyes",
    email: "ana.reyes@metrobank.ph",
    department: "HR",
    position: "HR Specialist",
    hireDate: "2023-06-01",
    isActive: true,
    requiredDocuments: ["national_id"],
    validationStatus: "failed",
    createdAt: "2025-02-10T10:00:00.000Z",
  },
  {
    id: "emp_metro_005",
    orgId: "org_metro_001",
    employeeNumber: "MNB-2024-005",
    firstName: "Carlos",
    lastName: "Tan",
    email: "carlos.tan@metrobank.ph",
    department: "Compliance",
    position: "Compliance Officer",
    hireDate: "2024-02-15",
    isActive: true,
    requiredDocuments: ["national_id", "passport", "gsis_id"],
    validationStatus: "not_started",
    createdAt: "2025-03-01T08:00:00.000Z",
  },
  {
    id: "emp_metro_006",
    orgId: "org_metro_001",
    employeeNumber: "MNB-2024-006",
    firstName: "Lisa",
    lastName: "Villanueva",
    email: "lisa.villanueva@metrobank.ph",
    department: "Marketing",
    position: "Marketing Manager",
    hireDate: "2024-04-01",
    isActive: true,
    requiredDocuments: ["national_id", "sss_id"],
    validationStatus: "complete",
    createdAt: "2025-03-15T09:00:00.000Z",
  },
  {
    id: "emp_metro_007",
    orgId: "org_metro_001",
    employeeNumber: "MNB-2024-007",
    firstName: "Ramon",
    lastName: "Cruz",
    email: "ramon.cruz@metrobank.ph",
    department: "Security",
    position: "Security Officer",
    hireDate: "2024-07-15",
    isActive: true,
    requiredDocuments: ["national_id", "philhealth_id"],
    validationStatus: "pending",
    createdAt: "2025-04-01T10:00:00.000Z",
  },
  {
    id: "emp_metro_008",
    orgId: "org_metro_001",
    employeeNumber: "MNB-2025-008",
    firstName: "Grace",
    lastName: "Mendoza",
    email: "grace.mendoza@metrobank.ph",
    department: "Customer Service",
    position: "CS Representative",
    hireDate: "2025-01-20",
    isActive: true,
    requiredDocuments: ["national_id"],
    validationStatus: "not_started",
    createdAt: "2025-04-20T09:00:00.000Z",
  },
  // TechCorp Solutions employees
  {
    id: "emp_tech_001",
    orgId: "org_tech_002",
    employeeNumber: "TC-2023-001",
    firstName: "Andrea",
    lastName: "Santos",
    email: "andrea.santos@techcorp.ph",
    department: "Engineering",
    position: "Lead Developer",
    hireDate: "2023-04-01",
    isActive: true,
    requiredDocuments: ["national_id", "passport"],
    validationStatus: "complete",
    createdAt: "2025-03-20T08:00:00.000Z",
  },
  {
    id: "emp_tech_002",
    orgId: "org_tech_002",
    employeeNumber: "TC-2023-002",
    firstName: "Miguel",
    lastName: "Torres",
    email: "miguel.torres@techcorp.ph",
    department: "Engineering",
    position: "Backend Developer",
    hireDate: "2023-06-15",
    isActive: true,
    requiredDocuments: ["national_id", "sss_id"],
    validationStatus: "complete",
    createdAt: "2025-03-20T08:10:00.000Z",
  },
  {
    id: "emp_tech_003",
    orgId: "org_tech_002",
    employeeNumber: "TC-2024-003",
    firstName: "Diana",
    lastName: "Flores",
    email: "diana.flores@techcorp.ph",
    department: "Design",
    position: "UI/UX Designer",
    hireDate: "2024-01-08",
    isActive: true,
    requiredDocuments: ["national_id"],
    validationStatus: "pending",
    createdAt: "2025-04-01T08:00:00.000Z",
  },
  {
    id: "emp_tech_004",
    orgId: "org_tech_002",
    employeeNumber: "TC-2024-004",
    firstName: "Patrick",
    lastName: "Bautista",
    email: "patrick.bautista@techcorp.ph",
    department: "Sales",
    position: "Account Executive",
    hireDate: "2024-03-01",
    isActive: true,
    requiredDocuments: ["national_id", "drivers_license"],
    validationStatus: "failed",
    createdAt: "2025-04-05T08:00:00.000Z",
  },
  {
    id: "emp_tech_005",
    orgId: "org_tech_002",
    employeeNumber: "TC-2024-005",
    firstName: "Sofia",
    lastName: "Ramos",
    email: "sofia.ramos@techcorp.ph",
    department: "Operations",
    position: "Operations Analyst",
    hireDate: "2024-05-20",
    isActive: true,
    requiredDocuments: ["national_id", "pag_ibig_id"],
    validationStatus: "not_started",
    createdAt: "2025-04-10T09:00:00.000Z",
  },
  {
    id: "emp_tech_006",
    orgId: "org_tech_002",
    employeeNumber: "TC-2024-006",
    firstName: "Kevin",
    lastName: "Aquino",
    email: "kevin.aquino@techcorp.ph",
    department: "Finance",
    position: "Finance Analyst",
    hireDate: "2024-07-01",
    isActive: true,
    requiredDocuments: ["national_id", "sss_id"],
    validationStatus: "complete",
    createdAt: "2025-04-15T09:00:00.000Z",
  },
  {
    id: "emp_tech_007",
    orgId: "org_tech_002",
    employeeNumber: "TC-2024-007",
    firstName: "Nicole",
    lastName: "Castillo",
    email: "nicole.castillo@techcorp.ph",
    department: "Engineering",
    position: "QA Engineer",
    hireDate: "2024-09-15",
    isActive: true,
    requiredDocuments: ["national_id"],
    validationStatus: "pending",
    createdAt: "2025-04-20T10:00:00.000Z",
  },
  {
    id: "emp_tech_008",
    orgId: "org_tech_002",
    employeeNumber: "TC-2025-008",
    firstName: "Daniel",
    lastName: "Miranda",
    email: "daniel.miranda@techcorp.ph",
    department: "Marketing",
    position: "Content Strategist",
    hireDate: "2025-02-01",
    isActive: true,
    requiredDocuments: ["national_id"],
    validationStatus: "not_started",
    createdAt: "2025-04-25T08:00:00.000Z",
  },
];

// ─── Mock Validation Records ───────────────────────────────────────────────────

const makeExtractedFields = (
  name: string,
  idNumber: string,
  dob: string,
  address: string
): ExtractedField[] => [
  { label: "Full Name", value: name, confidence: 0.97 },
  { label: "ID Number", value: idNumber, confidence: 0.95 },
  { label: "Date of Birth", value: dob, confidence: 0.93 },
  { label: "Address", value: address, confidence: 0.88 },
];

const validChecks: ValidationCheck[] = [
  { name: "Document Authenticity", passed: true, description: "Document security features are present and valid." },
  { name: "Data Consistency", passed: true, description: "All data fields are consistent and coherent." },
  { name: "Expiry Status", passed: true, description: "Document is within its valid period." },
  { name: "Format Compliance", passed: true, description: "Document follows the standard Philippine government format." },
];

const invalidChecks: ValidationCheck[] = [
  { name: "Document Authenticity", passed: false, description: "One or more security features could not be verified." },
  { name: "Data Consistency", passed: true, description: "All data fields are consistent and coherent." },
  { name: "Expiry Status", passed: true, description: "Document is within its valid period." },
  { name: "Format Compliance", passed: false, description: "Document format does not match expected government template." },
];

export const employeeValidations: EmployeeValidation[] = [
  // Metro National Bank validations
  {
    id: "val_001",
    orgId: "org_metro_001",
    employeeId: "emp_metro_001",
    apiKeyId: "key_metro_prod",
    documentType: "national_id",
    status: "valid",
    confidence: 0.96,
    extractedFields: makeExtractedFields("Juan Dela Cruz", "PSN-2022-0001234", "1985-07-14", "123 Rizal St., Makati City"),
    validationChecks: validChecks,
    message: "Document successfully validated. All checks passed.",
    referenceId: "REF-2026-00001",
    processedAt: "2026-04-15T09:32:00.000Z",
  },
  {
    id: "val_002",
    orgId: "org_metro_001",
    employeeId: "emp_metro_001",
    apiKeyId: "key_metro_prod",
    documentType: "passport",
    status: "valid",
    confidence: 0.94,
    extractedFields: makeExtractedFields("Juan Dela Cruz", "P1234567A", "1985-07-14", "123 Rizal St., Makati City"),
    validationChecks: validChecks,
    message: "Passport document validated successfully.",
    referenceId: "REF-2026-00002",
    processedAt: "2026-04-15T09:45:00.000Z",
  },
  {
    id: "val_003",
    orgId: "org_metro_001",
    employeeId: "emp_metro_002",
    apiKeyId: "key_metro_prod",
    documentType: "national_id",
    status: "valid",
    confidence: 0.91,
    extractedFields: makeExtractedFields("Maria Garcia", "PSN-2022-0005678", "1990-03-22", "456 Mabini Ave., Quezon City"),
    validationChecks: validChecks,
    message: "Document successfully validated. All checks passed.",
    referenceId: "REF-2026-00003",
    processedAt: "2026-04-16T10:15:00.000Z",
  },
  {
    id: "val_004",
    orgId: "org_metro_001",
    employeeId: "emp_metro_002",
    apiKeyId: "key_metro_prod",
    documentType: "sss_id",
    status: "valid",
    confidence: 0.89,
    extractedFields: [
      { label: "Full Name", value: "Maria Garcia", confidence: 0.95 },
      { label: "SSS Number", value: "09-1234567-8", confidence: 0.93 },
      { label: "Date of Birth", value: "1990-03-22", confidence: 0.91 },
    ],
    validationChecks: validChecks,
    message: "SSS ID validated successfully.",
    referenceId: "REF-2026-00004",
    processedAt: "2026-04-16T10:30:00.000Z",
  },
  {
    id: "val_005",
    orgId: "org_metro_001",
    employeeId: "emp_metro_004",
    apiKeyId: "key_metro_prod",
    documentType: "national_id",
    status: "invalid",
    confidence: 0.41,
    extractedFields: [
      { label: "Full Name", value: "Ana Reyes", confidence: 0.72 },
      { label: "ID Number", value: "PSN-UNREADABLE", confidence: 0.28 },
    ],
    validationChecks: invalidChecks,
    message: "Document could not be validated. Security features are missing or tampered.",
    referenceId: "REF-2026-00005",
    processedAt: "2026-04-17T14:00:00.000Z",
  },
  {
    id: "val_006",
    orgId: "org_metro_001",
    employeeId: "emp_metro_006",
    apiKeyId: "key_metro_prod",
    documentType: "national_id",
    status: "valid",
    confidence: 0.95,
    extractedFields: makeExtractedFields("Lisa Villanueva", "PSN-2024-0009012", "1988-11-30", "789 Bonifacio Blvd., Manila"),
    validationChecks: validChecks,
    message: "Document successfully validated.",
    referenceId: "REF-2026-00006",
    processedAt: "2026-04-18T11:00:00.000Z",
  },
  {
    id: "val_007",
    orgId: "org_metro_001",
    employeeId: "emp_metro_006",
    apiKeyId: "key_metro_sandbox",
    documentType: "sss_id",
    status: "valid",
    confidence: 0.88,
    extractedFields: [
      { label: "Full Name", value: "Lisa Villanueva", confidence: 0.96 },
      { label: "SSS Number", value: "09-9876543-2", confidence: 0.9 },
    ],
    validationChecks: validChecks,
    message: "SSS ID validated successfully.",
    referenceId: "REF-2026-00007",
    processedAt: "2026-04-18T11:15:00.000Z",
  },
  {
    id: "val_008",
    orgId: "org_metro_001",
    employeeId: "emp_metro_003",
    apiKeyId: "key_metro_prod",
    documentType: "national_id",
    status: "unverifiable",
    confidence: 0.55,
    extractedFields: [
      { label: "Full Name", value: "Roberto Lim", confidence: 0.78 },
      { label: "ID Number", value: "PSN-2023-XXXX", confidence: 0.45 },
    ],
    validationChecks: [
      { name: "Document Authenticity", passed: true, description: "Basic security features are present." },
      { name: "Data Consistency", passed: false, description: "Some fields could not be read clearly." },
      { name: "Expiry Status", passed: true, description: "Document appears to be within valid period." },
      { name: "Format Compliance", passed: true, description: "Document format matches expected template." },
    ],
    message: "Document could not be fully verified due to image quality issues.",
    referenceId: "REF-2026-00008",
    processedAt: "2026-04-20T13:00:00.000Z",
  },
  // TechCorp validations
  {
    id: "val_009",
    orgId: "org_tech_002",
    employeeId: "emp_tech_001",
    apiKeyId: "key_tech_prod",
    documentType: "national_id",
    status: "valid",
    confidence: 0.97,
    extractedFields: makeExtractedFields("Andrea Santos", "PSN-2023-0001111", "1992-08-05", "321 Quezon Ave., Pasig City"),
    validationChecks: validChecks,
    message: "Document successfully validated. All checks passed.",
    referenceId: "REF-2026-00009",
    processedAt: "2026-04-22T08:30:00.000Z",
  },
  {
    id: "val_010",
    orgId: "org_tech_002",
    employeeId: "emp_tech_001",
    apiKeyId: "key_tech_prod",
    documentType: "passport",
    status: "valid",
    confidence: 0.93,
    extractedFields: makeExtractedFields("Andrea Santos", "P9876543B", "1992-08-05", "321 Quezon Ave., Pasig City"),
    validationChecks: validChecks,
    message: "Passport validated successfully.",
    referenceId: "REF-2026-00010",
    processedAt: "2026-04-22T08:45:00.000Z",
  },
  {
    id: "val_011",
    orgId: "org_tech_002",
    employeeId: "emp_tech_002",
    apiKeyId: "key_tech_prod",
    documentType: "national_id",
    status: "valid",
    confidence: 0.92,
    extractedFields: makeExtractedFields("Miguel Torres", "PSN-2023-0002222", "1993-12-18", "654 Taft Ave., Manila"),
    validationChecks: validChecks,
    message: "Document successfully validated.",
    referenceId: "REF-2026-00011",
    processedAt: "2026-04-23T09:00:00.000Z",
  },
  {
    id: "val_012",
    orgId: "org_tech_002",
    employeeId: "emp_tech_002",
    apiKeyId: "key_tech_prod",
    documentType: "sss_id",
    status: "valid",
    confidence: 0.9,
    extractedFields: [
      { label: "Full Name", value: "Miguel Torres", confidence: 0.94 },
      { label: "SSS Number", value: "09-5554321-1", confidence: 0.91 },
    ],
    validationChecks: validChecks,
    message: "SSS ID validated successfully.",
    referenceId: "REF-2026-00012",
    processedAt: "2026-04-23T09:20:00.000Z",
  },
  {
    id: "val_013",
    orgId: "org_tech_002",
    employeeId: "emp_tech_004",
    apiKeyId: "key_tech_prod",
    documentType: "national_id",
    status: "invalid",
    confidence: 0.38,
    extractedFields: [
      { label: "Full Name", value: "Patrick Bautista", confidence: 0.65 },
      { label: "ID Number", value: "UNREADABLE", confidence: 0.22 },
    ],
    validationChecks: invalidChecks,
    message: "Validation failed. Document appears to be expired or invalid.",
    referenceId: "REF-2026-00013",
    processedAt: "2026-04-24T14:30:00.000Z",
  },
  {
    id: "val_014",
    orgId: "org_tech_002",
    employeeId: "emp_tech_006",
    apiKeyId: "key_tech_dev",
    documentType: "national_id",
    status: "valid",
    confidence: 0.94,
    extractedFields: makeExtractedFields("Kevin Aquino", "PSN-2024-0003333", "1995-04-27", "987 Shaw Blvd., Mandaluyong"),
    validationChecks: validChecks,
    message: "Document successfully validated.",
    referenceId: "REF-2026-00014",
    processedAt: "2026-04-25T10:00:00.000Z",
  },
  {
    id: "val_015",
    orgId: "org_tech_002",
    employeeId: "emp_tech_006",
    apiKeyId: "key_tech_dev",
    documentType: "sss_id",
    status: "valid",
    confidence: 0.87,
    extractedFields: [
      { label: "Full Name", value: "Kevin Aquino", confidence: 0.93 },
      { label: "SSS Number", value: "09-1112233-4", confidence: 0.89 },
    ],
    validationChecks: validChecks,
    message: "SSS ID validated successfully.",
    referenceId: "REF-2026-00015",
    processedAt: "2026-04-25T10:15:00.000Z",
  },
];

// Counter for deterministic invalid responses (every 5th new validation is invalid)
let validationCounter = employeeValidations.length;

// ─── Mock Audit Logs ───────────────────────────────────────────────────────────

export const auditLogs: AuditLog[] = [
  { id: "log_001", orgId: "org_metro_001", action: "LOGIN", resource: "auth", resourceId: "org_metro_001", performedBy: "portal:admin@metrobank.ph", ipAddress: "203.177.12.45", timestamp: "2026-05-03T08:00:00.000Z", metadata: { browser: "Chrome 124", os: "Windows 11" } },
  { id: "log_002", orgId: "org_metro_001", action: "VALIDATE", resource: "employee_validation", resourceId: "val_001", performedBy: "key_metro_prod", ipAddress: "203.177.12.45", timestamp: "2026-04-15T09:32:00.000Z", metadata: { employeeId: "emp_metro_001", documentType: "national_id", result: "valid" } },
  { id: "log_003", orgId: "org_metro_001", action: "VALIDATE", resource: "employee_validation", resourceId: "val_002", performedBy: "key_metro_prod", ipAddress: "203.177.12.45", timestamp: "2026-04-15T09:45:00.000Z", metadata: { employeeId: "emp_metro_001", documentType: "passport", result: "valid" } },
  { id: "log_004", orgId: "org_metro_001", action: "VALIDATE", resource: "employee_validation", resourceId: "val_005", performedBy: "key_metro_prod", ipAddress: "203.177.12.46", timestamp: "2026-04-17T14:00:00.000Z", metadata: { employeeId: "emp_metro_004", documentType: "national_id", result: "invalid" } },
  { id: "log_005", orgId: "org_metro_001", action: "API_KEY_REVOKED", resource: "api_key", resourceId: "key_metro_old", performedBy: "portal:admin@metrobank.ph", ipAddress: "203.177.12.45", timestamp: "2025-11-20T10:05:00.000Z", metadata: { keyName: "Legacy Key" } },
  { id: "log_006", orgId: "org_metro_001", action: "API_KEY_CREATED", resource: "api_key", resourceId: "key_metro_sandbox", performedBy: "portal:admin@metrobank.ph", ipAddress: "203.177.12.45", timestamp: "2025-01-12T09:00:00.000Z", metadata: { keyName: "Sandbox Key" } },
  { id: "log_007", orgId: "org_metro_001", action: "VALIDATE", resource: "employee_validation", resourceId: "val_008", performedBy: "key_metro_prod", ipAddress: "203.177.12.47", timestamp: "2026-04-20T13:00:00.000Z", metadata: { employeeId: "emp_metro_003", documentType: "national_id", result: "unverifiable" } },
  { id: "log_008", orgId: "org_metro_001", action: "LIST_EMPLOYEES", resource: "employees", resourceId: "org_metro_001", performedBy: "key_metro_prod", ipAddress: "203.177.12.45", timestamp: "2026-05-01T09:00:00.000Z", metadata: { count: 8 } },
  // TechCorp
  { id: "log_009", orgId: "org_tech_002", action: "LOGIN", resource: "auth", resourceId: "org_tech_002", performedBy: "portal:admin@techcorp.ph", ipAddress: "112.198.77.23", timestamp: "2026-05-02T09:00:00.000Z", metadata: { browser: "Chrome 124", os: "macOS 15" } },
  { id: "log_010", orgId: "org_tech_002", action: "VALIDATE", resource: "employee_validation", resourceId: "val_009", performedBy: "key_tech_prod", ipAddress: "112.198.77.24", timestamp: "2026-04-22T08:30:00.000Z", metadata: { employeeId: "emp_tech_001", documentType: "national_id", result: "valid" } },
  { id: "log_011", orgId: "org_tech_002", action: "VALIDATE", resource: "employee_validation", resourceId: "val_013", performedBy: "key_tech_prod", ipAddress: "112.198.77.24", timestamp: "2026-04-24T14:30:00.000Z", metadata: { employeeId: "emp_tech_004", documentType: "national_id", result: "invalid" } },
  { id: "log_012", orgId: "org_tech_002", action: "API_KEY_REVOKED", resource: "api_key", resourceId: "key_tech_old", performedBy: "portal:admin@techcorp.ph", ipAddress: "112.198.77.23", timestamp: "2025-12-31T00:05:00.000Z", metadata: { keyName: "Old CI Key" } },
  { id: "log_013", orgId: "org_tech_002", action: "API_KEY_CREATED", resource: "api_key", resourceId: "key_tech_dev", performedBy: "portal:admin@techcorp.ph", ipAddress: "112.198.77.23", timestamp: "2025-03-20T11:00:00.000Z", metadata: { keyName: "Development Key" } },
  { id: "log_014", orgId: "org_tech_002", action: "VALIDATE", resource: "employee_validation", resourceId: "val_014", performedBy: "key_tech_dev", ipAddress: "112.198.77.25", timestamp: "2026-04-25T10:00:00.000Z", metadata: { employeeId: "emp_tech_006", documentType: "national_id", result: "valid" } },
  { id: "log_015", orgId: "org_tech_002", action: "LIST_VALIDATIONS", resource: "validations", resourceId: "org_tech_002", performedBy: "key_tech_prod", ipAddress: "112.198.77.24", timestamp: "2026-05-01T15:30:00.000Z", metadata: { count: 7 } },
];

// ─── Mock Webhooks ─────────────────────────────────────────────────────────────

export const webhooks: WebhookConfig[] = [
  {
    id: "wh_metro_001",
    orgId: "org_metro_001",
    url: "https://api.metrobank.ph/egov/validation-callback",
    events: ["validation.complete", "validation.failed"],
    isActive: true,
    secret: "whs_metro_abc123def456",
    createdAt: "2025-01-15T10:00:00.000Z",
    lastTriggeredAt: "2026-04-18T11:15:00.000Z",
  },
  {
    id: "wh_metro_002",
    orgId: "org_metro_001",
    url: "https://slack.metrobank.ph/webhooks/egov-alerts",
    events: ["key.revoked", "validation.failed"],
    isActive: false,
    secret: "whs_metro_xyz789uvw012",
    createdAt: "2025-03-01T09:00:00.000Z",
    lastTriggeredAt: "2025-11-20T10:06:00.000Z",
  },
  {
    id: "wh_tech_001",
    orgId: "org_tech_002",
    url: "https://hooks.techcorp.ph/egov/results",
    events: ["validation.complete", "validation.failed", "employee.updated"],
    isActive: true,
    secret: "whs_tech_pqr345stu678",
    createdAt: "2025-03-20T11:30:00.000Z",
    lastTriggeredAt: "2026-04-25T10:15:00.000Z",
  },
  {
    id: "wh_tech_002",
    orgId: "org_tech_002",
    url: "https://internal.techcorp.ph/notifications/security",
    events: ["key.revoked"],
    isActive: false,
    secret: "whs_tech_mno111pqr222",
    createdAt: "2025-04-01T08:00:00.000Z",
    lastTriggeredAt: null,
  },
];

// ─── Mock Batch Jobs ───────────────────────────────────────────────────────────

export const batchJobs: BatchJob[] = [
  {
    id: "batch_metro_001",
    orgId: "org_metro_001",
    submittedAt: "2026-04-15T09:00:00.000Z",
    status: "completed",
    total: 5,
    completed: 4,
    failed: 1,
    items: [
      { employeeId: "emp_metro_001", documentType: "national_id" },
      { employeeId: "emp_metro_002", documentType: "national_id" },
      { employeeId: "emp_metro_003", documentType: "national_id" },
      { employeeId: "emp_metro_004", documentType: "national_id" },
      { employeeId: "emp_metro_006", documentType: "national_id" },
    ],
    results: [employeeValidations[0], employeeValidations[2], employeeValidations[7], employeeValidations[4], employeeValidations[5]],
  },
  {
    id: "batch_tech_001",
    orgId: "org_tech_002",
    submittedAt: "2026-04-22T08:00:00.000Z",
    status: "completed",
    total: 4,
    completed: 3,
    failed: 1,
    items: [
      { employeeId: "emp_tech_001", documentType: "national_id" },
      { employeeId: "emp_tech_002", documentType: "national_id" },
      { employeeId: "emp_tech_004", documentType: "national_id" },
      { employeeId: "emp_tech_006", documentType: "national_id" },
    ],
    results: [employeeValidations[8], employeeValidations[10], employeeValidations[12], employeeValidations[13]],
  },
];

// ─── CRUD Helpers ───────────────────────────────────────────────────────────────

export function findOrgByEmail(email: string): Organization | undefined {
  return organizations.find((o) => o.email === email);
}

export function findOrgById(id: string): Organization | undefined {
  return organizations.find((o) => o.id === id);
}

export function findApiKey(key: string): ApiKey | undefined {
  return apiKeys.find((k) => k.key === key && k.isActive);
}

export function getEmployees(orgId: string, search?: string, status?: string): Employee[] {
  let result = employees.filter((e) => e.orgId === orgId);
  if (search) {
    const q = search.toLowerCase();
    result = result.filter(
      (e) =>
        e.firstName.toLowerCase().includes(q) ||
        e.lastName.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q) ||
        e.employeeNumber.toLowerCase().includes(q)
    );
  }
  if (status) result = result.filter((e) => e.validationStatus === status);
  return result;
}

export function getEmployee(orgId: string, id: string): Employee | undefined {
  return employees.find((e) => e.orgId === orgId && e.id === id);
}

export function getValidations(orgId: string, employeeId?: string, status?: string): EmployeeValidation[] {
  let result = employeeValidations.filter((v) => v.orgId === orgId);
  if (employeeId) result = result.filter((v) => v.employeeId === employeeId);
  if (status) result = result.filter((v) => v.status === status);
  return result.sort((a, b) => new Date(b.processedAt).getTime() - new Date(a.processedAt).getTime());
}

export function getValidation(orgId: string, id: string): EmployeeValidation | undefined {
  return employeeValidations.find((v) => v.orgId === orgId && v.id === id);
}

export function getAuditLogs(orgId: string, action?: string): AuditLog[] {
  let result = auditLogs.filter((l) => l.orgId === orgId);
  if (action) result = result.filter((l) => l.action === action);
  return result.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export function getApiKeys(orgId: string): ApiKey[] {
  return apiKeys.filter((k) => k.orgId === orgId);
}

export function getWebhooks(orgId: string): WebhookConfig[] {
  return webhooks.filter((w) => w.orgId === orgId);
}

export function addValidation(v: EmployeeValidation): EmployeeValidation {
  employeeValidations.push(v);
  // update employee status
  const emp = employees.find((e) => e.id === v.employeeId && e.orgId === v.orgId);
  if (emp) {
    if (v.status === "valid") emp.validationStatus = "complete";
    else if (v.status === "invalid") emp.validationStatus = "failed";
    else emp.validationStatus = "pending";
  }
  return v;
}

export function addApiKey(k: ApiKey): ApiKey {
  apiKeys.push(k);
  return k;
}

export function revokeApiKey(orgId: string, id: string): boolean {
  const key = apiKeys.find((k) => k.id === id && k.orgId === orgId);
  if (!key) return false;
  key.isActive = false;
  return true;
}

export function addAuditEntry(e: AuditLog): AuditLog {
  auditLogs.push(e);
  return e;
}

export function registerOrg(data: Omit<Organization, "id" | "createdAt">): Organization {
  const org: Organization = {
    ...data,
    id: `org_${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  organizations.push(org);
  return org;
}

export function addWebhook(w: WebhookConfig): WebhookConfig {
  webhooks.push(w);
  return w;
}

export function toggleWebhook(orgId: string, id: string): boolean {
  const wh = webhooks.find((w) => w.id === id && w.orgId === orgId);
  if (!wh) return false;
  wh.isActive = !wh.isActive;
  return true;
}

export function addEmployee(e: Employee): Employee {
  employees.push(e);
  return e;
}

export function updateEmployee(
  orgId: string,
  id: string,
  patch: Partial<Omit<Employee, "id" | "orgId" | "createdAt">>
): Employee | undefined {
  const emp = employees.find((e) => e.id === id && e.orgId === orgId);
  if (!emp) return undefined;
  Object.assign(emp, patch);
  return emp;
}

export function deactivateEmployee(orgId: string, id: string): boolean {
  const emp = employees.find((e) => e.id === id && e.orgId === orgId);
  if (!emp) return false;
  emp.isActive = false;
  return true;
}

export function getNextEmployeeNumber(orgId: string): string {
  const orgEmployees = employees.filter((e) => e.orgId === orgId);
  const year = new Date().getFullYear();
  const seq = String(orgEmployees.length + 1).padStart(3, "0");
  const prefix = orgId === "org_metro_001" ? "MNB" : orgId === "org_tech_002" ? "TC" : "EMP";
  return `${prefix}-${year}-${seq}`;
}

export function getNextValidationId(): string {
  validationCounter++;
  return `val_${String(validationCounter).padStart(3, "0")}`;
}

export function shouldReturnInvalid(): boolean {
  return validationCounter % 5 === 0;
}

export function getNextReferenceId(): string {
  return `REF-2026-${String(validationCounter).padStart(5, "0")}`;
}

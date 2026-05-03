import type { DocumentType, ExtractedField, ValidationCheck } from "@/app/types/validation";

// ─── Organizations ────────────────────────────────────────────────────────────

export type OrgPlan = "starter" | "professional" | "enterprise";

export interface Organization {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  industry: string;
  plan: OrgPlan;
  isActive: boolean;
  contactName: string;
  contactPhone: string;
  createdAt: string;
}

export type PublicOrganization = Omit<Organization, "passwordHash">;

// ─── API Keys ─────────────────────────────────────────────────────────────────

export type ApiKeyPermission = "validate" | "read" | "write";

export interface ApiKey {
  id: string;
  orgId: string;
  name: string;
  key: string;
  prefix: string;
  isActive: boolean;
  createdAt: string;
  lastUsedAt: string | null;
  expiresAt: string | null;
  permissions: ApiKeyPermission[];
}

export type MaskedApiKey = Omit<ApiKey, "key"> & { maskedKey: string };

// ─── Employees ────────────────────────────────────────────────────────────────

export type EmployeeValidationStatus = "complete" | "pending" | "failed" | "not_started";

export interface Employee {
  id: string;
  orgId: string;
  employeeNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  position: string;
  hireDate: string;
  isActive: boolean;
  requiredDocuments: DocumentType[];
  validationStatus: EmployeeValidationStatus;
  createdAt: string;
}

// ─── Employee Validations ─────────────────────────────────────────────────────

export interface EmployeeValidation {
  id: string;
  orgId: string;
  employeeId: string;
  apiKeyId: string;
  documentType: DocumentType;
  status: "valid" | "invalid" | "unverifiable";
  confidence: number;
  extractedFields: ExtractedField[];
  validationChecks: ValidationCheck[];
  message: string;
  referenceId: string;
  processedAt: string;
}

// ─── Audit Logs ───────────────────────────────────────────────────────────────

export interface AuditLog {
  id: string;
  orgId: string;
  action: string;
  resource: string;
  resourceId: string;
  performedBy: string;
  ipAddress: string;
  timestamp: string;
  metadata: Record<string, unknown>;
}

// ─── Webhooks ─────────────────────────────────────────────────────────────────

export type WebhookEvent =
  | "validation.complete"
  | "validation.failed"
  | "key.revoked"
  | "employee.updated";

export interface WebhookConfig {
  id: string;
  orgId: string;
  url: string;
  events: WebhookEvent[];
  isActive: boolean;
  secret: string;
  createdAt: string;
  lastTriggeredAt: string | null;
}

// ─── Batch Jobs ───────────────────────────────────────────────────────────────

export interface BatchJobItem {
  employeeId: string;
  documentType: DocumentType;
}

export interface BatchJob {
  id: string;
  orgId: string;
  submittedAt: string;
  status: "queued" | "processing" | "completed" | "failed";
  total: number;
  completed: number;
  failed: number;
  items: BatchJobItem[];
  results: EmployeeValidation[];
}

// ─── Portal Session (localStorage) ───────────────────────────────────────────

export interface PortalSession {
  orgId: string;
  orgName: string;
  email: string;
  plan: OrgPlan;
  token: string;
}

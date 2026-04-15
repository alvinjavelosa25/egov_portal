export type DocumentType =
  | "national_id"
  | "passport"
  | "drivers_license"
  | "sss_id"
  | "gsis_id"
  | "philhealth_id"
  | "pag_ibig_id"
  | "birth_certificate"
  | "marriage_certificate"
  | "business_permit"
  | "other";

export interface ValidationRequest {
  file: File;
  documentType: DocumentType;
  apiKey: string;
}

export interface ExtractedField {
  label: string;
  value: string;
  confidence: number;
}

export interface ValidationResult {
  status: "valid" | "invalid" | "unverifiable";
  documentType: string;
  confidence: number;
  extractedFields: ExtractedField[];
  validationChecks: ValidationCheck[];
  message: string;
  referenceId?: string;
  processedAt?: string;
}

export interface ValidationCheck {
  name: string;
  passed: boolean;
  description: string;
}

export type ValidationState =
  | { status: "idle" }
  | { status: "uploading"; progress: number }
  | { status: "processing" }
  | { status: "success"; result: ValidationResult }
  | { status: "error"; message: string };

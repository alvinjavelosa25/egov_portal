import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, getClientIp } from "@/app/lib/auth";
import {
  getEmployee,
  addValidation,
  addAuditEntry,
  getNextValidationId,
  getNextReferenceId,
  shouldReturnInvalid,
} from "@/app/lib/mock-data";
import type { DocumentType, ExtractedField, ValidationCheck } from "@/app/types/validation";
import type { EmployeeValidation } from "@/app/lib/types";

const MOCK_EXTRACTED_FIELDS: Record<string, ExtractedField[]> = {
  national_id: [
    { label: "Full Name", value: "{{name}}", confidence: 0.97 },
    { label: "PhilSys Number", value: "PSN-2024-0001234", confidence: 0.95 },
    { label: "Date of Birth", value: "1990-05-15", confidence: 0.93 },
    { label: "Address", value: "123 Example St., Manila", confidence: 0.88 },
    { label: "Sex", value: "M", confidence: 0.99 },
  ],
  passport: [
    { label: "Full Name", value: "{{name}}", confidence: 0.97 },
    { label: "Passport Number", value: "P1234567A", confidence: 0.96 },
    { label: "Date of Birth", value: "1990-05-15", confidence: 0.94 },
    { label: "Nationality", value: "Filipino", confidence: 0.99 },
    { label: "Expiry Date", value: "2030-01-01", confidence: 0.95 },
  ],
  drivers_license: [
    { label: "Full Name", value: "{{name}}", confidence: 0.95 },
    { label: "License Number", value: "N01-23-456789", confidence: 0.93 },
    { label: "Date of Birth", value: "1990-05-15", confidence: 0.92 },
    { label: "Expiry Date", value: "2027-05-15", confidence: 0.94 },
    { label: "Restrictions", value: "1, 2", confidence: 0.91 },
  ],
  sss_id: [
    { label: "Full Name", value: "{{name}}", confidence: 0.96 },
    { label: "SSS Number", value: "09-1234567-8", confidence: 0.95 },
    { label: "Date of Birth", value: "1990-05-15", confidence: 0.9 },
  ],
  gsis_id: [
    { label: "Full Name", value: "{{name}}", confidence: 0.96 },
    { label: "GSIS BP Number", value: "0000012345678", confidence: 0.94 },
    { label: "Date of Birth", value: "1990-05-15", confidence: 0.91 },
  ],
  philhealth_id: [
    { label: "Full Name", value: "{{name}}", confidence: 0.95 },
    { label: "PhilHealth Number", value: "12-345678901-2", confidence: 0.94 },
    { label: "Date of Birth", value: "1990-05-15", confidence: 0.9 },
  ],
  pag_ibig_id: [
    { label: "Full Name", value: "{{name}}", confidence: 0.95 },
    { label: "MID Number", value: "1234-5678-9012", confidence: 0.93 },
    { label: "Date of Birth", value: "1990-05-15", confidence: 0.9 },
  ],
  birth_certificate: [
    { label: "Full Name", value: "{{name}}", confidence: 0.96 },
    { label: "Registry Number", value: "2024-12345", confidence: 0.94 },
    { label: "Date of Birth", value: "1990-05-15", confidence: 0.97 },
    { label: "Place of Birth", value: "Manila", confidence: 0.88 },
  ],
  marriage_certificate: [
    { label: "Bride/Groom Name", value: "{{name}}", confidence: 0.95 },
    { label: "Registry Number", value: "MC-2024-98765", confidence: 0.93 },
    { label: "Date of Marriage", value: "2020-06-15", confidence: 0.96 },
    { label: "Place of Marriage", value: "Quezon City", confidence: 0.89 },
  ],
  business_permit: [
    { label: "Business Name", value: "{{name}} Trading", confidence: 0.94 },
    { label: "Permit Number", value: "BP-2024-00123", confidence: 0.92 },
    { label: "Validity", value: "2024-01-01 to 2024-12-31", confidence: 0.91 },
    { label: "Business Address", value: "456 Commerce St., Makati", confidence: 0.87 },
  ],
  other: [
    { label: "Document Title", value: "Government-Issued ID", confidence: 0.6 },
    { label: "Issuer", value: "Unknown", confidence: 0.5 },
  ],
};

const VALID_CHECKS: ValidationCheck[] = [
  { name: "Document Authenticity", passed: true, description: "Document security features are present and valid." },
  { name: "Data Consistency", passed: true, description: "All data fields are consistent and coherent." },
  { name: "Expiry Status", passed: true, description: "Document is within its valid period." },
  { name: "Format Compliance", passed: true, description: "Document follows the standard Philippine government format." },
];

const INVALID_CHECKS: ValidationCheck[] = [
  { name: "Document Authenticity", passed: false, description: "One or more security features could not be verified." },
  { name: "Data Consistency", passed: true, description: "All data fields are consistent." },
  { name: "Expiry Status", passed: true, description: "Document is within its valid period." },
  { name: "Format Compliance", passed: false, description: "Document format does not match expected government template." },
];

export async function POST(request: NextRequest) {
  const auth = getAuthContext(request);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized. Provide a valid X-API-Key header." }, { status: 401 });
  }

  if (!auth.key.permissions.includes("validate")) {
    return NextResponse.json({ error: "This API key does not have validate permission." }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const employeeId = formData.get("employeeId") as string | null;
    const documentType = formData.get("documentType") as DocumentType | null;
    const file = formData.get("file") as File | null;

    if (!employeeId) {
      return NextResponse.json({ error: "employeeId is required." }, { status: 400 });
    }
    if (!documentType) {
      return NextResponse.json({ error: "documentType is required." }, { status: 400 });
    }
    if (!file) {
      return NextResponse.json({ error: "file is required." }, { status: 400 });
    }

    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "application/pdf"];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Only JPEG, PNG, WebP images and PDF files are supported." },
        { status: 400 }
      );
    }
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "File size exceeds 10 MB limit." }, { status: 400 });
    }

    const employee = getEmployee(auth.org.id, employeeId);
    if (!employee) {
      return NextResponse.json(
        { error: "Employee not found or does not belong to your organization." },
        { status: 404 }
      );
    }

    // Generate mock validation result
    const isInvalid = shouldReturnInvalid();
    const isOther = documentType === "other";
    const status = isOther ? "unverifiable" : isInvalid ? "invalid" : "valid";
    const confidence = isOther
      ? 0.5 + Math.random() * 0.1
      : isInvalid
      ? 0.2 + Math.random() * 0.25
      : 0.87 + Math.random() * 0.1;

    const employeeName = `${employee.firstName} ${employee.lastName}`;
    const rawFields: ExtractedField[] = (MOCK_EXTRACTED_FIELDS[documentType] ?? MOCK_EXTRACTED_FIELDS.other).map(
      (f) => ({ ...f, value: f.value.replace("{{name}}", employeeName) })
    );

    const extractedFields = isInvalid
      ? rawFields.slice(0, 2).map((f) => ({ ...f, confidence: f.confidence * 0.6 }))
      : rawFields;

    const validationId = getNextValidationId();
    const referenceId = getNextReferenceId();

    const validation: EmployeeValidation = {
      id: validationId,
      orgId: auth.org.id,
      employeeId,
      apiKeyId: auth.key.id,
      documentType,
      status,
      confidence: Math.round(confidence * 100) / 100,
      extractedFields,
      validationChecks: isInvalid ? INVALID_CHECKS : VALID_CHECKS,
      message:
        status === "valid"
          ? "Document successfully validated. All checks passed."
          : status === "invalid"
          ? "Validation failed. Document appears to be invalid or could not be authenticated."
          : "Document could not be fully verified. Image quality or document type may have caused this.",
      referenceId,
      processedAt: new Date().toISOString(),
    };

    addValidation(validation);

    addAuditEntry({
      id: `log_${Date.now()}`,
      orgId: auth.org.id,
      action: "VALIDATE",
      resource: "employee_validation",
      resourceId: validationId,
      performedBy: auth.key.id,
      ipAddress: getClientIp(request),
      timestamp: new Date().toISOString(),
      metadata: { employeeId, documentType, result: status, confidence: validation.confidence },
    });

    return NextResponse.json(validation, { status: 201 });
  } catch {
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}

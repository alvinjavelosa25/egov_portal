"use client";

import { useState } from "react";
import Link from "next/link";
import { Copy, Check, ChevronDown, ChevronUp, ShieldCheck, ArrowLeft } from "lucide-react";

interface Endpoint {
  method: "GET" | "POST" | "DELETE";
  path: string;
  summary: string;
  auth: boolean;
  request?: string;
  response: string;
  note?: string;
}

const ENDPOINTS: Endpoint[] = [
  {
    method: "GET",
    path: "/api/v1/status",
    summary: "Health check — verify the API is live",
    auth: false,
    response: `{
  "status": "ok",
  "service": "eGov B2B Employee Validation API",
  "version": "1.0.0",
  "timestamp": "2026-05-03T08:00:00.000Z"
}`,
  },
  {
    method: "POST",
    path: "/api/v1/auth/register",
    summary: "Register a new organization account",
    auth: false,
    request: `{
  "name": "Acme Corporation",
  "email": "admin@acme.ph",
  "password": "securepassword",
  "industry": "Financial Services",
  "plan": "professional"
}`,
    response: `{
  "token": "mock_portal_token_...",
  "org": { "id": "org_...", "name": "Acme Corporation", "plan": "professional" },
  "defaultApiKey": { "name": "Default Key", "maskedKey": "egov_b2b_acme_..." }
}`,
  },
  {
    method: "POST",
    path: "/api/v1/auth/login",
    summary: "Login and retrieve a portal session token",
    auth: false,
    request: `{
  "email": "admin@metrobank.ph",
  "password": "password123"
}`,
    response: `{
  "token": "mock_portal_token_org_metro_001_...",
  "org": {
    "id": "org_metro_001",
    "name": "Metro National Bank",
    "plan": "enterprise",
    "industry": "Financial Services"
  }
}`,
  },
  {
    method: "POST",
    path: "/api/v1/validate",
    summary: "Validate an employee's government-issued document",
    auth: true,
    note: "Accepts multipart/form-data. File must be JPEG, PNG, WebP, or PDF (max 10 MB).",
    request: `// multipart/form-data
employeeId:    "emp_metro_001"
documentType:  "national_id"
file:          <binary file>`,
    response: `{
  "id": "val_021",
  "employeeId": "emp_metro_001",
  "documentType": "national_id",
  "status": "valid",
  "confidence": 0.94,
  "extractedFields": [
    { "label": "Full Name", "value": "Juan Dela Cruz", "confidence": 0.97 },
    { "label": "ID Number", "value": "PSN-2022-0001234", "confidence": 0.95 }
  ],
  "validationChecks": [
    { "name": "Document Authenticity", "passed": true, "description": "..." }
  ],
  "message": "Document successfully validated. All checks passed.",
  "referenceId": "REF-2026-00021",
  "processedAt": "2026-05-03T08:00:00.000Z"
}`,
  },
  {
    method: "POST",
    path: "/api/v1/validate/batch",
    summary: "Submit a batch validation job (async, up to 50 items)",
    auth: true,
    request: `{
  "items": [
    { "employeeId": "emp_metro_001", "documentType": "national_id" },
    { "employeeId": "emp_metro_002", "documentType": "sss_id" }
  ]
}`,
    response: `{
  "jobId": "batch_...",
  "status": "queued",
  "total": 2,
  "message": "Batch job submitted. Results delivered via webhook.",
  "submittedAt": "2026-05-03T08:00:00.000Z"
}`,
  },
  {
    method: "GET",
    path: "/api/v1/employees",
    summary: "List employees in your organization",
    auth: true,
    note: "Query params: search, status (complete|pending|failed|not_started), page, limit",
    response: `{
  "data": [
    {
      "id": "emp_metro_001",
      "employeeNumber": "MNB-2022-001",
      "firstName": "Juan",
      "lastName": "Dela Cruz",
      "department": "Operations",
      "validationStatus": "complete"
    }
  ],
  "total": 8,
  "page": 1,
  "limit": 10,
  "pages": 1
}`,
  },
  {
    method: "GET",
    path: "/api/v1/employees/{id}",
    summary: "Get an employee profile with all validation history",
    auth: true,
    response: `{
  "employee": { "id": "emp_metro_001", "firstName": "Juan", ... },
  "validations": [ { "id": "val_001", "status": "valid", ... } ]
}`,
  },
  {
    method: "GET",
    path: "/api/v1/validations",
    summary: "List validation records",
    auth: true,
    note: "Query params: employeeId, status (valid|invalid|unverifiable), page, limit",
    response: `{
  "data": [ { "id": "val_001", "status": "valid", "confidence": 0.96, ... } ],
  "total": 20,
  "page": 1,
  "limit": 20
}`,
  },
  {
    method: "GET",
    path: "/api/v1/validations/{id}",
    summary: "Get a specific validation record by ID",
    auth: true,
    response: `{ "id": "val_001", "status": "valid", "extractedFields": [...], ... }`,
  },
  {
    method: "GET",
    path: "/api/v1/api-keys",
    summary: "List API keys for your organization (keys are masked)",
    auth: true,
    response: `{
  "data": [
    {
      "id": "key_metro_prod",
      "name": "Production Key",
      "maskedKey": "egov_b2b_metro_prod_...",
      "isActive": true,
      "permissions": ["validate", "read", "write"]
    }
  ],
  "total": 3
}`,
  },
  {
    method: "POST",
    path: "/api/v1/api-keys",
    summary: "Create a new API key — the full key is shown exactly once",
    auth: true,
    request: `{
  "name": "Production Key",
  "permissions": ["validate", "read"],
  "expiresAt": null
}`,
    response: `{
  "id": "key_...",
  "name": "Production Key",
  "key": "egov_b2b_metro_prod_abc123...",
  "maskedKey": "egov_b2b_metro_prod_...",
  "isActive": true
}`,
  },
  {
    method: "DELETE",
    path: "/api/v1/api-keys/{id}",
    summary: "Revoke an API key permanently",
    auth: true,
    response: `{ "message": "API key \"Production Key\" has been revoked." }`,
  },
  {
    method: "GET",
    path: "/api/v1/audit-logs",
    summary: "Retrieve audit logs for your organization",
    auth: true,
    note: "Query params: action, page, limit",
    response: `{
  "data": [
    {
      "id": "log_001",
      "action": "VALIDATE",
      "resource": "employee_validation",
      "performedBy": "key_metro_prod",
      "timestamp": "2026-05-03T08:00:00.000Z"
    }
  ],
  "total": 15
}`,
  },
  {
    method: "GET",
    path: "/api/v1/webhooks",
    summary: "List configured webhook endpoints",
    auth: true,
    response: `{
  "data": [
    {
      "id": "wh_metro_001",
      "url": "https://api.metrobank.ph/egov/callback",
      "events": ["validation.complete", "validation.failed"],
      "isActive": true,
      "secret": "whs_metro_abc123..."
    }
  ],
  "total": 2
}`,
  },
  {
    method: "POST",
    path: "/api/v1/webhooks",
    summary: "Register a webhook or toggle an existing one",
    auth: true,
    request: `// Register new endpoint:
{
  "url": "https://your-server.com/webhooks/egov",
  "events": ["validation.complete", "validation.failed"]
}

// Toggle existing:
{
  "action": "toggle",
  "id": "wh_metro_001"
}`,
    response: `{
  "id": "wh_...",
  "url": "https://your-server.com/webhooks/egov",
  "events": ["validation.complete", "validation.failed"],
  "isActive": true,
  "secret": "whs_..."
}`,
  },
];

const METHOD_COLORS: Record<string, string> = {
  GET: "bg-blue-50 text-blue-700 border-blue-200",
  POST: "bg-green-50 text-green-700 border-green-200",
  DELETE: "bg-red-50 text-red-700 border-red-200",
};

function CodeBlock({ code, label }: { code: string; label: string }) {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="mt-3">
      <div className="flex items-center justify-between bg-slate-800 rounded-t-lg px-4 py-2">
        <span className="text-xs text-slate-400 font-medium">{label}</span>
        <button onClick={copy} className="text-slate-400 hover:text-white transition-colors">
          {copied ? <Check size={14} /> : <Copy size={14} />}
        </button>
      </div>
      <pre className="bg-slate-900 text-slate-100 text-xs p-4 rounded-b-lg overflow-x-auto leading-relaxed">
        {code}
      </pre>
    </div>
  );
}

function EndpointSection({ ep }: { ep: Endpoint }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full px-6 py-4 flex items-center gap-4 hover:bg-slate-50 transition-colors text-left"
      >
        <span className={`px-2.5 py-1 rounded-lg border text-xs font-bold font-mono flex-shrink-0 ${METHOD_COLORS[ep.method]}`}>
          {ep.method}
        </span>
        <code className="text-sm font-mono text-slate-700 flex-1">{ep.path}</code>
        {ep.auth && (
          <span className="px-2 py-0.5 bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-full text-xs font-medium flex-shrink-0">
            Auth required
          </span>
        )}
        {open ? <ChevronUp size={16} className="text-slate-400 flex-shrink-0" /> : <ChevronDown size={16} className="text-slate-400 flex-shrink-0" />}
      </button>

      {open && (
        <div className="px-6 pb-6 border-t border-slate-100 pt-4">
          <p className="text-sm text-slate-600">{ep.summary}</p>
          {ep.note && (
            <p className="text-xs text-blue-600 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2 mt-3">{ep.note}</p>
          )}
          {ep.auth && (
            <p className="text-xs text-slate-500 mt-3">
              Header: <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono">X-API-Key: your_api_key_here</code>
            </p>
          )}
          {ep.request && <CodeBlock code={ep.request} label="Request Body" />}
          <CodeBlock code={ep.response} label="Response" />
        </div>
      )}
    </div>
  );
}

const CURL_EXAMPLE = `# Check API status
curl https://your-domain.com/api/v1/status

# Validate an employee document
curl -X POST https://your-domain.com/api/v1/validate \\
  -H "X-API-Key: egov_b2b_metro_prod_a1b2c3d4e5f6g7h8" \\
  -F "employeeId=emp_metro_001" \\
  -F "documentType=national_id" \\
  -F "file=@/path/to/document.jpg"

# List employees
curl https://your-domain.com/api/v1/employees \\
  -H "X-API-Key: egov_b2b_metro_prod_a1b2c3d4e5f6g7h8"`;

const JS_EXAMPLE = `// Validate an employee document
const formData = new FormData();
formData.append("employeeId", "emp_metro_001");
formData.append("documentType", "national_id");
formData.append("file", fileInput.files[0]);

const response = await fetch("/api/v1/validate", {
  method: "POST",
  headers: { "X-API-Key": "your_api_key_here" },
  body: formData,
});

const result = await response.json();
console.log(result.status, result.confidence);`;

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-blue-900 text-white sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-700 rounded-xl flex items-center justify-center">
              <ShieldCheck size={18} className="text-white" />
            </div>
            <div>
              <p className="font-semibold text-sm">eGov B2B API Reference</p>
              <p className="text-blue-300 text-xs">v1.0.0</p>
            </div>
          </div>
          <Link
            href="/portal/dashboard"
            className="flex items-center gap-2 text-sm text-blue-300 hover:text-white transition-colors"
          >
            <ArrowLeft size={15} /> Portal
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-10 space-y-10">
        {/* Intro */}
        <div>
          <h1 className="text-3xl font-bold text-slate-800">API Reference</h1>
          <p className="text-slate-500 mt-2">
            Integrate the eGov B2B Employee Validation API into your platform. Authenticate using your{" "}
            <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-sm">X-API-Key</code> header on all protected endpoints.
          </p>
          <div className="mt-4 bg-slate-800 rounded-2xl px-5 py-3 flex items-center gap-3">
            <span className="text-slate-400 text-xs font-medium">Base URL</span>
            <code className="text-sky-300 text-sm font-mono">https://your-domain.com</code>
          </div>
        </div>

        {/* Demo Keys */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="font-semibold text-slate-800 mb-3">Demo API Keys</h2>
          <p className="text-sm text-slate-500 mb-4">
            Use these keys in development to test the API with pre-loaded mock data.
          </p>
          <div className="space-y-3">
            <div className="bg-slate-50 rounded-xl px-4 py-3">
              <p className="text-xs font-medium text-slate-600 mb-1">Metro National Bank (Enterprise)</p>
              <code className="text-xs font-mono text-slate-800 break-all">egov_b2b_metro_prod_a1b2c3d4e5f6g7h8</code>
            </div>
            <div className="bg-slate-50 rounded-xl px-4 py-3">
              <p className="text-xs font-medium text-slate-600 mb-1">TechCorp Solutions (Professional)</p>
              <code className="text-xs font-mono text-slate-800 break-all">egov_b2b_tech_prod_p9o8i7u6y5t4r3e2</code>
            </div>
          </div>
        </div>

        {/* Quick Start */}
        <div>
          <h2 className="text-xl font-bold text-slate-800 mb-4">Quick Start</h2>
          <div className="space-y-1">
            <CodeBlock code={CURL_EXAMPLE} label="cURL" />
            <CodeBlock code={JS_EXAMPLE} label="JavaScript (fetch)" />
          </div>
        </div>

        {/* Endpoints */}
        <div>
          <h2 className="text-xl font-bold text-slate-800 mb-4">Endpoints</h2>
          <p className="text-sm text-slate-500 mb-5">Click any endpoint to expand its request/response details.</p>
          <div className="space-y-3">
            {ENDPOINTS.map((ep) => (
              <EndpointSection key={`${ep.method}-${ep.path}`} ep={ep} />
            ))}
          </div>
        </div>

        {/* Document Types */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="font-semibold text-slate-800 mb-3">Supported Document Types</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {[
              "national_id",
              "passport",
              "drivers_license",
              "sss_id",
              "gsis_id",
              "philhealth_id",
              "pag_ibig_id",
              "birth_certificate",
              "marriage_certificate",
              "business_permit",
              "other",
            ].map((dt) => (
              <code key={dt} className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-700">
                {dt}
              </code>
            ))}
          </div>
        </div>

        {/* Error Codes */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="font-semibold text-slate-800 mb-3">Error Codes</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 uppercase border-b border-slate-100">
                <th className="pb-2 font-medium">Code</th>
                <th className="pb-2 font-medium">Meaning</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                ["400", "Bad Request — missing or invalid parameters"],
                ["401", "Unauthorized — missing or invalid X-API-Key"],
                ["403", "Forbidden — key lacks required permission"],
                ["404", "Not Found — resource does not exist in your org"],
                ["409", "Conflict — resource already exists (e.g., duplicate email)"],
                ["429", "Rate Limited — too many requests"],
                ["500", "Internal Server Error — unexpected failure"],
              ].map(([code, desc]) => (
                <tr key={code}>
                  <td className="py-2 pr-6">
                    <code className="bg-slate-100 px-2 py-0.5 rounded font-mono text-slate-700">{code}</code>
                  </td>
                  <td className="py-2 text-slate-600">{desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

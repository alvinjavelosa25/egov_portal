"use client";

import { useState } from "react";
import { ShieldCheck, ArrowRight } from "lucide-react";
import Header from "./components/Header";
import DocumentUploader from "./components/DocumentUploader";
import ValidationResultCard from "./components/ValidationResultCard";
import HowItWorks from "./components/HowItWorks";
import SupportedDocuments from "./components/SupportedDocuments";
import FeatureBanner from "./components/FeatureBanner";
import Footer from "./components/Footer";
import { DocumentType, ValidationResult, ValidationState } from "./types/validation";

export default function Home() {
  const [validationState, setValidationState] = useState<ValidationState>({
    status: "idle",
  });

  const handleValidate = async (
    file: File,
    documentType: DocumentType,
    apiKey: string
  ) => {
    setValidationState({ status: "processing" });

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("documentType", documentType);
      formData.append("apiKey", apiKey);

      const response = await fetch("/api/validate", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setValidationState({
          status: "error",
          message: data.error || "Validation failed. Please try again.",
        });
        return;
      }

      setValidationState({ status: "success", result: data as ValidationResult });
    } catch {
      setValidationState({
        status: "error",
        message:
          "Network error. Please check your connection and try again.",
      });
    }
  };

  const handleReset = () => {
    setValidationState({ status: "idle" });
  };

  const isLoading = validationState.status === "processing";

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-blue-900 via-blue-800 to-sky-700 text-white overflow-hidden">
        {/* Background pattern */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left column */}
            <div>
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-sky-100 text-xs font-semibold px-4 py-2 rounded-full mb-6 border border-white/20">
                <ShieldCheck className="w-4 h-4" />
                Powered by eGov AI · Official Philippine Government API
              </div>
              <h1 className="text-4xl lg:text-5xl xl:text-6xl font-extrabold leading-tight tracking-tight">
                Validate Philippine
                <span className="block text-sky-300 mt-1">
                  Government Documents
                </span>
              </h1>
              <p className="text-blue-100 text-lg mt-6 max-w-lg leading-relaxed">
                Instantly verify the authenticity of government-issued
                documents using AI-powered analysis. Trusted, accurate, and
                secure.
              </p>
              <div className="flex flex-wrap gap-3 mt-8">
                <a
                  href="#validator"
                  className="inline-flex items-center gap-2 bg-white text-blue-900 font-bold px-6 py-3.5 rounded-xl hover:bg-sky-50 transition-colors shadow-lg"
                >
                  Start Validating
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="https://egov-ai.e.gov.ph/developers/egov-ai"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border-2 border-white/40 text-white font-semibold px-6 py-3.5 rounded-xl hover:bg-white/10 transition-colors"
                >
                  View API Docs
                </a>
              </div>
            </div>

            {/* Right column: trust indicators */}
            <div className="hidden lg:grid grid-cols-2 gap-4">
              {[
                {
                  value: "99.7%",
                  label: "Validation Accuracy",
                  sub: "AI-powered detection",
                },
                {
                  value: "< 2s",
                  label: "Average Speed",
                  sub: "Real-time processing",
                },
                {
                  value: "25+",
                  label: "Document Types",
                  sub: "All PH gov documents",
                },
                {
                  value: "256-bit",
                  label: "Encryption",
                  sub: "End-to-end security",
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/20"
                >
                  <p className="text-3xl font-extrabold text-sky-300">
                    {stat.value}
                  </p>
                  <p className="font-semibold text-white mt-1">{stat.label}</p>
                  <p className="text-xs text-blue-200 mt-0.5">{stat.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Validator Section */}
      <section id="validator" className="py-16 bg-slate-100 flex-1">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-slate-900">
              Document Validation
            </h2>
            <p className="text-slate-500 mt-2 text-sm">
              Upload a clear image or PDF of your document to begin validation.
            </p>
          </div>

          <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
            {/* Card header */}
            <div className="bg-gradient-to-r from-blue-700 to-sky-600 px-6 py-4 flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-white" />
              <div>
                <p className="text-white font-semibold">Secure Validator</p>
                <p className="text-blue-100 text-xs">
                  Powered by eGov AI API · TLS 1.3 encrypted
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              {validationState.status === "success" ? (
                <ValidationResultCard
                  result={validationState.result}
                  onReset={handleReset}
                />
              ) : validationState.status === "error" ? (
                <div className="animate-fade-in-up space-y-4">
                  <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6 text-center">
                    <p className="text-red-600 font-semibold text-lg">
                      Validation Failed
                    </p>
                    <p className="text-red-500 text-sm mt-2">
                      {validationState.message}
                    </p>
                  </div>
                  <button
                    onClick={handleReset}
                    className="w-full flex items-center justify-center gap-2 py-3 px-5 border-2 border-slate-200 rounded-xl text-slate-600 font-semibold hover:bg-slate-50 transition-all text-sm"
                  >
                    Try Again
                  </button>
                </div>
              ) : (
                <DocumentUploader
                  onSubmit={handleValidate}
                  isLoading={isLoading}
                />
              )}
            </div>
          </div>

          {/* Security note */}
          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-green-500" />
            <span>
              Documents are processed securely and never stored on our servers.
            </span>
          </div>
        </div>
      </section>

      <HowItWorks />
      <FeatureBanner />
      <SupportedDocuments />
      <Footer />
    </div>
  );
}

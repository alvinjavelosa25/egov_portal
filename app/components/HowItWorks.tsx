"use client";

import { Search, Brain, ShieldCheck } from "lucide-react";

const steps = [
  {
    step: "01",
    icon: Search,
    title: "Select Document Type",
    description:
      "Choose the category of your Philippine government-issued document from the dropdown list.",
    color: "bg-blue-100 text-blue-700",
    border: "border-blue-200",
  },
  {
    step: "02",
    icon: Brain,
    title: "Upload Your Document",
    description:
      "Drag & drop or browse to upload a clear photo or scan of your document (JPEG, PNG, WebP, or PDF).",
    color: "bg-violet-100 text-violet-700",
    border: "border-violet-200",
  },
  {
    step: "03",
    icon: ShieldCheck,
    title: "Receive AI Validation",
    description:
      "The eGov AI engine verifies authenticity, extracts key fields, and returns a detailed validation report.",
    color: "bg-green-100 text-green-700",
    border: "border-green-200",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-16 bg-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="inline-block bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider mb-3">
            How It Works
          </span>
          <h2 className="text-3xl font-bold text-slate-900">
            Three simple steps
          </h2>
          <p className="text-slate-500 mt-3 max-w-xl mx-auto">
            Our AI-powered document validation is fast, accurate, and secure.
            Results are returned in seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.step}
                className={`relative bg-white rounded-2xl border ${s.border} p-6 shadow-sm hover:shadow-md transition-shadow`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${s.color}`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 tracking-widest">
                      STEP {s.step}
                    </span>
                    <h3 className="font-bold text-slate-900 mt-0.5">
                      {s.title}
                    </h3>
                    <p className="text-sm text-slate-500 mt-2">
                      {s.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

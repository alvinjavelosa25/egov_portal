"use client";

import {
  CreditCard,
  BookOpen,
  Briefcase,
  HeartPulse,
  Building,
} from "lucide-react";

const categories = [
  {
    icon: CreditCard,
    label: "National ID & Passports",
    items: [
      "PhilSys National ID",
      "Philippine Passport",
      "Driver's License (LTO)",
    ],
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: HeartPulse,
    label: "Social Service IDs",
    items: ["SSS ID", "GSIS ID", "PhilHealth ID", "Pag-IBIG ID"],
    color: "bg-green-50 text-green-600",
  },
  {
    icon: BookOpen,
    label: "Vital Records",
    items: [
      "PSA Birth Certificate",
      "PSA Marriage Certificate",
      "PSA Death Certificate",
    ],
    color: "bg-violet-50 text-violet-600",
  },
  {
    icon: Briefcase,
    label: "Professional IDs",
    items: ["PRC ID", "IBP ID", "OWWA ID"],
    color: "bg-orange-50 text-orange-600",
  },
  {
    icon: Building,
    label: "Business Documents",
    items: ["Business Permit", "DTI Certificate", "SEC Certificate"],
    color: "bg-rose-50 text-rose-600",
  },
];

export default function SupportedDocuments() {
  return (
    <section id="supported" className="py-16 bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="inline-block bg-slate-200 text-slate-600 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider mb-3">
            Supported Documents
          </span>
          <h2 className="text-3xl font-bold text-slate-900">
            Philippine Government Documents
          </h2>
          <p className="text-slate-500 mt-3 max-w-xl mx-auto">
            Validate a wide range of official Philippine government-issued
            documents using the eGov AI engine.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.label}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${cat.color}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-slate-800 text-sm">
                    {cat.label}
                  </h3>
                </div>
                <ul className="space-y-2">
                  {cat.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 text-sm text-slate-600"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

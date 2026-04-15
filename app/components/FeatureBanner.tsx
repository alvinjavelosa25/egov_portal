"use client";

import { Lock, Zap, Globe } from "lucide-react";

const stats = [
  { value: "99.7%", label: "Accuracy Rate" },
  { value: "<2s", label: "Avg. Response Time" },
  { value: "25+", label: "Document Types" },
  { value: "ISO 27001", label: "Security Standard" },
];

const features = [
  {
    icon: Zap,
    title: "Real-Time AI Processing",
    description:
      "Advanced machine learning models analyze document images in under 2 seconds.",
    color: "bg-yellow-100 text-yellow-700",
  },
  {
    icon: Lock,
    title: "Bank-Grade Security",
    description:
      "All data is encrypted in transit and at rest. Documents are never permanently stored.",
    color: "bg-blue-100 text-blue-700",
  },
  {
    icon: Globe,
    title: "Philippine Government API",
    description:
      "Powered by the official eGov AI platform from the Republic of the Philippines.",
    color: "bg-green-100 text-green-700",
  },
];

export default function FeatureBanner() {
  return (
    <section className="bg-blue-900 text-white py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mb-12">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-3xl font-extrabold text-sky-300">{s.value}</p>
              <p className="text-sm text-blue-200 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Features row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="flex items-start gap-4 bg-white/10 rounded-2xl p-5 backdrop-blur-sm"
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${f.color}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{f.title}</h3>
                  <p className="text-sm text-blue-200 mt-1">{f.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

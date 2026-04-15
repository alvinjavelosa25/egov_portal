import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "eGov Document Validator | Philippine Government Services",
  description:
    "Validate Philippine government documents instantly using the eGov AI Document Validation API. Supports national IDs, certificates, and official government-issued documents.",
  keywords: "eGov, Philippines, document validation, AI, government ID, PhilSys",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}

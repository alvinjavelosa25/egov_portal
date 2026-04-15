"use client";

import Image from "next/image";
import Link from "next/link";
import { Shield, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="bg-blue-900 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 bg-white rounded-lg shadow-md">
              <Image
                src="/ph-seal.png"
                alt="Philippine Government Seal"
                width={32}
                height={32}
                className="object-contain"
                onError={(e) => {
                  // Fallback to shield icon if image not found
                  e.currentTarget.style.display = "none";
                }}
              />
              <Shield className="w-6 h-6 text-blue-900 hidden" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight tracking-tight">
                eGov<span className="text-sky-300"> AI</span>
              </h1>
              <p className="text-xs text-blue-200 leading-none">
                Document Validator
              </p>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link
              href="#validator"
              className="text-blue-200 hover:text-white transition-colors"
            >
              Validate Document
            </Link>
            <Link
              href="#how-it-works"
              className="text-blue-200 hover:text-white transition-colors"
            >
              How It Works
            </Link>
            <Link
              href="#supported"
              className="text-blue-200 hover:text-white transition-colors"
            >
              Supported Documents
            </Link>
            <a
              href="https://egov-ai.e.gov.ph/developers/egov-ai"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-sky-500 hover:bg-sky-400 text-white px-4 py-2 rounded-lg transition-colors text-sm"
            >
              API Docs
            </a>
          </nav>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-blue-800 transition-colors"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Mobile Nav */}
        {menuOpen && (
          <nav className="md:hidden pb-4 border-t border-blue-800 mt-2 pt-4 flex flex-col gap-3 text-sm font-medium">
            <Link
              href="#validator"
              className="text-blue-200 hover:text-white transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              Validate Document
            </Link>
            <Link
              href="#how-it-works"
              className="text-blue-200 hover:text-white transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              How It Works
            </Link>
            <Link
              href="#supported"
              className="text-blue-200 hover:text-white transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              Supported Documents
            </Link>
            <a
              href="https://egov-ai.e.gov.ph/developers/egov-ai"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-sky-500 hover:bg-sky-400 text-white px-4 py-2 rounded-lg transition-colors text-center"
            >
              API Docs
            </a>
          </nav>
        )}
      </div>
    </header>
  );
}

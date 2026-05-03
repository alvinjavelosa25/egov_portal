"use client";

import { Bell } from "lucide-react";
import { usePortalSession } from "../hooks/usePortalSession";

interface PortalHeaderProps {
  title: string;
  subtitle?: string;
}

export default function PortalHeader({ title, subtitle }: PortalHeaderProps) {
  const { session } = usePortalSession();

  return (
    <header className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between">
      <div>
        <h1 className="text-xl font-semibold text-slate-800">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-4">
        <button className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-700 rounded-full flex items-center justify-center">
            <span className="text-white text-xs font-bold">
              {session?.orgName?.charAt(0) ?? "O"}
            </span>
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-slate-700 leading-tight">{session?.orgName}</p>
            <p className="text-xs text-slate-500">{session?.email}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

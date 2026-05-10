"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  Key,
  Webhook,
  ScrollText,
  BookOpen,
  LogOut,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";
import { usePortalSession } from "../hooks/usePortalSession";

const navItems = [
  { label: "Dashboard", href: "/portal/dashboard", icon: LayoutDashboard },
  { label: "Employees", href: "/portal/employees", icon: Users },
  { label: "Validations", href: "/portal/validations", icon: ClipboardList },
  { label: "Compliance", href: "/portal/compliance", icon: ShieldAlert },
];

const settingsItems = [
  { label: "API Keys", href: "/portal/api-keys", icon: Key },
  { label: "Webhooks", href: "/portal/webhooks", icon: Webhook },
  { label: "Audit Logs", href: "/portal/audit-logs", icon: ScrollText },
];

export default function PortalSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { session, clearSession } = usePortalSession();

  function handleLogout() {
    clearSession();
    router.push("/portal/login");
  }

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <aside className="w-64 min-h-screen bg-blue-900 flex flex-col">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-blue-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-700 rounded-xl flex items-center justify-center">
            <ShieldCheck size={20} className="text-white" />
          </div>
          <div>
            <p className="text-white font-semibold text-sm leading-tight">eGov Portal</p>
            <p className="text-blue-300 text-xs">B2B Platform</p>
          </div>
        </div>
      </div>

      {/* Org info */}
      {session && (
        <div className="px-6 py-4 border-b border-blue-800">
          <p className="text-blue-300 text-xs uppercase tracking-widest mb-1">Organization</p>
          <p className="text-white text-sm font-medium leading-snug">{session.orgName}</p>
          <span className="inline-block mt-1 px-2 py-0.5 bg-blue-700 text-blue-200 rounded text-xs capitalize">
            {session.plan}
          </span>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              isActive(href)
                ? "bg-blue-700 text-white"
                : "text-blue-200 hover:bg-blue-800/60 hover:text-white"
            }`}
          >
            <Icon size={17} />
            {label}
          </Link>
        ))}

        <div className="pt-3 pb-1">
          <p className="text-blue-400 text-xs uppercase px-3 tracking-widest">Settings</p>
        </div>

        {settingsItems.map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              isActive(href)
                ? "bg-blue-700 text-white"
                : "text-blue-200 hover:bg-blue-800/60 hover:text-white"
            }`}
          >
            <Icon size={17} />
            {label}
          </Link>
        ))}

        <div className="pt-3 pb-1">
          <p className="text-blue-400 text-xs uppercase px-3 tracking-widest">Developer</p>
        </div>
        <Link
          href="/docs"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-blue-200 hover:bg-blue-800/60 hover:text-white transition-colors"
        >
          <BookOpen size={17} />
          API Docs
        </Link>
      </nav>

      {/* Logout */}
      <div className="px-3 pb-5">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-blue-300 hover:bg-blue-800/60 hover:text-white transition-colors"
        >
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </aside>
  );
}

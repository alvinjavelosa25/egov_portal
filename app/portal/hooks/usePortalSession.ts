"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import type { PortalSession } from "@/app/lib/types";

const SESSION_KEY = "egov_portal_session";

export function usePortalSession() {
  const router = useRouter();
  const [session, setSession] = useState<PortalSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) {
        setSession(JSON.parse(raw) as PortalSession);
      }
    } catch {
      localStorage.removeItem(SESSION_KEY);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const saveSession = useCallback((s: PortalSession) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    setSession(s);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
  }, []);

  const requireAuth = useCallback(() => {
    if (!isLoading && !session) {
      router.push("/portal/login");
    }
  }, [isLoading, session, router]);

  return { session, isLoading, saveSession, clearSession, requireAuth };
}

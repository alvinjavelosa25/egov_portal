import { NextRequest } from "next/server";
import { findApiKey, findOrgById } from "./mock-data";
import type { Organization, ApiKey } from "./types";

export interface AuthContext {
  org: Organization;
  key: ApiKey;
}

/**
 * Validates the X-API-Key header and returns the associated org + key.
 * Returns null if the key is missing, invalid, or inactive.
 */
export function getAuthContext(request: NextRequest): AuthContext | null {
  const keyValue = request.headers.get("X-API-Key");
  if (!keyValue) return null;

  const key = findApiKey(keyValue);
  if (!key) return null;

  const org = findOrgById(key.orgId);
  if (!org || !org.isActive) return null;

  // Update lastUsedAt in-memory
  key.lastUsedAt = new Date().toISOString();

  return { org, key };
}

/**
 * Generates a simple mock portal session token.
 */
export function generateSessionToken(orgId: string): string {
  return `mock_portal_token_${orgId}_${Date.now()}`;
}

/**
 * Returns the client IP address from common proxy headers or falls back to a mock value.
 */
export function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "127.0.0.1"
  );
}

/**
 * Generates a unique ID with a given prefix.
 */
export function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

"use client";

// Minimal client-side session storage. Access tokens are short-lived (15m)
// so keeping them in memory/sessionStorage is reasonable for a starter;
// for production, consider httpOnly cookies set by the backend instead so
// tokens are never reachable from JS at all (mitigates XSS token theft).
export interface Session {
  accessToken: string;
  refreshToken: string;
  role: "PRINCIPAL" | "TEACHER" | "STUDENT" | "SUPER_ADMIN";
  schoolSlug?: string;
  name: string;
}

const KEY = "school-erp-session";

export function saveSession(session: Session) {
  sessionStorage.setItem(KEY, JSON.stringify(session));
}

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : null;
}

export function clearSession() {
  sessionStorage.removeItem(KEY);
}

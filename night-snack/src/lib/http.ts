export function json(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

export function fail(message: string, status = 400): Response {
  return json({ error: message }, status);
}

export function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export function newId(): string {
  return crypto.randomUUID().replace(/-/g, "");
}

const COOKIE = "night_snack_customer";

export function readCustomerToken(request: Request): string | null {
  const cookie = request.headers.get("cookie") ?? "";
  const match = cookie.match(/(?:^|;\s*)night_snack_customer=([a-f0-9]{32})/);
  return match?.[1] ?? null;
}

export function customerCookie(token: string): string {
  return `${COOKIE}=${token}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax`;
}

export function ensureCustomerToken(request: Request): { token: string; setCookie: boolean } {
  const existing = readCustomerToken(request);
  if (existing) return { token: existing, setCookie: false };
  return { token: newId(), setCookie: true };
}

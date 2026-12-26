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

function requestIsHttps(request: Request): boolean {
  const forwarded = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (forwarded) return forwarded === "https";
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}

export function customerCookie(token: string, request?: Request): string {
  const secure = request ? requestIsHttps(request) : false;
  return `${COOKIE}=${token}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`;
}

export function guardWrite(request: Request): Response | null {
  const length = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(length) && length > 8000) return fail("内容太长", 413);

  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "same-site" || site === "none") return null;
  if (site) return fail("请求来源不对", 403);

  const origin = request.headers.get("origin");
  if (!origin || origin === "null") return fail("请求来源不对", 403);
  return null;
}

export function ensureCustomerToken(request: Request): { token: string; setCookie: boolean } {
  const existing = readCustomerToken(request);
  if (existing) return { token: existing, setCookie: false };
  return { token: newId(), setCookie: true };
}

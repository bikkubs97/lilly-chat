import jwt from "jsonwebtoken";
import { NextRequest } from "next/server";

export function hasSafeRequestOrigin(req: NextRequest) {
  const requestUrl = new URL(req.url);
  const forwardedHost = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const requestHost = req.headers.get("host");
  const forwardedProtocol = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const allowedOrigins = new Set([
    requestUrl.origin,
    ...[forwardedHost, requestHost]
      .filter((host): host is string => Boolean(host))
      .flatMap((host) => [requestUrl.protocol, forwardedProtocol ? `${forwardedProtocol}:` : ""]
        .filter(Boolean)
        .map((protocol) => `${protocol}//${host}`)),
  ]);

  function isAllowed(value: string) {
    try {
      return allowedOrigins.has(new URL(value).origin);
    } catch {
      return false;
    }
  }

  const origin = req.headers.get("origin");
  if (origin) return isAllowed(origin);
  const referer = req.headers.get("referer");
  if (!referer) return true;
  return isAllowed(referer);
}

export function getTokenFromRequest(req: NextRequest) {
  return req.cookies.get(SESSION_COOKIE_NAME)?.value || "";
}

export const SESSION_COOKIE_NAME = "lilly_session";

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 7 * 24 * 60 * 60,
};

export function verifyToken(token: string) {
  if (!token || typeof token !== "string") {
    throw new Error("Missing auth token");
  }

  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    throw new Error("Please add JWT_SECRET to .env");
  }

  const decoded = jwt.verify(token, JWT_SECRET);

  if (
    typeof decoded !== "object" ||
    decoded === null ||
    typeof (decoded as { userId?: unknown }).userId !== "string"
  ) {
    throw new Error("Invalid token payload");
  }

  return decoded as {
    userId: string;
    email?: string;
    nickname?: string;
  };
}

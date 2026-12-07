import { NextRequest, NextResponse } from "next/server";
import { getTokenFromRequest, hasSafeRequestOrigin, SESSION_COOKIE_NAME, verifyToken } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const decoded = verifyToken(getTokenFromRequest(req));
    return NextResponse.json({ authenticated: true, nickname: decoded.nickname || null });
  } catch {
    const response = NextResponse.json({ authenticated: false }, { status: 401 });
    response.cookies.set(SESSION_COOKIE_NAME, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
    return response;
  }
}

export async function DELETE(req: NextRequest) {
  if (!hasSafeRequestOrigin(req)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  const response = NextResponse.json({ success: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
  return response;
}

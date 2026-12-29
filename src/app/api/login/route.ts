import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb"; // your Mongoose connection helper
import User from "@/models/user"; // your Mongoose User model
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { hasSafeRequestOrigin, SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS } from "@/lib/auth";
import { checkRateLimit, getRequestIdentifier } from "@/lib/rate-limit";

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function POST(req: NextRequest) {
  if (!hasSafeRequestOrigin(req)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  try {
    await connectToDatabase(); // connect to MongoDB via Mongoose

    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) {
      return NextResponse.json(
        { error: "Please add JWT_SECRET to .env" },
        { status: 500 }
      );
    }

    const clientIdentifier = getRequestIdentifier(req);
    const loginRateLimit = await checkRateLimit(`login:ip:${clientIdentifier}`, 10, 60_000);
    if (!loginRateLimit.allowed) {
      const retryAfter = Math.max(1, Math.ceil((loginRateLimit.resetAt - Date.now()) / 1000));
      return NextResponse.json(
        { error: "Too many login attempts. Please wait a moment and try again." },
        { status: 429, headers: { "Retry-After": String(retryAfter) } }
      );
    }

    const body = await req.json();
    const { email, password } = body;
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!normalizedEmail || typeof password !== "string" || password.length < 6) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Find user by email using Mongoose
    const user = await User.findOne({
      email: new RegExp(`^${escapeRegExp(normalizedEmail)}$`, "i"),
    });
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Compare password with hashed password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    if (user.emailVerified === false) {
      return NextResponse.json(
        { error: "Please verify your email before logging in." },
        { status: 403 }
      );
    }

    // Create JWT token
    const token = jwt.sign(
      { userId: user._id.toString(), email: user.email, nickname: user.nickname },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    const response = NextResponse.json({ message: "Login successful" }, { status: 200 });
    response.cookies.set(SESSION_COOKIE_NAME, token, SESSION_COOKIE_OPTIONS);
    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

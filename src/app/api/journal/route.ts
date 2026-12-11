import { NextRequest, NextResponse } from "next/server";
import { getTokenFromRequest, hasSafeRequestOrigin, verifyToken } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/user";
import { saveJournalEntry } from "@/lib/journal";

export async function GET(req: NextRequest) {
  try {
    const token = getTokenFromRequest(req);
    const decoded = verifyToken(token);

    await connectToDatabase();
    const user = await User.findById(decoded.userId);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ journals: user.journals || [] });
  } catch (error) {
    console.error("Journal GET error:", error);
    return NextResponse.json({ error: "Unable to fetch journals" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!hasSafeRequestOrigin(req)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  try {
    const token = getTokenFromRequest(req);
    const decoded = verifyToken(token);

    const body = await req.json();
    const { title, content } = body;

    if (
      typeof title !== "string" || !title.trim() || title.trim().length > 100 ||
      typeof content !== "string" || !content.trim() || content.trim().length > 12000
    ) {
      return NextResponse.json({ error: "A title (up to 100 characters) and entry (up to 12,000 characters) are required." }, { status: 400 });
    }

    const savedEntry = await saveJournalEntry(decoded.userId, title, content);
    return NextResponse.json({ journalEntry: savedEntry });
  } catch (error) {
    console.error("Journal POST error:", error);
    return NextResponse.json({ error: "Unable to save journal entry" }, { status: 500 });
  }
}

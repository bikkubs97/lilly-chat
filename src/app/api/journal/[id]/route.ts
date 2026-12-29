import { NextRequest, NextResponse } from "next/server";
import { getJournalById } from "@/lib/journal";
import { getTokenFromRequest, verifyToken } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = getTokenFromRequest(req);
    const decoded = verifyToken(token);
    const { id } = await params;

    const journalEntry = await getJournalById(decoded.userId, id);
    if (!journalEntry) {
      return NextResponse.json({ error: "Journal entry not found" }, { status: 404 });
    }

    return NextResponse.json({ journalEntry });
  } catch (error) {
    console.error("Journal entry GET error:", error);
    return NextResponse.json({ error: "Unable to fetch journal entry" }, { status: 500 });
  }
}

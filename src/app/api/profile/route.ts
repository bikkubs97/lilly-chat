import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import { getTokenFromRequest, hasSafeRequestOrigin, verifyToken } from "@/lib/auth";
import User from "@/models/user";

async function getUser(req: NextRequest) {
  const decoded = verifyToken(getTokenFromRequest(req));
  await connectToDatabase();
  const user = await User.findById(decoded.userId).select("nickname comfortNote comfortNoteUse");
  if (!user) throw new Error("User not found");
  return user;
}

export async function GET(req: NextRequest) {
  try {
    const user = await getUser(req);
    return NextResponse.json({ nickname: user.nickname || "", comfortNote: user.comfortNote || "", comfortNoteUse: user.comfortNoteUse || "when-helpful" });
  } catch {
    return NextResponse.json({ error: "Please log in to view your profile." }, { status: 401 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!hasSafeRequestOrigin(req)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  try {
    const user = await getUser(req);
    const body = await req.json();
    if (typeof body.comfortNote !== "string" || body.comfortNote.length > 1200) {
      return NextResponse.json({ error: "Comfort note must be 1,200 characters or fewer." }, { status: 400 });
    }
    if (body.comfortNoteUse !== "when-helpful" && body.comfortNoteUse !== "only-when-asked") {
      return NextResponse.json({ error: "Choose a valid preference for when Lilly may mention the note." }, { status: 400 });
    }
    user.comfortNote = body.comfortNote.trim();
    user.comfortNoteUse = body.comfortNoteUse;
    await user.save();
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Unable to save your profile. Please sign in and try again." }, { status: 401 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectToDatabase from "@/lib/mongodb";
import Conversation from "@/models/conversation";
import { getTokenFromRequest, verifyToken } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = verifyToken(getTokenFromRequest(req));
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Invalid conversation." }, { status: 400 });
    await connectToDatabase();
    const conversation = await Conversation.findOne({ _id: id, userId: user.userId })
      .select("title updatedAt messages")
      .lean();
    if (!conversation) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
    return NextResponse.json({ conversation });
  } catch {
    return NextResponse.json({ error: "Please log in to view this conversation." }, { status: 401 });
  }
}

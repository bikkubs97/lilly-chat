import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectToDatabase from "@/lib/mongodb";
import Conversation from "@/models/conversation";
import { getTokenFromRequest, hasSafeRequestOrigin, verifyToken } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = verifyToken(getTokenFromRequest(req));
    await connectToDatabase();
    const conversations = await Conversation.find({ userId: new mongoose.Types.ObjectId(user.userId) })
      .select("title updatedAt messages")
      .sort({ updatedAt: -1 })
      .limit(50)
      .lean();
    return NextResponse.json({ conversations });
  } catch {
    return NextResponse.json({ error: "Please log in to view chat history." }, { status: 401 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!hasSafeRequestOrigin(req)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  try {
    const user = verifyToken(getTokenFromRequest(req));
    const { id } = await req.json();
    if (typeof id !== "string" || !mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid conversation" }, { status: 400 });
    }
    await connectToDatabase();
    const result = await Conversation.deleteOne({ _id: id, userId: user.userId });
    return result.deletedCount ? NextResponse.json({ success: true }) : NextResponse.json({ error: "Conversation not found" }, { status: 404 });
  } catch {
    return NextResponse.json({ error: "Please log in to manage chat history." }, { status: 401 });
  }
}

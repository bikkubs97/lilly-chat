import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectToDatabase from "@/lib/mongodb";
import Conversation from "@/models/conversation";
import { getTokenFromRequest, hasSafeRequestOrigin, verifyToken } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = verifyToken(getTokenFromRequest(req));
    await connectToDatabase();
    const userId = new mongoose.Types.ObjectId(user.userId);
    const rawOffset = Number(new URL(req.url).searchParams.get("offset") || 0);
    const offset = Number.isInteger(rawOffset) && rawOffset >= 0 ? rawOffset : 0;
    const [conversations, total] = await Promise.all([
      Conversation.aggregate([
        { $match: { userId } },
        { $sort: { updatedAt: -1 } },
        { $skip: offset },
        { $limit: 50 },
        {
          $project: {
            title: 1,
            updatedAt: 1,
            messageCount: { $size: { $ifNull: ["$messages", []] } },
            lastMessage: {
              $let: {
                vars: { last: { $arrayElemAt: ["$messages", -1] } },
                in: "$$last.content",
              },
            },
          },
        },
      ]),
      Conversation.countDocuments({ userId }),
    ]);
    return NextResponse.json({ conversations, total, hasMore: offset + conversations.length < total });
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

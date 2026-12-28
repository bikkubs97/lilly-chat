import mongoose from "mongoose";
import connectToDatabase from "@/lib/mongodb";
import { getEmbedding } from "@/lib/embeddings";
import Journal from "@/models/journal";
import User from "@/models/user";

export interface StoredJournal {
  _id: mongoose.Types.ObjectId;
  title?: string;
  content?: string;
  embedding?: number[];
  createdAt?: Date;
}

function createdTime(entry: StoredJournal) {
  return new Date(entry.createdAt || 0).getTime();
}

// Entries written before journals had their own collection are still embedded in the
// user document until scripts/migrate-journals.mjs has moved them.
async function getLegacyJournals(userId: string, includeEmbeddings: boolean) {
  const user = await User.collection.findOne(
    { _id: new mongoose.Types.ObjectId(userId) },
    {
      projection: {
        "journals._id": 1,
        "journals.title": 1,
        "journals.content": 1,
        "journals.createdAt": 1,
        ...(includeEmbeddings ? { "journals.embedding": 1 } : {}),
      },
    }
  );
  if (!user) throw new Error("User not found");
  return (user.journals || []) as StoredJournal[];
}

/** Returns the user's entries, newest first. */
export async function getJournals(
  userId: string,
  { includeEmbeddings = false, limit }: { includeEmbeddings?: boolean; limit?: number } = {}
) {
  await connectToDatabase();
  const query = Journal.find({ userId }).sort({ createdAt: -1 });
  if (includeEmbeddings) query.select("+embedding");
  if (limit) query.limit(limit);

  const [current, legacy] = await Promise.all([
    query.lean() as unknown as Promise<StoredJournal[]>,
    getLegacyJournals(userId, includeEmbeddings),
  ]);

  // Migrated entries keep their _id, so a copy still in the user document is skipped.
  const currentIds = new Set(current.map((entry) => String(entry._id)));
  const merged = [...current, ...legacy.filter((entry) => !currentIds.has(String(entry._id)))]
    .sort((first, second) => createdTime(second) - createdTime(first));
  return limit ? merged.slice(0, limit) : merged;
}

export async function getJournalById(userId: string, id: string) {
  if (!mongoose.isValidObjectId(id)) return null;
  await connectToDatabase();
  const entry = await Journal.findOne({ _id: id, userId }).lean() as unknown as StoredJournal | null;
  if (entry) return entry;
  const legacy = await getLegacyJournals(userId, false);
  return legacy.find((item) => String(item._id) === id) || null;
}

export async function saveJournalEntry(userId: string, title: string, content: string) {
  const cleanTitle = title.trim();
  const cleanContent = content.trim();
  if (!cleanTitle || cleanTitle.length > 100 || !cleanContent || cleanContent.length > 12000) {
    throw new Error("A title of up to 100 characters and an entry of up to 12,000 characters are required.");
  }

  await connectToDatabase();
  if (!(await User.exists({ _id: userId }))) throw new Error("User not found");

  const embedding = await getEmbedding(`${cleanTitle}\n\n${cleanContent}`);
  const entry = await Journal.create({ userId, title: cleanTitle, content: cleanContent, embedding });

  const savedEntry = entry.toObject();
  delete savedEntry.embedding;
  return savedEntry;
}

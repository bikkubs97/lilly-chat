import connectToDatabase from "@/lib/mongodb";
import { getEmbedding } from "@/lib/embeddings";
import User from "@/models/user";

export async function saveJournalEntry(userId: string, title: string, content: string) {
  const cleanTitle = title.trim();
  const cleanContent = content.trim();
  if (!cleanTitle || cleanTitle.length > 100 || !cleanContent || cleanContent.length > 12000) {
    throw new Error("A title of up to 100 characters and an entry of up to 12,000 characters are required.");
  }

  await connectToDatabase();
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");

  const embedding = await getEmbedding(`${cleanTitle}\n\n${cleanContent}`);
  user.journals = [...(user.journals || []), {
    title: cleanTitle,
    content: cleanContent,
    embedding,
    createdAt: new Date(),
  }];
  await user.save();

  const savedEntry = user.journals[user.journals.length - 1].toObject();
  delete savedEntry.embedding;
  return savedEntry;
}

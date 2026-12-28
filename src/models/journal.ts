import { Schema, models, model } from "mongoose";

const journalSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true, maxlength: 100 },
  content: { type: String, required: true, maxlength: 12000 },
  embedding: { type: [Number], select: false },
  createdAt: { type: Date, default: Date.now },
});

journalSchema.index({ userId: 1, createdAt: -1 });

const Journal = models.Journal || model("Journal", journalSchema);
export default Journal;

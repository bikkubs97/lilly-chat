import { Schema, models, model } from "mongoose";

// Legacy: new entries go to the journals collection (see models/journal.ts).
const journalSchema = new Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  embedding: { type: [Number], select: false },
  createdAt: { type: Date, default: Date.now },
});

const moodEntrySchema = new Schema({
  date: { type: Date, default: Date.now },
  mood: { type: String, required: true },
  emotion: { type: String, required: true },
  note: { type: String },
});

const userSchema = new Schema({
  nickname: { type: String },
  comfortNote: { type: String, default: "", maxlength: 1200 },
  comfortNoteUse: { type: String, enum: ["when-helpful", "only-when-asked"], default: "when-helpful" },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  emailVerified: { type: Boolean, default: false },
  emailVerifiedAt: { type: Date },
  emailVerificationToken: { type: String, select: false },
  emailVerificationExpires: { type: Date, select: false },
  resetPasswordToken: { type: String, select: false },
  resetPasswordExpires: { type: Date, select: false },
  journals: { type: [journalSchema], default: undefined, select: false },
  moodboard: { type: [moodEntrySchema], default: [] },
});

// Check if the model already exists, otherwise create it
const User = models.User || model("User", userSchema);

export default User;

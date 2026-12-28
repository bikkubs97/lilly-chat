import { Schema, models, model } from "mongoose";

const rateLimitSchema = new Schema({
  _id: { type: String, required: true },
  count: { type: Number, required: true },
  resetAt: { type: Date, required: true },
});

// MongoDB removes each counter once its window has ended.
rateLimitSchema.index({ resetAt: 1 }, { expireAfterSeconds: 0 });

const RateLimit = models.RateLimit || model("RateLimit", rateLimitSchema);
export default RateLimit;

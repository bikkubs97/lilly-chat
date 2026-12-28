import crypto from "crypto";
import { NextRequest } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import RateLimit from "@/models/rate-limit";

type RateLimitResult = { allowed: boolean; remaining: number; resetAt: number };
type StoredCounter = { _id: string; count: number; resetAt: Date };

const STORE_TIMEOUT_MS = 2000;
const FALLBACK_BUCKETS = new Map<string, { count: number; resetAt: number }>();

export function getRequestIdentifier(req: NextRequest) {
  const forwardedFor = req.headers.get("x-forwarded-for") || "";
  const realIp = req.headers.get("x-real-ip") || "";
  const candidate = forwardedFor.split(",")[0]?.trim() || realIp.trim() || "unknown";

  return candidate || "unknown";
}

function toResult(count: number, resetAt: number, limit: number): RateLimitResult {
  return { allowed: count <= limit, remaining: Math.max(0, limit - count), resetAt };
}

// Keys can contain IP addresses, so only a keyed hash is stored.
function hashKey(key: string) {
  return crypto.createHmac("sha256", process.env.JWT_SECRET || "lilly-rate-limit").update(key).digest("hex");
}

async function incrementSharedCounter(key: string, windowMs: number) {
  await connectToDatabase();
  const id = hashKey(key);
  const now = new Date();
  const windowIsOpen = { $gt: ["$resetAt", now] };

  const increment = () => RateLimit.collection.findOneAndUpdate(
    { _id: id as never },
    [{
      $set: {
        count: { $cond: [windowIsOpen, { $add: ["$count", 1] }, 1] },
        resetAt: { $cond: [windowIsOpen, "$resetAt", new Date(now.getTime() + windowMs)] },
      },
    }],
    { upsert: true, returnDocument: "after" }
  );

  let counter;
  try {
    counter = await increment();
  } catch (error) {
    // Two first requests can race to insert the same key; the loser retries as an update.
    if ((error as { code?: number }).code !== 11000) throw error;
    counter = await increment();
  }
  if (!counter) throw new Error("Rate limit counter was not returned");

  const { count, resetAt } = counter as unknown as StoredCounter;
  return { count, resetAt: resetAt.getTime() };
}

function incrementLocalCounter(key: string, windowMs: number) {
  const now = Date.now();
  const current = FALLBACK_BUCKETS.get(key);
  if (current && current.resetAt > now) {
    current.count += 1;
    return current;
  }

  for (const [storedKey, bucket] of FALLBACK_BUCKETS) {
    if (bucket.resetAt <= now) FALLBACK_BUCKETS.delete(storedKey);
  }
  const created = { count: 1, resetAt: now + windowMs };
  FALLBACK_BUCKETS.set(key, created);
  return created;
}

/**
 * Counts requests in MongoDB so limits survive restarts and are shared by every
 * server instance. If MongoDB is slow or down, this instance counts in memory instead.
 */
export async function checkRateLimit(key: string, limit: number, windowMs: number): Promise<RateLimitResult> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const counter = await Promise.race([
      incrementSharedCounter(key, windowMs),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("Rate limit store timed out")), STORE_TIMEOUT_MS);
      }),
    ]);
    return toResult(counter.count, counter.resetAt, limit);
  } catch (error) {
    console.error("Shared rate limit unavailable; counting in memory.", error);
    const counter = incrementLocalCounter(key, windowMs);
    return toResult(counter.count, counter.resetAt, limit);
  } finally {
    clearTimeout(timer);
  }
}

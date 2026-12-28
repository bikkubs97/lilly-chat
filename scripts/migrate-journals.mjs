// Moves journal entries out of user documents and into the journals collection.
//
//   npm run migrate:journals                       report only, changes nothing
//   npm run migrate:journals -- --apply            copy entries, keep the originals
//   npm run migrate:journals -- --remove-legacy    delete originals that have a matching copy
//
// Take a database backup before --remove-legacy: older versions of the app
// can only read the originals.
import { isDeepStrictEqual } from "node:util";
import { MongoClient } from "mongodb";

const apply = process.argv.includes("--apply");
const removeLegacy = process.argv.includes("--remove-legacy");
const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) throw new Error("MONGODB_URI must be configured before migrating journals.");

const client = new MongoClient(mongoUri);
const totals = { users: 0, entries: 0, copied: 0, cleared: 0, skippedUsers: 0 };

try {
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || "lilly_db");
  const users = db.collection("users");
  const journals = db.collection("journals");

  const cursor = users.find({ "journals.0": { $exists: true } }, { projection: { journals: 1 } });
  for await (const user of cursor) {
    totals.users += 1;
    totals.entries += user.journals.length;

    if (user.journals.some((entry) => !entry._id)) {
      totals.skippedUsers += 1;
      console.warn(`Skipped user ${user._id}: an entry has no _id.`);
      continue;
    }

    if (apply) {
      const result = await journals.bulkWrite(user.journals.map(({ _id, ...entry }) => ({
        updateOne: { filter: { _id }, update: { $setOnInsert: { ...entry, userId: user._id } }, upsert: true },
      })));
      totals.copied += result.upsertedCount;
    }

    if (removeLegacy) {
      const ids = user.journals.map((entry) => entry._id);
      const copies = new Map(
        (await journals.find({ _id: { $in: ids }, userId: user._id }).toArray())
          .map((copy) => [String(copy._id), copy])
      );
      const verified = user.journals.every((entry) => {
        const copy = copies.get(String(entry._id));
        return copy && copy.title === entry.title && copy.content === entry.content
          && isDeepStrictEqual(copy.createdAt, entry.createdAt);
      });
      // $size leaves the user alone if an old app version added an entry meanwhile.
      const result = verified
        ? await users.updateOne({ _id: user._id, journals: { $size: ids.length } }, { $unset: { journals: "" } })
        : { modifiedCount: 0 };
      if (result.modifiedCount) totals.cleared += 1;
      else {
        totals.skippedUsers += 1;
        console.warn(`Kept originals for user ${user._id}: not every entry has a matching copy.`);
      }
    }
  }

  console.log(totals);
  if (!apply && !removeLegacy) console.log("Report only. Run again with --apply to copy these entries.");
} finally {
  await client.close();
}

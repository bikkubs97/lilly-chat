import assert from "node:assert/strict";
import test from "node:test";
import { isExplicitJournalSaveIntent } from "../src/lib/journal-intent.ts";

const saves = [
  "Save this",
  "yes, save it please",
  "Can you save that to my journal?",
  "Add this to my journal",
  "write that down in my diary",
  "Please save my journal entry",
  "save the draft",
  "Don't forget to save this to my journal",
];
const conversation = [
  "I'm trying to keep it together",
  "I can't write it off that easily",
  "I want to save this relationship",
  "That will add to the stress and it hurts",
  "I need to record this song by Friday",
  "Please don't save this",
  "Don\u2019t save it to my journal",
  "What did I say in my journal about work?",
];

for (const text of saves) test(`save: ${text}`, () => assert.equal(isExplicitJournalSaveIntent(text), true));
for (const text of conversation) test(`not a save: ${text}`, () => assert.equal(isExplicitJournalSaveIntent(text), false));

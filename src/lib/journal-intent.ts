const NEGATED_SAVE = /\b(?:don't|do not|never|cannot|can't|won't|wouldn't|didn't|shouldn't)\b.{0,40}\b(?:save|store|record|add|keep|write)\b/;

// "save this", "store it", "save my journal entry", but not "save this relationship".
const DIRECT_SAVE = /\b(?:save|store|record)\s+(?:this|that|it|(?:(?:this|that|the|my|a)\s+)?(?:journal|diary|draft|entry|reflection)(?:\s+entry)?)(?=\s*(?:$|[.,!?;]|(?:please|now|for me|to|in|as|and|too|also)\b))/;

// "add this to my journal", "write that down in my diary".
const INTO_JOURNAL = /\b(?:save|store|record|add|put|log|keep|write)\b.{0,80}\b(?:to|in|into|as)\s+(?:my|the|a)\s+(?:\w+\s+)?(?:journal|diary)\b/;

/**
 * Decides whether the save tool may be offered for this message. The model still
 * chooses whether to call it, so this only needs to rule out ordinary conversation
 * such as "I'm trying to keep it together".
 */
export function isExplicitJournalSaveIntent(text: string) {
  const normalized = text
    .trim()
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\s+/g, " ")
    .replace(/\b(?:don't|do not|never) forget to\b/g, "");
  if (NEGATED_SAVE.test(normalized)) return false;
  return DIRECT_SAVE.test(normalized) || INTO_JOURNAL.test(normalized);
}

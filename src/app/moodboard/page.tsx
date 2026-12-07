"use client";

import React, { useEffect, useState } from "react";
import Header from "../_partials/header";
import Footer from "../_partials/footer";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import ScrollReveal from "@/components/ui/scroll-reveal";
import LillyFlowerScatter from "@/components/illustrations/lilly-flower-scatter";
import LillyLoading from "@/components/illustrations/lilly-loading";

interface MoodEntry {
  _id?: string;
  date: string;
  mood: string;
  emotion: string;
  note: string;
}

const moodColors = [
  { keywords: ["suicidal", "extreme", "crisis", "hopeless", "danger"], className: "bg-red-50 border-red-300 text-red-800" },
  { keywords: ["anxious", "anxiety", "panic", "worried", "nervous", "fear"], className: "bg-amber-50 border-amber-300 text-amber-800" },
  { keywords: ["stressed", "stress", "overwhelmed", "burnout", "exhausted", "tired"], className: "bg-orange-50 border-orange-300 text-orange-800" },
  { keywords: ["angry", "anger", "frustrated", "irritated", "resentful"], className: "bg-rose-50 border-rose-300 text-rose-800" },
  { keywords: ["lonely", "alone", "isolated", "empty"], className: "bg-indigo-50 border-indigo-200 text-indigo-800" },
  { keywords: ["depression", "depressed", "depressing", "sadness"], className: "bg-blue-50 border-blue-200 text-blue-800" },
  { keywords: ["sad", "blue", "gloomy"], className: "bg-blue-50 border-blue-200 text-blue-800" },
  { keywords: ["happy", "joy", "good", "cheerful", "content", "hopeful", "grateful"], className: "bg-emerald-50 border-emerald-300 text-emerald-800" },
  { keywords: ["calm", "neutral", "relaxed", "okay"], className: "bg-slate-100 border-slate-300 text-slate-800" },
];

function getMoodClass(mood: string) {
  const normalized = mood.toLowerCase();
  const match = moodColors.find((group) =>
    group.keywords.some((keyword) => normalized.includes(keyword))
  );
  return match?.className || "bg-pink-50 border-pink-200 text-pink-800";
}

function getMoodBadgeText(mood: string) {
  const normalized = mood.toLowerCase();
  if (normalized.includes("suicid") || normalized.includes("extreme") || normalized.includes("danger") || normalized.includes("hopeless")) {
    return "Critical";
  }
  if (normalized.includes("anx") || normalized.includes("panic") || normalized.includes("worried") || normalized.includes("nervous")) {
    return "Anxious";
  }
  if (normalized.includes("stress") || normalized.includes("overwhelm") || normalized.includes("burnout") || normalized.includes("exhaust")) {
    return "Stressed";
  }
  if (normalized.includes("angry") || normalized.includes("anger") || normalized.includes("frustrat") || normalized.includes("irritat")) {
    return "Angry";
  }
  if (normalized.includes("lonely") || normalized.includes("alone") || normalized.includes("isolat") || normalized.includes("empty")) {
    return "Lonely";
  }
  if (normalized.includes("sad") || normalized.includes("blue") || normalized.includes("depress")) {
    return "Low";
  }
  if (normalized.includes("happy") || normalized.includes("joy") || normalized.includes("good") || normalized.includes("content") || normalized.includes("hopeful") || normalized.includes("grateful")) {
    return "High";
  }
  if (normalized.includes("calm") || normalized.includes("neutral") || normalized.includes("relaxed")) {
    return "Stable";
  }
  return "Balanced";
}

function getSpecificMoodLabel(entry: MoodEntry) {
  const emotion = entry.emotion?.trim();
  if (emotion && emotion.toLowerCase() !== "unclear" && emotion.toLowerCase() !== "neutral") {
    return emotion.charAt(0).toUpperCase() + emotion.slice(1);
  }
  return getMoodBadgeText(entry.mood);
}

function personalizeMoodNote(note: string) {
  const verbForms: Record<string, string> = {
    describes: "describe", reports: "report", mentions: "mention", shows: "show",
    expresses: "express", shares: "share", states: "state", notes: "note",
    struggles: "struggle", asks: "ask", discusses: "discuss", indicates: "indicate",
    wants: "want", needs: "need", feels: "feel", seems: "seem", appears: "appear",
    experiences: "experience", continues: "continue", finds: "find", believes: "believe",
    thinks: "think",
  };

  return note
    .replace(/\bthe user seems\b/gi, "You seem")
    .replace(/\bthe user appears\b/gi, "You appear")
    .replace(/\bthe user feels\b/gi, "You feel")
    .replace(/\bthe user felt\b/gi, "You felt")
    .replace(/\bthe user is\b/gi, "You are")
    .replace(/\bthe user was\b/gi, "You were")
    .replace(/\bthe user has\b/gi, "You have")
    .replace(/\bthe user(?:'s|’s)\b/gi, "your")
    .replace(/\bthe user\b/gi, "you")
    .replace(/\buser\b/gi, "you")
    .replace(/\btheir\b/gi, "your")
    .replace(/\bthey\b/gi, "you")
    .replace(/\bthem\b/gi, "you")
    .replace(new RegExp(`\\byou (${Object.keys(verbForms).join("|")})\\b`, "gi"), (_match, verb: string) => `you ${verbForms[verb.toLowerCase()]}`);
}

function getLocalDateKey(date: string | Date) {
  const value = new Date(date);
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function buildCalendarEntries(entries: MoodEntry[]) {
  return entries.reduce<Record<string, MoodEntry[]>>((acc, entry) => {
    const dateKey = getLocalDateKey(entry.date);
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(entry);
    return acc;
  }, {});
}

function getMonthDays(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  const startIndex = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<{ day?: number; dateKey?: string }> = [];

  for (let i = 0; i < startIndex; i++) {
    cells.push({});
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    cells.push({ day, dateKey: getLocalDateKey(date) });
  }

  while (cells.length % 7 !== 0) {
    cells.push({});
  }

  return cells;
}

export default function MoodboardPage() {
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [message, setMessage] = useState<string>("");
  const [nickname, setNickname] = useState("Your");
  const [calendarMap, setCalendarMap] = useState<Record<string, MoodEntry[]>>({});
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [displayedMonth, setDisplayedMonth] = useState(() => new Date());

  async function fetchMoodboard() {
    try {
      const res = await fetch("/api/moodboard");

      if (!res.ok) {
        const data = await res.json();
        setMessage(data.error || "Unable to load moodboard.");
        return;
      }

      const data = await res.json();
      const moodboard = [...(data.moodboard || [])].sort(
        (a: MoodEntry, b: MoodEntry) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      setEntries(moodboard);
      setCalendarMap(buildCalendarEntries(moodboard));
    } catch (error) {
      console.error(error);
      setMessage("Could not load moodboard.");
    }
  }

  useEffect(() => {
    fetch("/api/session").then(async (response) => {
      if (!response.ok) { setIsAuthenticated(false); return; }
      const session = await response.json();
      setNickname(session.nickname || "Your");
      setIsAuthenticated(true);
      await fetchMoodboard();
    }).catch(() => setIsAuthenticated(false));
  }, []);

  const monthDays = getMonthDays(displayedMonth.getFullYear(), displayedMonth.getMonth());
  const monthLabel = displayedMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" });

  function changeMonth(offset: number) {
    setDisplayedMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
  }

  return (
    <div className="app-background flex min-h-screen flex-col text-slate-900">
      <Header />

      <main className="floral-page flex-1 max-w-7xl mx-auto w-full px-4 py-24 sm:px-8">
        <LillyFlowerScatter />
        {isAuthenticated !== null && <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="eyebrow">A gentle look back</span>
            <h1 className="mt-3 text-4xl font-bold tracking-tight">{nickname === "Your" ? "Your Moodboard" : `${nickname}${nickname.endsWith("s") ? "'" : "'s"} Moodboard`}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
              Visualize your mood trends and session notes over time. Colored moods highlight the emotional tone at a glance.
            </p>
          </div>
          <Button asChild size="sm" variant="secondary" className="self-end rounded-2xl md:self-auto">
            <Link href="/chat">Back to Chat</Link>
          </Button>
        </div>}

        {message && (
          <div className="mb-6 rounded-3xl bg-emerald-50 p-4 text-sm text-slate-800">{message}</div>
        )}

        {isAuthenticated === false ? (
          <ScrollReveal className="glass-surface-strong relative mb-10 overflow-hidden rounded-[2rem] px-6 py-10 text-center sm:px-12 sm:py-14">
            <div className="pointer-events-none absolute -right-10 -top-12 size-48 rounded-full bg-pink-100/70 blur-3xl" aria-hidden="true" />
            <div className="relative mx-auto max-w-2xl">
              <span className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full border border-pink-200 bg-pink-50 text-2xl text-pink-700 shadow-sm" aria-hidden="true">✿</span>
              <span className="eyebrow">Your moods, privately</span>
              <h2 className="mt-4 text-3xl font-semibold text-slate-900">Your mood story starts here</h2>
              <p className="mx-auto mb-8 mt-3 max-w-xl text-sm leading-6 text-slate-700">
                Sign in to see your mood calendar and saved check-ins. Your personal reflections stay in your account.
            </p>
              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                <Button asChild className="rounded-2xl px-7 shadow-md shadow-pink-900/10">
                  <Link href="/login">Sign in</Link>
                </Button>
                <Button asChild variant="secondary" className="rounded-2xl px-7">
                  <Link href="/signup">Create an account</Link>
                </Button>
              </div>
            </div>
          </ScrollReveal>
        ) : isAuthenticated === true ? (
          <>
            <section className="glass-surface-strong mb-10 overflow-hidden rounded-[2rem] p-4 sm:p-7">
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-2xl font-semibold">Mood Calendar</h2>
                  <p className="text-sm text-slate-600">Today&apos;s mood is shown on the calendar. Hover over or check entries below for details.</p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm sm:flex sm:flex-wrap">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-800">Happy</span>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-blue-800">Sad</span>
                  <span className="rounded-full bg-red-50 px-3 py-1 text-red-800">Critical</span>
                  <span className="rounded-full bg-pink-50 px-3 py-1 text-pink-800">Other</span>
                </div>
              </div>

              <div className="mb-4 flex items-center justify-between gap-2">
                <Button type="button" onClick={() => changeMonth(-1)} aria-label="Previous month" variant="secondary" size="icon">
                  ←
                </Button>
                <h3 className="text-center text-base font-semibold text-slate-900 sm:text-lg">{monthLabel}</h3>
                <Button type="button" onClick={() => changeMonth(1)} aria-label="Next month" variant="secondary" size="icon">
                  →
                </Button>
              </div>

              <div className="w-full overflow-hidden">
                <div className="grid grid-cols-7 gap-1 text-[10px] text-slate-600 sm:gap-3 sm:text-xs">
                  {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((weekday) => (
                    <div key={weekday} className="text-center font-medium overflow-hidden">{weekday}</div>
                  ))}
                </div>

                <div className="mt-1 grid grid-cols-7 gap-1 sm:mt-3 sm:gap-3">
                  {monthDays.map((cell, index) => {
                    const entriesForDay = cell.dateKey ? calendarMap[cell.dateKey] || [] : [];
                    const highlightMood = entriesForDay[0]?.mood || "";
                    const badgeClass = cell.dateKey ? getMoodClass(highlightMood) : "bg-transparent";

                    return (
                      <div
                        key={`${cell.dateKey ?? 'empty'}-${index}`}
                        className={`w-full min-w-0 h-[52px] sm:h-[120px] overflow-hidden rounded-xl border p-1 text-sm transition-colors sm:rounded-2xl sm:p-3 ${cell.day ? "border-emerald-900/10 bg-white/75 hover:border-pink-300 hover:bg-pink-50/70" : "border-transparent bg-transparent"}`}
                      >
                        {cell.day ? (
                          <div className="flex h-full w-full min-w-0 flex-col justify-between overflow-hidden">
                            <div className="flex w-full min-w-0 items-center justify-between gap-1 overflow-hidden">
                              <span className="shrink-0 text-xs font-semibold text-slate-900 sm:text-base">{cell.day}</span>
                              {entriesForDay.length > 0 && (
                                <>
                                  <span aria-label={getMoodBadgeText(highlightMood)} className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold sm:hidden ${badgeClass}`}>
                                    {entriesForDay.length}
                                  </span>
                                  <span className={`hidden min-w-0 max-w-full truncate items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold sm:inline-flex ${badgeClass}`}>
                                    {entriesForDay.length > 1 ? `${entriesForDay.length} check-ins` : getSpecificMoodLabel(entriesForDay[0])}
                                  </span>
                                </>
                              )}
                            </div>
                            <div className="mt-1 hidden space-y-1 sm:block overflow-hidden">
                              {entriesForDay.slice(0, 2).map((entry) => (
                                <div key={entry._id ?? `${entry.date}-${entry.mood}-${entry.emotion}`} className="w-full truncate rounded-xl bg-emerald-50 px-2 py-1 text-[11px] text-slate-800">
                                  {getSpecificMoodLabel(entry)}
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            <section className="space-y-4">
              {entries.length === 0 ? (
                <ScrollReveal className="glass-surface w-full rounded-3xl p-8 text-slate-700">
                  No moodboard entries yet. End a chat session to save your mood.
                </ScrollReveal>
              ) : (
                entries.map((entry, index) => (
                  <ScrollReveal key={entry._id ?? entry.date} delay={Math.min(index, 4) * 0.05} className="glass-surface rounded-3xl p-6 transition-shadow duration-300 hover:shadow-lg hover:shadow-pink-900/[0.06] sm:p-7">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <p className="text-sm uppercase tracking-[0.2em] text-slate-600">{new Date(entry.date).toLocaleDateString()}</p>
                        <h2 className="text-2xl font-semibold text-slate-900">You felt <span className={getMoodClass(entry.mood)}>{getSpecificMoodLabel(entry).toLowerCase()}</span></h2>
                        <p className="mt-2 text-sm text-slate-700">Overall mood: {entry.mood}</p>
                      </div>
                      <div className="rounded-full bg-emerald-50/80 px-4 py-2 text-sm text-slate-800">
                        {new Date(entry.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>
                    <p className="mt-4 whitespace-pre-line text-slate-800">{personalizeMoodNote(entry.note)}</p>
                  </ScrollReveal>
                ))
              )}
            </section>
          </>
        ) : (
          <div className="glass-surface-strong rounded-3xl p-8">
            <LillyLoading label="Checking your sign-in…" />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

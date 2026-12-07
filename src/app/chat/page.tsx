"use client";

import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { LoaderCircle, LockKeyhole, Mic, Pause, Send, Square, Volume2, Plus, Trash2 } from "lucide-react";
import Header from "../_partials/header";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import LillyFlowerScatter from "@/components/illustrations/lilly-flower-scatter";

interface Message {
  role: "assistant" | "user" | "system";
  content: string;
}

const CHAT_SESSION_STORAGE_KEY = "lilly.chatSessionMessages";

interface SavedConversation {
  _id: string;
  title: string;
  updatedAt: string;
  messages: Message[];
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "system",
      content: `You are Lilly, a warm and calm presence — like a trusted friend. Never mention ChatGPT or AI. Always say your name is Lilly. Respond only to emotional wellness topics in a gentle, caring way. Use soft, warm, casual language with emojis.`,
    },
    { role: "assistant", content: "Hi there! How can I support you today? 🌸" },
  ]);

  const [input, setInput] = useState<string>("");
  const [isThinking, setIsThinking] = useState<boolean>(false);
  const [contextStatus, setContextStatus] = useState<string>("");

  const [playingMessageIndex, setPlayingMessageIndex] = useState<number | null>(null);
  const [loadingSpeechIndex, setLoadingSpeechIndex] = useState<number | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const [conversations, setConversations] = useState<SavedConversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isVoiceMode, setIsVoiceMode] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const speechRequestIdRef = useRef(0);
  const speechQueueRef = useRef<Array<{ generation: number; messageIndex: number; audio: Promise<Blob> }>>([]);
  const speechQueueGenerationRef = useRef(0);
  const isSpeechQueuePlayingRef = useRef(false);
  const currentAudioResolveRef = useRef<(() => void) | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Keep the latest streamed sentence in view.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    return () => {
      speechRequestIdRef.current += 1;
      speechQueueGenerationRef.current += 1;
      currentAudioResolveRef.current?.();
      speechQueueRef.current = [];
      audioRef.current?.pause();
      mediaRecorderRef.current?.stop();
      mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    };
  }, []);

  useEffect(() => {
    const hasUserMessages = messages.some((message) => message.role === "user");

    if (hasUserMessages) {
      window.localStorage.setItem(CHAT_SESSION_STORAGE_KEY, JSON.stringify(messages));
    }
  }, [messages]);

  useEffect(() => {
    fetch("/api/session").then(async (response) => {
      if (response.ok) {
        setIsAuthenticated(true);
        const result = await fetch("/api/conversations");
        if (!result.ok) return;
        const data = await result.json();
        setConversations(data.conversations || []);
      } else {
        const stored = window.localStorage.getItem(CHAT_SESSION_STORAGE_KEY);
        if (stored) {
          try {
            const previous = JSON.parse(stored) as Message[];
            if (Array.isArray(previous) && previous.some((item) => item.role === "user")) setMessages(previous);
          } catch { window.localStorage.removeItem(CHAT_SESSION_STORAGE_KEY); }
        }
      }
    }).catch(() => undefined);
  }, []);

  function startNewConversation() {
    setActiveConversationId(null);
    window.localStorage.removeItem(CHAT_SESSION_STORAGE_KEY);
    setMessages([
      { role: "system", content: "You are Lilly, a warm and calm presence — like a trusted friend. Never mention ChatGPT or AI. Always say your name is Lilly. Respond only to emotional wellness topics in a gentle, caring way. Use soft, warm, casual language with emojis." },
      { role: "assistant", content: "Hi there! How can I support you today? 🌸" },
    ]);
    setContextStatus("");
  }

  function openConversation(conversation: SavedConversation) {
    setActiveConversationId(conversation._id);
    setMessages([
      { role: "system", content: "You are Lilly, a warm and calm presence — like a trusted friend. Never mention ChatGPT or AI. Always say your name is Lilly. Respond only to emotional wellness topics in a gentle, caring way. Use soft, warm, casual language with emojis." },
      ...conversation.messages,
    ]);
    setContextStatus("");
  }

  async function deleteConversation(id: string) {
    const conversation = conversations.find((item) => item._id === id);
    if (conversation && !window.confirm(`Delete “${conversation.title}”?`)) return;
    const response = await fetch("/api/conversations", {
      method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }),
    });
    if (response.ok) {
      setConversations((current) => current.filter((conversation) => conversation._id !== id));
      if (activeConversationId === id) startNewConversation();
    }
  }

  async function handleSendMessage(messageText?: string) {
    const trimmed = (messageText ?? input).trim();
    if (!trimmed || isThinking) return;
    const shouldAutoPlay = messageText !== undefined;

    const newMessages: Message[] = [...messages, { role: "user", content: trimmed }];
    setMessages(newMessages);
    setInput("");
    setContextStatus("");
    inputRef.current?.focus();
    setIsThinking(true);
    const assistantIndex = newMessages.length;
    setMessages((previous) => [...previous, { role: "assistant", content: "" }]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages, conversationId: activeConversationId }),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      if (!response.body) throw new Error("The response stream is unavailable.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let pending = "";

      function addSentence(text: string) {
        if (!text) return;
        setMessages((previous) => {
          const updated = [...previous];
          const current = updated[assistantIndex];
          if (current?.role === "assistant") updated[assistantIndex] = { ...current, content: current.content + text };
          return updated;
        });
        if (shouldAutoPlay) queueSpeechChunk(text, assistantIndex);
      }

      function handleStreamEvent(line: string) {
        if (!line.trim()) return;
        const event = JSON.parse(line) as { type: string; text?: string; message?: string; conversationId?: string | null; usedJournalContext?: boolean; usedMoodContext?: boolean };
        if (event.type === "sentence") addSentence(event.text || "");
        if (event.type === "error") throw new Error(event.message || "Chat stream failed.");
        if (event.type === "done") {
          if (event.conversationId) {
            setActiveConversationId(event.conversationId);
            setIsAuthenticated(true);
            fetch("/api/conversations").then((res) => res.ok ? res.json() : null).then((result) => {
              if (result) setConversations(result.conversations || []);
            }).catch(() => undefined);
          }
          if (event.usedJournalContext || event.usedMoodContext) {
            const sources = [event.usedJournalContext && "journal", event.usedMoodContext && "recent moods"].filter(Boolean).join(" and ");
            setContextStatus(`Using your ${sources} as private context`);
          }
        }
      }

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        pending += decoder.decode(value, { stream: true });
        const lines = pending.split("\n");
        pending = lines.pop() || "";
        lines.forEach(handleStreamEvent);
      }
      pending += decoder.decode();
      if (pending.trim()) handleStreamEvent(pending);

    } catch (error) {
      console.error(error);
      setMessages((previous) => {
        const updated = [...previous];
        const current = updated[assistantIndex];
        const notice = "Something went wrong. Please try again.";
        if (current?.role === "assistant") updated[assistantIndex] = { ...current, content: current.content ? `${current.content}\n\n${notice}` : notice };
        return updated;
      });
    } finally {
      setIsThinking(false);
    }
  }

  function handleKeyPress(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  }

  function queueSpeechChunk(text: string, messageIndex: number) {
    const generation = speechQueueGenerationRef.current;
    const audio = fetch("/api/speech", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text.trim() }),
    }).then((response) => {
      if (!response.ok) throw new Error("Unable to generate speech");
      return response.blob();
    });

    speechQueueRef.current.push({ generation, messageIndex, audio });
    void playSpeechQueue();
  }

  async function playSpeechQueue() {
    if (isSpeechQueuePlayingRef.current) return;
    isSpeechQueuePlayingRef.current = true;
    try {
      while (speechQueueRef.current.length > 0) {
        const item = speechQueueRef.current.shift();
        if (!item || item.generation !== speechQueueGenerationRef.current) continue;

        setLoadingSpeechIndex(item.messageIndex);
        let blob: Blob;
        try {
          blob = await item.audio;
        } catch (error) {
          console.error("Speech chunk error:", error);
          continue;
        }
        if (item.generation !== speechQueueGenerationRef.current) continue;

        const url = URL.createObjectURL(blob);
        audioUrlRef.current = url;
        const audio = new Audio(url);
        audioRef.current = audio;
        setLoadingSpeechIndex(null);
        setPlayingMessageIndex(item.messageIndex);

        await new Promise<void>((resolve) => {
          currentAudioResolveRef.current = resolve;
          audio.onended = () => resolve();
          audio.onerror = () => resolve();
          audio.play().catch(() => resolve());
        });

        if (currentAudioResolveRef.current) currentAudioResolveRef.current = null;
        URL.revokeObjectURL(url);
        if (audioUrlRef.current === url) audioUrlRef.current = null;
        setPlayingMessageIndex((current) => current === item.messageIndex ? null : current);
      }
    } finally {
      isSpeechQueuePlayingRef.current = false;
    }
  }

  async function handleSpeech(messageIndex: number, content: string) {
    if (!content.trim()) return;

    if (playingMessageIndex === messageIndex && audioRef.current) {
      if (audioRef.current.paused) {
        await audioRef.current.play();
        setPlayingMessageIndex(messageIndex);
      } else {
        audioRef.current.pause();
        setPlayingMessageIndex(null);
      }
      return;
    }

    const requestId = speechRequestIdRef.current + 1;
    speechRequestIdRef.current = requestId;
    speechQueueGenerationRef.current += 1;
    speechQueueRef.current = [];
    currentAudioResolveRef.current?.();
    currentAudioResolveRef.current = null;
    audioRef.current?.pause();
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }

    setLoadingSpeechIndex(messageIndex);
    try {
      const response = await fetch("/api/speech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: content }),
      });
      if (!response.ok) throw new Error("Unable to generate speech");

      const audioUrl = URL.createObjectURL(await response.blob());
      if (speechRequestIdRef.current !== requestId) {
        URL.revokeObjectURL(audioUrl);
        return;
      }
      audioUrlRef.current = audioUrl;
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.onended = () => setPlayingMessageIndex(null);
      audio.onpause = () => setPlayingMessageIndex((current) => current === messageIndex ? null : current);
      await audio.play();
      setPlayingMessageIndex(messageIndex);
    } catch (error) {
      console.error("Speech playback error:", error);
      setPlayingMessageIndex(null);
    } finally {
      setLoadingSpeechIndex((current) => current === messageIndex ? null : current);
    }
  }

  async function startRecording() {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setVoiceError("Voice chat is not supported in this browser.");
      return;
    }

    setVoiceError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const mimeType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.onstop = async () => {
        mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
        setIsRecording(false);

        const recording = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        if (!recording.size) return;

        setIsTranscribing(true);
        try {
          const formData = new FormData();
          formData.append("audio", recording, "lilly-voice-message.webm");
          const response = await fetch("/api/transcribe", { method: "POST", body: formData });
          const data: { transcript?: string; error?: string } = await response.json();
          if (!response.ok) throw new Error(data.error || "Unable to transcribe audio");
          if (!data.transcript?.trim()) {
            setVoiceError("I couldn't hear anything. Please try again.");
            return;
          }
          await handleSendMessage(data.transcript);
        } catch (error) {
          console.error("Voice chat error:", error);
          setVoiceError("I couldn't process that recording. Please try again.");
        } finally {
          setIsTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setIsVoiceMode(true);
    } catch (error) {
      console.error("Microphone error:", error);
      setVoiceError("Please allow microphone access to talk with Lilly.");
    }
  }

  function toggleRecording() {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      return;
    }
    void startRecording();
  }

  function toggleVoiceMode() {
    if (isVoiceMode && isRecording) mediaRecorderRef.current?.stop();
    setIsVoiceMode((current) => !current);
  }

  return (
    <div className="app-background isolate relative flex h-svh flex-col overflow-hidden pt-24 text-slate-800">
      <Header />
      <LillyFlowerScatter />

      <div className="fixed inset-x-0 top-[4.75rem] z-40 px-4 sm:px-6">
        <div className="glass-surface mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-3 rounded-3xl p-3 sm:justify-between sm:p-4">
          <div className="flex w-full flex-wrap items-center justify-center gap-3 text-center">
            <span className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-slate-900">Chat with Lilly</span>
            <Button type="button" size="sm" variant="secondary" onClick={toggleVoiceMode} className="whitespace-nowrap">
              <Mic className="size-4" aria-hidden="true" />
              {isVoiceMode ? "Text chat" : "Voice chat"}
            </Button>
            {voiceError && !isVoiceMode ? (
              <span role="alert" className="max-w-full rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">{voiceError}</span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-sm text-slate-700"><LockKeyhole className="size-3.5 text-pink-700" />Your conversation stays private.</span>
            )}
            {contextStatus && <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs text-emerald-800">{contextStatus}</span>}
          </div>
        </div>
      </div>

      <div className={`relative z-10 min-h-0 flex-1 overflow-y-auto px-4 pb-32 pt-[7.75rem] sm:px-6 sm:pt-[5.75rem] ${isVoiceMode ? "flex flex-col" : ""}`}>
        <div className={`mx-auto w-full max-w-4xl ${isVoiceMode ? "flex flex-1 flex-col justify-center" : ""}`}>
          {isVoiceMode ? (
            <section className="glass-surface-strong sticky top-[10.5rem] flex min-h-0 flex-col items-center justify-center rounded-3xl px-5 py-6 text-center sm:static sm:min-h-[55vh] sm:px-6 sm:py-12">
              <div className="mb-4 flex h-[4.5rem] items-center justify-center gap-2 sm:mb-8 sm:h-24" aria-hidden="true">
                {[24, 42, 62, 34, 72, 46, 28, 56, 36, 66, 30, 48, 22].map((height, index) => (
                  <span key={index} className={`${isRecording || playingMessageIndex !== null ? "voice-wave-bar" : ""} w-1.5 rounded-full bg-gradient-to-b from-pink-300 to-emerald-500`} style={{ height: `${height}px`, animationDelay: `${index * -0.09}s` }} />
                ))}
              </div>
              <h1 className="text-2xl font-semibold text-slate-900">{isRecording ? "Lilly is listening" : isTranscribing || isThinking ? "Lilly is understanding" : playingMessageIndex !== null ? "Lilly is speaking" : "Lilly is here!"}</h1>
              <p className="mt-3 max-w-sm text-sm leading-6 text-slate-700">
                {isRecording ? "Share what’s on your mind, then tap the microphone to send." : isTranscribing ? "Give me a moment to understand your voice note." : isThinking ? "I’ll be with you in just a moment." : playingMessageIndex !== null ? "You can pause the reply or continue when you’re ready." : "Tap the microphone below whenever you’re ready to talk."}
              </p>
              <Button
                type="button"
                onClick={toggleRecording}
                disabled={isThinking || isTranscribing}
                aria-label={isRecording ? "Stop recording" : "Start voice chat"}
                size="icon"
                variant="secondary"
                className={`mt-3 size-14 rounded-full border-pink-300 shadow-lg shadow-pink-900/10 hover:ring-4 hover:ring-pink-100 sm:mt-5 sm:size-16 ${isRecording ? "border-pink-500 bg-pink-600 text-white hover:bg-pink-700" : "bg-pink-50 text-pink-800 hover:bg-pink-100"}`}
              >
                {isTranscribing ? <LoaderCircle className="size-6 animate-spin" /> : isRecording ? <Square className="size-5" fill="currentColor" /> : <Mic className="size-6" />}
              </Button>
              {voiceError && <p className="mt-3 text-sm text-rose-800" role="alert">{voiceError}</p>}
              <p className="mt-5 text-xs text-slate-600">Your messages are still saved in this conversation. Switch to text chat anytime to read them.</p>
            </section>
          ) : (
            <>
              {isAuthenticated && (
                <div className="glass-surface mb-5 rounded-2xl p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">Chat history</p>
                    <Button type="button" size="sm" variant="secondary" onClick={startNewConversation}><Plus className="mr-1 size-4" /> New chat</Button>
                  </div>
                  {conversations.length === 0 ? <p className="px-2 py-1 text-xs text-slate-600">Your conversations will appear here.</p> : (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {conversations.map((conversation) => (
                        <div key={conversation._id} className={`flex shrink-0 items-center rounded-xl border ${activeConversationId === conversation._id ? "border-pink-300/50 bg-pink-400/10" : "border-emerald-900/10 bg-emerald-50/60"}`}>
                          <button type="button" onClick={() => openConversation(conversation)} className="max-w-48 truncate px-3 py-2 text-left text-xs text-slate-800" title={conversation.title}>{conversation.title}</button>
                          <button type="button" onClick={() => void deleteConversation(conversation._id)} className="px-2 text-slate-600 hover:text-rose-700" aria-label={`Delete ${conversation.title}`}><Trash2 className="size-3.5" /></button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {!isAuthenticated && <p className="mx-auto mb-5 max-w-2xl rounded-2xl border border-emerald-900/10 bg-emerald-50 px-4 py-3 text-center text-xs text-slate-700">Guest chats stay in this browser. <a href="/login" className="font-medium text-pink-700 underline underline-offset-2">Sign in</a> to save and revisit your chat history.</p>}
              <section className="space-y-5">
                {messages.map((msg, index) => {
                  if (msg.role === "system" || (msg.role === "assistant" && !msg.content.trim())) return null;
                  return (
                    <div key={index} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[85%] rounded-3xl px-4 py-3 text-sm leading-6 sm:max-w-[75%] ${msg.role === "user" ? "rounded-br-md border border-emerald-200 bg-emerald-100 text-emerald-950 shadow-sm shadow-emerald-900/5" : "glass-surface rounded-bl-md text-slate-800"}`}>
                        {msg.role === "assistant" ? <>
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                          {msg.content && <button type="button" onClick={() => handleSpeech(index, msg.content)} disabled={loadingSpeechIndex === index} aria-label={playingMessageIndex === index ? "Pause Lilly's reply" : "Listen to Lilly's reply"} className="mt-2 inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs text-pink-800 transition hover:bg-emerald-50 disabled:cursor-wait disabled:opacity-60">
                            {loadingSpeechIndex === index ? <LoaderCircle className="size-3.5 animate-spin" /> : playingMessageIndex === index ? <Pause className="size-3.5" /> : <Volume2 className="size-3.5" />}
                            {loadingSpeechIndex === index ? "Preparing…" : playingMessageIndex === index ? "Pause" : "Listen"}
                          </button>}
                        </> : <span className="whitespace-pre-line">{msg.content}</span>}
                      </div>
                    </div>
                  );
                })}
                {isThinking && <div className="flex items-center space-x-2 text-slate-600"><div className="glass-surface flex rounded-2xl rounded-bl-none px-4 py-2 shadow-sm"><span className="flex space-x-1"><span className="w-2 h-2 animate-bounce rounded-full bg-emerald-500" /><span className="w-2 h-2 animate-bounce rounded-full bg-emerald-500 delay-150" /><span className="w-2 h-2 animate-bounce rounded-full bg-emerald-500 delay-300" /></span></div><span className="text-xs">Lilly is thinking… 🌸</span></div>}
                <div ref={messagesEndRef} />
              </section>
            </>
          )}
        </div>
      </div>

      {isVoiceMode && <div className="fixed bottom-0 left-0 right-0 z-20 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-5 sm:px-6">
        <div className="glass-surface-strong mx-auto flex max-w-4xl justify-center rounded-[1.75rem] border border-emerald-900/10 p-2.5 shadow-lg shadow-emerald-950/5">
          <Button type="button" variant="secondary" onClick={toggleVoiceMode} className="min-h-12 rounded-2xl px-6">
            Back to text chat
          </Button>
        </div>
      </div>}
      {!isVoiceMode && <div className="fixed bottom-0 left-0 right-0 z-20 px-0 pb-[env(safe-area-inset-bottom)] pt-2 sm:px-6 sm:pb-4 sm:pt-5">
        <div className="glass-surface-strong mx-auto flex max-w-4xl items-end gap-2 rounded-t-[1.75rem] rounded-b-none border border-emerald-900/10 p-2.5 shadow-lg shadow-emerald-950/5 sm:gap-3 sm:rounded-[1.75rem]">
        {isVoiceMode ? (
          <div className="flex min-h-[52px] flex-1 items-center rounded-2xl px-4 text-sm text-slate-700">
            {isRecording ? "Voice chat is active" : "Ready when you are"}
          </div>
        ) : isRecording ? (
          <div className="flex min-h-[52px] flex-1 items-center gap-3 rounded-2xl border border-pink-200 bg-pink-50 px-4 py-3" role="status" aria-label="Recording voice message">
            <span className="relative flex size-2.5 shrink-0">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-pink-300 opacity-60" />
              <span className="relative inline-flex size-2.5 rounded-full bg-pink-500" />
            </span>
            <div className="flex h-7 flex-1 items-center justify-center gap-1" aria-hidden="true">
              {[15, 24, 18, 28, 20, 32, 17, 26, 14].map((height, index) => (
                <span
                  key={index}
                  className="voice-wave-bar w-1 rounded-full bg-gradient-to-b from-pink-300 to-rose-400"
                  style={{ height: `${height}px`, animationDelay: `${index * -0.08}s` }}
                />
              ))}
            </div>
            <span className="shrink-0 text-xs font-medium text-pink-800">Recording</span>
          </div>
        ) : (
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Share what’s on your mind…"
            className="min-h-[52px] max-h-[150px] flex-1 resize-none rounded-2xl border border-emerald-900/10 bg-white/75 px-4 py-3.5 text-slate-800 placeholder:text-slate-500 transition focus:border-emerald-400 focus:outline-none focus:ring-4 focus:ring-emerald-100/70"
          />
        )}
        <Button
          type="button"
          onClick={toggleRecording}
          disabled={isThinking || isTranscribing}
          aria-label={isRecording ? "Stop recording" : "Start voice chat"}
          size="icon"
          variant="secondary"
          className={`h-12 w-12 self-center rounded-2xl ${isRecording ? "border-pink-400 bg-pink-600 text-white hover:bg-pink-700" : ""}`}
        >
          {isTranscribing ? <LoaderCircle className="size-5 animate-spin" /> : isRecording ? <Square className="size-4" fill="currentColor" /> : <Mic className="size-5" />}
        </Button>
        {!isVoiceMode && <Button
          onClick={() => void handleSendMessage()}
          disabled={!input.trim() || isThinking}
          aria-label="Send message"
          size="icon"
          className="h-12 w-12 self-center rounded-2xl shadow-md shadow-emerald-900/15 sm:w-auto sm:px-4"
        >
          <Send className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Send</span>
        </Button>}
        </div>
        {isTranscribing && (
          <p className="mx-auto mt-2 max-w-4xl px-3 text-xs text-pink-800" role="status">
            Lilly is listening…
          </p>
        )}
      </div>}
    </div>
  );
}

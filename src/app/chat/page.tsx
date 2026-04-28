"use client";

// AI Coach chat. Client opens this from Today; messages stream from /api/ai-coach/chat.
// When the assistant ends with the <<<SUGGESTION>>>{...} flag, we strip it from the
// rendered text and persist a pending AISuggestion for the human coach to review.

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import Toast, { showToast } from "@/components/Toast";
import { buildContextBrief } from "@/lib/ai-context";
import { addSuggestion, appendChat, clearChat, loadChat } from "@/lib/ai-store";
import type { AISuggestion, ChatMessage, SuggestionKind } from "@/lib/types";

const CLIENT_ID = "amandeep";
const CLIENT_NAME = "Amandeep";

const STARTERS = [
  "What's a high-protein snack I can have right now?",
  "Why am I hungry at night?",
  "Can I skip breakfast?",
  "Best swap for chicken if I'm vegetarian today?",
  "How heavy should bench press feel?"
];

const SUGGESTION_RE = /<<<SUGGESTION>>>\s*(\{[\s\S]*\})/m;

interface ParsedSuggestion {
  kind: SuggestionKind;
  title: string;
  rationale: string;
}

function parseSuggestion(text: string): { cleaned: string; suggestion: ParsedSuggestion | null } {
  const m = text.match(SUGGESTION_RE);
  if (!m) return { cleaned: text, suggestion: null };
  try {
    const obj = JSON.parse(m[1]) as ParsedSuggestion;
    return { cleaned: text.replace(SUGGESTION_RE, "").trim(), suggestion: obj };
  } catch {
    return { cleaned: text, suggestion: null };
  }
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamBuf, setStreamBuf] = useState<string>("");
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages(loadChat(CLIENT_ID));
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streamBuf]);

  const brief = useMemo(() => {
    if (typeof window === "undefined") return null;
    return buildContextBrief(CLIENT_ID, CLIENT_NAME);
  }, [messages.length]); // refresh on each new turn so AI sees latest snapshot

  async function send(text: string) {
    if (!text.trim() || streaming) return;

    // Optimistic user bubble
    const userMsg = appendChat(CLIENT_ID, { role: "user", content: text });
    setMessages(m => [...m, userMsg]);
    setInput("");
    setStreaming(true);
    setStreamBuf("");

    try {
      const r = await fetch("/api/ai-coach/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          brief: brief?.text ?? "",
          clientName: CLIENT_NAME,
          message: text,
          history: messages.map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content }))
        })
      });
      if (!r.ok) {
        const err = await r.json().catch(() => ({ error: "Failed" }));
        throw new Error(err.error || `HTTP ${r.status}`);
      }
      if (!r.body) throw new Error("No response body");

      const reader = r.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        acc += chunk;
        setStreamBuf(acc);
      }

      // Parse suggestion flag (if any)
      const { cleaned, suggestion } = parseSuggestion(acc);

      let savedSuggestion: AISuggestion | null = null;
      if (suggestion) {
        savedSuggestion = addSuggestion({
          clientId: CLIENT_ID,
          kind: suggestion.kind,
          title: suggestion.title,
          rationale: suggestion.rationale,
          fromQuestion: text
        });
      }

      const finalMsg = appendChat(CLIENT_ID, {
        role: "assistant",
        content: cleaned || "(empty reply)",
        suggestionId: savedSuggestion?.id
      });
      setMessages(m => [...m, finalMsg]);
      setStreamBuf("");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Something went wrong";
      const errMsg = appendChat(CLIENT_ID, { role: "assistant", content: `Coach AI is offline: ${msg}` });
      setMessages(m => [...m, errMsg]);
      setStreamBuf("");
    } finally {
      setStreaming(false);
    }
  }

  function reset() {
    if (!confirm("Clear this conversation?")) return;
    clearChat(CLIENT_ID);
    setMessages([]);
    showToast("Chat cleared");
  }

  return (
    <main className="max-w-md mx-auto px-5 pt-6 pb-32 min-h-screen flex flex-col">
      <div className="flex items-center justify-between mb-3 anim-in">
        <Link href="/today" className="text-textDim text-sm">← Today</Link>
        <div className="flex items-center gap-2">
          <button onClick={reset} className="text-textDim text-xs font-semibold">Clear</button>
          <ThemeToggle />
        </div>
      </div>

      <div className="anim-in" style={{ animationDelay: "40ms" }}>
        <div className="text-xs uppercase tracking-[0.4px] font-semibold text-textDim">
          AI Coach
        </div>
        <h1 className="font-display text-2xl font-bold mt-1 leading-tight flex items-center gap-2">
          Ask anything
          <span className="text-[10px] tracking-[0.3px] uppercase font-semibold text-protein bg-protein/10 px-1.5 py-0.5 rounded">
            beta
          </span>
        </h1>
        <p className="text-textDim text-xs mt-1 leading-snug">
          Knows your plan + recent logs. Plan changes get flagged for Ajeet to approve.
        </p>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 mt-5 overflow-y-auto pr-1">
        {messages.length === 0 && !streaming && (
          <div className="card rounded-2xl p-4 text-sm text-textDim">
            <div className="font-semibold text-text mb-1">Hey 👋</div>
            I&apos;m your in-app coach. Try one of the prompts below, or just ask anything.
          </div>
        )}
        {messages.map(m => (
          <Bubble key={m.id} message={m} />
        ))}
        {streaming && streamBuf && (
          <Bubble
            message={{
              id: "streaming",
              role: "assistant",
              content: parseSuggestion(streamBuf).cleaned || streamBuf,
              createdAt: new Date().toISOString()
            }}
            streaming
          />
        )}
        {streaming && !streamBuf && <ThinkingDots />}
      </div>

      {/* Starters (when empty) */}
      {messages.length === 0 && !streaming && (
        <div className="mt-3 grid grid-cols-1 gap-1.5 anim-in">
          {STARTERS.map(s => (
            <button
              key={s}
              onClick={() => send(s)}
              className="text-left text-sm bg-surface1 border border-line2 rounded-xl px-3 py-2.5 active:scale-[0.99]"
            >
              <span className="text-protein mr-1.5">→</span>
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="fixed bottom-0 inset-x-0 bg-bg/80 backdrop-blur-md border-t border-line1 px-4 py-3 z-40">
        <div className="max-w-md mx-auto flex gap-2">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            disabled={streaming}
            placeholder="Ask anything…"
            className="flex-1 px-3.5 py-3 bg-surface1 border border-line2 rounded-xl text-sm outline-none focus:border-protein"
          />
          <button
            onClick={() => send(input)}
            disabled={streaming || !input.trim()}
            className="px-4 py-3 rounded-xl bg-protein text-bg font-semibold text-sm active:scale-[0.97] disabled:opacity-40"
          >
            {streaming ? "…" : "Send"}
          </button>
        </div>
      </div>

      <Toast />
    </main>
  );
}

function Bubble({ message, streaming = false }: { message: ChatMessage; streaming?: boolean }) {
  const isUser = message.role === "user";
  return (
    <div className={`mb-3 flex ${isUser ? "justify-end" : "justify-start"} anim-in`}>
      <div
        className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
          isUser
            ? "bg-protein text-bg rounded-br-md font-medium"
            : "bg-surface1 border border-line2 rounded-bl-md"
        }`}
      >
        {message.content}
        {streaming && <span className="inline-block w-1 h-4 bg-current ml-0.5 align-middle animate-pulse" />}
        {message.suggestionId && !isUser && (
          <div className="mt-2 pt-2 border-t border-line1 text-[11px] text-protein font-semibold flex items-center gap-1">
            <span>📌</span> Flagged for coach review
          </div>
        )}
      </div>
    </div>
  );
}

function ThinkingDots() {
  return (
    <div className="flex justify-start mb-3">
      <div className="bg-surface1 border border-line2 rounded-2xl rounded-bl-md px-4 py-3 flex gap-1">
        {[0, 1, 2].map(i => (
          <span
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-textDim"
            style={{
              animation: "pulse 1.2s ease-in-out infinite",
              animationDelay: `${i * 0.15}s`
            }}
          />
        ))}
      </div>
    </div>
  );
}

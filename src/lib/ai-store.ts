// Conversation history + flagged-suggestion queue, both in localStorage.
// Conversation is per-client; suggestions are coach-visible across all clients.

import type { AISuggestion, ChatMessage } from "./types";
import { newId } from "./coach-store";

const CHAT_KEY = (clientId: string) => `gmh_chat_${clientId}`;
const SUGG_KEY = "gmh_suggestions";

// ---------- Chat history ----------

export function loadChat(clientId: string): ChatMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CHAT_KEY(clientId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ChatMessage[]) : [];
  } catch {
    return [];
  }
}

export function saveChat(clientId: string, messages: ChatMessage[]): void {
  if (typeof window === "undefined") return;
  try {
    // Keep last 60 turns to bound localStorage size.
    const trimmed = messages.slice(-60);
    localStorage.setItem(CHAT_KEY(clientId), JSON.stringify(trimmed));
  } catch {
    /* ignore */
  }
}

export function appendChat(clientId: string, msg: Omit<ChatMessage, "id" | "createdAt">): ChatMessage {
  const full: ChatMessage = {
    ...msg,
    id: newId("msg"),
    createdAt: new Date().toISOString()
  };
  const next = [...loadChat(clientId), full];
  saveChat(clientId, next);
  return full;
}

export function clearChat(clientId: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(CHAT_KEY(clientId));
  } catch {
    /* ignore */
  }
}

// ---------- Suggestions queue ----------

export function loadSuggestions(): AISuggestion[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SUGG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AISuggestion[]) : [];
  } catch {
    return [];
  }
}

export function saveSuggestions(list: AISuggestion[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SUGG_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function addSuggestion(s: Omit<AISuggestion, "id" | "createdAt" | "status">): AISuggestion {
  const full: AISuggestion = {
    ...s,
    id: newId("sugg"),
    createdAt: new Date().toISOString(),
    status: "pending"
  };
  const next = [full, ...loadSuggestions()];
  saveSuggestions(next);
  return full;
}

export function decideSuggestion(id: string, status: "approved" | "rejected"): AISuggestion[] {
  const next = loadSuggestions().map(s =>
    s.id === id ? { ...s, status, decidedAt: new Date().toISOString() } : s
  );
  saveSuggestions(next);
  return next;
}

export function pendingSuggestions(): AISuggestion[] {
  return loadSuggestions().filter(s => s.status === "pending");
}

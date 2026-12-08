"use client";

import { useSyncExternalStore } from "react";
import { getAuthState } from "@/lib/auth";
import type { Refusal, Source } from "@/lib/chat/types";
import { getSupabase } from "@/lib/supabase/client";
import { createLocalStore } from "./local-store";

// 운동 질문 챗봇(/chat)의 이 기기 저장소.
// 대화는 이 기기 localStorage에만 잠깐 남기고(서버에는 저장하지 않음), "새 대화"로 지운다.
// 👍/👎는 로그인한 사람만 Supabase chat_feedback 테이블에 남긴다.

export type ChatMessage =
  | { id: string; role: "user"; text: string }
  | {
      id: string;
      role: "assistant";
      question: string;
      text: string;
      sources: Source[];
      refusal?: Refusal;
      status: "streaming" | "done" | "stopped" | "error";
      error?: string;
      feedback?: 1 | -1;
    };

const MAX_MESSAGES = 40;
const EMPTY: ChatMessage[] = [];
const conversation = createLocalStore<ChatMessage[]>("health-dogam:chat", EMPTY);

export const useChatMessages = conversation.useValue;
export const readChatMessages = conversation.read;

export function writeChatMessages(messages: ChatMessage[]) {
  conversation.write(messages.slice(-MAX_MESSAGES));
}

export function clearChat() {
  conversation.write(EMPTY);
}

// ---------- AI 질문 동의 (이 기기 기준) ----------
// 동의한 경우에만 질문을 보낼 수 있다. 동의 문구를 바꾸면 CONSENT_VERSION을 올려 다시 묻는다.
// 철회는 내 정보 > 앱 > AI 질문 동의에서 한다(철회하면 이 기기 대화도 지운다).

export const CONSENT_VERSION = "2026-12-08";
type Consent = { version: string; agreedAt: string };
const consent = createLocalStore<Consent | null>("health-dogam:chat-consent", null);

const noop = () => () => {};

/** 동의 상태. 첫 렌더(서버·하이드레이션 전)에는 "loading"이라 동의 창이 깜빡이지 않는다 */
export function useChatConsent(): "loading" | "agreed" | "none" {
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const value = consent.useValue();
  if (!hydrated) return "loading";
  return value?.version === CONSENT_VERSION ? "agreed" : "none";
}

/** 동의한 날짜(지금 버전에 동의했을 때만) */
export function useChatConsentDate(): string | null {
  const value = consent.useValue();
  return value?.version === CONSENT_VERSION ? value.agreedAt : null;
}

export function hasChatConsent(): boolean {
  return consent.read()?.version === CONSENT_VERSION;
}

export function agreeChat() {
  consent.write({ version: CONSENT_VERSION, agreedAt: new Date().toISOString() });
}

export function withdrawChat() {
  consent.write(null);
  clearChat();
}

// ---------- 하루 질문 수 (브라우저 기준) ----------

export const DAILY_LIMIT = 20;
type Count = { date: string; count: number };
const counter = createLocalStore<Count>("health-dogam:chat-count", { date: "", count: 0 });

function today(): string {
  return new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD (기기 시간대)
}

export function useQuestionsLeft(): number {
  const c = counter.useValue();
  return DAILY_LIMIT - (c.date === today() ? c.count : 0);
}

/** 질문을 하나 쓴다. 오늘 한도를 넘으면 false */
export function spendQuestion(): boolean {
  const c = counter.read();
  const count = c.date === today() ? c.count : 0;
  if (count >= DAILY_LIMIT) return false;
  counter.write({ date: today(), count: count + 1 });
  return true;
}

// ---------- 👍/👎 (로그인한 사람만) ----------

export function canSendFeedback(): boolean {
  return getAuthState().status === "signedIn" && !!getSupabase();
}

export async function sendChatFeedback(input: {
  question: string;
  answer: string;
  sources: Source[];
  rating: 1 | -1;
}): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase || getAuthState().status !== "signedIn") return "로그인하면 의견을 남길 수 있어요.";
  const { error } = await supabase.from("chat_feedback").insert({
    question: input.question.slice(0, 200),
    answer: input.answer.slice(0, 4000),
    sources: input.sources.map((s) => ({ n: s.n, title: s.title, section: s.sectionKo, href: s.href })),
    rating: input.rating,
  });
  return error ? "의견을 저장하지 못했어요. 잠시 뒤 다시 눌러 주세요." : null;
}

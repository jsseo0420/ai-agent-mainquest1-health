"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getEquipment } from "@/data/equipment";
import { useAuth } from "@/lib/auth";
import { splitCitations } from "@/lib/chat/citations";
import { askChat } from "@/lib/chat/client";
import { EXAMPLE_QUESTIONS, questionsAbout } from "@/lib/chat/refusal";
import { MAX_QUESTION, type Source } from "@/lib/chat/types";
import ChatConsent from "./ChatConsent";
import {
  agreeChat,
  clearChat,
  hasChatConsent,
  readChatMessages,
  sendChatFeedback,
  spendQuestion,
  useChatConsent,
  useChatMessages,
  useQuestionsLeft,
  writeChatMessages,
  type ChatMessage,
} from "@/lib/storage/chat";

type Answer = Extract<ChatMessage, { role: "assistant" }>;

function updateAnswer(id: string, change: (m: Answer) => Answer) {
  writeChatMessages(readChatMessages().map((m) => (m.id === id && m.role === "assistant" ? change(m) : m)));
}

// inModal: 앱 안에서 연 반투명 전체 팝업(components/ChatModal) 안. 입력창을 팝업 맨 아래에 붙인다.
// 아니면 주소로 바로 연 전체 화면이라 입력창을 하단 메뉴 바로 위에 고정한다.
export default function ChatRoom({ inModal = false }: { inModal?: boolean }) {
  const router = useRouter();
  const consent = useChatConsent();
  const about = getEquipment(useSearchParams().get("about") ?? "");
  const messages = useChatMessages();
  const left = useQuestionsLeft();
  const [input, setInput] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);

  // 화면을 떠났다 돌아오면 끊긴 답은 "멈춤"으로 정리하고, 화면을 떠날 때 진행 중인 답을 멈춘다
  useEffect(() => {
    if (readChatMessages().some((m) => m.role === "assistant" && m.status === "streaming")) {
      writeChatMessages(
        readChatMessages().map((m) => (m.role === "assistant" && m.status === "streaming" ? { ...m, status: "stopped" } : m)),
      );
    }
    return () => controller.current?.abort();
  }, []);

  // 새 글이 붙으면 맨 아래로
  // (답이 끝나면 출처 칩이 붙으므로 상태가 바뀔 때도 다시 내린다)
  const last = messages.at(-1);
  const lastText = last?.text.length ?? 0;
  const lastStatus = last?.role === "assistant" ? last.status : "";
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, lastText, lastStatus]);

  async function ask(raw: string) {
    const question = raw.trim().slice(0, MAX_QUESTION);
    // 동의 전에는 질문을 보내지 않는다 (동의 창이 떠 있다)
    if (!question || busy || !hasChatConsent()) return;
    if (!spendQuestion()) {
      setNotice("오늘은 여기까지 물어볼 수 있어요. 내일 다시 만나요!");
      return;
    }
    setNotice(null);
    setInput("");
    const id = crypto.randomUUID();
    writeChatMessages([
      ...readChatMessages(),
      { id: `${id}-q`, role: "user", text: question },
      { id, role: "assistant", question, text: "", sources: [], status: "streaming" },
    ]);

    const ac = new AbortController();
    controller.current = ac;
    setBusy(true);
    try {
      await askChat(question, ac.signal, (e) => {
        if (e.type === "sources") updateAnswer(id, (m) => ({ ...m, sources: e.sources }));
        else if (e.type === "token") updateAnswer(id, (m) => ({ ...m, text: m.text + e.text }));
        else if (e.type === "refusal") updateAnswer(id, (m) => ({ ...m, refusal: e.refusal }));
        else if (e.type === "error") updateAnswer(id, (m) => ({ ...m, status: "error", error: e.message }));
        else if (e.type === "done") updateAnswer(id, (m) => (m.status === "streaming" ? { ...m, status: "done" } : m));
      });
      updateAnswer(id, (m) => (m.status === "streaming" ? { ...m, status: "done" } : m));
    } catch {
      updateAnswer(id, (m) => (m.status === "streaming" ? { ...m, status: "stopped" } : m));
    } finally {
      if (controller.current === ac) {
        controller.current = null;
        setBusy(false);
      }
    }
  }

  function stop() {
    controller.current?.abort();
  }

  const starters = about ? questionsAbout(about.nameKo) : EXAMPLE_QUESTIONS;

  return (
    <div className={inModal ? "flex min-h-full flex-col" : "pb-36"}>
      {/* 동의하지 않으면 챗봇을 닫는다: 팝업이면 열기 전 화면으로, 전체 화면이면 홈으로 */}
      {consent === "none" && <ChatConsent onAgree={agreeChat} onDecline={() => (inModal ? router.back() : router.push("/"))} />}
      {messages.length === 0 ? (
        <section className="pt-6">
          <div className="rounded-2xl bg-night-2 p-5 text-white">
            <p className="text-lg font-extrabold">
              {about ? `${about.nameKo.replace(/\s*\(.*\)/, "")}, 뭐가 궁금해요?` : "운동, 뭐든 물어봐요"}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-night-sub">
              도감에 있는 기구 쓰는 법, 자세, 주의할 점, 대신 할 운동을 알려 드려요. 무게·횟수나 식단, 통증은 다루지 않아요.
            </p>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-sub">
            질문은 답을 만들려고 Google Gemini로 보내요. 이름·연락처 같은 개인정보는 적지 말아 주세요.{" "}
            <Link href="/privacy" className="font-bold text-accent-strong underline">
              개인정보처리방침
            </Link>
          </p>
          <p className="mt-6 text-sm font-bold text-sub">이렇게 물어봐요</p>
          <ul className="mt-2 flex flex-col gap-2">
            {starters.map((q) => (
              <li key={q}>
                <button
                  type="button"
                  onClick={() => ask(q)}
                  className="flex min-h-11 w-full items-center rounded-2xl border border-line bg-paper/70 px-4 py-2 text-left hover:bg-surface"
                >
                  {q}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section aria-label="대화" aria-live="polite" className="flex flex-col gap-4 pt-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                stop();
                clearChat();
              }}
              className="h-11 rounded-full px-4 text-sm font-bold text-sub hover:bg-surface"
            >
              새 대화
            </button>
          </div>
          {messages.map((m) =>
            m.role === "user" ? (
              <p key={m.id} className="ml-10 self-end whitespace-pre-wrap rounded-2xl rounded-br-md bg-night-line px-4 py-3 text-white">
                {m.text}
              </p>
            ) : (
              <AnswerBubble key={m.id} message={m} onAsk={ask} />
            ),
          )}
          {/* 기구 상세에서 들어왔으면 대화가 있어도 그 운동 질문을 바로 고를 수 있게 */}
          {about && !busy && (
            <div className="mt-2">
              <p className="text-xs text-sub">{about.nameKo.replace(/\s*\(.*\)/, "")}도 물어볼까요?</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {starters.map((q) => (
                  <button key={q} type="button" onClick={() => ask(q)} className="h-11 rounded-full border border-line bg-paper/70 px-4 text-sm hover:bg-surface">
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
      {/* 맨 아래로 내릴 때 입력창(과 하단 메뉴)에 가리지 않게 여백을 둔다 */}
      <div ref={bottomRef} className={inModal ? "scroll-mb-28" : "scroll-mb-40"} />

      {/* 입력창: 팝업에서는 팝업 맨 아래, 전체 화면에서는 하단 메뉴 바로 위에 붙인다 */}
      <div
        className={
          inModal
            ? "sticky bottom-0 z-10 -mx-4 mt-auto border-t border-line/70 bg-paper/85 pb-[env(safe-area-inset-bottom)] backdrop-blur"
            : "fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-20 border-t border-line bg-paper/95 backdrop-blur"
        }
      >
        <form
          className="mx-auto max-w-xl px-4 py-2"
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
        >
          {(notice || left <= 5) && (
            <p className="pb-1.5 text-xs text-sub" role="status">
              {notice ?? (left > 0 ? `오늘 ${left}번 더 물어볼 수 있어요.` : "오늘은 여기까지 물어볼 수 있어요. 내일 다시 만나요!")}
            </p>
          )}
          <div className="flex gap-2">
            <label htmlFor="chat-input" className="sr-only">
              질문
            </label>
            <input
              id="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={MAX_QUESTION}
              placeholder={about ? `${about.nameKo.replace(/\s*\(.*\)/, "")}에 대해 물어봐요` : "예: 랫풀다운 자세 알려 줘"}
              enterKeyHint="send"
              autoComplete="off"
              className="h-12 min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4 outline-none focus:border-accent"
            />
            {busy ? (
              <button
                type="button"
                onClick={stop}
                className="h-12 shrink-0 rounded-full bg-night-line px-5 font-extrabold text-white"
              >
                멈추기
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim() || left <= 0}
                className="h-12 shrink-0 rounded-full bg-accent px-5 font-extrabold text-on-accent hover:bg-accent-hover disabled:opacity-40"
              >
                보내기
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

function AnswerBubble({ message: m, onAsk }: { message: Answer; onAsk: (q: string) => void }) {
  const waiting = m.status === "streaming" && !m.text && !m.refusal;
  return (
    <div className="mr-6 self-start">
      <div className="rounded-2xl rounded-bl-md bg-surface px-4 py-3 leading-relaxed">
        {waiting && (
          <p className="flex items-center gap-1 py-1" aria-label="답을 찾는 중">
            {[0, 150, 300].map((d) => (
              <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-sub" style={{ animationDelay: `${d}ms` }} />
            ))}
          </p>
        )}
        {m.refusal && <p>{m.refusal.message}</p>}
        {m.text && <AnswerText text={m.text} sources={m.sources} />}
        {m.status === "stopped" && <p className="mt-2 text-xs text-sub">여기서 멈췄어요.</p>}
        {m.status === "error" && (
          <div className="mt-1">
            <p className="text-accent-strong">{m.error}</p>
            <button type="button" onClick={() => onAsk(m.question)} className="mt-2 h-11 rounded-full border border-line bg-paper px-4 text-sm font-bold">
              다시 물어보기
            </button>
          </div>
        )}
      </div>

      {m.refusal && (m.refusal.links.length > 0 || m.refusal.suggestions.length > 0) && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {m.refusal.links.map((s) => (
            <SourceChip key={s.href} source={s} />
          ))}
          {m.refusal.suggestions.map((q) => (
            <button key={q} type="button" onClick={() => onAsk(q)} className="h-11 rounded-full border border-line bg-paper/70 px-4 text-sm hover:bg-surface">
              {q}
            </button>
          ))}
        </div>
      )}

      {m.status !== "streaming" && m.text && <CitedSources text={m.text} sources={m.sources} />}
      {m.status === "done" && m.text && <Feedback message={m} />}
    </div>
  );
}

// 답 속 [n]은 작은 번호로 바꾸고, 굵게(**) 같은 마크다운 기호는 지운다.
// "~해요 [1]."처럼 마침표 앞에 붙은 번호는 마침표 뒤로 옮겨 읽기 편하게 한다.
function tidy(text: string): string {
  return text
    .replace(/\*\*/g, "")
    .replace(/\s*((?:\[\d+(?:\s*,\s*\d+)*\])+)\s*([.!?])/g, "$2$1")
    .trim();
}

function AnswerText({ text, sources }: { text: string; sources: Source[] }) {
  return (
    <p className="whitespace-pre-wrap">
      {splitCitations(tidy(text), sources).map((seg, i) =>
        seg.type === "text" ? (
          <span key={i}>{seg.text}</span>
        ) : seg.valid ? (
          <sup key={i} className="ml-0.5 rounded-full bg-accent-bg px-1 text-[10px] font-bold text-accent-strong">
            {seg.n}
          </sup>
        ) : null,
      )}
    </p>
  );
}

// 답에 실제로 쓴 출처만, 같은 운동은 한 번만 보여 준다
function CitedSources({ text, sources }: { text: string; sources: Source[] }) {
  const cited = new Set(splitCitations(text, sources).flatMap((s) => (s.type === "cite" && s.valid ? [s.n] : [])));
  const seen = new Set<string>();
  const list = sources.filter((s) => cited.has(s.n) && !seen.has(s.href) && seen.add(s.href));
  if (!list.length) return null;
  return (
    <div className="mt-2">
      <p className="text-xs text-sub">도감에서 찾았어요</p>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {list.map((s) => (
          <SourceChip key={s.href} source={s} />
        ))}
      </div>
    </div>
  );
}

function SourceChip({ source }: { source: Source }) {
  return (
    <Link
      href={source.href}
      className="inline-flex h-11 max-w-full items-center gap-1 rounded-full bg-accent-bg px-4 text-sm font-bold text-accent-strong hover:bg-accent-soft/50"
    >
      <span className="truncate">{source.title.replace(/\s*\(.*\)/, "")}</span>
      <span aria-hidden>→</span>
    </Link>
  );
}

function Feedback({ message: m }: { message: Answer }) {
  const auth = useAuth();
  const [error, setError] = useState<string | null>(null);
  if (auth.status !== "signedIn") return null;

  async function rate(rating: 1 | -1) {
    if (m.feedback) return;
    updateAnswer(m.id, (x) => ({ ...x, feedback: rating }));
    const err = await sendChatFeedback({ question: m.question, answer: m.text, sources: m.sources, rating });
    if (err) {
      updateAnswer(m.id, (x) => ({ ...x, feedback: undefined }));
      setError(err);
    }
  }

  return (
    <div className="mt-1 flex items-center gap-1 text-sm text-sub">
      {m.feedback ? (
        <p className="py-3">의견 고마워요!</p>
      ) : (
        <>
          <span>도움이 됐어요?</span>
          <button type="button" onClick={() => rate(1)} aria-label="도움이 됐어요" className="flex h-11 w-11 items-center justify-center rounded-full text-lg hover:bg-surface">
            👍
          </button>
          <button type="button" onClick={() => rate(-1)} aria-label="아쉬워요" className="flex h-11 w-11 items-center justify-center rounded-full text-lg hover:bg-surface">
            👎
          </button>
        </>
      )}
      {error && <p className="text-accent-strong">{error}</p>}
    </div>
  );
}

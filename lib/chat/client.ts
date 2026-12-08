"use client";

// 브라우저에서 /api/chat을 부르고 NDJSON 스트림을 한 줄씩 읽는다.
import type { ChatEvent } from "./types";

export async function askChat(question: string, signal: AbortSignal, onEvent: (e: ChatEvent) => void): Promise<void> {
  let res: Response;
  try {
    res = await fetch("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ question }),
      signal,
    });
  } catch (e) {
    if (signal.aborted) throw e;
    onEvent({ type: "error", message: "인터넷 연결을 확인하고 다시 물어봐 주세요." });
    return;
  }
  if (!res.ok || !res.body) {
    const data = (await res.json().catch(() => null)) as { message?: string } | null;
    onEvent({ type: "error", message: data?.message ?? "답을 받지 못했어요. 잠시 뒤 다시 물어봐 주세요." });
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  const flush = (line: string) => {
    if (!line.trim()) return;
    try {
      onEvent(JSON.parse(line) as ChatEvent);
    } catch {
      // 깨진 줄은 건너뛴다
    }
  };
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let i: number;
    while ((i = buf.indexOf("\n")) >= 0) {
      flush(buf.slice(0, i));
      buf = buf.slice(i + 1);
    }
  }
  flush(buf + decoder.decode());
}

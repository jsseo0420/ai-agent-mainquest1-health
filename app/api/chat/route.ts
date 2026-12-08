// 운동 질문 챗봇: 질문 → (Gemini 임베딩 + BM25) 검색 → 규칙 거절 또는 엄격 인용 프롬프트 → Gemini 스트리밍.
// 응답은 한 줄에 하나씩 JSON(NDJSON)으로 보낸다. 형식은 lib/chat/types.ts의 ChatEvent.
import { ChatError, streamAnswer } from "@/lib/chat/answer";
import { checkCitations, isModelRefusal } from "@/lib/chat/citations";
import { embedInput, embedOne } from "@/lib/chat/embed";
import { buildPrompt } from "@/lib/chat/prompt";
import { checkRateLimit } from "@/lib/chat/rate-limit";
import { buildRefusal } from "@/lib/chat/refusal";
import { search } from "@/lib/chat/search";
import { getStore } from "@/lib/chat/store";
import { MAX_QUESTION, type ChatEvent } from "@/lib/chat/types";

export const maxDuration = 60;

function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { question?: unknown } | null;
  const question = typeof body?.question === "string" ? body.question.trim() : "";
  if (!question) return Response.json({ message: "궁금한 걸 적어 주세요." }, { status: 400 });
  if (question.length > MAX_QUESTION) {
    return Response.json({ message: `질문은 ${MAX_QUESTION}자 안으로 짧게 적어 주세요.` }, { status: 400 });
  }
  const limited = checkRateLimit(clientIp(request));
  if (limited) return Response.json({ message: limited }, { status: 429 });

  // 질문 임베딩이 실패해도(키 없음·혼잡·시간 초과) 키워드 검색만으로 이어 간다
  let queryVector: Float32Array | null = null;
  try {
    queryVector = await embedOne(embedInput(question, "query"), 5000);
  } catch (e) {
    console.warn("챗봇: 질문 임베딩 실패, 키워드 검색만 사용", e instanceof Error ? e.message : e);
  }
  const result = search(getStore(), question, queryVector);

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: ChatEvent) => controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
      try {
        const refusal = buildRefusal(result);
        if (refusal) {
          send({ type: "refusal", refusal });
          send({ type: "done" });
          return;
        }
        const prompt = buildPrompt(result);
        send({ type: "sources", sources: prompt.sources });
        const { text, model } = await streamAnswer(prompt, request.signal, (t) => send({ type: "token", text: t }));
        send({ type: "done" });

        // 품질 확인용: 인용이 빠졌거나 없는 번호를 단 답만 서버 로그에 남긴다 (질문 원문은 남기지 않음)
        const check = checkCitations(text, prompt.sources);
        if (!check.valid && !isModelRefusal(text)) {
          console.warn("챗봇 인용 검사 실패", { model, cited: check.cited, invalid: check.invalid, sources: prompt.sources.length, chars: text.length });
        }
      } catch (e) {
        if (request.signal.aborted) return;
        const message = e instanceof ChatError ? e.message : "답을 만들지 못했어요. 잠시 뒤 다시 물어봐 주세요.";
        if (!(e instanceof ChatError)) console.error("챗봇 오류", e);
        send({ type: "error", message });
      } finally {
        try {
          controller.close();
        } catch {
          // 사용자가 멈춰서 이미 닫힌 스트림
        }
      }
    },
  });

  return new Response(stream, {
    headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" },
  });
}

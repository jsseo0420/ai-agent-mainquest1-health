// 서버 전용: 조립한 프롬프트로 Gemini 답을 스트리밍한다. app/api/chat에서만 import한다.
// Gemini 클라이언트와 "바쁨" 판정은 루틴 추천(lib/routine/gemini.ts)과 같이 쓴다.
// 모델 순서는 루틴과 반대로 lite가 먼저다: 실습판 답변 평가(66문항 실패 0)를 flash-lite로 했고,
// 2026-12-08 측정에서 첫 글자까지 lite 1.2초, flash 33~53초라 대화에는 lite가 맞다. 바쁘면 flash로 한 번 넘어간다.
import { getGeminiClient, isBusy } from "@/lib/routine/gemini";
import type { BuiltPrompt } from "./prompt";

const CHAT_MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash"];

export class ChatError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export async function streamAnswer(
  prompt: BuiltPrompt,
  signal: AbortSignal,
  onToken: (text: string) => void,
): Promise<{ text: string; model: string }> {
  const ai = getGeminiClient();
  if (!ai) throw new ChatError("챗봇이 아직 준비 중이에요. 조금 뒤에 다시 와 주세요.", 503);

  for (const model of CHAT_MODELS) {
    let text = "";
    try {
      const stream = await ai.models.generateContentStream({
        model,
        contents: [{ role: "user", parts: [{ text: prompt.user }] }],
        config: {
          systemInstruction: prompt.system,
          temperature: 0.2,
          abortSignal: signal,
          httpOptions: { timeout: 25_000 },
        },
      });
      for await (const chunk of stream) {
        for (const part of chunk.candidates?.[0]?.content?.parts ?? []) {
          if (part.thought || typeof part.text !== "string" || !part.text) continue;
          text += part.text;
          onToken(part.text);
        }
      }
      return { text, model };
    } catch (e) {
      if (signal.aborted) throw e;
      // 이미 글자가 나갔으면 다른 모델로 다시 시작할 수 없다
      if (!text && isBusy(e)) {
        console.warn(`챗봇: ${model}이 바쁘거나 늦어서 다음 모델로 넘어감`);
        continue;
      }
      console.error("챗봇 Gemini 호출 실패", e);
      throw new ChatError(text ? "답을 쓰다가 끊겼어요. 다시 물어봐 주세요." : "답을 만들지 못했어요. 잠시 뒤 다시 물어봐 주세요.", 502);
    }
  }
  throw new ChatError("지금 질문이 많아서 바빠요. 1분쯤 뒤에 다시 물어봐 주세요.", 503);
}

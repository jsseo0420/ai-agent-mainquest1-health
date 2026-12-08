// Gemini 임베딩. 서버(app/api/chat)와 벡터 생성 스크립트(scripts/chat-embed.ts)에서만 쓴다.
// GEMINI_API_KEY는 서버 환경변수로만 읽고 브라우저로 보내지 않는다.
import { getGeminiClient } from "@/lib/routine/gemini";

// 바꾸면 lib/chat/vectors.json도 npm run chat:embed로 다시 만들어야 한다(질문과 청크가 같은 모델이어야 함)
export const EMBED_MODEL = "gemini-embedding-2";
export const EMBED_DIM = 768;

export type EmbedKind = "query" | "document";

// gemini-embedding-2는 작업 종류를 글 앞의 짧은 머리말로 알려 준다.
// 질문과 청크가 반드시 같은 규칙을 써야 하므로 여기 한 곳에서만 만든다.
export function embedInput(text: string, kind: EmbedKind, title?: string): string {
  return kind === "query" ? `task: search result | query: ${text}` : `title: ${title ?? "none"} | text: ${text}`;
}

/** 한 글을 임베딩해 길이 1로 맞춘 벡터를 돌려준다. 키가 없거나 실패하면 예외 */
export async function embedOne(input: string, timeoutMs = 8000): Promise<Float32Array> {
  const ai = getGeminiClient();
  if (!ai) throw new Error("GEMINI_API_KEY가 없어요");
  const res = await ai.models.embedContent({
    model: EMBED_MODEL,
    contents: input,
    config: { outputDimensionality: EMBED_DIM, httpOptions: { timeout: timeoutMs } },
  });
  const values = res.embeddings?.[0]?.values;
  if (!values || values.length !== EMBED_DIM) throw new Error("임베딩 응답이 비었어요");
  const v = Float32Array.from(values);
  let norm = 0;
  for (const x of v) norm += x * x;
  norm = Math.sqrt(norm) || 1;
  for (let i = 0; i < v.length; i++) v[i] /= norm;
  return v;
}

export function toBase64(v: Float32Array): string {
  return Buffer.from(v.buffer, v.byteOffset, v.byteLength).toString("base64");
}

export function fromBase64(s: string): Float32Array {
  const buf = Buffer.from(s, "base64");
  return new Float32Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

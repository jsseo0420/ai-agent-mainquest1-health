// 서버에서 쓰는 검색 저장소: 도감에서 만든 청크 + 미리 만든 벡터(lib/chat/vectors.json).
// 청크 본문이 바뀌었는데 벡터를 다시 만들지 않았으면 그 청크는 코사인 0(키워드로만 찾힘)으로 두고 경고를 남긴다.
import { buildChunks, textHash } from "./chunks";
import { fromBase64 } from "./embed";
import { createStore, type Store } from "./search";
import vectorFile from "./vectors.json";

export type VectorFile = {
  model: string;
  dim: number;
  /** 청크 ID → { 본문 지문, Float32 벡터(base64) } */
  items: Record<string, { h: string; v: string }>;
};

let cached: Store | null = null;

export function getStore(): Store {
  if (cached) return cached;
  const file = vectorFile as VectorFile;
  const chunks = buildChunks();
  const vectors = new Float32Array(chunks.length * file.dim);
  const stale: string[] = [];
  chunks.forEach((c, i) => {
    const item = file.items[c.id];
    if (!item || item.h !== textHash(c.text)) {
      stale.push(c.id);
      return;
    }
    vectors.set(fromBase64(item.v), i * file.dim);
  });
  if (stale.length) console.warn(`챗봇 벡터가 오래된 청크 ${stale.length}개: npm run chat:embed 를 돌려 주세요`, stale.slice(0, 5));
  cached = createStore(chunks, vectors, file.dim);
  return cached;
}

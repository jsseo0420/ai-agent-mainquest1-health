// 챗봇 청크 벡터를 미리 만든다: npm run chat:embed
// 도감(data/equipment.ts 등)을 고친 뒤 한 번 돌려 lib/chat/vectors.json을 갱신하고 커밋한다.
// 본문이 그대로인 청크는 다시 부르지 않는다. GEMINI_API_KEY는 .env.local에서 읽는다(node --env-file).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { buildChunks, textHash } from "@/lib/chat/chunks";
import { EMBED_DIM, EMBED_MODEL, embedInput, embedOne, toBase64 } from "@/lib/chat/embed";
import type { VectorFile } from "@/lib/chat/store";

const OUT = "lib/chat/vectors.json";
const chunks = buildChunks();
const old: VectorFile | null = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : null;
const reuse = old && old.model === EMBED_MODEL && old.dim === EMBED_DIM ? old.items : {};

const items: VectorFile["items"] = {};
const todo = chunks.filter((c) => {
  const h = textHash(c.text);
  if (reuse[c.id]?.h === h) {
    items[c.id] = reuse[c.id];
    return false;
  }
  return true;
});
console.log(`청크 ${chunks.length}개 중 새로 만들 것 ${todo.length}개 (${EMBED_MODEL}, ${EMBED_DIM}차원)`);

async function withRetry<T>(fn: () => Promise<T>): Promise<T> {
  for (let i = 0; ; i++) {
    try {
      return await fn();
    } catch (e) {
      if (i >= 5) throw e;
      await new Promise((r) => setTimeout(r, 2000 * 2 ** i));
    }
  }
}

async function main() {
  let done = 0;
  const queue = [...todo];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let c = queue.shift(); c; c = queue.shift()) {
        const chunk = c;
        const v = await withRetry(() => embedOne(embedInput(chunk.text, "document", chunk.title), 20_000));
        items[chunk.id] = { h: textHash(chunk.text), v: toBase64(v) };
        process.stdout.write(`\r${++done}/${todo.length}`);
      }
    }),
  );

  // 청크 순서대로 저장해 diff가 깔끔하게 남게 한다
  const ordered: VectorFile["items"] = {};
  for (const c of chunks) ordered[c.id] = items[c.id];
  const file: VectorFile = { model: EMBED_MODEL, dim: EMBED_DIM, items: ordered };
  writeFileSync(OUT, JSON.stringify(file, null, 0).replace(/\},"/g, '},\n"') + "\n");
  console.log(`\n${OUT} 저장 (${Object.keys(ordered).length}개)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

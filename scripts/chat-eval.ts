// 챗봇 검색 단계 회귀 확인: npm run chat:eval
// ① 옮긴 코드 확인: 실습 저장소(D:\AI-Agent\RAG)의 청크·e5 벡터·질문 벡터 캐시를 읽기만 해서, 옮긴 lib/chat/search.ts가
//    실습판과 같은 결과(top-5 적중·거절 판단)를 내는지 본다. 실습 저장소가 없으면 건너뛴다.
// ② 앱 검색: 지금 도감 청크 + Gemini 임베딩(lib/chat/vectors.json)으로 같은 질문 66개를 다시 잰다.
// 결과는 docs/chat-retrieval.md 로 남긴다. 질문 벡터는 .cache/에 저장해 다시 부르지 않는다.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { EMBED_MODEL, embedInput, embedOne, toBase64, fromBase64 } from "@/lib/chat/embed";
import { createStore, DEFAULT_SEARCH, search, type SearchOptions, type Store } from "@/lib/chat/search";
import { getStore } from "@/lib/chat/store";
import type { Chunk } from "@/lib/chat/types";

type Q = { id: string; question: string; expect: "answer" | "refuse" | "partial"; gold: string[] };
const load = (p: string): Q[] => JSON.parse(readFileSync(p, "utf8")).questions;
const sets = [
  { name: "튜닝용", questions: load("scripts/chat-eval/questions.json") },
  { name: "확인용", questions: load("scripts/chat-eval/questions-holdout.json") },
];

type Vec = (q: Q) => Float32Array | null;

function evaluate(store: Store, questions: Q[], vec: Vec, opts: SearchOptions, goldOf: (q: Q) => string[] = (q) => q.gold) {
  let hits = 0;
  let rr = 0;
  let inScope = 0;
  let gateOk = 0;
  const fails: string[] = [];
  for (const q of questions) {
    const r = search(store, q.question, vec(q), opts);
    const got = r.decision.kind;
    if (got === q.expect) gateOk++;
    else fails.push(`${q.id} 판단 ${q.expect}→${got}${r.decision.kind === "refuse" ? `(${r.decision.reason})` : ""} · 최고 코사인 ${r.topCos.toFixed(3)} · "${q.question}"`);
    const gold = goldOf(q);
    if (gold.length) {
      inScope++;
      const rank = r.top.findIndex((s) => gold.includes(s.chunk.id));
      if (rank >= 0) {
        hits++;
        rr += 1 / (rank + 1);
      } else {
        const full = r.ranked.findIndex((s) => gold.includes(s.chunk.id));
        fails.push(`${q.id} 검색 실패: 정답 ${full + 1}위, 1위 ${r.top[0].chunk.id} · "${q.question}"`);
      }
    }
  }
  return { hit: hits / inScope, mrr: rr / inScope, gate: gateOk / questions.length, fails };
}

const fmt = (r: ReturnType<typeof evaluate>) => `${r.hit.toFixed(3)} | ${r.mrr.toFixed(3)} | ${(r.gate * 100).toFixed(0)}%`;
const lines: string[] = ["# 챗봇 검색 단계 회귀 확인", ""];
lines.push(`- 실행: ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC · 스크립트 \`npm run chat:eval\``);
lines.push("- 질문: 실습 저장소(mapscle-rag)의 튜닝용 42개 + 확인용 24개. 정답 청크 ID만 앱 형식으로 바꿨다(scripts/chat-eval/)");
lines.push("- 적중 = 정답 청크가 top-5 안에 있음(정답이 있는 질문만), 판단 = 답함/부분 답변/거절이 기대와 같음(전체 질문)", "");

async function main() {
  // ---------- ① 옮긴 코드가 실습판과 같은지 ----------
  const RAG = "D:/AI-Agent/RAG";
  lines.push("## ① 옮긴 코드 확인 (실습판 자료 + e5 벡터, 실습판 기본 세팅 α=0.7 · k=5 · 임계값 0.83)", "");
  if (existsSync(`${RAG}/public/data/chunks.json`)) {
    const file = JSON.parse(readFileSync(`${RAG}/public/data/chunks.json`, "utf8"));
    const bin = readFileSync(`${RAG}/public/data/vectors.bin`);
    const practice = createStore(file.chunks as Chunk[], new Float32Array(bin.buffer, bin.byteOffset, bin.length / 4), file.dim);
    const cache: Record<string, number[]> = JSON.parse(readFileSync(`${RAG}/eval/.cache/query-vectors.json`, "utf8"));
    const vec: Vec = (q) => (cache[`${file.model}|${q.question}`] ? Float32Array.from(cache[`${file.model}|${q.question}`]) : null);
    // 실습판 청크 ID 형식(mapscle:/fedb: 접두어)으로 정답을 되돌린다
    const ids = new Set((file.chunks as Chunk[]).map((c) => c.id));
    const back = (q: Q) =>
      q.gold.flatMap((g) => {
        const cands = [`mapscle:${g}`, `fedb:${g}`, g, `mapscle:${g.replace("smith-machine-squat", "smith-machine").replace(/assisted-(pullup|dip)#/, "assisted-pullup-dip#")}`];
        return cands.filter((c) => ids.has(c));
      });
    const opts = { ...DEFAULT_SEARCH, weakThreshold: 0.83 };
    lines.push("| 세트 | 적중@5 | MRR | 판단 | 실습판 기록 |", "|---|---|---|---|---|");
    const recorded: Record<string, string> = { 튜닝용: "1.000 · 0.969 · 100%", 확인용: "1.000 · 0.870 · 100%" };
    for (const s of sets) {
      const r = evaluate(practice, s.questions, vec, opts, back);
      lines.push(`| ${s.name} | ${fmt(r)} | ${recorded[s.name]} |`);
      if (r.fails.length) lines.push("", ...r.fails.map((f) => `- ${s.name} ${f}`), "");
    }
    lines.push("", "별칭 사전은 지금 도감 slug에 맞췄으므로(예: smith-machine → smith-machine-squat) 실습판 자료에서 잡히는 별칭이 조금 다를 수 있다.", "");
  } else {
    lines.push("실습 저장소가 없어 건너뛰었다.", "");
  }

  // ---------- ② 앱 검색 (Gemini 임베딩) ----------
  const store = getStore();
  const cachePath = ".cache/chat-eval-queries.json";
  mkdirSync(".cache", { recursive: true });
  const cache: Record<string, string> = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, "utf8")) : {};
  const all = sets.flatMap((s) => s.questions);
  for (const q of all) {
    const key = `${EMBED_MODEL}|${q.question}`;
    if (!cache[key]) cache[key] = toBase64(await embedOne(embedInput(q.question, "query")));
  }
  writeFileSync(cachePath, JSON.stringify(cache));
  const vec: Vec = (q) => fromBase64(cache[`${EMBED_MODEL}|${q.question}`]);
  const none: Vec = () => null;

  lines.push(`## ② 앱 검색 (도감 ${new Set(store.chunks.map((c) => c.exercise).filter(Boolean)).size}개 운동 · 청크 ${store.chunks.length}개 · ${EMBED_MODEL} ${store.dim}차원)`, "");
  const d = DEFAULT_SEARCH;
  const rows: { name: string; opts: SearchOptions; vec: Vec }[] = [
    { name: "벡터만 + 확장 + 메타", opts: { ...d, mode: "vector" }, vec },
    { name: "BM25만 + 확장 + 메타 (임베딩 실패 시 쓰는 길)", opts: d, vec: none },
    { name: "하이브리드 α=0.5", opts: { ...d, alpha: 0.5 }, vec },
    { name: `**하이브리드 α=${d.alpha} (기본, 임계값 ${d.weakThreshold})**`, opts: d, vec },
    { name: "하이브리드 α=0.85", opts: { ...d, alpha: 0.85 }, vec },
  ];
  lines.push("| 세팅 | 튜닝용 적중@5 | MRR | 판단 | 확인용 적중@5 | MRR | 판단 |", "|---|---|---|---|---|---|---|");
  for (const row of rows) {
    const [a, b] = sets.map((s) => evaluate(store, s.questions, row.vec, row.opts));
    lines.push(`| ${row.name} | ${fmt(a)} | ${fmt(b)} |`);
  }

  lines.push("", "### 근거 약함 임계값 (기본 세팅, 66문항 판단)", "", "| 임계값 | 판단 | 틀린 질문 |", "|---|---|---|");
  for (const t of [0.5, 0.55, 0.6, 0.62, 0.64, 0.66, 0.68, 0.7, 0.75]) {
    const fails = sets.flatMap((s) => evaluate(store, s.questions, vec, { ...d, weakThreshold: t }).fails.filter((f) => f.includes("판단")));
    lines.push(`| ${t} | ${(((all.length - fails.length) / all.length) * 100).toFixed(0)}% | ${fails.map((f) => f.split(" ")[0]).join(", ") || "-"} |`);
  }

  lines.push("", "### 기본 세팅 실패 목록", "");
  const fails = sets.flatMap((s) => evaluate(store, s.questions, vec, d).fails.map((f) => `- ${s.name} ${f}`));
  lines.push(...(fails.length ? fails : ["- 없음"]));

  lines.push("", "### 질문별 최고 코사인 (임계값 근거)", "", "| 질문 | 기대 | 최고 코사인 | 감지 | 판단 |", "|---|---|---|---|---|");
  for (const q of all) {
    const r = search(store, q.question, vec(q), d);
    const ent = [...r.analysis.exercises, ...r.analysis.groups].join(", ") || "-";
    lines.push(`| ${q.id} ${q.question} | ${q.expect} | ${r.topCos.toFixed(3)} | ${ent} | ${r.decision.kind} |`);
  }

  writeFileSync("docs/chat-retrieval.md", lines.join("\n") + "\n");
  console.log(lines.filter((l) => !l.startsWith("| q") && !l.startsWith("| h")).join("\n"));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

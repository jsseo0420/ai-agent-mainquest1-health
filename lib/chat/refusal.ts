// 답하지 않을 때 보여 줄 안내. LLM을 부르지 않고 규칙으로 만든다 (실습판 refusal.ts를 친근한 말투로).
import { eunNeun } from "./chunks";
import type { SearchResult } from "./search";
import type { Refusal, Source } from "./types";

export const EXAMPLE_QUESTIONS = [
  "랫풀다운 자세 알려 줘",
  "벤치프레스 자리 없으면 뭐 해?",
  "스쿼트 할 때 조심할 거 있어?",
  "등 운동 뭐 있어?",
];

/** 기구 상세에서 "이 운동 물어보기"로 들어왔을 때 보여 줄 질문 */
export function questionsAbout(name: string): string[] {
  const n = name.replace(/\s*\(.*\)\s*/g, "");
  return [`${n} 자세 알려 줘`, `${n} 할 때 조심할 거 있어?`, `${n} 대신 할 만한 운동 있어?`];
}

const OOS: Record<string, string> = {
  prescription: "무게·횟수·세트·루틴",
  diet: "식단·보충제",
  anatomy: "근육 해부학",
  pain: "통증",
};

function linkOf(s: SearchResult["top"][number]): Source {
  return { n: 0, title: s.chunk.title, sectionKo: s.chunk.sectionKo, href: s.chunk.href };
}

// 같은 페이지가 두 번 나오지 않게 (상세 주소 기준)
function uniqueLinks(items: SearchResult["top"], max: number): Source[] {
  const seen = new Set<string>();
  const out: Source[] = [];
  for (const s of items) {
    if (seen.has(s.chunk.href)) continue;
    seen.add(s.chunk.href);
    out.push(linkOf(s));
    if (out.length >= max) break;
  }
  return out;
}

export function buildRefusal(result: SearchResult): Refusal | null {
  const d = result.decision;
  if (d.kind !== "refuse") return null;

  switch (d.reason) {
    case "pain":
      return {
        message:
          "아픈 곳이 있다면 오늘은 무리하지 말고 쉬어 가요. 통증은 제가 판단할 수 없어서, 병원이나 물리치료사 선생님께 먼저 물어봐 주세요.",
        links: [],
        suggestions: EXAMPLE_QUESTIONS.slice(0, 3),
      };
    case "out-of-scope":
      return {
        message: `${eunNeun(d.outOfScope.map((k) => OOS[k]).join(", "))} 도감에서 다루지 않아서 답하기 어려워요. 기구 쓰는 법이나 자세, 주의할 점, 부위별·대체 운동은 얼마든지 물어봐 주세요!`,
        links: [],
        suggestions: EXAMPLE_QUESTIONS.slice(0, 3),
      };
    case "variant": {
      const v = result.analysis.variantMismatch!;
      return {
        message: `도감에는 ${v.requested} 방식은 없고 ${v.title}만 있어요. 없는 자세를 지어내진 않을게요. 도감에 있는 운동으로 물어보면 바로 알려 드릴게요.`,
        links: uniqueLinks(result.ranked.filter((s) => s.chunk.exercise === v.exercise), 1),
        suggestions: questionsAbout(v.title).slice(0, 2),
      };
    }
    case "not-found":
      return {
        message: "아직 도감에 없는 운동이에요. 이름을 조금 다르게 적어 보거나, 비슷한 운동을 확인해 봐요.",
        links: uniqueLinks(result.top, 2),
        suggestions: EXAMPLE_QUESTIONS.slice(0, 3),
      };
    case "weak":
      return {
        message: "도감에서 딱 맞는 내용을 못 찾았어요. 운동 이름이나 부위를 넣어서 다시 물어봐 줄래요?",
        links: uniqueLinks(result.top, 2),
        suggestions: EXAMPLE_QUESTIONS.slice(0, 3),
      };
  }
}

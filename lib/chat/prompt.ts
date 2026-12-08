// 프롬프트 조립: 검색 결과를 번호 붙인 근거 블록으로 바꾼다.
// 실습판의 엄격 인용(strict) 규칙을 그대로 두고, 말투만 앱에 맞게 짧고 친근하게 바꿨다.
import { eunNeun } from "./chunks";
import type { SearchResult } from "./search";
import type { Source } from "./types";

const OOS_KO: Record<string, string> = {
  prescription: "무게·횟수·세트·루틴",
  diet: "식단·보충제",
  pain: "통증·부상",
  anatomy: "근육 해부학",
};

export type BuiltPrompt = { system: string; user: string; sources: Source[] };

export function buildPrompt(result: SearchResult): BuiltPrompt {
  const sources: Source[] = result.top.map((s, i) => ({
    n: i + 1,
    title: s.chunk.title,
    sectionKo: s.chunk.sectionKo,
    href: s.chunk.href,
  }));

  const rules = [
    "너는 헬스 입문자용 도감 앱 '맵슬(MAPSCLE)'의 운동 도우미야.",
    "아래 [근거]에 적힌 내용으로만 답해. 근거에 없는 사실(무게·횟수·세트, 식단, 통증 판단, 근거에 없는 운동·자세)은 지어내거나 덧붙이지 마.",
    "근거를 쓴 문장 끝에는 근거 번호를 [1]처럼 붙여. 여러 근거면 [1][3]처럼 붙여. 근거에 없는 번호는 쓰지 마.",
    "질문 전체를 근거로 전혀 답할 수 없을 때만 다른 말 없이 \"도감 자료에서 답을 찾지 못했어요.\"라고 말해.",
    "질문한 부위는 근거에 있는데 세부 조건(예: 덤벨로만, 아랫가슴만)에 딱 맞는 운동이 근거에 없으면, '찾지 못했어요'로 끝내지 말고 \"도감에는 ○○에 맞는 운동이 따로 없어요.\"라고 한 문장으로 밝힌 뒤 근거에 있는 같은 부위 운동을 안내해. 근거에 없는 운동을 새로 만들지는 마.",
    "질문한 기구·방식이 근거와 다르면(예: 질문은 바벨, 근거는 머신) 도감에는 근거에 있는 것만 있다고 먼저 밝히고, 그 운동만 안내해.",
    "'자극이 안 와요', '잘 안 돼요'처럼 증상을 물으면 근거의 요령·자세·주의사항에서 고칠 점을 골라 안내해. 근거에 그 운동의 요령·자세가 있으면 '찾지 못했어요'라고 하지 마.",
    "'X 말고', 'X 대신'이라고 물으면 답에 X는 넣지 마.",
    "통증이나 부상이 있는지 판단하거나 진단하지 마.",
    "모든 문장(목록 항목 포함)은 반드시 근거 번호로 끝나야 해. 번호를 붙일 수 없는 문장은 쓰지 마.",
    "근거 문장을 쉬운 말로 바꿔 말하는 것은 괜찮지만, 근거에 없는 이유·효과·숫자를 새로 만들지 마.",
    "말투는 친구에게 알려 주듯 짧고 친근한 해요체로 해. 목록 항목까지 모든 문장을 '~요'로 끝내고 반말('~해', '~마')이나 '~한다'는 쓰지 마. 예: \"바를 윗가슴까지 당겨요 [1].\" 인사말이나 맺음말은 쓰지 마. 헬스장에서 바로 따라 할 수 있게 핵심만, 순서가 있으면 번호 목록으로 써.",
    "마크다운은 번호 목록과 '- ' 목록만 써. 표·제목(#)·굵게(**)는 쓰지 마.",
  ];
  if (result.decision.kind === "partial") {
    const what = result.decision.outOfScope.map((k) => OOS_KO[k]).join(", ");
    rules.push(
      `질문에 도감이 다루지 않는 내용(${what})이 섞여 있어. 근거로 답할 수 있는 부분(자세·주의사항·대체 운동 등)은 평소처럼 근거 번호를 붙여 답하고, ${what}에 대해서는 숫자나 추천을 말하지 말고 맨 끝에 "${eunNeun(what)} 도감에서 다루지 않아요."라고 한 줄만 덧붙여.`,
    );
  }

  const context = result.top
    .map((s, i) => `[${i + 1}] ${s.chunk.id}\n제목: ${s.chunk.title} · ${s.chunk.sectionKo}\n내용:\n${s.chunk.text}`)
    .join("\n\n");

  return {
    system: rules.map((r) => `- ${r}`).join("\n"),
    user: `[근거]\n${context}\n\n[질문]\n${result.analysis.query}`,
    sources,
  };
}

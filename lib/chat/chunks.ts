// 도감(data/equipment.ts, data/muscles.ts) → 사실 단위 청크.
// 실습판(scripts/build-chunks.ts)과 같은 규칙이지만, 스냅샷 없이 앱 데이터에서 바로 만든다.
// 섹션: 개요 / 운동 자세 / 주의사항 / 요령 / 대체 운동, 그리고 부위별 운동 목록.
import { equipmentList, equipmentTypeName, type Equipment } from "@/data/equipment";
import { getMuscle, muscleGroups, muscles, type MuscleId } from "@/data/muscles";
import type { Chunk, Section } from "./types";

export const SECTION_KO: Record<Section, string> = {
  overview: "개요",
  steps: "운동 자세",
  cautions: "주의사항",
  tips: "요령",
  alternatives: "대체 운동",
  list: "부위별 운동 목록",
};

// 동작 종류. 이름의 낱말로 정하고, 위에서부터 먼저 맞는 것을 쓴다 (예: "레그 프레스"는 프레스가 아니라 스쿼트류)
const MOVEMENTS: [RegExp, string][] = [
  [/백 익스텐션|데드리프트|힙 쓰러스트|브릿지/, "힌지"],
  [/레그 ?레이즈|크런치|플랭크/, "코어"],
  [/카프/, "카프 레이즈"],
  [/레그 프레스|스쿼트|런지/, "스쿼트"],
  [/플라이|크로스오버/, "플라이"],
  [/프레스|푸시업|딥스/, "프레스"],
  [/로우|풀다운|풀업|페이스 풀/, "당기기"],
  [/레이즈/, "레이즈"],
  [/컬/, "컬"],
  [/익스텐션|푸시다운/, "익스텐션"],
  [/슈러그/, "슈러그"],
  [/어브덕션|어덕션/, "다리 벌리기·모으기"],
];
const movementOf = (e: Equipment) => MOVEMENTS.find(([re]) => re.test(e.nameKo))?.[1] ?? "기타";

const names = (ids: MuscleId[]) => ids.map((id) => getMuscle(id).name).join(", ");
const groupsOf = (ids: MuscleId[]) => [...new Set(ids.map((id) => getMuscle(id).group))];
const groupName = (id: string) => muscleGroups.find((g) => g.id === id)?.name ?? id;
// 받침이 있으면 "을", 없으면 "를"
const hasBatchim = (w: string) => (w.charCodeAt(w.length - 1) - 0xac00) % 28 !== 0;
const eulReul = (w: string) => (hasBatchim(w) ? `${w}을` : `${w}를`);
/** 받침에 맞춰 "은"/"는"을 붙인다 */
export const eunNeun = (w: string) => (hasBatchim(w) ? `${w}은` : `${w}는`);
const numbered = (lines: string[]) => lines.map((l, i) => `${i + 1}) ${l}`).join("\n");

// 대체 운동: 같은 주동근을 하나 이상 공유하는 다른 운동.
// 첫 번째 주동근이 같으면 먼저, 그다음 동작 종류가 같은 운동을 먼저(사용자 피드백 2026-12-03:
// "케이블 크로스오버 대신이면 플라이 위주로"), 점수가 같으면 다른 기구 종류를 먼저 보여 준다(자리가 없을 때 바꾸기 쉽게).
function alternativesOf(e: Equipment, all: Equipment[]): Equipment[] {
  return all
    .filter((o) => o.slug !== e.slug && o.primaryMuscles.some((m) => e.primaryMuscles.includes(m)))
    .map((o) => {
      let score = o.primaryMuscles.filter((m) => e.primaryMuscles.includes(m)).length;
      if (o.primaryMuscles[0] === e.primaryMuscles[0]) score += 2;
      if (movementOf(o) === movementOf(e)) score += 1.5;
      if (o.type !== e.type) score += 0.5;
      return { o, score };
    })
    .sort((a, b) => b.score - a.score || a.o.nameKo.localeCompare(b.o.nameKo, "ko"))
    .slice(0, 6)
    .map((x) => x.o);
}

export function buildChunks(all: Equipment[] = equipmentList): Chunk[] {
  const chunks: Chunk[] = [];
  const push = (e: Equipment, section: Section, body: string) =>
    chunks.push({
      id: `${e.slug}#${section}`,
      href: `/equipment/${e.slug}`,
      title: e.nameKo,
      section,
      sectionKo: SECTION_KO[section],
      text: `${e.nameKo} · ${SECTION_KO[section]}\n${body}`,
      exercise: e.slug,
      muscles: [...e.primaryMuscles, ...e.secondaryMuscles],
      groups: groupsOf(e.primaryMuscles),
      equipmentType: e.type,
    });

  for (const e of all) {
    push(
      e,
      "overview",
      [
        `영어 이름: ${e.nameEn}`,
        `종류: ${equipmentTypeName(e.type)}`,
        `동작: ${movementOf(e)}`,
        `주동근(주로 쓰는 근육): ${names(e.primaryMuscles)}`,
        `보조근(함께 쓰는 근육): ${e.secondaryMuscles.length ? names(e.secondaryMuscles) : "없음"}`,
        `운동 부위: ${groupsOf(e.primaryMuscles).map(groupName).join(", ")}`,
      ].join("\n"),
    );
    push(e, "steps", numbered(e.steps));
    if (e.cautions.length) push(e, "cautions", e.cautions.map((c) => `- ${c}`).join("\n"));
    if (e.tips.length) push(e, "tips", e.tips.map((t) => `- ${t}`).join("\n"));
    const alts = alternativesOf(e, all);
    if (alts.length) {
      push(
        e,
        "alternatives",
        `${e.nameKo}(동작: ${movementOf(e)}) 대신 같은 주동근(${names(e.primaryMuscles)})을 쓰는 운동. 동작이 비슷한 운동이 먼저예요:\n` +
          alts
            .map((o) => `- ${o.nameKo} (${equipmentTypeName(o.type)}, 동작: ${movementOf(o)}, 주동근: ${names(o.primaryMuscles)})`)
            .join("\n"),
      );
    }
  }

  for (const g of muscleGroups) {
    const groupMuscles = muscles.filter((m) => m.group === g.id).map((m) => m.id);
    const primary = all.filter((e) => e.primaryMuscles.some((m) => groupMuscles.includes(m)));
    const secondary = all.filter((e) => !primary.includes(e) && e.secondaryMuscles.some((m) => groupMuscles.includes(m)));
    const line = (e: Equipment) => `- ${e.nameKo} (${equipmentTypeName(e.type)}, 주동근: ${names(e.primaryMuscles)})`;
    chunks.push({
      id: `group:${g.id}#list`,
      href: `/equipment?group=${g.id}`,
      title: `${g.name} 운동`,
      section: "list",
      sectionKo: SECTION_KO.list,
      text:
        `${g.name} 운동 · ${SECTION_KO.list}\n` +
        `${g.name} 부위 근육: ${names(groupMuscles)}\n` +
        `${eulReul(g.name)} 주로 쓰는 운동:\n${primary.map(line).join("\n")}` +
        (secondary.length ? `\n${eulReul(g.name)} 보조로 쓰는 운동: ${secondary.map((e) => e.nameKo).join(", ")}` : ""),
      muscles: groupMuscles,
      groups: [g.id],
    });
  }
  return chunks;
}

/** 청크 본문 지문. 미리 만든 벡터가 지금 본문과 같은지 확인할 때 쓴다 (FNV-1a 32bit) */
export function textHash(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

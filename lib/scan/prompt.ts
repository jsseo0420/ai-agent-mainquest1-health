// 사진으로 기구 찾기: Gemini에 보내는 프롬프트와 JSON 스키마. 서버(app/api/equipment/identify)에서만 쓴다.
import { equipmentList, equipmentTypeName } from "@/data/equipment";

const CATALOG = equipmentList
  .map((e) => `- ${e.id}: ${e.nameKo} (${e.nameEn}) [${equipmentTypeName(e.type)}]`)
  .join("\n");

export const IDENTIFY_PROMPT = `이 사진은 헬스장에서 찍은 운동 기구 사진일 수 있다. 사진 속 기구가 무엇인지 알아보고,
아래 "도감 운동 목록"에서 이 기구로 하는 운동을 골라라.

도감 운동 목록 (id: 한글 이름 (영문 이름) [종류]):
${CATALOG}

규칙:
- seen: 사진에서 보이는 기구를 한국어로 짧게 쓴다 (예: "레그 프레스 머신", "덤벨 랙", "케이블 타워"). 기구가 없으면 빈 문자열.
- candidates: 이 기구로 하는 도감 운동을 가장 비슷한 순서로 최대 5개. 목록에 있는 id만 쓴다.
  - 전용 머신(예: 레그 프레스, 펙덱)은 그 머신 운동을 첫째로 둔다.
  - 덤벨·바벨·케이블처럼 여러 운동에 쓰는 기구면 그 기구로 하는 도감 운동을 고른다.
  - confidence는 0~1. 기구가 분명히 보이고 목록 운동과 정확히 맞으면 0.8 이상, 비슷하지만 확실하지 않으면 0.4~0.7.
- 헬스 기구가 아니거나(사람 얼굴, 음식, 풍경 등) 너무 흐려 알 수 없으면 seen은 빈 문자열, candidates는 빈 배열로 둔다.
- 사진 속 사람의 얼굴·신원은 묘사하지 않는다.
- 목록에 없는 기구(러닝머신, 사이클 등)면 seen만 쓰고 candidates는 빈 배열로 둔다.`;

export const IDENTIFY_SCHEMA = {
  type: "object",
  properties: {
    seen: { type: "string" },
    candidates: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          confidence: { type: "number" },
        },
        required: ["id", "confidence"],
      },
    },
  },
  required: ["seen", "candidates"],
};

export type IdentifyRaw = { seen?: unknown; candidates?: unknown };

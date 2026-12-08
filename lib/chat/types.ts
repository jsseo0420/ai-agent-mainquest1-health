// 운동 질문 챗봇(/chat) 공통 타입. React·Node 어디서나 쓰는 순수 TS다.
// 실습 저장소(jsseo0420/mapscle-rag)의 src/rag/types.ts를 앱에 맞게 줄였다.
import type { EquipmentType } from "@/data/equipment";

/** 질문 최대 글자 수 (서버·화면 같이 씀) */
export const MAX_QUESTION = 200;

export type Section = "overview" | "steps" | "cautions" | "tips" | "alternatives" | "list";

export type Chunk = {
  /** `<slug>#<section>` 또는 `group:<부위>#list`. 데이터가 같으면 바뀌지 않는다 */
  id: string;
  /** 앱 안 주소. 출처 칩이 이 주소로 이동한다 */
  href: string;
  /** 운동 이름 또는 "등 운동" 같은 부위 목록 이름 */
  title: string;
  section: Section;
  sectionKo: string;
  /** 첫 줄은 "제목 · 섹션", 이후 본문 */
  text: string;
  /** 운동 slug (부위 목록 청크는 없음) */
  exercise?: string;
  muscles: string[];
  /** 부위 ID (주동근 기준) */
  groups: string[];
  equipmentType?: EquipmentType;
};

/** 화면에 보여 줄 출처 칩. 답의 [n]과 번호가 같다 */
export type Source = { n: number; title: string; sectionKo: string; href: string };

/** 검색 단계에서 답하지 않기로 했을 때의 안내 (LLM 호출 없음) */
export type Refusal = {
  message: string;
  /** 가까운 도감 페이지 (있을 때만) */
  links: Source[];
  /** 대신 눌러 볼 질문 */
  suggestions: string[];
};

/** /api/chat 응답 스트림의 한 줄(NDJSON) */
export type ChatEvent =
  | { type: "sources"; sources: Source[] }
  | { type: "token"; text: string }
  | { type: "refusal"; refusal: Refusal }
  | { type: "done" }
  | { type: "error"; message: string };

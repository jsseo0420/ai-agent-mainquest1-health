import { isTimed, type Equipment } from "@/data/equipment";

// 기록 한 줄 글자. 무게 0은 맨몸으로 한 기록이다. 버티는 운동(플랭크)은 횟수 자리에 초를 저장한다.

type SetLike = { weightKg: number; reps: number };

export function repUnit(equipment: Equipment | undefined): "회" | "초" {
  return equipment && isTimed(equipment) ? "초" : "회";
}

// 예: "60kg × 12회", "맨몸 × 15회", "맨몸 × 30초"
export function setText(log: SetLike, equipment: Equipment | undefined): string {
  return `${log.weightKg > 0 ? `${log.weightKg}kg` : "맨몸"} × ${log.reps}${repUnit(equipment)}`;
}

import { getMuscle, type MuscleGroupId, type MuscleId } from "./muscles";

export type ImageCredit = {
  author: string;
  source: string;
  url: string;
};

// 동작 영상: public/videos/<slug>.mp4 (소리 없음, 3~5초 반복, 4:3, 1MB 안팎)
export type Video = {
  src: string;
  // 화면에 읽어 줄 설명 (예: "레그 프레스에서 발판을 밀어 무릎을 펴는 실루엣 영상")
  alt: string;
  // 재생 전·동작 줄이기 설정일 때 보여줄 첫 장. 비우면 동작 그림을 쓴다
  poster?: string;
};

export type Photo = {
  // public/ 아래 경로. 예: "/images/equipment/chest-press.jpg"
  src: string;
  alt: string;
  // 직접 찍은 사진은 비워 두고, 외부 무료 이미지일 때만 출처를 적는다.
  credit?: ImageCredit;
};

// 운동 종류. 케이블·스미스 머신처럼 궤도나 도르래가 정해진 기구는 머신으로 본다.
export type EquipmentType = "machine" | "free-weight" | "bodyweight";

export const equipmentTypes: { id: EquipmentType; name: string }[] = [
  { id: "machine", name: "머신" },
  { id: "free-weight", name: "프리웨이트" },
  { id: "bodyweight", name: "맨몸" },
];

export function isEquipmentType(value: string): value is EquipmentType {
  return equipmentTypes.some((t) => t.id === value);
}

export function equipmentTypeName(type: EquipmentType): string {
  return equipmentTypes.find((t) => t.id === type)!.name;
}

// 무게 없이도 하는 운동. 기록할 때 무게를 비워 둘 수 있다.
// 캡틴스 체어는 기구(머신)로 분류하지만 무게판 없이 몸무게로 한다.
export function isBodyweight(e: Equipment): boolean {
  return e.type === "bodyweight" || e.id === "captains-chair-leg-raise";
}

// 횟수 대신 버틴 시간(초)으로 기록하는 운동
export function isTimed(e: Equipment): boolean {
  return e.id === "plank";
}

export type Equipment = {
  id: string;
  slug: string;
  nameKo: string;
  nameEn: string;
  type: EquipmentType;
  // 동작 그림. 온보딩 그림체 실루엣(주동근만 주황색)으로 운동하는 모습을 그린다.
  // 목록 썸네일과 상세 첫 장에 쓴다.
  illustration?: Photo;
  // 기구 사진. 헬스장에서 기구를 알아보는 용도로, 상세에서 동작 그림 다음 장에 보여준다.
  // 덤벨·바벨·케이블 타워처럼 여러 운동이 같은 기구를 쓰면 비워 둔다.
  // 둘 다 없으면 화면에서 주동근을 강조한 인체 그림으로 대신 보여준다.
  equipmentPhoto?: Photo;
  // 동작 영상. 상세 맨 위 첫 장에서 소리 없이 반복 재생한다. 없으면 동작 그림을 대신 보여준다.
  video?: Video;
  primaryMuscles: MuscleId[];
  secondaryMuscles: MuscleId[];
  steps: string[];
  cautions: string[];
  // 자세를 더 잘 하기 위한 요령. 주의사항(하지 말아야 할 것)과 달리 "이렇게 하면 더 좋다"를 쓴다.
  tips: string[];
  videoUrl?: string;
  // 예전에 쓰던 주소. 이 주소로 들어오면 상세 화면에서 지금 주소로 넘긴다.
  legacySlugs?: string[];
};

export const equipmentList: Equipment[] = [
  {
    id: "chest-press",
    slug: "chest-press",
    nameKo: "체스트 프레스 머신",
    nameEn: "Chest Press Machine",
    type: "machine",
    video: {
      src: "/videos/chest-press.mp4",
      alt: "체스트 프레스 머신에 등을 붙이고 앉은 실루엣이 가슴 높이의 손잡이를 앞으로 밀어 팔을 뻗었다가 천천히 되돌리는 영상",
    },
    illustration: {
      src: "/images/equipment/chest-press-illust.jpg",
      alt: "체스트 프레스 머신에 등을 붙이고 앉은 실루엣이 가슴 높이의 손잡이를 앞으로 밀어 팔을 뻗고, 가슴이 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/chest-press.jpg",
      alt: "등받이와 앞으로 미는 손잡이가 달린 체스트 프레스 머신",
    },
    primaryMuscles: ["chest"],
    secondaryMuscles: ["front-delt", "triceps"],
    steps: [
      "손잡이가 가슴 중간 높이에 오도록 시트 높이를 맞춘다.",
      "등과 머리를 등받이에 붙이고 가슴을 살짝 편다.",
      "숨을 내쉬며 팔꿈치가 거의 펴질 때까지 손잡이를 앞으로 민다.",
      "숨을 들이마시며 가슴이 늘어나는 느낌이 들 때까지 천천히 되돌아온다.",
    ],
    tips: [
      "손잡이를 미는 동안 견갑골을 등받이에 붙인 채 유지하면 가슴에 힘이 더 잘 들어간다.",
    ],
    cautions: [
      "팔꿈치를 끝까지 잠그지 않는다.",
      "어깨가 앞으로 말리거나 들리지 않게 한다.",
    ],
  },
  {
    id: "pec-deck",
    slug: "pec-deck",
    nameKo: "펙덱 플라이 머신",
    nameEn: "Pec Deck Fly Machine",
    type: "machine",
    video: {
      src: "/videos/pec-deck.mp4",
      alt: "펙덱 플라이 머신에 앉은 실루엣이 양옆으로 벌린 손잡이를 가슴 앞까지 끝까지 모았다가 천천히 다시 벌리는 영상",
    },
    illustration: {
      src: "/images/equipment/pec-deck-illust.jpg",
      alt: "펙덱 플라이 머신에 앉은 실루엣이 양옆의 세로 손잡이를 잡고 팔을 넓게 벌린 시작 자세이며, 가슴이 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/pec-deck.jpg",
      alt: "양옆에 팔을 모으는 손잡이가 달린 펙덱 플라이 머신",
    },
    primaryMuscles: ["chest"],
    secondaryMuscles: ["front-delt"],
    steps: [
      "손잡이가 어깨 높이에 오도록 시트를 맞추고 앉는다.",
      "팔꿈치를 살짝 굽힌 채 손잡이를 잡는다.",
      "가슴을 모으는 느낌으로 양팔을 몸 앞에서 모은다.",
      "가슴이 늘어나는 느낌이 들 때까지 천천히 팔을 벌린다.",
    ],
    tips: [
      "손으로 모으기보다 팔꿈치 안쪽으로 큰 원을 그리며 모은다는 느낌으로 움직인다.",
    ],
    cautions: [
      "팔을 너무 뒤로 벌려 어깨에 무리를 주지 않는다.",
      "반동 없이 일정한 속도로 움직인다.",
    ],
  },
  {
    id: "flat-bench-press",
    slug: "flat-bench-press",
    nameKo: "플랫 벤치프레스",
    nameEn: "Flat Bench Press",
    type: "free-weight",
    video: {
      src: "/videos/flat-bench-press.mp4",
      alt: "평평한 벤치에 누운 실루엣이 바벨을 가슴 가운데까지 내렸다가 어깨 위로 곧게 밀어 올리는 영상",
    },
    illustration: {
      src: "/images/equipment/flat-bench-press-illust.jpg",
      alt: "평평한 벤치에 누운 실루엣이 바벨을 가슴 위로 곧게 밀어 올리고, 가슴이 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/flat-bench-press.jpg",
      alt: "바벨이 거치대에 걸린 플랫 벤치프레스 벤치",
    },
    primaryMuscles: ["chest"],
    secondaryMuscles: ["front-delt", "triceps"],
    steps: [
      "벤치에 누워 눈이 바벨 바로 아래에 오게 한다.",
      "어깨너비보다 조금 넓게 바를 잡고 견갑골을 모아 가슴을 편다.",
      "바를 랙에서 들어 올려 가슴 위에 위치시킨다.",
      "숨을 들이마시며 바를 명치 근처까지 천천히 내린다.",
      "숨을 내쉬며 바를 처음 위치로 밀어 올린다.",
    ],
    tips: [
      "발로 바닥을 단단히 밀고, 모아 내린 견갑골을 끝까지 유지한다.",
    ],
    cautions: [
      "처음이라면 빈 바나 가벼운 무게로 시작하고 보조자를 둔다.",
      "엉덩이가 벤치에서 뜨지 않게 한다.",
      "바를 가슴에 튕기지 않는다.",
    ],
  },
  {
    id: "dumbbell-bench-press",
    slug: "dumbbell-bench-press",
    nameKo: "덤벨 벤치 프레스",
    nameEn: "Dumbbell Bench Press",
    type: "free-weight",
    primaryMuscles: ["chest"],
    secondaryMuscles: ["front-delt", "triceps"],
    steps: [
      "평평한 벤치에 앉아 덤벨을 허벅지 위에 세워 두고, 덤벨을 가슴 쪽으로 가져오며 눕는다.",
      "발은 바닥에 붙이고, 견갑골을 모아 벤치에 붙인 채 덤벨을 가슴 옆에 둔다.",
      "숨을 내쉬며 덤벨을 가슴 위로 밀어 올려 팔을 거의 다 편다.",
      "숨을 들이마시며 가슴이 늘어나는 느낌이 들 때까지 천천히 내린다.",
    ],
    tips: [
      "덤벨을 밀면서 양쪽 팔꿈치 안쪽을 서로 가까이 모은다고 생각하면 가슴에 힘이 더 잘 들어간다.",
      "내렸을 때 옆에서 보아 아래팔이 바닥과 수직이면 힘을 주기 편하다.",
    ],
    cautions: [
      "팔꿈치를 어깨 높이까지 활짝 벌리지 않는다. 몸통에서 45~60도 정도만 벌린다.",
      "어깨가 불편할 만큼 덤벨을 깊이 내리지 않는다.",
      "끝난 뒤 누운 채로 덤벨을 옆으로 떨어뜨리지 않는다. 허벅지 쪽으로 가져와 함께 일어난다.",
    ],
  },
  {
    id: "incline-bench-press",
    slug: "incline-bench-press",
    nameKo: "인클라인 벤치프레스",
    nameEn: "Incline Bench Press",
    type: "free-weight",
    video: {
      src: "/videos/incline-bench-press.mp4",
      alt: "비스듬히 세운 벤치에 누운 실루엣이 바벨을 윗가슴까지 내렸다가 곧게 밀어 올리는 영상",
    },
    illustration: {
      src: "/images/equipment/incline-bench-press-illust.jpg",
      alt: "등받이를 비스듬히 세운 벤치에 누운 실루엣이 바벨을 윗가슴 위로 곧게 밀어 올리고, 윗가슴이 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/incline-bench-press.jpg",
      alt: "비스듬히 세운 등받이 벤치와 위쪽 거치대에 바벨이 걸린 인클라인 벤치프레스",
    },
    primaryMuscles: ["chest"],
    secondaryMuscles: ["front-delt", "triceps"],
    steps: [
      "벤치 각도를 30~45도로 맞추고 눕는다.",
      "어깨너비보다 조금 넓게 바를 잡고 견갑골을 모은다.",
      "바를 쇄골 아래 윗가슴 쪽으로 천천히 내린다.",
      "숨을 내쉬며 바를 위로 밀어 올린다.",
    ],
    tips: [
      "바를 쇄골 바로 아래 윗가슴 쪽으로 내리면 윗가슴에 자극이 잘 온다.",
    ],
    cautions: [
      "각도가 너무 높으면 어깨 운동이 되므로 45도를 넘기지 않는다.",
      "처음에는 가벼운 무게로 보조자와 함께 한다.",
    ],
  },
  {
    id: "incline-dumbbell-press",
    slug: "incline-dumbbell-press",
    nameKo: "인클라인 덤벨 프레스",
    nameEn: "Incline Dumbbell Press",
    type: "free-weight",
    video: {
      src: "/videos/incline-dumbbell-press.mp4",
      alt: "비스듬히 세운 벤치에 기대 누운 실루엣이 덤벨 두 개를 윗가슴 옆까지 내렸다가 가슴 위로 밀어 올리는 영상",
    },
    illustration: {
      src: "/images/equipment/incline-dumbbell-press.jpg",
      alt: "비스듬히 세운 벤치에 기대 누운 실루엣이 덤벨 두 개를 가슴 위로 밀어 올리고, 윗가슴이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["chest"],
    secondaryMuscles: ["front-delt", "triceps"],
    steps: [
      "벤치 각도를 30~45도로 맞추고 덤벨을 허벅지 위에 세운 채 앉는다.",
      "등을 기대며 무릎으로 덤벨을 밀어 올려 가슴 옆에 둔다.",
      "견갑골을 모으고 숨을 내쉬며 덤벨을 윗가슴 위로 밀어 올린다.",
      "숨을 들이마시며 팔꿈치가 어깨보다 조금 낮아질 때까지 천천히 내린다.",
      "끝나면 덤벨을 가슴 쪽으로 가져와 허벅지 위로 내린 뒤 일어난다.",
    ],
    tips: [
      "덤벨을 올릴 때 위에서 서로 부딪히지 않을 만큼만 가깝게 모은다.",
    ],
    cautions: [
      "덤벨을 몸 옆으로 던지듯 내려놓지 않는다.",
      "팔꿈치를 몸통과 90도로 벌리지 말고 45~60도 정도로 둔다.",
      "바벨보다 균형 잡기가 어려우니 가벼운 무게로 시작한다.",
    ],
  },
  {
    id: "cable-crossover",
    slug: "cable-crossover",
    nameKo: "케이블 크로스오버",
    nameEn: "Cable Crossover",
    type: "machine",
    video: {
      src: "/videos/cable-crossover.mp4",
      alt: "두 케이블 기둥 사이에 선 실루엣이 양옆으로 벌린 손잡이를 가슴 앞까지 모았다가 끝까지 다시 벌리는 영상",
    },
    illustration: {
      src: "/images/equipment/cable-crossover-v2.jpg",
      alt: "양쪽 케이블 기둥 사이에 선 실루엣이 어깨 높이 도르래의 손잡이를 가슴 앞으로 모으고, 가슴이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["chest"],
    secondaryMuscles: ["front-delt", "triceps"],
    steps: [
      "양쪽 도르래를 어깨 높이에 맞추고 손잡이를 잡는다.",
      "한 발을 앞으로 내딛고 상체를 살짝 숙인다.",
      "팔꿈치를 살짝 굽힌 채 양팔을 앞으로 감싸듯 모아 두 손을 가슴 앞에서 맞댄다.",
      "가슴이 늘어나는 느낌이 들 때까지 천천히 되돌아간다.",
    ],
    tips: [
      "손잡이를 모은 지점에서 1초 멈추고 가슴을 꽉 조인다.",
    ],
    cautions: [
      "허리를 과하게 젖히지 않는다.",
      "팔 힘이 아니라 가슴을 모으는 느낌에 집중한다.",
    ],
  },
  {
    id: "decline-dumbbell-press",
    slug: "decline-dumbbell-press",
    nameKo: "디클라인 덤벨 프레스",
    nameEn: "Decline Dumbbell Press",
    type: "free-weight",
    video: {
      src: "/videos/decline-dumbbell-press.mp4",
      alt: "머리 쪽이 낮게 기울어진 벤치에 누운 실루엣이 덤벨 두 개를 아랫가슴 옆까지 내렸다가 다시 밀어 올리는 영상",
    },
    illustration: {
      src: "/images/equipment/decline-dumbbell-press.jpg",
      alt: "머리 쪽이 낮게 기울어진 벤치에 누운 실루엣이 발목을 롤러에 걸고 덤벨 두 개를 가슴 위로 밀어 올리며, 아랫가슴이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["chest"],
    secondaryMuscles: ["triceps", "front-delt"],
    steps: [
      "디클라인 벤치를 15~30도로 맞추고, 덤벨을 허벅지 위에 세운 채 앉아 발목을 패드 아래에 건다.",
      "덤벨을 가슴에 붙인 채 천천히 등을 대고 누워, 덤벨을 아랫가슴 위로 든다.",
      "숨을 들이마시며 팔꿈치가 몸통보다 조금 낮아질 때까지 덤벨을 아랫가슴 옆으로 천천히 내린다.",
      "숨을 내쉬며 덤벨을 아랫가슴 위로 밀어 올린다.",
      "끝나면 덤벨을 가슴에 붙인 채 상체를 일으켜 앉은 뒤 내려놓는다.",
    ],
    tips: [
      "덤벨을 명치 쪽 아랫가슴 라인으로 내리면 아랫가슴에 자극이 잘 온다.",
    ],
    cautions: [
      "머리가 아래로 향해 피가 쏠리므로, 어지러우면 바로 멈추고 천천히 일어난다.",
      "처음에는 가벼운 무게로 하고, 덤벨을 바닥에 떨어뜨리듯 내려놓지 않는다.",
      "팔꿈치를 끝까지 잠그지 않는다.",
    ],
  },
  {
    id: "chest-dips",
    slug: "chest-dips",
    nameKo: "체스트 딥스",
    nameEn: "Chest Dips",
    type: "bodyweight",
    video: {
      src: "/videos/chest-dips.mp4",
      alt: "평행봉에 몸을 받치고 상체를 숙인 실루엣이 팔꿈치를 굽혀 몸을 내렸다가 팔을 끝까지 펴며 밀어 올리는 영상",
    },
    illustration: {
      src: "/images/equipment/chest-dips.jpg",
      alt: "평행봉을 잡은 실루엣이 상체를 앞으로 기울이고 무릎을 굽혀 몸을 내린 자세이며, 아랫가슴이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["chest"],
    secondaryMuscles: ["triceps", "front-delt"],
    steps: [
      "평행봉을 잡고 팔을 펴서 몸을 들어 올린다.",
      "무릎을 굽혀 발을 뒤로 꼬고, 상체를 앞으로 30도 정도 기울인다.",
      "숨을 들이마시며 팔꿈치를 살짝 벌린 채 가슴이 늘어나는 느낌이 들 때까지 천천히 내려간다.",
      "숨을 내쉬며 손바닥으로 봉을 밀어 처음 위치로 올라온다.",
    ],
    tips: [
      "상체를 앞으로 기울일수록 가슴에, 몸을 세울수록 삼두근에 자극이 더 간다.",
    ],
    cautions: [
      "위팔이 바닥과 평행한 정도까지만 내려간다. 너무 깊이 내려가면 어깨에 무리가 간다.",
      "몸을 반동으로 튕겨 올리지 않는다.",
      "힘들면 어시스트 풀업/딥스 머신으로 보조를 받으며 연습한다.",
    ],
  },
  {
    id: "assisted-dip",
    slug: "assisted-dip",
    nameKo: "어시스트 딥스 머신",
    nameEn: "Assisted Dip Machine",
    type: "machine",
    video: {
      src: "/videos/assisted-dip.mp4",
      alt: "어시스트 머신 무릎 패드에 무릎을 올린 실루엣이 손잡이를 잡고 팔꿈치를 옆으로 굽혀 몸을 내렸다가 팔을 끝까지 펴며 밀어 올리는 영상",
    },
    illustration: {
      src: "/images/equipment/assisted-dip-illust.jpg",
      alt: "어시스트 머신의 무릎 패드에 무릎을 올린 실루엣이 가운데 딥스 손잡이를 잡고 팔꿈치를 굽혀 몸을 내리며, 가슴이 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/assisted-pullup-dip.jpg",
      alt: "맨 위 풀업 손잡이, 가운데 딥스 손잡이, 무릎 패드와 발판이 달린 어시스트 풀업/딥스 머신",
    },
    primaryMuscles: ["chest"],
    secondaryMuscles: ["triceps", "front-delt"],
    steps: [
      "보조 무게를 정한다. 보조 무게가 클수록 쉬워진다.",
      "발판을 밟고 올라가 가운데 딥스 손잡이를 잡고, 무릎을 패드에 올린 뒤 팔을 펴서 몸을 세운다.",
      "숨을 들이마시며 상체를 살짝 앞으로 숙인 채 팔꿈치가 90도가 될 때까지 천천히 내려간다.",
      "숨을 내쉬며 팔을 펴서 몸을 밀어 올린다.",
    ],
    tips: [
      "상체를 살짝 앞으로 숙이고 내려가면 가슴에 자극이 잘 온다. 상체를 세우면 삼두근에 힘이 더 들어간다.",
    ],
    cautions: [
      "너무 깊이 내려가 어깨에 무리를 주지 않는다.",
      "패드에서 내릴 때 발판을 먼저 밟고 내려온다.",
    ],
  },
  {
    id: "high-to-low-cable-fly",
    slug: "high-to-low-cable-fly",
    nameKo: "하이 투 로우 케이블 플라이",
    nameEn: "High-to-Low Cable Fly",
    type: "machine",
    video: {
      src: "/videos/high-to-low-cable-fly.mp4",
      alt: "양쪽 케이블 기둥 사이에 선 실루엣이 옆으로 벌린 팔을 아래로 크게 휘둘러 골반 앞에서 손잡이를 모았다가 다시 벌리는 영상",
    },
    illustration: {
      src: "/images/equipment/high-to-low-cable-fly.jpg",
      alt: "양쪽 케이블 기둥 사이에 선 실루엣이 높은 도르래에서 내려온 손잡이를 몸 앞 아래쪽으로 모으고, 아랫가슴이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["chest"],
    secondaryMuscles: ["front-delt"],
    steps: [
      "양쪽 도르래를 머리보다 높게 맞추고 D자 손잡이를 단다.",
      "양손에 손잡이를 잡고 한 발을 앞으로 내디뎌 서며, 상체를 살짝 앞으로 숙인다.",
      "팔꿈치를 살짝 굽힌 채 숨을 내쉬며 손잡이를 위에서 아래로 당겨 배꼽 앞에서 모은다.",
      "숨을 들이마시며 가슴이 늘어나는 느낌이 들 때까지 천천히 팔을 벌려 돌아간다.",
    ],
    tips: [
      "손을 모은 지점에서 1초 멈추고 아랫가슴을 꽉 조이면 자극이 커진다.",
    ],
    cautions: [
      "팔꿈치를 굽혔다 폈다 하며 팔 힘으로 누르지 않는다. 팔 각도는 고정한다.",
      "팔을 너무 뒤로 벌려 어깨에 무리를 주지 않는다.",
    ],
  },
  {
    id: "push-up",
    slug: "push-up",
    nameKo: "푸시업 (팔굽혀펴기)",
    nameEn: "Push-up",
    type: "bodyweight",
    video: {
      src: "/videos/push-up.mp4",
      alt: "매트에 손과 발끝을 짚은 실루엣이 머리부터 발뒤꿈치까지 일직선을 유지하며, 팔꿈치를 굽혀 가슴을 바닥 가까이 내렸다가 다시 밀어 올리는 영상",
    },
    illustration: {
      src: "/images/equipment/push-up-illust.jpg",
      alt: "매트에 두 손과 발끝을 짚고 팔을 편 실루엣이 머리부터 발뒤꿈치까지 일직선을 만든 푸시업 시작 자세로, 가슴이 주황색으로 강조된 그림",
    },
    // 본문은 free-exercise-db(Unlicense)의 주동근·동작 순서만 참고해 새로 썼다(2026-12-03 운영자 검수).
    primaryMuscles: ["chest"],
    secondaryMuscles: ["front-delt", "triceps", "abs"],
    steps: [
      "손을 어깨너비보다 조금 넓게 바닥에 짚고, 발끝으로 몸을 받쳐 머리부터 발뒤꿈치까지 일직선을 만든다.",
      "숨을 들이마시며 팔꿈치를 굽혀 가슴이 바닥에 거의 닿을 때까지 내려간다.",
      "숨을 내쉬며 바닥을 밀어 팔이 거의 펴질 때까지 올라온다.",
    ],
    tips: [
      "팔꿈치를 몸통에서 45도 정도로 벌리면 어깨 부담이 줄어든다.",
      "처음에는 무릎을 바닥에 대거나 벤치에 손을 짚고 하면 쉽게 시작할 수 있다.",
    ],
    cautions: [
      "허리가 아래로 처지거나 엉덩이가 위로 들리지 않게 한다.",
      "팔꿈치를 몸 옆으로 일자로 벌리지 않는다.",
    ],
  },
  {
    id: "lat-pulldown",
    slug: "lat-pulldown",
    nameKo: "랫풀다운 머신",
    nameEn: "Lat Pulldown Machine",
    type: "machine",
    video: {
      src: "/videos/lat-pulldown.mp4",
      alt: "랫풀다운 머신에 앉은 실루엣을 뒤에서 본 모습으로, 머리 위로 팔을 끝까지 편 뒤 넓게 잡은 바를 머리 앞으로 끌어내렸다가 다시 올리는 영상",
    },
    illustration: {
      src: "/images/equipment/lat-pulldown-illust.jpg",
      alt: "랫풀다운 머신에 앉은 실루엣을 뒤에서 본 모습으로, 위쪽 케이블의 긴 바를 넓게 잡고 끌어내리며, 등 양옆 광배근이 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/lat-pulldown.jpg",
      alt: "허벅지 고정 패드가 달린 의자와 위쪽 케이블에 긴 바가 매달린 랫풀다운 머신",
    },
    primaryMuscles: ["lats"],
    secondaryMuscles: ["biceps", "rear-delt"],
    steps: [
      "허벅지 패드를 맞추고 앉아 바를 어깨너비보다 넓게 잡는다.",
      "가슴을 펴고 상체를 살짝 뒤로 기울인다.",
      "팔꿈치를 옆구리로 끌어내리듯 바를 윗가슴까지 당긴다.",
      "등이 늘어나는 느낌이 들 때까지 천천히 바를 올린다.",
    ],
    tips: [
      "손으로 당기기보다 팔꿈치를 옆구리 쪽으로 끌어내린다는 느낌으로 당긴다.",
    ],
    cautions: [
      "바를 목 뒤로 당기지 않는다.",
      "상체를 크게 흔들어 반동을 쓰지 않는다.",
    ],
  },
  {
    id: "straight-arm-pulldown",
    slug: "straight-arm-pulldown",
    nameKo: "케이블 암 풀다운",
    nameEn: "Straight-Arm Pulldown",
    type: "machine",
    primaryMuscles: ["lats"],
    secondaryMuscles: [],
    steps: [
      "케이블 도르래를 가장 높은 곳에 맞추고 바를 끼운다.",
      "바를 어깨너비로 잡고 한두 걸음 물러서, 무릎을 살짝 굽히고 상체를 조금 숙인다.",
      "숨을 내쉬며 팔을 거의 편 채로 바를 허벅지 앞까지 큰 원을 그리듯 끌어내린다.",
      "숨을 들이마시며 바가 얼굴 높이에 올 때까지 천천히 되돌아간다.",
    ],
    tips: [
      "손보다 겨드랑이 아래로 바를 누른다고 생각하면 등에 자극이 더 잘 온다.",
    ],
    cautions: [
      "팔꿈치를 굽혔다 펴며 팔 힘으로 누르지 않는다. 살짝 굽힌 각도를 그대로 둔다.",
      "상체를 앞뒤로 흔들어 반동을 쓰지 않는다.",
      "올릴 때 어깨가 귀 쪽으로 딸려 올라가지 않게 한다.",
    ],
  },
  {
    id: "seated-cable-row",
    slug: "seated-cable-row",
    nameKo: "시티드 케이블 로우",
    nameEn: "Seated Cable Row",
    type: "machine",
    video: {
      src: "/videos/seated-cable-row.mp4",
      alt: "긴 의자에 앉아 발판에 발을 댄 실루엣이 상체를 세운 채 팔을 앞으로 끝까지 폈다가 V자 손잡이를 배까지 당기는 영상",
    },
    illustration: {
      src: "/images/equipment/seated-cable-row-illust.jpg",
      alt: "긴 의자에 앉아 비스듬한 발판에 발을 댄 실루엣이 상체를 세운 채 V자 손잡이를 배 쪽으로 당기고, 등 옆쪽 광배근이 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/seated-cable-row.jpg",
      alt: "긴 의자 앞에 비스듬한 발판과 V자 손잡이가 달린 케이블이 있는 시티드 케이블 로우",
    },
    primaryMuscles: ["lats"],
    secondaryMuscles: ["traps", "rear-delt", "biceps"],
    steps: [
      "발판에 발을 올리고 무릎을 살짝 굽힌 채 손잡이를 잡는다.",
      "허리를 곧게 세우고 가슴을 편다.",
      "팔꿈치를 뒤로 보내며 손잡이를 배꼽 쪽으로 당긴다.",
      "견갑골을 모았다가 천천히 팔을 앞으로 뻗는다.",
    ],
    tips: [
      "팔로 당기기 전에 견갑골을 먼저 뒤로 모으고, 그다음 팔꿈치를 뒤로 보낸다.",
    ],
    cautions: [
      "당길 때 허리를 뒤로 크게 젖히지 않는다.",
      "등을 둥글게 말지 않는다.",
    ],
  },
  {
    id: "dumbbell-row",
    slug: "dumbbell-row",
    nameKo: "원암 덤벨 로우",
    nameEn: "One-Arm Dumbbell Row",
    type: "free-weight",
    video: {
      src: "/videos/dumbbell-row.mp4",
      alt: "벤치에 한쪽 무릎과 손을 올린 실루엣이 덤벨을 팔이 쭉 펴질 때까지 내렸다가 엉덩이 옆까지 당겨 올리는 영상",
    },
    illustration: {
      src: "/images/equipment/dumbbell-row.jpg",
      alt: "평평한 벤치에 한쪽 무릎과 손을 올린 실루엣이 덤벨 하나를 엉덩이 옆으로 당기고, 겨드랑이 아래 등 옆쪽 광배근이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["lats"],
    secondaryMuscles: ["traps", "rear-delt", "biceps"],
    steps: [
      "벤치에 한쪽 무릎과 같은 쪽 손을 올리고, 반대쪽 발은 바닥에 둔다.",
      "등을 바닥과 거의 평행하게 곧게 펴고 반대 손으로 덤벨을 든다.",
      "숨을 내쉬며 팔꿈치를 엉덩이 쪽으로 끌어올리듯 덤벨을 당긴다.",
      "등이 늘어나는 느낌이 들 때까지 천천히 내린 뒤, 반대쪽도 같은 횟수를 한다.",
    ],
    tips: [
      "덤벨을 위로 들기보다 팔꿈치를 엉덩이 쪽으로 호를 그리며 당긴다.",
    ],
    cautions: [
      "등을 둥글게 말거나 상체를 비틀며 당기지 않는다.",
      "팔 힘이 아니라 등으로 당기는 느낌에 집중한다.",
    ],
  },
  {
    id: "barbell-row",
    slug: "barbell-row",
    nameKo: "바벨 로우",
    nameEn: "Barbell Row",
    type: "free-weight",
    primaryMuscles: ["lats"],
    secondaryMuscles: ["traps", "rear-delt", "biceps"],
    steps: [
      "발을 골반 너비로 벌리고 서서 바벨을 어깨너비보다 조금 넓게 잡는다.",
      "무릎을 살짝 굽히고 엉덩이를 뒤로 빼며, 등을 곧게 편 채 상체를 숙인다. 바는 무릎 앞에 둔다.",
      "숨을 내쉬며 팔꿈치를 뒤로 보내 바를 배 쪽으로 당긴다.",
      "숨을 들이마시며 상체 각도를 그대로 둔 채 팔이 펴질 때까지 천천히 내린다.",
    ],
    tips: [
      "손으로 들기보다 팔꿈치를 천장 쪽으로 보낸다고 생각하면 등에 힘이 더 잘 들어간다.",
      "바를 허벅지에 스치듯 가까이 움직이면 허리 부담이 줄어든다.",
    ],
    cautions: [
      "등과 허리를 둥글게 말지 않는다.",
      "상체를 들썩이며 반동으로 당기지 않는다. 자세가 무너지면 무게를 줄인다.",
      "고개를 억지로 들지 않고 목을 등과 일직선으로 둔다.",
    ],
  },
  {
    id: "t-bar-row",
    slug: "t-bar-row",
    nameKo: "티바 로우 머신",
    nameEn: "T-Bar Row Machine",
    type: "machine",
    video: {
      src: "/videos/t-bar-row.mp4",
      alt: "티바 로우 머신 가슴 패드에 기댄 실루엣이 레버 손잡이를 팔꿈치를 뒤로 보내며 가슴 쪽으로 당겼다가 팔을 쭉 펴며 천천히 내리는 영상",
    },
    illustration: {
      src: "/images/equipment/t-bar-row-illust.jpg",
      alt: "티바 로우 머신 발판에 서서 비스듬한 가슴 패드에 몸을 기댄 실루엣이 팔을 아래로 뻗어 원판 가까이 레버에 달린 손잡이를 잡고, 등 옆쪽 광배근이 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/t-bar-row.jpg",
      alt: "비스듬한 프레임 위에 가슴 받침 패드가 있고, 아래 레버에 넓고 좁은 손잡이와 원판 거는 봉, 뒤쪽에 발판이 달린 티바 로우 머신",
    },
    primaryMuscles: ["lats"],
    secondaryMuscles: ["traps", "rear-delt", "biceps"],
    steps: [
      "발판에 올라서서 비스듬한 가슴 패드에 가슴을 기댄다.",
      "팔을 쭉 뻗어 손잡이를 잡고 등을 곧게 편다.",
      "숨을 내쉬며 팔꿈치를 뒤로 보내 손잡이를 배 쪽으로 당긴다.",
      "견갑골을 모았다가 숨을 들이마시며 천천히 팔을 편다.",
    ],
    tips: [
      "손잡이를 명치 쪽으로 당기고, 맨 끝에서 견갑골을 꽉 모은다.",
    ],
    cautions: [
      "가슴을 패드에서 떼고 반동으로 당기지 않는다.",
      "등을 둥글게 말지 않는다.",
      "어깨를 귀 쪽으로 으쓱 올리며 당기지 않는다.",
    ],
  },
  {
    id: "seated-row-machine",
    slug: "seated-row-machine",
    nameKo: "시티드 로우 머신",
    nameEn: "Seated Row Machine",
    type: "machine",
    video: {
      src: "/videos/seated-row-machine.mp4",
      alt: "시티드 로우 머신에 상체를 세우고 앉은 실루엣이 몸 쪽으로 당긴 손잡이를 앞으로 밀어 팔을 뻗었다가 팔꿈치를 뒤로 보내며 다시 당기는 영상",
    },
    illustration: {
      src: "/images/equipment/seated-row-machine-illust.jpg",
      alt: "시티드 로우 머신에 상체를 세우고 앉은 실루엣이 레버에 달린 손잡이를 몸 쪽으로 당기고, 등 옆쪽 광배근이 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/seated-row-machine.jpg",
      alt: "의자 앞에 레버에 달린 가슴 패드가 있고, 위쪽에서 내려온 팔 끝에 손잡이 한 쌍과 옆에 무게 추가 있는 시티드 로우 머신",
    },
    primaryMuscles: ["lats"],
    secondaryMuscles: ["traps", "rear-delt", "biceps"],
    steps: [
      "손잡이가 가슴 높이에 오도록 시트를, 팔을 뻗으면 손잡이가 닿도록 가슴 패드를 맞춘다.",
      "가슴을 패드에 붙이고 손잡이를 잡는다.",
      "숨을 내쉬며 팔꿈치를 뒤로 보내 손잡이를 몸 쪽으로 당긴다.",
      "견갑골을 모았다가 숨을 들이마시며 천천히 팔을 편다.",
    ],
    tips: [
      "팔꿈치를 몸에 붙이면 광배근, 양옆으로 벌리면 등 위쪽에 자극이 더 간다.",
    ],
    cautions: [
      "가슴이 패드에서 떨어질 만큼 상체를 뒤로 젖히지 않는다.",
      "어깨를 으쓱 올리지 말고 팔꿈치로 당기는 느낌을 유지한다.",
    ],
  },
  {
    // 예전 "어시스트 풀업/딥스 머신"을 풀업과 딥스로 나눴다. 저장된 즐겨찾기·기록이 이 id를
    // 가리키므로 id는 그대로 두고 주소(slug)만 바꿨다. 옛 주소는 상세 화면에서 새 주소로 넘긴다.
    id: "assisted-pullup-dip",
    slug: "assisted-pullup",
    legacySlugs: ["assisted-pullup-dip"],
    nameKo: "어시스트 풀업 머신",
    nameEn: "Assisted Pull-up Machine",
    type: "machine",
    video: {
      src: "/videos/assisted-pullup.mp4",
      alt: "어시스트 머신 무릎 패드에 무릎을 올린 실루엣을 뒤에서 본 모습으로, 위쪽 손잡이를 넓게 잡고 몸을 끌어올렸다가 천천히 내리는 영상",
    },
    illustration: {
      src: "/images/equipment/assisted-pullup-illust.jpg",
      alt: "어시스트 머신의 무릎 패드에 무릎을 올린 실루엣을 뒤에서 본 모습으로, 위쪽 손잡이를 넓게 잡고 몸을 끌어올리며, 등 양옆 광배근이 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/assisted-pullup-dip.jpg",
      alt: "맨 위 풀업 손잡이, 가운데 딥스 손잡이, 무릎 패드와 발판이 달린 어시스트 풀업/딥스 머신",
    },
    primaryMuscles: ["lats"],
    secondaryMuscles: ["biceps", "rear-delt"],
    steps: [
      "보조 무게를 정한다. 보조 무게가 클수록 쉬워진다.",
      "발판을 밟고 올라가 위쪽 손잡이를 어깨보다 넓게 잡고 무릎을 패드에 올린다.",
      "숨을 내쉬며 가슴을 펴고 턱이 손잡이 위로 갈 때까지 몸을 당긴다.",
      "숨을 들이마시며 팔이 거의 펴질 때까지 천천히 버티며 내려간다.",
    ],
    tips: [
      "처음에는 보조 무게를 넉넉히 두고, 익숙해지면 조금씩 줄여 간다.",
      "팔로 당기기보다 팔꿈치를 옆구리 쪽으로 끌어내린다는 느낌으로 당기면 등에 자극이 잘 온다.",
    ],
    cautions: [
      "패드에서 내릴 때 발판을 먼저 밟고 내려온다.",
      "반동을 써서 몸을 흔들며 올라가지 않는다.",
    ],
  },
  {
    id: "pull-up",
    slug: "pull-up",
    nameKo: "풀업 (턱걸이)",
    nameEn: "Pull-up",
    type: "bodyweight",
    video: {
      src: "/videos/pull-up.mp4",
      alt: "철봉에 매달린 실루엣을 뒤에서 본 모습으로, 팔을 편 자세에서 팔꿈치를 아래로 끌어내리며 머리가 철봉 위로 올라올 때까지 몸을 당겼다가 천천히 내려오는 영상",
    },
    illustration: {
      src: "/images/equipment/pull-up-illust.jpg",
      alt: "철봉을 어깨너비보다 조금 넓게 잡고 팔을 편 채 매달린 실루엣을 뒤에서 본 모습으로, 등 양옆 광배근이 주황색으로 강조된 그림",
    },
    // 본문은 free-exercise-db(Unlicense)의 주동근·동작 순서만 참고해 새로 썼다(2026-12-03 운영자 검수).
    primaryMuscles: ["lats"],
    secondaryMuscles: ["biceps", "rear-delt", "traps"],
    steps: [
      "손바닥이 앞을 향하게 철봉을 어깨너비보다 조금 넓게 잡고 매달린다.",
      "어깨를 귀에서 멀어지게 끌어내리고 가슴을 살짝 편다.",
      "숨을 내쉬며 팔꿈치를 옆구리 쪽으로 끌어내린다는 느낌으로 턱이 철봉 위로 올라갈 때까지 몸을 당긴다.",
      "숨을 들이마시며 팔이 거의 펴질 때까지 천천히 내려온다.",
    ],
    tips: [
      "한 번도 어렵다면 어시스트 풀업 머신이나 밴드로 무게를 덜고 연습하면 좋다.",
      "손보다 팔꿈치를 당긴다고 생각하면 등에 힘이 더 잘 들어간다.",
    ],
    cautions: [
      "몸을 흔들어 반동으로 올라가지 않는다.",
      "내려올 때 힘을 빼고 뚝 떨어지지 않는다.",
    ],
  },
  {
    id: "back-extension",
    slug: "back-extension",
    nameKo: "백 익스텐션 벤치",
    nameEn: "Back Extension Bench",
    type: "bodyweight",
    video: {
      src: "/videos/back-extension.mp4",
      alt: "백 익스텐션 벤치에 엉덩이를 걸치고 팔짱을 낀 실루엣이 상체를 천천히 내렸다가 몸이 일직선이 될 때까지 다시 들어 올리는 영상",
    },
    illustration: {
      src: "/images/equipment/back-extension-illust.jpg",
      alt: "45도 백 익스텐션 벤치에 골반을 걸치고 발목을 고정한 실루엣이 팔짱을 낀 채 머리부터 발끝까지 일직선으로 몸을 세우고, 허리 척추기립근이 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/back-extension.jpg",
      alt: "비스듬한 프레임 위쪽에 골반 받침 패드, 아래쪽에 발판과 발목 고정 롤러가 달린 45도 백 익스텐션 벤치",
    },
    primaryMuscles: ["erectors"],
    secondaryMuscles: ["glutes", "hamstrings"],
    steps: [
      "패드가 골반 바로 아래에 오도록 높이를 맞추고 발목을 고정한다.",
      "팔을 가슴 앞에 교차하고 몸을 일직선으로 만든다.",
      "허리를 곧게 유지한 채 상체를 천천히 숙인다.",
      "엉덩이와 허리 힘으로 몸이 일직선이 될 때까지 올라온다.",
    ],
    tips: [
      "허리를 젖히기보다 엉덩이를 조여 몸을 일으킨다는 느낌으로 올라온다.",
    ],
    cautions: [
      "올라올 때 허리를 과하게 젖히지 않는다.",
      "허리 통증이 있다면 운동을 멈춘다.",
    ],
  },
  {
    id: "dumbbell-shrug",
    slug: "dumbbell-shrug",
    nameKo: "덤벨 슈러그",
    nameEn: "Dumbbell Shrug",
    type: "free-weight",
    video: {
      src: "/videos/dumbbell-shrug.mp4",
      alt: "양손에 덤벨을 들고 선 실루엣이 팔을 편 채 어깨만 귀 쪽으로 들어 올렸다가 천천히 내리는 영상",
    },
    illustration: {
      src: "/images/equipment/dumbbell-shrug.jpg",
      alt: "선 자세의 실루엣이 양손에 덤벨을 들고 어깨를 끌어올리고, 목과 어깨 사이 승모근이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["traps"],
    secondaryMuscles: [],
    steps: [
      "양손에 덤벨을 들고 팔을 몸 옆에 늘어뜨린 채 선다.",
      "가슴을 펴고 시선은 정면을 본다.",
      "견갑골을 뒤로 모아준다.",
      "숨을 내쉬며 어깨를 귀 쪽으로 똑바로 끌어올린다.",
      "위에서 잠깐 멈췄다가 숨을 들이마시며 천천히 내린다.",
    ],
    tips: [
      "어깨를 올릴 때는 견갑골을 쥐어짠다는 느낌으로 승모근을 위로 올려준다.",
    ],
    cautions: [
      "어깨를 앞뒤로 돌리지 말고 위아래로만 움직인다.",
      "팔꿈치를 굽혀 팔 힘으로 들지 않는다.",
      "고개를 앞으로 빼지 않는다.",
    ],
  },
  {
    id: "shoulder-press",
    slug: "shoulder-press",
    nameKo: "숄더 프레스 머신",
    nameEn: "Shoulder Press Machine",
    type: "machine",
    video: {
      src: "/videos/shoulder-press.mp4",
      alt: "숄더 프레스 머신에 등을 붙이고 앉은 실루엣이 머리 위로 뻗은 손잡이를 내렸다가 다시 팔을 쭉 펴며 밀어 올리는 영상",
    },
    illustration: {
      src: "/images/equipment/shoulder-press-illust.jpg",
      alt: "숄더 프레스 머신에 등을 붙이고 앉은 실루엣이 어깨 높이의 손잡이를 머리 위로 밀어 올리고, 어깨가 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/shoulder-press.jpg",
      alt: "세운 등받이 의자 양옆 어깨 높이에 위로 미는 손잡이가 있고 옆에 무게 추가 달린 숄더 프레스 머신",
    },
    primaryMuscles: ["front-delt", "side-delt"],
    secondaryMuscles: ["triceps", "traps"],
    steps: [
      "손잡이가 어깨 높이에 오도록 시트를 맞춘다.",
      "등을 등받이에 붙이고 손잡이를 잡는다.",
      "숨을 내쉬며 손잡이를 머리 위로 밀어 올린다.",
      "손잡이가 어깨 높이에 올 때까지 천천히 내린다.",
    ],
    tips: [
      "팔꿈치가 손목 바로 아래에 오도록 유지하며 손잡이를 민다.",
    ],
    cautions: [
      "허리를 등받이에서 떼고 젖히지 않는다.",
      "팔꿈치를 끝까지 잠그지 않는다.",
    ],
  },
  {
    id: "lateral-raise",
    slug: "lateral-raise",
    nameKo: "레터럴 레이즈 머신",
    nameEn: "Lateral Raise Machine",
    type: "machine",
    video: {
      src: "/videos/lateral-raise.mp4",
      alt: "레터럴 레이즈 머신에 앉은 실루엣이 어깨 높이로 벌린 팔을 몸 옆에 붙을 때까지 내렸다가 다시 어깨 높이까지 들어 올리는 영상",
    },
    illustration: {
      src: "/images/equipment/lateral-raise-illust.jpg",
      alt: "레터럴 레이즈 머신에 앉은 실루엣을 정면에서 본 모습으로, 팔을 양옆 패드에 대고 어깨 높이까지 들어 올리며, 어깨 바깥쪽이 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/lateral-raise.jpg",
      alt: "등받이 의자 양옆에 팔을 대고 옆으로 들어 올리는 둥근 패드가 달린 레터럴 레이즈 머신",
    },
    primaryMuscles: ["side-delt"],
    secondaryMuscles: ["traps"],
    steps: [
      "어깨가 머신의 회전축과 일직선이 되도록 시트를 맞춘다.",
      "팔 바깥쪽을 패드에 대고 손잡이를 가볍게 잡는다.",
      "팔꿈치로 밀어 올리듯 어깨 높이까지 팔을 든다.",
      "천천히 팔을 내린다.",
    ],
    tips: [
      "손보다 팔꿈치로 패드를 밀어 올린다는 느낌으로 팔을 든다.",
    ],
    cautions: [
      "어깨를 으쓱하며 승모근으로 들어 올리지 않는다.",
      "가벼운 무게로 반복 횟수를 늘리는 것이 좋다.",
    ],
  },
  {
    id: "reverse-pec-deck-fly",
    slug: "reverse-pec-deck-fly",
    nameKo: "리버스 펙덱 플라이 머신",
    nameEn: "Reverse Pec Deck Fly Machine",
    type: "machine",
    video: {
      src: "/videos/reverse-pec-deck-fly.mp4",
      alt: "리버스 펙덱 머신에 가슴 패드를 마주 보고 앉은 실루엣을 뒤에서 본 모습으로, 손잡이를 몸 앞으로 모았다가 양팔을 옆으로 넓게 벌리는 영상",
    },
    illustration: {
      src: "/images/equipment/reverse-pec-deck-fly-illust.jpg",
      alt: "리버스 펙덱 머신에 가슴 패드를 마주 보고 앉은 실루엣을 뒤에서 본 모습으로, 손등이 위로 오게 가로 손잡이를 잡고 양팔을 옆으로 넓게 벌리며, 어깨 뒤쪽이 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/reverse-pec-deck-fly.jpg",
      alt: "높은 등받이 패드가 있는 의자 양옆으로 회전하는 팔과 손잡이가 달린 리버스 펙덱 플라이 머신",
    },
    primaryMuscles: ["rear-delt"],
    secondaryMuscles: ["traps"],
    steps: [
      "펙덱 머신의 손잡이를 뒤쪽 끝으로 돌려 두고, 가슴을 등받이 쪽 패드에 대고 앉는다.",
      "손잡이가 어깨 높이에 오도록 시트를 맞추고 팔을 앞으로 뻗어 잡는다.",
      "팔꿈치를 살짝 굽힌 채 양팔을 옆으로 벌려 몸과 일직선이 될 때까지 당긴다.",
      "천천히 팔을 앞으로 모은다.",
    ],
    tips: [
      "팔꿈치를 살짝 굽힌 채 고정하고, 팔을 벌리며 어깨 뒤쪽을 조인다.",
    ],
    cautions: [
      "어깨를 으쓱하거나 견갑골을 세게 모으면 승모근 운동이 되므로 팔을 벌리는 데 집중한다.",
      "상체를 뒤로 젖혀 반동을 쓰지 않는다.",
    ],
  },
  {
    id: "dumbbell-shoulder-press",
    slug: "dumbbell-shoulder-press",
    nameKo: "덤벨 숄더 프레스",
    nameEn: "Dumbbell Shoulder Press",
    type: "free-weight",
    video: {
      src: "/videos/dumbbell-shoulder-press.mp4",
      alt: "등받이를 세운 벤치에 앉은 실루엣이 머리 위로 든 덤벨 두 개를 어깨 높이까지 내렸다가 다시 밀어 올리는 영상",
    },
    illustration: {
      src: "/images/equipment/dumbbell-shoulder-press.jpg",
      alt: "등받이 벤치에 앉은 실루엣이 덤벨 두 개를 머리 위로 밀어 올리고, 어깨 근육이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["front-delt", "side-delt"],
    secondaryMuscles: ["triceps", "traps"],
    steps: [
      "등받이를 세운 벤치에 앉아 덤벨을 허벅지 위에 세운다.",
      "무릎으로 덤벨을 밀어 올려 어깨 옆, 귀 높이에 둔다. 손바닥은 앞을 본다.",
      "등을 등받이에 붙인 채 숨을 내쉬며 덤벨을 머리 위로 밀어 올린다.",
      "숨을 들이마시며 덤벨이 귀 높이에 올 때까지 천천히 내린다.",
    ],
    tips: [
      "덤벨을 귀 높이 정도까지만 내려 어깨에 긴장을 유지한다.",
    ],
    cautions: [
      "허리를 등받이에서 떼고 젖히지 않는다.",
      "위에서 덤벨끼리 부딪치거나 팔꿈치를 끝까지 잠그지 않는다.",
      "처음에는 가벼운 무게로 양팔 균형부터 맞춘다.",
    ],
  },
  {
    id: "dumbbell-side-lateral-raise",
    slug: "dumbbell-side-lateral-raise",
    nameKo: "덤벨 사이드 레터럴 레이즈",
    nameEn: "Dumbbell Side Lateral Raise",
    type: "free-weight",
    video: {
      src: "/videos/dumbbell-side-lateral-raise.mp4",
      alt: "양손에 덤벨을 든 실루엣이 어깨 높이로 벌린 팔을 몸 옆까지 내렸다가 다시 어깨 높이까지 옆으로 들어 올리는 영상",
    },
    illustration: {
      src: "/images/equipment/dumbbell-side-lateral-raise.jpg",
      alt: "선 자세의 실루엣이 덤벨을 든 양팔을 옆으로 어깨 높이까지 들어 올리고, 어깨 옆쪽이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["side-delt"],
    secondaryMuscles: ["traps"],
    steps: [
      "덤벨을 양손에 들고 발을 골반 너비로 벌려 선다. 상체를 아주 살짝 숙인다.",
      "팔꿈치를 살짝 굽힌 채 고정한다.",
      "숨을 내쉬며 팔꿈치로 밀어 올리듯 양팔을 옆으로 어깨 높이까지 든다.",
      "숨을 들이마시며 천천히 내린다.",
    ],
    tips: [
      "팔꿈치를 살짝 굽히고, 손보다 팔꿈치가 먼저 올라간다는 느낌으로 옆으로 든다.",
    ],
    cautions: [
      "어깨를 으쓱하며 승모근으로 들어 올리지 않는다.",
      "몸을 흔들어 반동을 쓰지 않도록 가벼운 무게로 한다.",
      "팔을 어깨보다 높이 들지 않는다.",
    ],
  },
  {
    id: "dumbbell-front-raise",
    slug: "dumbbell-front-raise",
    nameKo: "덤벨 프론트 레이즈",
    nameEn: "Dumbbell Front Raise",
    type: "free-weight",
    video: {
      src: "/videos/dumbbell-front-raise.mp4",
      alt: "양손에 덤벨을 든 실루엣이 어깨 높이로 앞으로 뻗은 팔을 허벅지 앞까지 내렸다가 다시 어깨 높이까지 들어 올리는 영상",
    },
    illustration: {
      src: "/images/equipment/dumbbell-front-raise.jpg",
      alt: "선 자세의 실루엣이 덤벨을 든 양팔을 앞으로 어깨 높이까지 들어 올리고, 어깨 앞쪽이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["front-delt"],
    secondaryMuscles: ["side-delt"],
    steps: [
      "덤벨을 양손에 들고 허벅지 앞에 둔다. 손등이 앞을 본다.",
      "팔꿈치를 살짝 굽힌 채 고정한다.",
      "숨을 내쉬며 팔을 앞으로 어깨 높이까지 들어 올린다.",
      "숨을 들이마시며 천천히 내린다.",
    ],
    tips: [
      "덤벨을 어깨 높이까지만 들고, 내릴 때는 천천히 버티며 내린다.",
    ],
    cautions: [
      "허리를 뒤로 젖혀 반동으로 들지 않는다.",
      "어깨 높이보다 높이 들지 않는다.",
    ],
  },
  {
    id: "face-pull",
    slug: "face-pull",
    nameKo: "페이스 풀",
    nameEn: "Cable Face Pull",
    type: "machine",
    video: {
      src: "/videos/face-pull.mp4",
      alt: "케이블 기둥을 마주 선 실루엣이 얼굴 높이 로프를 앞으로 팔을 뻗어 놓았다가 팔꿈치를 높이 벌리며 얼굴 쪽으로 당기는 영상",
    },
    illustration: {
      src: "/images/equipment/face-pull-v2.jpg",
      alt: "케이블 기둥을 마주 선 실루엣이 얼굴 높이 도르래의 로프를 팔꿈치를 높이 벌린 채 얼굴 쪽으로 당기고, 어깨 뒤쪽이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["rear-delt"],
    secondaryMuscles: ["traps"],
    steps: [
      "케이블 도르래를 얼굴 높이에 맞추고 로프 손잡이를 단다.",
      "로프 양 끝을 잡고 한두 걸음 물러나 팔을 앞으로 편다.",
      "숨을 내쉬며 팔꿈치를 어깨 높이로 벌리면서 로프를 얼굴 쪽으로 당긴다. 로프 양 끝이 귀 옆으로 벌어진다.",
      "숨을 들이마시며 팔을 천천히 앞으로 편다.",
    ],
    tips: [
      "로프를 당길 때 양손을 바깥으로 벌려 주먹이 귀 옆에 오게 한다.",
    ],
    cautions: [
      "상체를 뒤로 젖혀 몸무게로 당기지 않는다.",
      "팔꿈치가 아래로 처지지 않게 어깨 높이를 유지한다.",
    ],
  },
  {
    id: "barbell-overhead-press",
    slug: "barbell-overhead-press",
    nameKo: "바벨 오버헤드 프레스",
    nameEn: "Barbell Overhead Press",
    type: "free-weight",
    video: {
      src: "/videos/barbell-overhead-press.mp4",
      alt: "선 채로 머리 위로 든 바벨을 쇄골 앞까지 내렸다가 팔을 쭉 펴며 다시 머리 위로 밀어 올리는 실루엣 영상",
    },
    illustration: {
      src: "/images/equipment/barbell-overhead-press.jpg",
      alt: "선 자세의 실루엣이 바벨을 머리 위로 똑바로 밀어 올리고, 어깨 위쪽 근육이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["front-delt", "side-delt"],
    secondaryMuscles: ["triceps", "traps"],
    steps: [
      "바벨을 랙에서 쇄골 높이에 맞추고, 어깨너비보다 조금 넓게 잡는다.",
      "바를 쇄골 위에 올려 랙에서 빼고, 발을 골반 너비로 벌려 선다.",
      "엉덩이와 배에 힘을 주고 숨을 내쉬며 바를 머리 위로 똑바로 밀어 올린다. 바가 얼굴 앞을 지날 때 고개를 살짝 뒤로 뺀다.",
      "팔이 거의 펴지면 숨을 들이마시며 쇄골 높이까지 천천히 내린다.",
    ],
    tips: [
      "바를 밀 때 엉덩이를 꽉 조이면 허리가 덜 젖혀지고 몸이 흔들리지 않는다.",
    ],
    cautions: [
      "허리를 뒤로 젖혀 가슴으로 밀어 올리지 않는다.",
      "처음에는 빈 바나 가벼운 무게로 시작한다.",
      "팔꿈치를 끝까지 잠그지 않는다.",
    ],
  },
  {
    id: "behind-neck-press",
    slug: "behind-neck-press",
    nameKo: "바벨 비하인드 넥 프레스",
    nameEn: "Barbell Behind-the-Neck Press",
    type: "free-weight",
    video: {
      src: "/videos/behind-neck-press.mp4",
      alt: "벤치에 앉은 실루엣을 뒤에서 본 모습으로, 바벨을 머리 위로 밀어 올렸다가 머리 뒤 귀 높이까지 천천히 내리는 영상",
    },
    illustration: {
      src: "/images/equipment/behind-neck-press.jpg",
      alt: "평벤치에 앉은 실루엣을 뒤에서 본 모습으로, 바벨을 목 뒤에 두고 넓게 잡았으며 어깨 근육이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["front-delt", "side-delt"],
    secondaryMuscles: ["triceps", "traps"],
    steps: [
      "벤치를 랙 안에 두고 앉아, 바벨을 어깨너비보다 넓게 잡고 목 뒤 승모근 위에 올린다.",
      "상체를 곧게 세우고 시선은 정면을 본다.",
      "숨을 내쉬며 바를 머리 위로 똑바로 밀어 올린다.",
      "숨을 들이마시며 귀 높이까지만 천천히 내린다.",
    ],
    tips: [
      "팔꿈치가 손목 바로 아래에 오도록 유지하면 어깨가 덜 꺾이고 측면 삼각근에 힘이 잘 들어간다.",
    ],
    cautions: [
      "어깨 부상 위험이 큰 운동이다. 어깨가 뻣뻣하거나 통증이 있다면 하지 말고 바벨 오버헤드 프레스로 대신한다.",
      "바를 목덜미까지 깊게 내리지 말고 귀 높이에서 멈춘다. 반드시 가벼운 무게로 시작한다.",
      "고개를 앞으로 숙여 바가 지나갈 길을 만들지 않는다.",
    ],
  },
  {
    id: "arnold-press",
    slug: "arnold-press",
    nameKo: "아놀드 프레스",
    nameEn: "Arnold Press",
    type: "free-weight",
    video: {
      src: "/videos/arnold-press.mp4",
      alt: "등받이 벤치에 앉아 턱 앞의 덤벨을 손목을 돌리며 머리 위로 밀어 올렸다가 다시 턱 앞으로 내리는 영상",
    },
    illustration: {
      src: "/images/equipment/arnold-press.jpg",
      alt: "등받이 벤치에 앉은 실루엣이 덤벨 두 개를 손등이 앞을 보게 턱 앞에 든 시작 자세이고, 어깨 근육이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["front-delt", "side-delt"],
    secondaryMuscles: ["triceps"],
    steps: [
      "등받이를 세운 벤치에 앉아 덤벨을 턱 앞에 들고, 손바닥이 얼굴을 보게 한다.",
      "숨을 내쉬며 팔꿈치를 양옆으로 벌리고 손목을 돌려, 손바닥이 앞을 보게 하면서 덤벨을 머리 위로 밀어 올린다.",
      "팔이 거의 펴지면 잠깐 멈춘다.",
      "숨을 들이마시며 손목을 반대로 돌려 처음 자세로 천천히 내린다.",
    ],
    tips: [
      "덤벨을 내릴 때 팔꿈치를 몸 앞으로 모으면 어깨 앞쪽이 충분히 늘어나 자극이 커진다.",
    ],
    cautions: [
      "돌리기와 밀기를 반동으로 한 번에 하지 말고 천천히 이어서 한다.",
      "허리를 뒤로 젖히지 않는다.",
    ],
  },
  {
    id: "cable-lateral-raise",
    slug: "cable-lateral-raise",
    nameKo: "케이블 레터럴 레이즈",
    nameEn: "Cable Lateral Raise",
    type: "machine",
    video: {
      src: "/videos/cable-lateral-raise.mp4",
      alt: "케이블 기둥 옆에 서서 몸 앞을 지나는 손잡이를 한 팔로 어깨 높이에서 골반 앞까지 내렸다가 다시 옆으로 들어 올리는 영상",
    },
    illustration: {
      src: "/images/equipment/cable-lateral-raise.jpg",
      alt: "케이블 기둥 옆에 선 실루엣이 맨 아래 도르래에서 몸 앞을 지나온 손잡이를 한 팔로 옆으로 들어 올리고, 어깨 옆쪽이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["side-delt"],
    secondaryMuscles: [],
    steps: [
      "도르래를 가장 낮은 곳에 맞추고 D자 손잡이를 단다.",
      "케이블 기둥 옆에 서서 기둥에서 먼 쪽 손으로 손잡이를 잡는다. 케이블이 몸 앞을 지나게 한다.",
      "팔꿈치를 살짝 굽힌 채 숨을 내쉬며 팔을 옆으로 어깨 높이까지 든다.",
      "숨을 들이마시며 천천히 내린 뒤, 반대쪽 팔도 같은 횟수를 한다.",
    ],
    tips: [
      "케이블은 내릴 때도 계속 당기므로, 끝까지 버티며 천천히 내리면 측면 삼각근에 긴장이 유지된다.",
    ],
    cautions: [
      "상체를 옆으로 기울여 반동으로 들지 않는다.",
      "어깨를 귀 쪽으로 으쓱 올리지 않는다.",
    ],
  },
  {
    id: "dumbbell-rear-delt-raise",
    slug: "dumbbell-rear-delt-raise",
    nameKo: "덤벨 리어 델트 레이즈",
    nameEn: "Dumbbell Rear Delt Raise",
    type: "free-weight",
    video: {
      src: "/videos/dumbbell-rear-delt-raise.mp4",
      alt: "상체를 숙인 채 덤벨을 든 양팔을 옆으로 어깨 높이까지 벌려 들었다가 천천히 내리는 영상",
    },
    illustration: {
      src: "/images/equipment/dumbbell-rear-delt-raise.jpg",
      alt: "상체를 깊이 숙인 실루엣이 덤벨을 든 양팔을 옆으로 벌려 들고, 어깨 뒤쪽이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["rear-delt"],
    secondaryMuscles: ["traps"],
    steps: [
      "양손에 덤벨을 들고 무릎을 살짝 굽힌 채, 등을 곧게 펴고 상체를 바닥과 거의 평행하게 숙인다.",
      "팔을 아래로 늘어뜨리고 손바닥이 서로 마주 보게 한다.",
      "팔꿈치를 살짝 굽힌 채 숨을 내쉬며 양팔을 옆으로 어깨 높이까지 벌려 든다.",
      "숨을 들이마시며 천천히 내린다.",
    ],
    tips: [
      "견갑골을 모으기보다 팔을 바깥으로 멀리 뻗는다는 느낌으로 들면 등보다 어깨 뒤쪽에 자극이 잘 온다.",
    ],
    cautions: [
      "등을 둥글게 말지 않는다. 허리가 불편하면 비스듬한 벤치에 가슴을 대고 한다.",
      "상체를 들어 올리며 반동으로 들지 않는다.",
    ],
  },
  {
    // 2026-12-04 이름을 "스미스 머신 스쿼트"로 바꿨다. 저장된 즐겨찾기·기록 때문에 id는 그대로 둔다.
    id: "smith-machine",
    slug: "smith-machine-squat",
    legacySlugs: ["smith-machine"],
    nameKo: "스미스 머신 스쿼트",
    nameEn: "Smith Machine Squat",
    type: "machine",
    video: {
      src: "/videos/smith-machine-squat.mp4",
      alt: "스미스 머신 바벨을 등에 멘 실루엣이 허벅지가 바닥과 평행한 자세에서 일어섰다가 다시 천천히 앉는 영상",
    },
    illustration: {
      src: "/images/equipment/smith-machine-squat-illust.jpg",
      alt: "스미스 머신의 두 레일 사이에서 바벨을 등 위에 멘 실루엣을 뒤에서 비스듬히 본 모습으로, 허벅지가 바닥과 평행할 때까지 앉으며, 엉덩이와 허벅지 앞쪽이 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/smith-machine.jpg",
      alt: "두 세로 레일 사이에 바벨이 고정되고 아래쪽에 안전 멈춤대가 달린 스미스 머신",
    },
    primaryMuscles: ["quads", "glutes"],
    secondaryMuscles: ["hamstrings", "adductors", "erectors"],
    steps: [
      "바를 어깨 높이로 맞추고 승모근 위에 올린다.",
      "바를 돌려 걸쇠를 풀고, 발을 몸보다 살짝 앞에 어깨너비로 둔다.",
      "허리를 곧게 유지하며 허벅지가 바닥과 평행할 때까지 앉는다.",
      "발바닥 전체로 밀며 일어선다.",
      "운동이 끝나면 바를 돌려 걸쇠에 건다.",
    ],
    tips: [
      "발을 몸보다 살짝 앞에 두면 상체를 세운 채 깊이 앉기 쉽다.",
    ],
    cautions: [
      "어느 높이에서든 바를 걸 수 있는 위치를 먼저 확인한다.",
      "무릎이 안쪽으로 모이지 않게 한다.",
    ],
  },
  {
    id: "barbell-squat",
    slug: "barbell-squat",
    nameKo: "바벨 스쿼트",
    nameEn: "Barbell Squat",
    type: "free-weight",
    video: {
      src: "/videos/barbell-squat.mp4",
      alt: "바벨을 등 위쪽에 얹은 실루엣이 허벅지가 바닥과 평행하게 앉은 자세에서 다리를 펴고 일어섰다가 다시 천천히 앉는 영상",
    },
    illustration: {
      src: "/images/equipment/barbell-squat-illust.jpg",
      alt: "바벨을 등 위쪽에 얹고 허벅지가 바닥과 평행할 때까지 앉은 실루엣으로, 허벅지 앞쪽과 엉덩이가 주황색으로 강조된 그림",
    },
    // 본문은 free-exercise-db(Unlicense)의 주동근·동작 순서만 참고해 새로 썼다(2026-12-03 운영자 검수).
    primaryMuscles: ["quads", "glutes"],
    secondaryMuscles: ["adductors", "hamstrings", "erectors"],
    steps: [
      "스쿼트 랙에서 바를 어깨보다 조금 낮은 높이에 걸고, 안전바를 앉았을 때 바보다 조금 낮게 맞춘다.",
      "바 아래로 들어가 목 바로 아래 승모근 위에 바를 얹고, 양손으로 바를 잡은 채 다리로 밀어 랙에서 들어 올린다.",
      "두세 걸음 뒤로 물러나 발을 어깨너비로 벌리고 발끝을 살짝 바깥으로 향하게 선다.",
      "숨을 들이마시고 배에 힘을 준 뒤, 엉덩이를 뒤로 빼면서 무릎을 굽혀 허벅지가 바닥과 거의 평행해질 때까지 앉는다.",
      "숨을 내쉬며 발바닥 전체로 바닥을 밀어 처음 자세로 일어선다.",
    ],
    tips: [
      "무릎이 발끝과 같은 방향을 향하게 하면 무릎이 안쪽으로 모이는 것을 막을 수 있다.",
      "처음에는 빈 바나 고블릿 스쿼트로 자세를 먼저 익히면 좋다.",
    ],
    cautions: [
      "내려갈 때 허리가 둥글게 말리지 않게 한다.",
      "무릎이 안쪽으로 모이지 않게 한다.",
      "안전바 없이 혼자 무거운 무게로 하지 않는다.",
    ],
  },
  {
    id: "leg-press",
    slug: "leg-press",
    nameKo: "레그 프레스",
    nameEn: "Leg Press",
    type: "machine",
    video: {
      src: "/videos/leg-press.mp4",
      alt: "레그 프레스에 앉은 실루엣이 무릎을 굽혀 발판을 가슴 쪽으로 내렸다가 다리를 펴며 밀어내는 영상",
    },
    illustration: {
      src: "/images/equipment/leg-press-illust.jpg",
      alt: "45도 레그 프레스에 등을 기대고 앉은 실루엣이 비스듬한 발판에 발을 대고 무릎을 굽혀 밀며, 허벅지와 엉덩이가 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/leg-press.jpg",
      alt: "뒤로 기울어진 의자 앞에 비스듬한 레일을 따라 움직이는 큰 발판과 원판 거는 기둥이 달린 45도 레그 프레스",
    },
    primaryMuscles: ["quads", "glutes"],
    secondaryMuscles: ["hamstrings", "adductors"],
    steps: [
      "등과 엉덩이를 시트에 붙이고 앉는다.",
      "발판 가운데에 어깨너비로 발을 올린다.",
      "안전 레버를 풀고 무릎이 약 90도가 될 때까지 천천히 내린다.",
      "발바닥 전체로 밀어 올린다.",
      "운동이 끝나면 안전 레버를 다시 건다.",
    ],
    tips: [
      "발을 발판 위쪽에 두면 엉덩이·허벅지 뒤쪽, 아래쪽에 두면 허벅지 앞쪽에 자극이 더 간다.",
    ],
    cautions: [
      "무릎을 끝까지 잠그지 않는다.",
      "너무 깊이 내려 엉덩이가 시트에서 들리지 않게 한다.",
      "무릎이 안쪽으로 모이지 않게 한다.",
    ],
  },
  {
    id: "leg-extension",
    slug: "leg-extension",
    nameKo: "레그 익스텐션",
    nameEn: "Leg Extension",
    type: "machine",
    video: {
      src: "/videos/leg-extension.mp4",
      alt: "레그 익스텐션 머신에 앉아 편 다리를 무릎을 굽혀 깊게 내렸다가 다시 앞으로 쭉 펴는 영상",
    },
    illustration: {
      src: "/images/equipment/leg-extension-illust.jpg",
      alt: "레그 익스텐션 머신에 앉은 실루엣이 발목 패드를 걸고 무릎을 펴서 다리를 앞으로 뻗으며, 허벅지 앞쪽이 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/leg-extension.jpg",
      alt: "등받이가 있는 의자 앞쪽 아래에 레버로 연결된 발목 패드와 무게 추가 달린 레그 익스텐션 머신",
    },
    primaryMuscles: ["quads"],
    secondaryMuscles: [],
    steps: [
      "무릎이 머신의 회전축과 일직선이 되도록 등받이를 맞춘다.",
      "발목 패드가 발목 바로 위에 오게 한다.",
      "손잡이를 잡고 다리를 앞으로 쭉 편다.",
      "천천히 다리를 내린다.",
    ],
    tips: [
      "다리를 다 폈을 때 1초 멈추고 허벅지 앞쪽을 꽉 조인다.",
    ],
    cautions: [
      "반동으로 차올리지 않는다.",
      "무릎에 통증이 있다면 무게를 줄이거나 멈춘다.",
    ],
  },
  {
    id: "leg-curl",
    slug: "leg-curl",
    nameKo: "레그 컬",
    nameEn: "Leg Curl",
    type: "machine",
    video: {
      src: "/videos/leg-curl.mp4",
      alt: "레그 컬 벤치에 엎드려 무릎을 굽혀 뒤꿈치를 엉덩이 쪽으로 당겼다가 다리를 거의 펴질 때까지 천천히 내리는 영상",
    },
    illustration: {
      src: "/images/equipment/leg-curl-illust.jpg",
      alt: "꺾인 벤치에 엎드려 앞 손잡이를 잡은 실루엣이 발목 패드를 걸고 무릎을 굽혀 발뒤꿈치를 엉덩이 쪽으로 당기며, 허벅지 뒤쪽이 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/leg-curl.jpg",
      alt: "가운데가 꺾인 엎드리는 벤치 끝에 발목 패드가 달리고 머리 쪽에 손잡이가 있는 라잉 레그 컬 머신",
    },
    primaryMuscles: ["hamstrings"],
    secondaryMuscles: ["calves"],
    steps: [
      "무릎이 머신의 회전축과 일직선이 되도록 자리를 잡는다. (누워서 하는 방식과 앉아서 하는 방식이 있다.)",
      "발목 패드가 아킬레스건 위쪽에 오게 한다.",
      "뒤꿈치를 엉덩이 쪽으로 당기듯 무릎을 굽힌다.",
      "천천히 다리를 편다.",
    ],
    tips: [
      "다리를 다 굽혔을 때 1초 멈추고, 펼 때는 2~3초에 걸쳐 천천히 편다.",
    ],
    cautions: [
      "엉덩이가 들리지 않게 한다.",
      "다리를 펼 때 무게를 떨어뜨리지 말고 버틴다.",
    ],
  },
  {
    id: "hack-squat",
    slug: "hack-squat",
    nameKo: "핵 스쿼트 머신",
    nameEn: "Hack Squat Machine",
    type: "machine",
    video: {
      src: "/videos/hack-squat.mp4",
      alt: "핵 스쿼트 머신 등판에 등을 댄 실루엣이 깊게 앉았다가 발판을 밀어 일어서는 영상",
    },
    illustration: {
      src: "/images/equipment/hack-squat-illust.jpg",
      alt: "45도 등판에 등을 대고 어깨 패드 아래 손잡이를 잡은 실루엣이 큰 발판에 발을 올려 무릎을 굽히며 앉고, 허벅지가 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/hack-squat.jpg",
      alt: "어깨 패드가 달린 비스듬한 등판이 45도 레일을 따라 움직이고 아래에 큰 발판이 있는 핵 스쿼트 머신",
    },
    primaryMuscles: ["quads"],
    secondaryMuscles: ["glutes", "hamstrings"],
    steps: [
      "등과 어깨를 패드에 붙이고 발판에 어깨너비로 선다.",
      "안전 레버를 푼다.",
      "허벅지가 발판과 평행할 때까지 천천히 앉는다.",
      "발바닥 전체로 밀며 일어선다.",
      "운동이 끝나면 안전 레버를 다시 건다.",
    ],
    tips: [
      "발을 발판 아래쪽에 두면 허벅지 앞쪽, 위쪽에 두면 엉덩이에 자극이 더 간다.",
    ],
    cautions: [
      "무릎이 안쪽으로 모이지 않게 한다.",
      "등이 패드에서 떨어지지 않게 한다.",
    ],
  },
  {
    id: "dumbbell-squat",
    slug: "dumbbell-squat",
    nameKo: "덤벨 스쿼트 (고블릿)",
    nameEn: "Dumbbell Goblet Squat",
    type: "free-weight",
    video: {
      src: "/videos/dumbbell-squat.mp4",
      alt: "덤벨 하나를 가슴 앞에 세워 든 실루엣이 허벅지가 바닥과 평행한 자세에서 똑바로 일어섰다가 다시 천천히 앉는 영상",
    },
    illustration: {
      src: "/images/equipment/dumbbell-squat.jpg",
      alt: "실루엣이 덤벨 하나를 가슴 앞에 세워 두 손으로 쥐고 허벅지가 바닥과 평행하게 앉았으며, 허벅지 앞쪽과 엉덩이가 주황색으로 강조된 그림",
    },
    primaryMuscles: ["quads", "glutes"],
    secondaryMuscles: ["hamstrings", "adductors"],
    steps: [
      "덤벨 하나를 세워 양손으로 위쪽 끝을 감싸 쥐고 가슴 앞에 붙인다.",
      "발을 어깨너비보다 조금 넓게 벌리고 발끝을 살짝 바깥으로 둔다.",
      "숨을 들이마시며 가슴을 편 채 허벅지가 바닥과 평행할 때까지 앉는다.",
      "숨을 내쉬며 발바닥 전체로 밀어 일어선다.",
    ],
    tips: [
      "덤벨을 가슴에 붙여 들면 상체가 앞으로 쏠리지 않아 자세를 잡기 쉽다.",
    ],
    cautions: [
      "무릎이 안쪽으로 모이지 않게, 발끝 방향으로 밀어낸다.",
      "허리가 둥글게 말리기 전까지만 앉는다.",
      "뒤꿈치가 바닥에서 뜨지 않게 한다.",
    ],
  },
  {
    id: "lunge",
    slug: "lunge",
    nameKo: "런지",
    nameEn: "Lunge",
    type: "bodyweight",
    video: {
      src: "/videos/lunge.mp4",
      alt: "손을 허리에 둔 실루엣을 옆에서 본 모습으로, 두 발을 앞뒤로 벌린 채 뒷무릎이 바닥에 거의 닿을 때까지 몸을 내렸다가 올라오는 영상",
    },
    illustration: {
      src: "/images/equipment/lunge-illust.jpg",
      alt: "손을 허리에 두고 앞무릎과 뒷무릎을 90도로 굽혀 몸을 낮춘 런지 자세의 실루엣으로, 허벅지와 엉덩이가 주황색으로 강조된 그림",
    },
    // 본문은 free-exercise-db(Unlicense)의 주동근·동작 순서만 참고해 새로 썼다(2026-12-03 운영자 검수).
    primaryMuscles: ["quads", "glutes"],
    secondaryMuscles: ["hamstrings", "adductors"],
    steps: [
      "발을 골반 너비로 벌리고 바르게 서서 손은 허리에 둔다.",
      "한 발을 크게 앞으로 내딛는다.",
      "숨을 들이마시며 상체를 곧게 세운 채 뒷무릎이 바닥에 거의 닿을 때까지 몸을 수직으로 내린다.",
      "숨을 내쉬며 앞발 뒤꿈치로 바닥을 밀어 처음 자세로 돌아오고, 다리를 바꿔 반복한다.",
    ],
    tips: [
      "앞무릎이 두 번째 발가락 방향을 향하게 하면 균형 잡기가 쉽다.",
      "익숙해지면 양손에 덤벨을 들고 할 수 있다.",
    ],
    cautions: [
      "앞무릎이 안쪽으로 모이지 않게 한다.",
      "상체를 앞으로 숙이며 내려가지 않는다.",
    ],
  },
  {
    id: "dumbbell-romanian-deadlift",
    slug: "dumbbell-romanian-deadlift",
    nameKo: "덤벨 루마니안 데드리프트",
    nameEn: "Dumbbell Romanian Deadlift",
    type: "free-weight",
    video: {
      src: "/videos/dumbbell-romanian-deadlift.mp4",
      alt: "덤벨 두 개를 든 실루엣이 무릎 각도를 유지한 채 엉덩이를 뒤로 빼며 상체를 숙였다가 엉덩이를 앞으로 밀어 똑바로 서는 영상",
    },
    illustration: {
      src: "/images/equipment/dumbbell-romanian-deadlift.jpg",
      alt: "실루엣이 무릎을 살짝 굽히고 엉덩이를 뒤로 뺀 채 상체를 숙여 덤벨 두 개를 다리 앞으로 내리고, 엉덩이와 허벅지 뒤쪽이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["hamstrings", "glutes"],
    secondaryMuscles: ["erectors"],
    steps: [
      "양손에 덤벨을 들고 발을 골반 너비로 벌려 선다.",
      "무릎을 살짝 굽힌 채 그 각도를 유지한다.",
      "숨을 들이마시며 엉덩이를 뒤로 빼면서 덤벨을 허벅지 앞을 따라 정강이 중간까지 내린다.",
      "허벅지 뒤쪽이 늘어나는 느낌이 들면 숨을 내쉬며 엉덩이를 앞으로 밀어 일어선다.",
    ],
    tips: [
      "허리를 숙인다기보다 엉덩이로 뒤쪽 벽을 민다는 느낌으로 뒤로 뺀다.",
    ],
    cautions: [
      "등을 둥글게 말지 않는다. 허리가 말리기 전까지만 내린다.",
      "덤벨이 몸에서 멀어지지 않게 다리에 붙여 움직인다.",
      "일어선 뒤 허리를 뒤로 젖히지 않는다.",
    ],
  },
  {
    id: "barbell-deadlift",
    slug: "barbell-deadlift",
    nameKo: "바벨 데드리프트",
    nameEn: "Barbell Deadlift",
    type: "free-weight",
    video: {
      src: "/videos/barbell-deadlift.mp4",
      alt: "바닥에 놓인 바벨을 잡은 실루엣이 등을 곧게 편 채 바벨을 다리에 붙여 끝까지 일어섰다가 다시 바닥까지 천천히 내려놓는 영상",
    },
    illustration: {
      src: "/images/equipment/barbell-deadlift-illust.jpg",
      alt: "등을 곧게 편 채 엉덩이를 뒤로 빼고 바닥에 놓인 바벨을 잡은 실루엣으로, 엉덩이와 허벅지 뒤쪽, 허리 아래쪽이 주황색으로 강조된 그림",
    },
    // 본문은 free-exercise-db(Unlicense)의 주동근·동작 순서만 참고해 새로 썼다(2026-12-03 운영자 검수).
    primaryMuscles: ["glutes", "hamstrings", "erectors"],
    secondaryMuscles: ["quads", "traps", "lats"],
    steps: [
      "바가 발 중앙 위에 오도록 서고, 발은 골반 너비로 벌린다.",
      "엉덩이를 뒤로 빼며 무릎을 굽혀 어깨너비로 바를 잡는다. 이때 등은 곧게 펴고 가슴을 살짝 든다.",
      "숨을 들이마시고 배에 힘을 준 뒤, 바를 몸에 붙인 채 다리로 바닥을 밀며 몸을 일으킨다.",
      "끝까지 서면 엉덩이에 힘을 주어 몸을 곧게 세우고, 상체를 뒤로 젖히지 않는다.",
      "엉덩이를 뒤로 빼고 무릎을 굽히며 바를 몸 가까이로 천천히 바닥까지 내려놓는다.",
    ],
    tips: [
      "바가 정강이와 허벅지를 스치듯 가까이 움직이면 허리 부담이 줄어든다.",
      "바를 당기기 전에 겨드랑이에 힘을 주어 바를 몸쪽으로 붙이는 느낌을 만들면 등이 덜 말린다.",
    ],
    cautions: [
      "허리가 둥글게 말린 채로 들어 올리지 않는다.",
      "맨 위에서 상체를 뒤로 과하게 젖히지 않는다.",
      "바가 몸에서 멀어지지 않게 한다.",
    ],
  },
  {
    id: "hip-abduction-adduction",
    slug: "hip-abduction-adduction",
    nameKo: "힙 어브덕션/어덕션 머신",
    nameEn: "Hip Abduction / Adduction Machine",
    type: "machine",
    video: {
      src: "/videos/hip-abduction-adduction.mp4",
      alt: "힙 어브덕션 머신에 앉은 실루엣이 넓게 벌린 두 다리를 안으로 모았다가 패드를 밀어 다시 바깥으로 벌리는 영상",
    },
    illustration: {
      src: "/images/equipment/hip-abduction-adduction-illust.jpg",
      alt: "힙 어브덕션 머신에 앉은 실루엣을 정면에서 본 모습으로, 양 무릎을 바깥으로 넓게 벌리며, 엉덩이 바깥쪽이 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/hip-abduction-adduction.jpg",
      alt: "등받이 의자 앞에 허벅지 양옆을 받치는 패드 한 쌍이 있고 뒤쪽에 무게 추 기둥이 선 힙 어브덕션/어덕션 머신",
    },
    primaryMuscles: ["glutes", "adductors"],
    secondaryMuscles: [],
    steps: [
      "어브덕션(바깥쪽): 패드를 다리 바깥에 두고 앉아 다리를 바깥으로 벌린다.",
      "어덕션(안쪽): 패드를 다리 안쪽에 두고 앉아 다리를 안으로 모은다.",
      "끝 지점에서 잠깐 멈춘다.",
      "천천히 처음 위치로 돌아간다.",
    ],
    tips: [
      "어브덕션은 상체를 살짝 앞으로 숙이면 엉덩이 바깥쪽에 자극이 더 잘 온다.",
    ],
    cautions: [
      "시작 각도를 너무 크게 잡아 무리하지 않는다.",
      "상체를 등받이에 붙이고 반동을 쓰지 않는다.",
    ],
  },
  {
    id: "hip-thrust-machine",
    slug: "hip-thrust-machine",
    nameKo: "힙 쓰러스트 머신",
    nameEn: "Hip Thrust Machine",
    type: "machine",
    illustration: {
      src: "/images/equipment/hip-thrust-machine-illust.jpg",
      alt: "낮은 벤치 패드에 어깨뼈를 걸치고 누운 실루엣이 원판이 달린 레버의 롤러를 골반 위에 얹고 손잡이를 잡은 채 발판에 발을 올려 엉덩이를 내린 자세이고, 엉덩이가 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/hip-thrust-machine.jpg",
      alt: "낮은 등받이 패드 앞에 골반을 누르는 롤러가 레버에 달리고, 앞쪽에 넓은 발판과 원판 거는 봉이 있는 힙 쓰러스트 머신",
    },
    primaryMuscles: ["glutes"],
    secondaryMuscles: ["hamstrings"],
    steps: [
      "등 패드에 날개뼈 아래쪽을 기대고 앉아, 골반 위에 패드나 벨트가 오게 맞춘다.",
      "발을 어깨너비로 두고 엉덩이를 올렸을 때 무릎이 약 90도가 되게 발 위치를 잡는다.",
      "숨을 내쉬며 엉덩이를 조여 상체와 허벅지가 일직선이 될 때까지 골반을 밀어 올린다.",
      "위에서 잠깐 멈췄다가 숨을 들이마시며 천천히 내린다.",
    ],
    tips: [
      "턱을 살짝 당기고 시선을 무릎 쪽에 두면 허리가 덜 젖혀진다.",
    ],
    cautions: [
      "올라갈 때 허리를 젖히지 말고 엉덩이 힘으로 민다.",
      "안전 걸쇠가 있는 기구는 시작 전에 풀고, 끝나면 다시 건다.",
    ],
  },
  {
    id: "glute-bridge",
    slug: "glute-bridge",
    nameKo: "글루트 브릿지",
    nameEn: "Glute Bridge",
    type: "bodyweight",
    primaryMuscles: ["glutes"],
    secondaryMuscles: ["hamstrings"],
    steps: [
      "매트에 등을 대고 누워 무릎을 세우고, 발은 골반 너비로 벌려 바닥에 붙인다.",
      "팔은 몸 옆에 편하게 내려놓고 배에 살짝 힘을 준다.",
      "숨을 내쉬며 뒤꿈치로 바닥을 밀어 어깨부터 무릎까지 일직선이 되게 엉덩이를 들어 올린다.",
      "맨 위에서 엉덩이를 조이며 잠깐 멈췄다가, 숨을 들이마시며 천천히 내린다.",
    ],
    tips: [
      "맨 위에서 정강이가 바닥과 수직이 되게 발 위치를 맞추면 엉덩이에 자극이 더 잘 온다.",
    ],
    cautions: [
      "허리를 꺾어 더 높이 올리려고 하지 않는다.",
      "무릎이 안쪽으로 모이거나 바깥으로 벌어지지 않게 한다.",
      "목으로 밀지 않는다. 몸무게는 어깨와 발로 받친다.",
    ],
  },
  {
    id: "standing-hip-abduction",
    slug: "standing-hip-abduction",
    nameKo: "스탠딩 힙 어브덕션 머신",
    nameEn: "Standing Hip Abduction Machine",
    type: "machine",
    video: {
      src: "/videos/standing-hip-abduction.mp4",
      alt: "발판에 한 발로 서서 손잡이를 잡고, 무릎 위 바깥에 롤러 패드를 댄 오른다리를 곧게 편 채 옆으로 들었다가 천천히 내리는 영상",
    },
    illustration: {
      src: "/images/equipment/standing-hip-abduction-illust.jpg",
      alt: "스탠딩 힙 어브덕션 머신의 발판에 선 실루엣을 뒤에서 비스듬히 본 모습으로, 가슴 높이 손잡이를 잡고 골반 옆 둥근 회전축에 달린 레버의 롤러 패드를 오른쪽 무릎 위 바깥에 댄 채 오른다리를 옆으로 들며, 엉덩이가 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/standing-hip-abduction.jpg",
      alt: "넓은 발판 옆 골반 높이에 둥근 회전축이 있고, 거기서 아래로 내려온 레버 끝에 롤러 패드가 달리며, 가슴 높이 손잡이와 뒤쪽 무게 추가 있는 한 다리용 스탠딩 힙 어브덕션 머신",
    },
    primaryMuscles: ["glutes"],
    secondaryMuscles: [],
    steps: [
      "회전축이 골반 옆에 오도록 서고, 움직일 다리의 바깥쪽 무릎 위에 패드를 댄다.",
      "손잡이를 잡고 상체를 곧게 세운다.",
      "숨을 내쉬며 다리를 곧게 편 채 옆으로 들어 올린다.",
      "천천히 내린 뒤 반대쪽 다리도 같은 횟수를 한다.",
    ],
    tips: [
      "다리를 높이 드는 것보다 엉덩이 옆쪽이 조여지는 범위까지만 천천히 든다.",
    ],
    cautions: [
      "상체를 반대쪽으로 기울이며 다리를 들지 않는다.",
      "발끝이 위를 향하도록 다리를 돌리지 말고 정면을 향하게 한다.",
    ],
  },
  {
    id: "preacher-curl",
    slug: "preacher-curl",
    nameKo: "프리처 컬 머신",
    nameEn: "Preacher Curl Machine",
    type: "machine",
    video: {
      src: "/videos/preacher-curl.mp4",
      alt: "프리처 컬 머신에 앉아 위팔을 패드에 올리고 손잡이를 앞으로 내려 팔을 폈다가 다시 얼굴 쪽으로 말아 올리는 영상",
    },
    illustration: {
      src: "/images/equipment/preacher-curl-illust.jpg",
      alt: "프리처 컬 머신에 앉은 실루엣이 위팔을 비스듬한 패드에 올리고 손잡이를 어깨 쪽으로 들어 올리며, 위팔 앞쪽 이두근이 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/preacher-curl.jpg",
      alt: "의자 앞에 위팔을 올리는 비스듬한 패드가 있고 그 너머에 손잡이 달린 레버와 무게 추가 있는 프리처 컬 머신",
    },
    primaryMuscles: ["biceps"],
    secondaryMuscles: [],
    steps: [
      "겨드랑이가 패드 위 끝에 닿도록 시트 높이를 맞춘다.",
      "팔 뒤쪽을 패드에 붙이고 손잡이를 잡는다.",
      "팔꿈치를 고정한 채 손잡이를 얼굴 쪽으로 당겨 올린다.",
      "팔이 거의 펴질 때까지 천천히 내린다.",
    ],
    tips: [
      "맨 아래에서 팔이 완전히 펴지기 직전까지만 내려 이두근 긴장을 유지한다.",
    ],
    cautions: [
      "팔을 끝까지 펴며 팔꿈치를 꺾지 않는다.",
      "어깨를 들어 반동을 쓰지 않는다.",
    ],
  },
  {
    id: "dumbbell-curl",
    slug: "dumbbell-curl",
    nameKo: "덤벨 컬",
    nameEn: "Dumbbell Curl",
    type: "free-weight",
    video: {
      src: "/videos/dumbbell-curl.mp4",
      alt: "선 자세로 팔꿈치를 옆구리에 고정하고 손바닥이 위를 보게 덤벨을 쥔 채, 팔을 거의 펴질 때까지 내렸다가 다시 어깨 앞으로 들어 올리는 영상",
    },
    illustration: {
      src: "/images/equipment/dumbbell-curl.jpg",
      alt: "선 자세의 실루엣이 팔꿈치를 옆구리에 붙인 채 덤벨 두 개를 손바닥이 위를 보게 들어 올리고, 이두근이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["biceps"],
    secondaryMuscles: [],
    steps: [
      "덤벨을 양손에 들고 서서 손바닥이 앞을 보게 한다.",
      "팔꿈치를 옆구리에 붙여 고정한다.",
      "숨을 내쉬며 팔꿈치만 굽혀 덤벨을 어깨 쪽으로 들어 올린다.",
      "숨을 들이마시며 팔이 거의 펴질 때까지 천천히 내린다.",
    ],
    tips: [
      "덤벨을 들어 올리면서 손바닥이 위를 향하도록 손목을 바깥으로 돌린다.",
    ],
    cautions: [
      "상체를 흔들거나 허리를 젖혀 반동으로 들지 않는다.",
      "팔꿈치가 앞으로 나오지 않게 옆구리에 고정한다.",
    ],
  },
  {
    id: "hammer-curl",
    slug: "hammer-curl",
    nameKo: "해머 컬",
    nameEn: "Hammer Curl",
    type: "free-weight",
    video: {
      src: "/videos/hammer-curl.mp4",
      alt: "선 자세로 팔꿈치를 옆구리에 붙이고 손바닥이 서로 마주 보게 덤벨을 쥔 채, 팔을 허벅지 옆까지 내렸다가 다시 어깨 앞으로 들어 올리는 영상",
    },
    illustration: {
      src: "/images/equipment/hammer-curl.jpg",
      alt: "선 자세의 실루엣이 덤벨 두 개를 망치처럼 세로로 쥐고 어깨 쪽으로 들어 올리고, 이두근이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["biceps"],
    secondaryMuscles: [],
    steps: [
      "덤벨을 양손에 들고 서서 손바닥이 몸 쪽을 보게(덤벨을 세워서) 잡는다.",
      "팔꿈치를 옆구리에 붙여 고정한다.",
      "숨을 내쉬며 덤벨을 세운 채 어깨 쪽으로 들어 올린다.",
      "숨을 들이마시며 천천히 내린다.",
    ],
    tips: [
      "엄지가 위를 향한 채 팔꿈치를 옆구리에 붙이고 들어 올린다.",
    ],
    cautions: [
      "손목을 꺾지 말고 덤벨을 세운 방향을 유지한다.",
      "몸을 흔들어 반동을 쓰지 않는다.",
    ],
  },
  {
    id: "cable-curl",
    slug: "cable-curl",
    nameKo: "케이블 컬",
    nameEn: "Cable Curl",
    type: "machine",
    video: {
      src: "/videos/cable-curl.mp4",
      alt: "케이블 기둥을 마주 보고 서서 팔꿈치를 옆구리에 붙인 채, 맨 아래 도르래에 연결된 바를 허벅지 앞까지 내렸다가 다시 가슴 쪽으로 말아 올리는 영상",
    },
    illustration: {
      src: "/images/equipment/cable-curl-v2.jpg",
      alt: "케이블 기둥을 마주 선 실루엣이 맨 아래 도르래에 연결된 짧은 일자 바를 팔꿈치를 옆구리에 붙인 채 가슴 쪽으로 들어 올리고, 이두근이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["biceps"],
    secondaryMuscles: [],
    steps: [
      "도르래를 가장 낮은 곳에 맞추고 짧은 바 손잡이를 단다.",
      "손바닥이 위를 보게 바를 잡고 한 걸음 물러나 선다.",
      "팔꿈치를 옆구리에 고정한 채 숨을 내쉬며 바를 가슴 쪽으로 당겨 올린다.",
      "숨을 들이마시며 팔이 거의 펴질 때까지 천천히 내린다.",
    ],
    tips: [
      "팔꿈치를 옆구리에 고정하고, 위에서 1초 멈춰 이두근을 조인다.",
    ],
    cautions: [
      "상체를 뒤로 젖혀 몸무게로 당기지 않는다.",
      "내릴 때 무게를 툭 떨어뜨리지 말고 버틴다.",
    ],
  },
  {
    id: "cable-pushdown",
    slug: "cable-pushdown",
    nameKo: "케이블 푸시다운",
    nameEn: "Cable Triceps Pushdown",
    type: "machine",
    video: {
      src: "/videos/cable-pushdown.mp4",
      alt: "케이블 기둥을 마주 보고 서서 팔꿈치를 옆구리에 붙인 채, 맨 위 도르래에 연결된 바를 아래팔이 바닥과 평행해질 때까지 올렸다가 다시 허벅지 앞까지 밀어 내리는 영상",
    },
    illustration: {
      src: "/images/equipment/cable-pushdown-v2.jpg",
      alt: "케이블 기둥을 마주 선 실루엣이 맨 위 도르래에서 내려온 짧은 일자 바를 팔꿈치를 옆구리에 붙인 채 허벅지 앞까지 밀어 내리고, 삼두근이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["triceps"],
    secondaryMuscles: [],
    steps: [
      "도르래를 가장 높은 곳에 맞추고 짧은 바나 로프 손잡이를 단다.",
      "손잡이를 잡고 팔꿈치를 옆구리에 붙인 채 상체를 살짝 숙인다.",
      "숨을 내쉬며 팔꿈치를 고정하고 팔이 거의 펴질 때까지 손잡이를 아래로 민다.",
      "팔뚝이 바닥과 평행해질 때까지 천천히 되돌린다.",
    ],
    tips: [
      "팔꿈치를 옆구리에 고정하고, 아래에서 팔을 끝까지 펴 삼두근을 조인다.",
    ],
    cautions: [
      "팔꿈치가 앞뒤로 움직이면 어깨와 등이 대신 일하므로 옆구리에 고정한다.",
      "상체를 크게 숙여 몸무게로 누르지 않는다.",
    ],
  },
  {
    id: "dumbbell-overhead-extension",
    slug: "dumbbell-overhead-extension",
    nameKo: "덤벨 오버헤드 익스텐션",
    nameEn: "Dumbbell Overhead Triceps Extension",
    type: "free-weight",
    video: {
      src: "/videos/dumbbell-overhead-extension.mp4",
      alt: "벤치에 앉아 덤벨 하나를 두 손으로 쥐고 팔꿈치를 머리 옆에 세운 채, 머리 뒤의 덤벨을 머리 위로 들어 올렸다가 다시 천천히 내리는 모습을 뒤에서 본 영상",
    },
    illustration: {
      src: "/images/equipment/dumbbell-overhead-extension.jpg",
      alt: "벤치에 앉은 실루엣을 뒤에서 본 모습으로, 덤벨 하나를 두 손으로 머리 뒤에서 쥐고 팔꿈치를 위로 세웠으며 위팔 뒤쪽 삼두근이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["triceps"],
    secondaryMuscles: [],
    steps: [
      "등받이를 세운 벤치에 앉아 덤벨 하나를 양손으로 감싸 쥐고 머리 위로 든다.",
      "팔꿈치가 앞을 보게 귀 옆에 붙인다.",
      "숨을 들이마시며 팔꿈치만 굽혀 덤벨을 머리 뒤로 천천히 내린다.",
      "숨을 내쉬며 팔이 거의 펴질 때까지 다시 들어 올린다.",
    ],
    tips: [
      "팔꿈치가 양옆으로 벌어지지 않게 귀 옆에 모은 채 움직인다.",
    ],
    cautions: [
      "팔꿈치가 옆으로 벌어지지 않게 한다.",
      "허리를 젖히지 말고, 덤벨이 머리에 닿지 않도록 가벼운 무게로 시작한다.",
    ],
  },
  {
    id: "lying-triceps-extension",
    slug: "lying-triceps-extension",
    nameKo: "라잉 트라이셉스 익스텐션",
    nameEn: "Lying Triceps Extension",
    type: "free-weight",
    primaryMuscles: ["triceps"],
    secondaryMuscles: [],
    steps: [
      "평평한 벤치에 누워 발을 바닥에 붙이고, 이지바(손잡이가 구부러진 짧은 바)나 짧은 바벨을 어깨너비보다 조금 좁게 잡는다.",
      "팔을 펴서 바를 어깨 위로 든다.",
      "숨을 들이마시며 위팔을 머리 쪽으로 살짝 눕히고, 팔꿈치를 굽혀 바를 정수리 너머로 천천히 내린다.",
      "숨을 내쉬며 팔꿈치를 펴 처음 자세로 돌아온다.",
    ],
    tips: [
      "다 올렸을 때 팔을 완전히 수직으로 세우지 않고 머리 쪽으로 살짝 기울여 두면 삼두에 힘이 계속 남는다.",
    ],
    cautions: [
      "바가 얼굴이나 머리에 떨어지지 않게 엄지까지 감아 잡고, 가벼운 무게로 시작한다.",
      "팔꿈치가 양옆으로 벌어지지 않게 한다.",
      "빠르게 내리지 않는다. 팔꿈치가 아프면 멈춘다.",
    ],
  },
  {
    id: "calf-raise",
    slug: "calf-raise",
    nameKo: "카프 레이즈 머신",
    nameEn: "Calf Raise Machine",
    type: "machine",
    video: {
      src: "/videos/calf-raise.mp4",
      alt: "어깨 패드 아래 서서 손잡이를 잡고, 무릎을 편 채 발판 끝에서 발뒤꿈치를 내렸다가 다시 까치발로 올라서는 영상",
    },
    illustration: {
      src: "/images/equipment/calf-raise-illust.jpg",
      alt: "카프 레이즈 머신을 마주 보고 어깨 패드 아래 선 실루엣이 손잡이를 잡고 작은 발판 끝에서 발뒤꿈치를 높이 들어 까치발을 하며, 종아리가 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/calf-raise.jpg",
      alt: "어깨 높이에 패드와 손잡이 한 쌍이 있고 아래에 작은 발판이 놓인, 서서 쓰는 카프 레이즈 머신",
    },
    primaryMuscles: ["calves"],
    secondaryMuscles: [],
    steps: [
      "어깨 패드 아래에 서서 발 앞부분만 발판에 올린다.",
      "뒤꿈치를 발판 아래로 천천히 내려 종아리를 늘린다.",
      "발끝으로 서듯 뒤꿈치를 최대한 들어 올린다.",
      "위에서 잠깐 멈췄다가 천천히 내린다.",
    ],
    tips: [
      "엄지발가락 쪽으로 밀어 올리듯 발끝으로 서고, 위에서 1초 멈춘다.",
    ],
    cautions: [
      "무릎을 굽혔다 펴며 반동을 쓰지 않는다.",
      "발이 발판에서 미끄러지지 않게 한다.",
    ],
  },
  {
    id: "dumbbell-calf-raise",
    slug: "dumbbell-calf-raise",
    nameKo: "스탠딩 덤벨 카프 레이즈",
    nameEn: "Standing Dumbbell Calf Raise",
    type: "free-weight",
    primaryMuscles: ["calves"],
    secondaryMuscles: [],
    steps: [
      "양손에 덤벨을 들고 발을 골반 너비로 벌려 바르게 선다.",
      "팔은 몸 옆에 편하게 내리고 배에 살짝 힘을 준다.",
      "숨을 내쉬며 발 앞부분으로 바닥을 밀어 뒤꿈치를 최대한 높이 든다.",
      "맨 위에서 잠깐 멈췄다가, 숨을 들이마시며 뒤꿈치를 천천히 내린다.",
    ],
    tips: [
      "엄지발가락 쪽으로 바닥을 민다고 생각하면 종아리에 힘이 고르게 들어간다.",
      "균형 잡기가 어려우면 덤벨을 한 손에만 들고 다른 손으로 벽을 짚어도 된다.",
    ],
    cautions: [
      "발목이 바깥으로 꺾이지 않게 한다.",
      "무릎을 굽혔다 펴며 튀어 오르지 않는다.",
    ],
  },
  {
    id: "ab-crunch",
    slug: "ab-crunch",
    nameKo: "앱도미널 크런치 머신",
    nameEn: "Abdominal Crunch Machine",
    type: "machine",
    video: {
      src: "/videos/ab-crunch.mp4",
      alt: "앱도미널 크런치 머신에 앉은 실루엣이 어깨 패드와 손잡이를 잡은 채 상체를 앞으로 둥글게 말았다가 천천히 등을 펴는 영상",
    },
    illustration: {
      src: "/images/equipment/ab-crunch-illust.jpg",
      alt: "앱도미널 크런치 머신에 등을 기대고 앉은 실루엣이 발목을 앞쪽 롤러에 걸고 머리 양옆의 손잡이를 잡은 채 상체를 앞으로 둥글게 말며, 배 앞쪽 복근이 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/ab-crunch.jpg",
      alt: "등받이 의자 위로 어깨 패드와 손잡이가 달린 레버가 있고, 아래에 발목 롤러와 옆에 무게 추 기둥이 있는 앱도미널 크런치 머신",
    },
    primaryMuscles: ["abs"],
    secondaryMuscles: [],
    steps: [
      "시트 높이를 맞추고 앉아 손잡이를 잡는다. 발이 있다면 발을 패드 아래에 건다.",
      "숨을 내쉬며 배를 말듯이 상체를 숙인다.",
      "배에 힘을 준 상태로 잠깐 멈춘다.",
      "천천히 처음 위치로 돌아간다.",
    ],
    tips: [
      "상체를 숙인다기보다 갈비뼈를 골반 쪽으로 가깝게 만다는 느낌으로 움직인다.",
    ],
    cautions: [
      "팔 힘으로 당기지 말고 배의 힘으로 움직인다.",
      "목을 과하게 숙이지 않는다.",
    ],
  },
  {
    id: "crunch",
    slug: "crunch",
    nameKo: "크런치",
    nameEn: "Crunch",
    type: "bodyweight",
    primaryMuscles: ["abs"],
    secondaryMuscles: [],
    steps: [
      "매트에 등을 대고 누워 무릎을 세우고 발바닥을 바닥에 붙인다.",
      "양손을 귀 옆에 가볍게 대고 팔꿈치는 바깥으로 벌린다.",
      "숨을 내쉬며 배를 말아 머리와 어깨를 바닥에서 들어 올린다. 허리는 바닥에 붙여 둔다.",
      "숨을 들이마시며 어깨가 바닥에 닿을 때까지 천천히 내린다.",
    ],
    tips: [
      "갈비뼈를 골반 쪽으로 당긴다고 생각하면 배에 힘이 더 잘 들어간다.",
      "턱과 가슴 사이에 주먹 하나가 들어갈 만큼 간격을 두면 목이 편하다.",
    ],
    cautions: [
      "손으로 머리를 당겨 목을 꺾지 않는다.",
      "윗몸일으키기처럼 끝까지 일어나지 않는다. 어깨뼈가 바닥에서 떨어질 정도면 충분하다.",
    ],
  },
  {
    id: "captains-chair-leg-raise",
    slug: "captains-chair-leg-raise",
    nameKo: "캡틴스 체어 레그레이즈",
    nameEn: "Captain's Chair Leg Raise",
    type: "machine",
    video: {
      src: "/videos/captains-chair-leg-raise.mp4",
      alt: "캡틴스 체어에 등을 대고 팔뚝을 받침에 올린 실루엣이 엉덩이 높이로 올린 무릎을 천천히 펴며 다리를 아래로 늘어뜨렸다가 다시 끌어올리는 영상",
    },
    illustration: {
      src: "/images/equipment/captains-chair-leg-raise-illust-v2.jpg",
      alt: "캡틴스 체어 등받이에 등을 대고 팔꿈치 받침에 팔을 올려 손잡이를 잡은 실루엣이 발을 바닥에서 떼고 무릎을 엉덩이 높이까지 들어 올리며, 복근이 주황색으로 강조된 그림",
    },
    equipmentPhoto: {
      src: "/images/equipment/captains-chair-leg-raise.jpg",
      alt: "키 큰 프레임에 세로 등받이와 손잡이 달린 팔꿈치 받침 한 쌍, 아래쪽 발판 두 개가 있는 캡틴스 체어",
    },
    primaryMuscles: ["abs"],
    secondaryMuscles: [],
    steps: [
      "발판을 밟고 올라가 등을 등받이에 붙이고, 팔꿈치와 팔뚝을 양쪽 패드에 올려 손잡이를 잡는다.",
      "발판에서 발을 떼고 다리를 아래로 늘어뜨린다.",
      "숨을 내쉬며 배에 힘을 주고 무릎을 굽혀 가슴 쪽으로 끌어올린다.",
      "숨을 들이마시며 다리를 천천히 내린다.",
    ],
    tips: [
      "다리를 올릴 때 골반을 살짝 말아 올리면 아랫배에 힘이 더 들어간다.",
    ],
    cautions: [
      "다리를 흔들어 반동으로 올리지 않는다.",
      "등이 등받이에서 떨어지지 않게 한다.",
      "내려올 때는 발판을 먼저 밟고 내려온다.",
    ],
  },
  {
    id: "lying-leg-raise",
    slug: "lying-leg-raise",
    nameKo: "라잉 레그 레이즈",
    nameEn: "Lying Leg Raise",
    type: "bodyweight",
    primaryMuscles: ["abs"],
    secondaryMuscles: [],
    steps: [
      "매트에 등을 대고 누워 두 다리를 모아 펴고, 손은 엉덩이 옆 바닥에 둔다.",
      "배에 힘을 주어 허리를 바닥에 붙인다.",
      "숨을 내쉬며 두 다리를 바닥과 수직에 가까워질 때까지 들어 올린다.",
      "숨을 들이마시며 허리가 뜨지 않는 높이까지만 천천히 내린다.",
    ],
    tips: [
      "허리가 자꾸 뜨면 무릎을 살짝 굽히거나 다리를 조금만 내린다.",
      "다리를 던지지 말고 아랫배로 끌어올린다고 생각하면 자극이 더 잘 온다.",
    ],
    cautions: [
      "허리가 바닥에서 뜬 채로 계속하지 않는다.",
      "다리를 뚝 떨어뜨리지 않는다.",
    ],
  },
  {
    id: "cable-crunch",
    slug: "cable-crunch",
    nameKo: "케이블 크런치",
    nameEn: "Cable Crunch",
    type: "machine",
    video: {
      src: "/videos/cable-crunch.mp4",
      alt: "케이블 기둥을 마주 보고 무릎 꿇은 실루엣이 로프를 얼굴 앞에 고정한 채, 배를 말아 팔꿈치가 허벅지에 닿을 만큼 숙였다가 천천히 올라오는 영상",
    },
    illustration: {
      src: "/images/equipment/cable-crunch-v2.jpg",
      alt: "케이블 기둥을 마주 보고 매트에 무릎 꿇은 실루엣이 맨 위 도르래의 로프를 잡고 등을 둥글게 말아 숙이며, 복근이 주황색으로 강조된 그림",
    },
    primaryMuscles: ["abs"],
    secondaryMuscles: [],
    steps: [
      "도르래를 가장 높은 곳에 맞추고 로프 손잡이를 단다.",
      "로프를 잡고 머신을 보며 무릎을 꿇은 뒤, 로프 양 끝을 얼굴 옆에 둔다.",
      "숨을 내쉬며 엉덩이는 고정하고 배를 말듯이 상체를 숙여 팔꿈치를 무릎 쪽으로 가져간다.",
      "숨을 들이마시며 천천히 처음 위치로 돌아간다.",
    ],
    tips: [
      "엉덩이 위치는 고정하고, 등을 둥글게 말며 팔꿈치를 무릎 쪽으로 가져간다.",
    ],
    cautions: [
      "엉덩이를 뒤로 빼며 몸무게로 당기지 않는다.",
      "팔로 당기지 말고 배를 마는 힘으로 움직인다.",
    ],
  },
  {
    id: "plank",
    slug: "plank",
    nameKo: "플랭크",
    nameEn: "Plank",
    type: "bodyweight",
    video: {
      src: "/videos/plank.mp4",
      alt: "팔꿈치를 어깨 바로 아래에 대고 머리부터 발뒤꿈치까지 일직선으로 버티며 숨 쉬는 입체 마네킹을 시점을 조금씩 돌려 보여 주는 영상",
    },
    illustration: {
      src: "/images/equipment/plank-illust.jpg",
      alt: "팔꿈치와 발끝으로 몸을 받치고 머리부터 발뒤꿈치까지 일직선을 만든 입체 마네킹으로, 복근이 주황색으로 강조된 그림",
    },
    // 본문은 free-exercise-db(Unlicense)의 주동근·동작 순서만 참고해 새로 썼다(2026-12-03 운영자 검수).
    primaryMuscles: ["abs"],
    secondaryMuscles: ["erectors", "glutes", "front-delt"],
    steps: [
      "바닥에 엎드려 팔꿈치를 어깨 바로 아래에 대고 아래팔로 몸을 받친다.",
      "발끝으로 몸을 들어 올려 머리부터 발뒤꿈치까지 일직선을 만든다.",
      "배와 엉덩이에 힘을 준 채 숨을 편하게 쉬며 자세를 유지한다.",
    ],
    tips: [
      "배꼽을 등 쪽으로 당긴다는 느낌으로 버티면 복근에 힘이 더 잘 들어간다.",
      "익숙해지면 한쪽 팔이나 다리를 들어 난도를 높일 수 있다.",
    ],
    cautions: [
      "허리가 아래로 처지지 않게 한다.",
      "엉덩이를 너무 높이 들지 않는다.",
      "숨을 참지 않는다.",
    ],
  },
];

const equipmentBySlug = new Map(equipmentList.map((e) => [e.slug, e]));

export function getEquipment(slug: string): Equipment | undefined {
  return equipmentBySlug.get(slug);
}

// 예전 주소(legacySlugs)로 기구를 찾는다. 상세 화면에서 새 주소로 넘길 때 쓴다.
export function getEquipmentByLegacySlug(slug: string): Equipment | undefined {
  return equipmentList.find((e) => e.legacySlugs?.includes(slug));
}

export function getEquipmentById(id: string): Equipment | undefined {
  return equipmentList.find((e) => e.id === id);
}

export function equipmentForMuscle(muscle: MuscleId): Equipment[] {
  // 주동근으로 쓰는 기구를 먼저 보여준다.
  const primary = equipmentList.filter((e) => e.primaryMuscles.includes(muscle));
  const secondary = equipmentList.filter(
    (e) => !e.primaryMuscles.includes(muscle) && e.secondaryMuscles.includes(muscle),
  );
  return [...primary, ...secondary];
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, "");
}

export function filterEquipment(
  list: Equipment[],
  query: string,
  group: MuscleGroupId | null,
  type: EquipmentType | null = null,
): Equipment[] {
  const q = normalize(query);
  return list.filter((e) => {
    if (type && e.type !== type) return false;
    if (q && !normalize(e.nameKo).includes(q) && !normalize(e.nameEn).includes(q)) {
      return false;
    }
    // 부위 칩은 주동근 기준으로 거른다. 보조근까지 넣으면 "어깨"에 체스트 프레스처럼
    // 가슴이 주동근인 운동이 섞여 나온다 (보조근 기준 목록은 /muscles에서 따로 보여준다).
    if (group && !e.primaryMuscles.some((m) => getMuscle(m).group === group)) {
      return false;
    }
    return true;
  });
}

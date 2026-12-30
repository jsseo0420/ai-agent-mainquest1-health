// 홈 포스터에 하루에 하나씩 나오는 운동 순서. 같은 부위가 이틀 이어지지 않게 섞었다.
// x: 4:3 목록 그림(thumb)을 세로 포스터로 자를 때의 가로 위치(object-position, %). 얼굴과 자극 부위가 보이게 맞췄다.
// 도감에 운동을 더하면 여기에도 넣는다.

export type HeroPoster = {
  slug: string;
  x: number;
  // 포스터 전용 세로 그림이 있으면 목록 그림 대신 쓴다.
  image?: string;
};

export const heroPosters: HeroPoster[] = [
  { slug: "barbell-squat", x: 50, image: "/images/scenes/home-hero.jpg" },
  { slug: "flat-bench-press", x: 15 },
  { slug: "lat-pulldown", x: 55 },
  { slug: "shoulder-press", x: 60 },
  { slug: "leg-press", x: 20 },
  { slug: "dumbbell-curl", x: 45 },
  { slug: "plank", x: 95 },
  { slug: "chest-press", x: 55 },
  { slug: "barbell-deadlift", x: 50 },
  { slug: "dumbbell-side-lateral-raise", x: 50 },
  { slug: "pull-up", x: 50 },
  { slug: "lunge", x: 55 },
  { slug: "push-up", x: 100 },
  { slug: "cable-pushdown", x: 60 },
  { slug: "seated-cable-row", x: 90 },
  { slug: "leg-extension", x: 75 },
  { slug: "dumbbell-bench-press", x: 15 },
  { slug: "arnold-press", x: 50 },
  { slug: "pec-deck", x: 50 },
  { slug: "hip-thrust-machine", x: 5 },
  { slug: "ab-crunch", x: 62 },
  { slug: "dumbbell-row", x: 55 },
  { slug: "barbell-overhead-press", x: 58 },
  { slug: "smith-machine-squat", x: 45 },
  { slug: "incline-dumbbell-press", x: 60 },
  { slug: "hammer-curl", x: 50 },
  { slug: "dumbbell-shrug", x: 48 },
  { slug: "leg-curl", x: 30 },
  { slug: "crunch", x: 20 },
  { slug: "face-pull", x: 90 },
  { slug: "cable-crossover", x: 50 },
  { slug: "calf-raise", x: 50 },
  { slug: "assisted-pullup", x: 56 },
  { slug: "dumbbell-shoulder-press", x: 53 },
  { slug: "captains-chair-leg-raise", x: 50 },
  { slug: "hack-squat", x: 55 },
  { slug: "chest-dips", x: 60 },
  { slug: "lateral-raise", x: 50 },
  { slug: "t-bar-row", x: 60 },
  { slug: "preacher-curl", x: 50 },
  { slug: "dumbbell-squat", x: 50 },
  { slug: "barbell-row", x: 50 },
  { slug: "incline-bench-press", x: 75 },
  { slug: "glute-bridge", x: 10 },
  { slug: "dumbbell-front-raise", x: 55 },
  { slug: "standing-hip-abduction", x: 50 },
  { slug: "back-extension", x: 70 },
  { slug: "high-to-low-cable-fly", x: 50 },
  { slug: "dumbbell-overhead-extension", x: 50 },
  { slug: "reverse-pec-deck-fly", x: 50 },
  { slug: "dumbbell-romanian-deadlift", x: 45 },
  { slug: "lying-triceps-extension", x: 5 },
  { slug: "assisted-dip", x: 60 },
  { slug: "cable-lateral-raise", x: 65 },
  { slug: "straight-arm-pulldown", x: 95 },
  { slug: "dumbbell-calf-raise", x: 50 },
  { slug: "cable-crunch", x: 60 },
  { slug: "seated-row-machine", x: 25 },
  { slug: "behind-neck-press", x: 52 },
  { slug: "hip-abduction-adduction", x: 38 },
  { slug: "decline-dumbbell-press", x: 15 },
  { slug: "dumbbell-rear-delt-raise", x: 50 },
  { slug: "cable-curl", x: 60 },
  { slug: "lying-leg-raise", x: 20 },
];

// 날짜 키(YYYY-MM-DD)로 그날의 포스터를 고른다. 같은 날에는 늘 같은 운동이다.
export function getHeroPoster(date: string): HeroPoster {
  const [y, m, d] = date.split("-").map(Number);
  const day = Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
  return heroPosters[day % heroPosters.length];
}

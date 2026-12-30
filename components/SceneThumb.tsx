import Image from "next/image";
import type { Equipment } from "@/data/equipment";
import { heroPosters } from "@/data/hero-posters";
import { getSceneGuide } from "@/data/scenes";

// 운동 장면을 네모 칸에 꽉 차게 넣는다. 4:3 그림을 높이에 맞춰 키워 자르고,
// 얼굴과 자극 부위가 보이게 홈 포스터와 같은 위치(data/hero-posters.ts)를 쓴다.
// 부모는 relative·overflow-hidden이어야 한다. size는 칸 한 변(px).
export default function SceneThumb({ equipment, size }: { equipment: Equipment; size: number }) {
  const src = getSceneGuide(equipment.slug)?.thumb;
  if (!src) return null;
  const x = heroPosters.find((p) => p.slug === equipment.slug)?.x ?? 50;
  return (
    <Image
      src={src}
      alt=""
      fill
      sizes={`${Math.ceil((size * 4) / 3)}px`}
      className="object-cover"
      style={{ objectPosition: `${x}% 0%` }}
    />
  );
}

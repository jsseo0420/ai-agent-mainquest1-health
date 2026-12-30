"use client";

import Image from "next/image";
import Link from "next/link";
import { getEquipment } from "@/data/equipment";
import { getHeroPoster } from "@/data/hero-posters";
import { getSceneGuide } from "@/data/scenes";
import { useToday } from "./HomeMe";

const FRAME =
  "relative block aspect-[8/7] max-h-[26rem] w-full overflow-hidden rounded-2xl border border-night-line";

// 홈 맨 위 포스터. 애니 한 편을 고르듯 운동을 고르게 한다. 운동은 날짜에 따라 하루에 하나씩 바뀐다.
// 날짜는 브라우저 시간으로 정하므로 서버가 그릴 때는 빈 자리만 두고 화면이 뜬 뒤 채운다.
export default function SceneHero() {
  const now = useToday();
  const poster = now ? getHeroPoster(now) : null;
  const equipment = poster && getEquipment(poster.slug);
  const src = poster && (poster.image ?? getSceneGuide(poster.slug)?.thumb);
  if (!poster || !equipment || !src) return <div aria-hidden className={`${FRAME} bg-night-2`} />;

  return (
    <Link href={`/equipment/${poster.slug}`} className={`${FRAME} active:opacity-90`}>
      <Image
        src={src}
        alt=""
        fill
        loading="eager"
        // 가로 그림을 높이에 맞춰 키워 자르므로 칸 너비보다 넓은 크기로 받는다.
        sizes="555px"
        className="object-cover"
        style={{ objectPosition: `${poster.x}% 0%` }}
      />
      <span aria-hidden className="absolute inset-0 bg-linear-to-t from-night via-night/30 via-40% to-transparent" />
      <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
        <span className="min-w-0 break-keep text-2xl font-extrabold leading-tight">{equipment.nameKo}</span>
        <span className="inline-flex h-11 shrink-0 items-center rounded-full bg-accent px-5 font-extrabold text-on-accent">
          보러 가기
        </span>
      </span>
    </Link>
  );
}

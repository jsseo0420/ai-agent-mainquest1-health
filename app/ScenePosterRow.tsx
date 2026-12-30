import Image from "next/image";
import Link from "next/link";
import { getEquipment, type Equipment } from "@/data/equipment";
import { heroPosters, type HeroPoster } from "@/data/hero-posters";
import { getMuscle, type MuscleGroupId } from "@/data/muscles";
import { getSceneGuide } from "@/data/scenes";

// 홈에서 고른 부위의 운동을 포스터로 넘겨 보는 줄. 웹툰을 고르듯 그림을 보고 고른다.
// 순서와 자르는 위치는 홈 포스터와 같은 data/hero-posters.ts를 쓴다.

const MAX = 10;
const CARD = "w-32 shrink-0 snap-start";

type Item = { poster: HeroPoster; equipment: Equipment; thumb: string };

function pick(groups: MuscleGroupId[]): Item[] {
  const items: Item[] = [];
  for (const poster of heroPosters) {
    const equipment = getEquipment(poster.slug);
    const thumb = getSceneGuide(poster.slug)?.thumb;
    if (!equipment || !thumb) continue;
    // 부위는 추천 카드·운동 기록과 같이 첫 주동근 기준이다.
    if (groups.length > 0 && !groups.includes(getMuscle(equipment.primaryMuscles[0]).group)) continue;
    items.push({ poster, equipment, thumb });
    if (items.length === MAX) break;
  }
  return items;
}

export default function ScenePosterRow({ groups, ready }: { groups: MuscleGroupId[]; ready: boolean }) {
  const rowClass = "-mx-4 mt-3 flex gap-2.5 overflow-x-auto px-4 [scrollbar-width:none]";
  if (!ready) {
    return (
      <div className={rowClass} aria-busy>
        {[0, 1, 2].map((i) => (
          <div key={i} className={CARD}>
            <div className="aspect-[4/5] rounded-2xl bg-night-2" />
            <div className="mt-1.5 h-5" />
          </div>
        ))}
      </div>
    );
  }
  const moreHref = groups.length === 1 ? `/equipment?group=${groups[0]}` : "/equipment";
  return (
    // 부위를 바꾸면 key가 달라져 맨 앞 포스터부터 다시 보인다.
    <ul key={groups.join()} aria-label="고른 부위의 운동" className={`${rowClass} snap-x scroll-px-4 overscroll-x-contain`}>
      {pick(groups).map(({ poster, equipment, thumb }) => (
        <li key={poster.slug} className={CARD}>
          <Link href={`/equipment/${poster.slug}`} className="block active:opacity-90">
            <span className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-night-2">
              {/* 4:3 그림을 높이에 맞춰 키워 자르므로 칸 너비보다 넓은 크기로 받는다 */}
              <Image src={thumb} alt="" fill sizes="214px" className="object-cover" style={{ objectPosition: `${poster.x}% 0%` }} />
            </span>
            <span className="mt-1.5 block truncate text-sm font-bold">{equipment.nameKo}</span>
          </Link>
        </li>
      ))}
      <li className={CARD}>
        <Link
          href={moreHref}
          className="flex aspect-[4/5] flex-col items-center justify-center gap-1 rounded-2xl bg-night-2 text-sm font-bold active:bg-night-line"
        >
          <span className="text-xl text-accent" aria-hidden>
            →
          </span>
          더 보기
        </Link>
      </li>
    </ul>
  );
}

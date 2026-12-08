"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { equipmentTypeName, type Equipment } from "@/data/equipment";
import { getMuscle } from "@/data/muscles";
import EquipmentImage from "./EquipmentImage";
import FavoriteStar from "./FavoriteStar";
import { openDetailFromTile } from "@/lib/detail-morph";

// 기구로 찾기의 2열 격자 카드. 사진을 크게 보여주고, 오른쪽 위에서 바로 즐겨찾기할 수 있다.
// 즐겨찾기 버튼은 링크 안에 넣을 수 없어서(버튼 중첩 금지) 카드 위에 겹쳐 둔다.
//
// morph: 누르면 기구 상세 화면이 이 카드에서 커지며 열리고, 상세의 V를 누르면 이 카드로 줄어들며 닫힌다
// (lib/detail-morph.ts). 기구로 찾기·부위로 찾기 목록에서만 켠다.
export default function EquipmentTile({ equipment, morph = false }: { equipment: Equipment; morph?: boolean }) {
  const router = useRouter();
  const cardRef = useRef<HTMLDivElement>(null);
  const href = `/equipment/${equipment.slug}`;
  return (
    <div ref={cardRef} className="relative h-full" data-morph-tile={morph ? equipment.slug : undefined}>
      <Link
        href={href}
        onClick={(e) => {
          // 새 탭 열기(Ctrl·⌘ 클릭 등)는 그대로 둔다.
          if (!morph || !cardRef.current || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          openDetailFromTile(equipment.slug, cardRef.current, {
            prefetch: () => router.prefetch(href),
            navigate: () => router.push(href),
          });
        }}
        className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition-colors hover:border-accent active:bg-surface"
      >
        <EquipmentImage
          equipment={equipment}
          className="aspect-[4/3] min-h-0 w-full overflow-hidden border-b border-line"
          sizes="(max-width: 576px) 50vw, 280px"
        />
        <div className="flex flex-1 flex-col p-2.5">
          <p className="line-clamp-2 text-sm font-bold leading-snug">{equipment.nameKo}</p>
          <ul className="mt-auto flex flex-wrap gap-1 pt-1.5">
            <li className="rounded-full border border-line px-1.5 py-0.5 text-[11px] text-sub">
              {equipmentTypeName(equipment.type)}
            </li>
            {equipment.primaryMuscles.map((m) => (
              <li
                key={m}
                className="rounded-full bg-accent-bg px-1.5 py-0.5 text-[11px] font-medium text-accent-strong"
              >
                {getMuscle(m).name}
              </li>
            ))}
          </ul>
        </div>
      </Link>
      <FavoriteStar equipmentId={equipment.id} name={equipment.nameKo} className="absolute right-0 top-0" />
    </div>
  );
}

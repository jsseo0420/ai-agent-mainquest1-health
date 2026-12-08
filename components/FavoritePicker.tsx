"use client";

import { useEffect, useRef, useState } from "react";
import { equipmentList, filterEquipment } from "@/data/equipment";
import { getMuscle, muscleGroups, type MuscleGroupId } from "@/data/muscles";
import { toggleFavorite, useFavorites } from "@/lib/storage/favorites";
import EquipmentImage from "./EquipmentImage";
import { Chip } from "./FavoriteList";
import { SearchIcon } from "./SearchForm";
import StarIcon from "./StarIcon";

// 즐겨찾기 팝업 위에 겹쳐 여는 기구 고르기 창. 페이지를 옮기지 않고 여기서 바로 별을 켜고 끈다.
// "완료"나 뒤로 버튼을 누르면 이 창만 닫히고 즐겨찾기 팝업으로 돌아간다.
export default function FavoritePicker({ onDone }: { onDone: () => void }) {
  const { favorites, loading } = useFavorites();
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<MuscleGroupId | null>(null);
  const [error, setError] = useState<string | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  const activeIds = new Set(favorites.map((f) => f.equipmentId));
  const results = filterEquipment(equipmentList, query, group);
  const count = favorites.length;

  async function toggle(id: string) {
    setError(await toggleFavorite(id));
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="favorite-picker-title"
      className="absolute inset-0 z-10 flex flex-col bg-white"
    >
      <header className="flex h-14 shrink-0 items-center gap-1 bg-night px-2 text-white">
        <button
          type="button"
          onClick={onDone}
          aria-label="즐겨찾기로 돌아가기"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-night-2"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="m15 5-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <h2
          id="favorite-picker-title"
          ref={titleRef}
          tabIndex={-1}
          className="min-w-0 truncate text-lg font-black italic tracking-tight outline-none"
        >
          기구 추가
        </h2>
        <button
          type="button"
          onClick={onDone}
          className="ml-auto flex h-11 shrink-0 items-center rounded-full bg-accent px-4 text-sm font-black italic text-on-accent hover:bg-accent-hover"
        >
          완료{count > 0 ? ` ${count}` : ""}
        </button>
      </header>

      <div className="shrink-0 bg-night px-4 pb-3 pt-1">
        <div className="relative">
          <label htmlFor="favorite-picker-search" className="sr-only">
            기구 이름 검색
          </label>
          <SearchIcon />
          <input
            id="favorite-picker-search"
            type="search"
            enterKeyHint="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="기구 이름 검색"
            className="h-12 w-full rounded-lg border border-night-line bg-night-2 pl-11 pr-3 text-base text-white outline-none placeholder:text-night-sub focus:border-accent"
          />
        </div>
        <div role="group" aria-label="부위 필터" className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]">
          <Chip active={group === null} onClick={() => setGroup(null)}>
            전체
          </Chip>
          {muscleGroups.map((g) => (
            <Chip key={g.id} active={group === g.id} onClick={() => setGroup(g.id)}>
              {g.name}
            </Chip>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {error && (
          <p role="alert" className="mt-3 rounded-lg bg-surface px-3 py-2 text-sm text-accent-strong">
            {error}
          </p>
        )}
        <p className="mt-3 text-sm text-sub" aria-live="polite">
          별을 눌러 추가하거나 빼세요 · {results.length}개
        </p>
        {results.length > 0 ? (
          <ul className="mt-2 overflow-hidden rounded-lg border border-line">
            {results.map((e, i) => {
              const on = activeIds.has(e.id);
              return (
                <li key={e.id} className={i > 0 ? "border-t border-line" : ""}>
                  <button
                    type="button"
                    aria-pressed={on}
                    disabled={loading}
                    onClick={() => toggle(e.id)}
                    className="flex min-h-16 w-full items-center gap-3 px-3 py-2 text-left hover:bg-surface disabled:opacity-50"
                  >
                    <EquipmentImage equipment={e} className="h-12 w-12 shrink-0 overflow-hidden rounded-md" sizes="48px" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold">{e.nameKo}</span>
                      <span className="block truncate text-xs text-sub">
                        {e.primaryMuscles.map((m) => getMuscle(m).name).join(" · ")}
                      </span>
                    </span>
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                        on ? "bg-accent text-on-accent" : "border border-line text-ink"
                      }`}
                    >
                      <StarIcon filled={on} className="h-5 w-5" />
                      <span className="sr-only">{on ? "즐겨찾기됨, 눌러서 빼기" : "눌러서 즐겨찾기에 추가"}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-3 rounded-lg bg-surface px-4 py-12 text-center">
            <p className="font-semibold">검색 결과가 없어요</p>
            <p className="mt-1 text-sm text-sub">다른 이름으로 검색하거나 부위를 바꿔 보세요.</p>
          </div>
        )}
      </div>
    </div>
  );
}

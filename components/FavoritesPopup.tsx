"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useFavorites } from "@/lib/storage/favorites";
import FavoriteList from "./FavoriteList";
import FavoritePicker from "./FavoritePicker";
import LocalOnlyNotice from "./LocalOnlyNotice";
import StarIcon from "./StarIcon";

// 즐겨찾기 팝업. 화면 오른쪽 위 별 버튼(FavoritesButton)이나 내 정보의 즐겨찾기 칸에서 연다.
// 팝업은 레이아웃에서 한 번만 그리고, 열림 상태는 이 모듈이 들고 있어서 어느 화면에서든 openFavorites()로 열 수 있다.

let isOpen = false;
const listeners = new Set<() => void>();

function setOpen(next: boolean) {
  if (isOpen === next) return;
  isOpen = next;
  listeners.forEach((l) => l());
}

export function openFavorites() {
  setOpen(true);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function useFavoritesOpen() {
  return useSyncExternalStore(subscribe, () => isOpen, () => false);
}

// 헤더 오른쪽 위에 두는 별 버튼. 즐겨찾기가 없으면 빈 별, 하나라도 있으면 채운 별.
export function FavoritesButton({ tone = "dark" }: { tone?: "light" | "dark" }) {
  const { favorites, loading } = useFavorites();
  const open = useFavoritesOpen();
  const count = loading ? 0 : favorites.length;
  const filled = count > 0;
  const dark = tone === "dark";
  return (
    <button
      type="button"
      onClick={openFavorites}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-label={filled ? `즐겨찾기 ${count}개 보기` : "즐겨찾기 보기"}
      className={`ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
        filled
          ? dark
            ? "text-accent hover:bg-night-2"
            : "text-accent-strong hover:bg-surface"
          : dark
            ? "text-white hover:bg-night-2"
            : "text-ink hover:bg-surface"
      }`}
    >
      <StarIcon filled={filled} />
    </button>
  );
}

export default function FavoritesPopup() {
  const open = useFavoritesOpen();
  if (!open) return null;
  return createPortal(<Sheet onClose={() => setOpen(false)} />, document.body);
}

function Sheet({ onClose }: { onClose: () => void }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  // "+ 기구 추가"를 누르면 이 팝업을 닫지 않고 그 위에 기구 고르기 창을 겹쳐 연다.
  const [adding, setAdding] = useState(false);
  const addingRef = useRef(adding);
  useEffect(() => {
    addingRef.current = adding;
  });

  function closePicker() {
    setAdding(false);
    titleRef.current?.focus();
  }

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    titleRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Esc는 고르기 창이 열려 있으면 그 창만 닫는다.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (addingRef.current) setAdding(false);
      else setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      opener?.focus?.();
    };
  }, []);

  // 팝업 안의 링크(기구 카드, + 기록)로 다른 화면에 가면 팝업을 닫는다.
  function closeOnLink(e: React.MouseEvent) {
    if ((e.target as HTMLElement).closest("a")) onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <button type="button" aria-label="즐겨찾기 닫기" onClick={onClose} className="absolute inset-0 bg-black/50" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="favorites-title"
        onClick={closeOnLink}
        className="relative mx-auto flex h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl bg-white"
      >
        <header className="flex h-14 shrink-0 items-center gap-1 bg-night pl-4 pr-2 text-white">
          <h2
            id="favorites-title"
            ref={titleRef}
            tabIndex={-1}
            className="truncate text-lg font-black italic tracking-tight outline-none"
          >
            즐겨찾기
          </h2>
          <button
            type="button"
            onClick={() => setAdding(true)}
            aria-haspopup="dialog"
            className="ml-auto flex h-11 shrink-0 items-center gap-1 rounded-full bg-accent px-4 text-sm font-black italic text-on-accent hover:bg-accent-hover"
          >
            <span aria-hidden>+</span> 기구 추가
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white hover:bg-night-2"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
            </svg>
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <FavoriteList onAdd={() => setAdding(true)} />
          <LocalOnlyNotice />
        </div>
        {adding && <FavoritePicker onDone={closePicker} />}
      </div>
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useScrollMemory } from "@/lib/scroll-memory";

// 홈에서 누른 화면(오늘의 루틴·기구로 찾기·부위로 찾기·결과지로 루틴·내 헬스장)을 홈 위에 띄우는 팝업.
// app/@modal/(.)xxx 에서 쓴다. 주소는 그 화면 주소로 바뀌므로 뒤로 가기를 누르면 닫히고,
// 새로고침하거나 주소로 바로 들어오면 팝업이 아니라 원래 전체 화면이 열린다.
//
// 안쪽 화면이 페이지일 때와 똑같이 보이도록 스크롤 영역 맨 위에 높이 56px(h-14) 헤더를 sticky로 둔다.
// 그래서 안쪽의 `sticky top-14` 검색창·탭도 그대로 헤더 바로 아래에 붙는다.
export default function PageModal({ title, children }: { title: string; children: React.ReactNode }) {
  const router = useRouter();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  // 상세 화면에 갔다가 뒤로 돌아오면 내려 보던 위치로 되돌린다.
  useScrollMemory(scrollRef);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    titleRef.current?.focus({ preventScroll: true });
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      // 기록 입력 창처럼 팝업 안에서 또 연 창이 있으면 그 창이 먼저 닫히게 둔다.
      if (e.key !== "Escape" || e.defaultPrevented) return;
      const open = [...document.querySelectorAll<HTMLElement>('[role="dialog"]')].filter((d) => d.checkVisibility());
      if (open.length > 1) return;
      router.back();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      opener?.focus?.();
    };
  }, [router]);

  return (
    // 내 헬스장의 저장 버튼처럼 하단 메뉴 위에 붙는 고정 막대는 팝업 안에서는 화면 맨 아래에 붙인다.
    <div className="fixed inset-0 z-50 flex flex-col justify-end [--bottom-nav-h:0px]">
      <button type="button" aria-label={`${title} 닫기`} onClick={() => router.back()} className="absolute inset-0 bg-black/50" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="page-modal-title"
        className="relative mx-auto flex h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl bg-white"
      >
        <div ref={scrollRef} data-sheet-scroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <header className="sticky top-0 z-20 -mx-4 flex h-14 items-center gap-1 bg-night pl-4 pr-2 text-white">
            <h2
              id="page-modal-title"
              ref={titleRef}
              tabIndex={-1}
              className="min-w-0 truncate text-lg font-extrabold tracking-tight outline-none"
            >
              {title}
            </h2>
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="닫기"
              className="ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white hover:bg-night-2"
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
              </svg>
            </button>
          </header>
          {children}
        </div>
      </div>
    </div>
  );
}

// 화면 맨 위로 올린다. 팝업 안이면 팝업의 스크롤 영역을, 아니면 페이지를 올린다.
// 다른 화면으로 옮겨 간 뒤에도 Next가 팝업을 숨긴 채 남겨 두므로 보이는 것만 찾는다.
export function scrollToTop() {
  const sheet = [...document.querySelectorAll<HTMLElement>("[data-sheet-scroll]")].find((s) => s.checkVisibility());
  if (sheet) sheet.scrollTo({ top: 0 });
  else window.scrollTo({ top: 0 });
}

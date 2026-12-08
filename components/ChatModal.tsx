"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

// 운동 물어보기(/chat)를 화면 전체를 덮는 반투명 팝업으로 띄운다. app/@modal/(.)chat 에서 쓴다.
// 뒤에 있던 화면이 살짝 비쳐 보여서, 보던 화면 위에서 잠깐 물어보는 느낌을 준다.
// 닫기(오른쪽 위 X·Esc·뒤로 가기)는 router.back()이라 열기 전 화면으로 그대로 돌아간다.
// 주소로 바로 들어오거나 새로고침하면 팝업이 아니라 app/chat/page.tsx 전체 화면이 열린다.
export default function ChatModal({ title, children }: { title: string; children: React.ReactNode }) {
  const router = useRouter();
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    titleRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) router.back();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      opener?.focus?.();
    };
  }, [router]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="chat-modal-title"
      className="fixed inset-0 z-50 bg-white/85 backdrop-blur-[2px]"
    >
      <div className="mx-auto flex h-dvh max-w-xl flex-col">
        {/* 제목줄은 뒤 화면의 글자와 겹쳐 읽기 어렵지 않게 조금 더 불투명하게 */}
        <header className="flex h-14 shrink-0 items-center gap-1 border-b border-line/60 bg-white/90 pl-4 pr-2">
          <h2
            id="chat-modal-title"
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
            className="ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-night text-white hover:bg-night-2"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
            </svg>
          </button>
        </header>
        <div data-sheet-scroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4">
          {children}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { getFabOrigin, requestFabGlow } from "@/lib/chat/fab";

// 운동 물어보기(/chat)를 화면 전체를 덮는 반투명 팝업으로 띄운다. app/@modal/(.)chat 에서 쓴다.
// 뒤에 있던 화면이 살짝 비쳐 보여서, 보던 화면 위에서 잠깐 물어보는 느낌을 준다.
// 닫기(오른쪽 위 X·Esc)를 누르면 팝업이 떠 있는 물어보기 버튼의 실제 위치로 줄어들며 빨려 들어간 뒤 router.back()으로
// 열기 전 화면에 돌아가고, 버튼이 살짝 커졌다 돌아오며 테두리가 3바퀴 반짝인다(components/ChatFab).
// 장식이 아니라 "챗봇은 저 버튼에 있다"를 알려 주는 길 안내다. 동작 줄이기 설정이면 움직임 없이 닫고 테두리 빛만 한 번 준다.
// 브라우저 뒤로 가기는 주소가 먼저 바뀌므로 애니메이션 없이 닫힌다.
// 주소로 바로 들어오거나 새로고침하면 팝업이 아니라 app/chat/page.tsx 전체 화면이 열린다.
export default function ChatModal({ title, children }: { title: string; children: React.ReactNode }) {
  const router = useRouter();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const closing = useRef(false);

  const close = useCallback(() => {
    const el = rootRef.current;
    if (closing.current) return;
    // 동작 줄이기 설정이면 줄어드는 움직임은 빼고 바로 닫되, 버튼 위치는 테두리 빛 한 번으로 알려 준다
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      requestFabGlow();
      router.back();
      return;
    }
    closing.current = true;
    const { x, y } = getFabOrigin();
    el.style.transformOrigin = `${x}px ${y}px`;
    el.animate(
      [
        { transform: "scale(1)", opacity: 1, borderRadius: "0px" },
        { transform: "scale(0.35)", opacity: 0.9, borderRadius: "48px", offset: 0.6 },
        { transform: "scale(0.03)", opacity: 0.4, borderRadius: "320px" },
      ],
      // 처음부터 버튼 쪽으로 줄어드는 게 보이도록 고르게 움직이고, 끝에서 빨려 들어가듯 빨라진다
      { duration: 420, easing: "cubic-bezier(0.3, 0, 0.8, 0.6)", fill: "forwards" },
    ).finished.then(
      () => {
        requestFabGlow();
        router.back();
      },
      () => router.back(),
    );
  }, [router]);

  useEffect(() => {
    // Next는 닫힌 팝업을 숨겨 두었다가 다시 보여 줄 수 있어서, 열릴 때마다 지난 흡수 애니메이션을 지운다
    rootRef.current?.getAnimations().forEach((a) => a.cancel());
    closing.current = false;
    const opener = document.activeElement as HTMLElement | null;
    titleRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      opener?.focus?.();
    };
  }, [close]);

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="chat-modal-title"
      className="fixed inset-0 z-50 bg-paper/85 backdrop-blur-[2px]"
    >
      <div className="mx-auto flex h-dvh max-w-xl flex-col">
        {/* 제목줄은 뒤 화면의 글자와 겹쳐 읽기 어렵지 않게 조금 더 불투명하게 */}
        <header className="flex h-14 shrink-0 items-center gap-1 border-b border-line/60 bg-paper/90 pl-4 pr-2">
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
            onClick={close}
            aria-label="닫기"
            className="ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-night-2 text-white hover:bg-night-line"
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

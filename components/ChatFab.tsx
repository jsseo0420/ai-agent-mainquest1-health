"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// 오른쪽 아래 떠 있는 "물어보기" 버튼. 레이아웃에서 한 번 그린다.
// 기구 상세에서는 그 운동을 넣은 채로 챗봇을 연다(/chat?about=<slug>).
// 온보딩·챗봇 화면에서는 숨기고, 하단 고정 막대가 있는 화면(기구 상세·내 헬스장)에서는 막대 위로 올린다.
export default function ChatFab() {
  const pathname = usePathname();
  if (pathname === "/welcome" || pathname.startsWith("/chat")) return null;

  const detail = pathname.match(/^\/equipment\/([^/]+)$/)?.[1];
  const raised = !!detail || pathname.startsWith("/gym");
  const href = detail ? `/chat?about=${encodeURIComponent(detail)}` : "/chat";

  return (
    <Link
      href={href}
      aria-label={detail ? "이 운동 물어보기" : "운동 물어보기"}
      className={`fixed right-4 z-30 flex h-12 items-center gap-1.5 rounded-full bg-accent pl-3.5 pr-4 font-extrabold text-on-accent shadow-lg shadow-black/25 hover:bg-accent-hover active:scale-95 ${
        raised
          ? "bottom-[calc(3.5rem+env(safe-area-inset-bottom)+5rem)]"
          : "bottom-[calc(3.5rem+env(safe-area-inset-bottom)+1rem)]"
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4H6.5A2.5 2.5 0 0 1 4 13.5z" strokeLinejoin="round" />
        <path d="M9 9.5h.01M12 9.5h.01M15 9.5h.01" strokeLinecap="round" strokeWidth="3" />
      </svg>
      물어보기
    </Link>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { setFabOrigin, useFabGlow } from "@/lib/chat/fab";

// 오른쪽 아래 떠 있는 물어보기 버튼. 레이아웃에서 한 번 그린다.
// 어두운 둥근 사각형에 주황 테두리와 주황 반짝이(✦) 아이콘.
// 기구 상세에서는 그 운동을 넣은 채로 챗봇을 연다(/chat?about=<slug>).
// 온보딩·챗봇 화면에서는 숨기고, 하단 고정 막대가 있는 화면(기구 상세·내 헬스장)에서는 막대 위로 올린다.
// 챗봇 팝업을 닫으면(ChatModal) 팝업이 이 버튼으로 빨려 들어온 뒤, 버튼이 살짝 커졌다 돌아오고(들어왔다는 반응)
// 테두리를 따라 빛이 시계 방향으로 3바퀴 돈다. 닫은 뒤 챗봇이 어디 있는지 알려 주는 표시다.
// 동작 줄이기 설정이면 커지기·도는 빛은 빼고 주황 빛이 한 번만 번진다.
export default function ChatFab() {
  const pathname = usePathname();
  const ref = useRef<HTMLAnchorElement>(null);
  const glow = useFabGlow();
  const [played, setPlayed] = useState(0);
  const hidden = pathname === "/welcome" || pathname.startsWith("/chat");

  // 팝업이 닫힐 때 빨려 들어올 자리로 쓰려고, 버튼이 보일 때마다 위치를 남긴다
  useEffect(() => {
    if (hidden) return;
    const update = () => ref.current && setFabOrigin(ref.current.getBoundingClientRect());
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [hidden, pathname]);

  if (hidden) return null;

  const detail = pathname.match(/^\/equipment\/([^/]+)$/)?.[1];
  const raised = !!detail || pathname.startsWith("/gym");
  const href = detail ? `/chat?about=${encodeURIComponent(detail)}` : "/chat";
  const glowing = glow !== played;

  return (
    <Link
      ref={ref}
      href={href}
      aria-label={detail ? "이 운동 물어보기" : "운동 물어보기"}
      // 기구 상세를 닫을 때 덮개(lib/detail-morph.ts)에 함께 복사된다
      data-morph-keep
      className={`fixed right-4 z-30 h-14 w-14 overflow-hidden rounded-2xl bg-accent p-[2.5px] shadow-lg shadow-black/30 active:scale-95 ${
        raised
          ? "bottom-[calc(3.5rem+env(safe-area-inset-bottom)+5rem)]"
          : "bottom-[calc(3.5rem+env(safe-area-inset-bottom)+1rem)]"
      } ${
        glowing
          ? "animate-[fab-bump_320ms_ease-out,fab-halo_700ms_ease-in-out_3] motion-reduce:animate-[fab-halo_1200ms_ease-in-out_1]"
          : ""
      }`}
      // 번지는 빛(fab-halo)이 다 끝나면 반짝임을 마친다 (동작 줄이기면 1번, 아니면 3번)
      onAnimationEnd={(e) => {
        if (e.animationName === "fab-halo") setPlayed(glow);
      }}
    >
      {/* 반짝임: 테두리 안쪽에서 밝은 빛줄기가 시계 방향으로 3바퀴 돌고, 바퀴마다 바깥으로 주황 빛이 번진다(fab-halo) */}
      {glowing && (
        <span
          aria-hidden
          className="absolute inset-[-50%] animate-[fab-glow_700ms_linear_3] bg-[conic-gradient(transparent_0deg,transparent_200deg,rgba(255,255,255,0.6)_290deg,#fff_335deg,#fff_350deg,transparent_360deg)] motion-reduce:hidden"
        />
      )}
      <span className="relative flex h-full w-full items-center justify-center rounded-[13.5px] bg-night">
        <svg viewBox="0 0 24 24" className="h-7 w-7 text-accent" aria-hidden>
          <path
            d="M12 2.5C12.75 8.6 14.6 11.25 19.5 12C14.6 12.75 12.75 15.4 12 21.5C11.25 15.4 9.4 12.75 4.5 12C9.4 11.25 11.25 8.6 12 2.5Z"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </Link>
  );
}

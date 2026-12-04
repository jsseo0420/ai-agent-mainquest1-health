"use client";

import Link from "next/link";
import { useMe } from "@/lib/storage/me";

// 홈의 작은 인사말. 온보딩에서 닉네임을 정했으면 이름을 불러 준다.
export function Greeting() {
  const { me } = useMe();
  return (
    <p className="text-xs font-bold italic text-accent">
      {me.nickname ? `${me.nickname}님, 오늘도 한 세트 해 볼까요?` : "헬스 입문자를 위한 기구·근육 지도"}
    </p>
  );
}

// 홈의 "내 헬스장" 바로가기. 정한 헬스장이 있으면 이름과 기구 수를 보여준다.
export function MyGymLink() {
  const { me, loading } = useMe();
  const gym = me.gym;
  return (
    <Link
      href="/gym"
      className="flex min-h-16 items-center justify-between gap-3 rounded-lg border border-night-line bg-night-2 px-5 py-3 transition-colors hover:border-accent"
    >
      <div className="min-w-0">
        <p className="text-xs text-night-sub">내 헬스장</p>
        <p className="truncate font-bold">{loading ? " " : gym ? gym.name : "우리 헬스장 기구 골라 두기"}</p>
      </div>
      <GymIcon />
    </Link>
  );
}

function GymIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" strokeLinejoin="round" />
      <path d="M9 9.5h6M8.5 8v3M15.5 8v3" strokeLinecap="round" />
    </svg>
  );
}

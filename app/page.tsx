import Link from "next/link";
import { FavoritesButton } from "@/components/FavoritesPopup";
import Logo from "@/components/Logo";
import { WeekCard } from "./HomeMe";
import NewsCard from "./news/NewsCard";
import QuickLinks from "./QuickLinks";
import SceneHero from "./SceneHero";
import TodayRoutinePicker from "./TodayRoutinePicker";

// 홈: 오늘의 포스터 → 바로가기 4개 → 추천 부위와 운동 포스터 줄 → 이번 주 운동 → 이번 주 헬스 소식.
// 기록·닉네임에 따라 바뀌는 부분은 클라이언트 파일에서 그린다.
export default function Home() {
  return (
    <main className="-mx-4 -mb-24 min-h-dvh bg-night px-4 pb-28 text-white">
      <h1 className="sr-only">MAPSCLE 홈</h1>
      <header className="flex h-14 items-center">
        <Logo tone="dark" />
        <div className="ml-auto flex">
          {/* 검색과 사진으로 찾기는 기구로 찾기 팝업 안에 있다 */}
          <Link
            href="/equipment"
            aria-label="기구 검색"
            className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-night-2"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" strokeLinecap="round" />
            </svg>
          </Link>
          <FavoritesButton tone="dark" />
        </div>
      </header>

      <SceneHero />

      <div className="mt-4">
        <QuickLinks />
      </div>

      <div className="mt-6">
        <TodayRoutinePicker />
      </div>

      <div className="mt-6">
        <WeekCard />
      </div>

      <NewsCard />

      <p className="mt-8 text-center">
        <Link
          href="/welcome"
          className="inline-flex h-11 items-center px-3 text-sm text-night-sub underline-offset-4 hover:text-white hover:underline"
        >
          MAPSCLE 소개 다시 보기
        </Link>
      </p>
    </main>
  );
}

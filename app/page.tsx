import Link from "next/link";
import { FavoritesButton } from "@/components/FavoritesPopup";
import Logo from "@/components/Logo";
import SearchForm from "@/components/SearchForm";
import { Greeting, QuickTiles, WeekCard } from "./HomeMe";
import NewsCard from "./news/NewsCard";
import SceneHero from "./SceneHero";
import TodayRoutinePicker from "./TodayRoutinePicker";

// 홈 대시보드: 인사말 → 검색 → 이번 주 운동·지난 운동 → 오늘의 루틴 → 이번 주 헬스 소식 → 바로가기 4개.
// 기록·닉네임에 따라 바뀌는 부분은 HomeMe.tsx(클라이언트)에서 그린다.
export default function Home() {
  return (
    <main className="-mx-4 -mb-24 min-h-dvh bg-night px-4 pb-28 text-white">
      <header className="flex h-14 items-center">
        <Logo tone="dark" />
        <FavoritesButton tone="dark" />
      </header>

      <Greeting />

      <SceneHero />

      <div className="mt-4">
        <SearchForm tone="dark" />
      </div>

      <div className="mt-3">
        <WeekCard />
      </div>

      <div className="mt-3">
        <TodayRoutinePicker />
      </div>

      <NewsCard />

      <h2 className="mt-7 text-sm font-bold text-night-sub">뭘 찾아볼까요?</h2>
      <div className="mt-2">
        <QuickTiles />
      </div>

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

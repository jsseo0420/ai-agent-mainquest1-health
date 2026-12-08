import BackLink from "./BackLink";
import { FavoritesButton } from "./FavoritesPopup";

type Props = {
  title: string;
  backHref?: string;
  backLabel?: string;
  // down: 아래 화살표(V). 카드에서 커져 열린 기구 상세처럼 "접어서 닫는" 화면에서 쓴다.
  backIcon?: "left" | "down";
  // 기구 slug. 주면 뒤로 갈 때 화면이 그 기구 카드로 줄어들며 닫힌다(lib/detail-morph.ts).
  backMorph?: string;
  // dark: 홈처럼 검정 배경. 기구로 찾기처럼 브랜드 느낌을 이어 가는 화면에서 쓴다.
  tone?: "light" | "dark";
};

export default function PageHeader({ title, backHref, backLabel = "뒤로", backIcon = "left", backMorph, tone = "light" }: Props) {
  const dark = tone === "dark";
  return (
    <header
      className={`sticky top-0 z-10 -mx-4 flex h-14 items-center gap-1 border-b px-2 backdrop-blur ${
        dark ? "border-night bg-night text-white" : "border-line bg-white/95"
      }`}
    >
      {backHref && (
        <BackLink
          href={backHref}
          morph={backMorph}
          aria-label={backLabel}
          className={`flex h-11 w-11 items-center justify-center rounded-full ${
            dark ? "text-white hover:bg-night-2" : "text-ink hover:bg-surface"
          }`}
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            {backIcon === "down" ? (
              <path d="m5 9 7 7 7-7" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <path d="m15 5-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
            )}
          </svg>
        </BackLink>
      )}
      <h1 className={`min-w-0 truncate text-lg font-extrabold tracking-tight ${backHref ? "" : "px-2"}`}>{title}</h1>
      {/* 오른쪽 위: 즐겨찾기 팝업을 여는 별 */}
      <FavoritesButton tone={tone} />
    </header>
  );
}

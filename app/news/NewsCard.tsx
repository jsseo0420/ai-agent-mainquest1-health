import Link from "next/link";
import { getNews, issueLabel } from "@/lib/news/load";

// 홈의 "이번 주 헬스 소식" 카드. 읽을 소식이 없으면 아무것도 그리지 않는다.
export default async function NewsCard() {
  const news = await getNews();
  if (!news) return null;
  const [first, ...rest] = news.items;
  return (
    <Link
      href="/news"
      className="mt-3 flex items-center gap-3 rounded-2xl border border-night-line bg-night-2 p-4 transition-colors hover:border-accent"
    >
      <svg viewBox="0 0 24 24" className="h-7 w-7 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2h-1M7.5 9h6M7.5 12.5h6M7.5 16h4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-night-sub">이번 주 헬스 소식 · {issueLabel(news.issue)}</span>
        <span className="mt-0.5 line-clamp-2 break-keep font-bold leading-snug">{first.headline}</span>
        {rest.length > 0 && <span className="mt-0.5 block text-xs text-night-sub">외 {rest.length}개 소식</span>}
      </span>
      <span className="text-accent" aria-hidden>
        →
      </span>
    </Link>
  );
}

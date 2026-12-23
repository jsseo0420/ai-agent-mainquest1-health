import Link from "next/link";
import { getNews, issueLabel, type NewsItem } from "@/lib/news/load";

// 이번 주 헬스 소식 목록. 전체 화면(app/news)과 홈 위 팝업(app/@modal/(.)news)이 함께 쓴다.
export default async function NewsList() {
  const news = await getNews();
  if (!news) {
    return (
      <div className="mt-6 rounded-2xl bg-surface px-4 py-12 text-center">
        <p className="font-bold">아직 볼 수 있는 소식이 없어요</p>
        <p className="mt-1 text-sm text-sub">그동안 오늘 할 운동을 골라 볼까요?</p>
        <Link href="/equipment" className="mt-4 inline-flex h-12 items-center rounded-full bg-accent px-6 font-extrabold text-on-accent hover:bg-accent-hover">
          기구 둘러보기
        </Link>
      </div>
    );
  }
  return (
    <>
      <div className="-mx-4 bg-night px-4 pb-5 pt-2 text-white">
        <p className="text-sm text-night-sub">{issueLabel(news.issue)} 소식 {news.items.length}개</p>
        <p className="mt-1 break-keep text-xl font-extrabold leading-snug">
          하나만 골라서 <span className="text-accent">이번 주에 해 봐요</span>
        </p>
      </div>
      <ul className="mt-4 space-y-3">
        {news.items.map((item, i) => (
          <li key={item.id}>
            <NewsArticle item={item} open={i === 0} />
          </li>
        ))}
      </ul>
      <p className="mt-5 break-keep rounded-2xl bg-surface p-4 text-xs leading-relaxed text-sub">
        해외 글과 연구를 AI가 골라 우리말로 요약했어요. 틀린 내용이 있을 수 있으니 자세한 건 원문을 확인해 주세요. {news.notice}
      </p>
    </>
  );
}

function NewsArticle({ item, open }: { item: NewsItem; open: boolean }) {
  return (
    <details open={open} className="group rounded-2xl border border-line bg-white">
      <summary className="flex cursor-pointer list-none items-start gap-3 rounded-2xl p-4 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-sub">
            {item.category} · {item.source}
          </span>
          <span className="mt-1 block break-keep text-lg font-extrabold leading-snug">{item.headline}</span>
        </span>
        <svg viewBox="0 0 24 24" className="mt-4 h-5 w-5 shrink-0 text-sub group-open:rotate-180 motion-safe:transition-transform" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="m5 9 7 7 7-7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <div className="break-keep px-4 pb-3 leading-relaxed [overflow-wrap:anywhere]">
        <p>{item.what}</p>
        {item.points.length > 0 && (
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm marker:text-accent-strong">
            {item.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        )}
        <div className="mt-4 rounded-xl bg-accent-bg p-3">
          <p className="text-sm font-bold text-accent-strong">이번 주에 해 봐요</p>
          <p className="mt-1 text-sm">{item.tryThis}</p>
        </div>
        <p className="mt-3 text-sm text-sub">
          <span className="font-bold">알아 두세요</span> {item.caution}
        </p>
        {item.exercises.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="도감에서 볼 운동">
            {item.exercises.map((e) => (
              <li key={e.slug}>
                <Link href={`/equipment/${e.slug}`} className="inline-flex h-11 items-center rounded-full border border-line px-4 text-sm font-bold hover:bg-surface">
                  {e.nameKo} 보기
                </Link>
              </li>
            ))}
          </ul>
        )}
        <a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex h-11 items-center text-sm font-bold text-accent-strong underline underline-offset-4">
          {item.source} 원문 보기
          <span className="sr-only"> (새 창)</span>
        </a>
      </div>
    </details>
  );
}

import { cacheLife } from "next/cache";
import { equipmentList } from "@/data/equipment";

// 이번 주 헬스 소식. 뉴스레터 에이전트(별도 저장소)가 매주 만드는 feed/latest.json을 서버에서 읽는다.
// - NEWS_FEED_URL이 없으면: 개발 중에는 시험용 소식(sample.json), 배포에서는 null(홈 카드를 숨긴다)
// - 못 읽거나 모양이 다르면 null. 소식 때문에 홈이 깨지지 않게 한다

export type NewsItem = {
  id: string;
  category: string;
  headline: string;
  what: string;
  points: string[];
  tryThis: string;
  caution: string;
  source: string;
  url: string;
  exercises: { slug: string; nameKo: string }[];
};

export type NewsIssue = { issue: string; notice: string; items: NewsItem[] };

const MAX_ITEMS = 5;
const isText = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";

function parseItem(raw: unknown): NewsItem | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const { id, category, headline, what, tryThis, caution, source, url } = r;
  if (![id, category, headline, what, tryThis, caution, source, url].every(isText)) return null;
  // 링크에 그대로 쓰므로 https 주소만 받는다 (javascript: 같은 주소 차단)
  if (!/^https:\/\//i.test(url as string)) return null;
  // 도감에 있는 운동만 잇는다. 이름은 도감 것을 쓴다
  const slugs = Array.isArray(r.exercises) ? r.exercises.map((e) => (e as { slug?: unknown } | null)?.slug) : [];
  return {
    id, category, headline, what, tryThis, caution, source, url,
    points: Array.isArray(r.points) ? r.points.filter(isText) : [],
    exercises: equipmentList.filter((e) => slugs.includes(e.slug)).map(({ slug, nameKo }) => ({ slug, nameKo })),
  } as NewsItem;
}

export function parseIssue(raw: unknown): NewsIssue | null {
  if (typeof raw !== "object" || raw === null) return null;
  const { version, issue, notice, items } = raw as Record<string, unknown>;
  if (version !== 1 || !isText(issue) || !/^\d{4}-\d{2}-\d{2}$/.test(issue) || !Array.isArray(items)) return null;
  const parsed = items.map(parseItem).filter((i) => i !== null).slice(0, MAX_ITEMS);
  return parsed.length > 0 ? { issue, notice: isText(notice) ? notice : "", items: parsed } : null;
}

async function readFeed(): Promise<NewsIssue | null> {
  const url = process.env.NEWS_FEED_URL;
  if (!url) {
    return process.env.NODE_ENV === "development" ? parseIssue((await import("./sample.json")).default) : null;
  }
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    return res.ok ? parseIssue(await res.json()) : null;
  } catch {
    return null;
  }
}

export async function getNews(): Promise<NewsIssue | null> {
  "use cache";
  const news = await readFeed();
  if (news) cacheLife("hours");
  else if (process.env.NEWS_FEED_URL) cacheLife("minutes"); // 못 읽었으면 금방 다시 시도한다
  else cacheLife("max"); // 주소가 없으면 다시 읽을 것도 없다 (환경변수를 바꾸면 다시 배포된다)
  return news;
}

// "2026-12-23" → "12월 23일"
export function issueLabel(issue: string): string {
  const [, m, d] = issue.split("-").map(Number);
  return `${m}월 ${d}일`;
}

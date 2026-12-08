// 서버 전용: IP별 질문 수를 서버 메모리에서 센다.
// 서버 인스턴스마다 따로 세고 재시작하면 사라지는 가벼운 제한이다(남용을 늦추는 용도).
// 브라우저 쪽 하루 제한은 lib/storage/chat.ts가 따로 센다.
const PER_MINUTE = 6;
const PER_DAY = 60;

type Entry = { minute: number[]; day: number[] };
const hits = new Map<string, Entry>();

export function checkRateLimit(ip: string, now = Date.now()): string | null {
  const e = hits.get(ip) ?? { minute: [], day: [] };
  e.minute = e.minute.filter((t) => now - t < 60_000);
  e.day = e.day.filter((t) => now - t < 86_400_000);
  if (e.minute.length >= PER_MINUTE) return "조금 천천히 물어봐 주세요. 1분쯤 뒤에 다시 할 수 있어요.";
  if (e.day.length >= PER_DAY) return "오늘 질문을 많이 했어요. 내일 다시 물어봐 주세요.";
  e.minute.push(now);
  e.day.push(now);
  hits.set(ip, e);
  // 오래된 항목이 계속 쌓이지 않게 가끔 비운다
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.day.some((t) => now - t < 86_400_000)) hits.delete(k);
  }
  return null;
}

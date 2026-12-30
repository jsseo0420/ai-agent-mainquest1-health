"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import EquipmentImage from "@/components/EquipmentImage";
import { formatDate, toKey, today, WEEKDAYS } from "@/components/LogSheet";
import { getEquipmentById } from "@/data/equipment";
import { getMuscle, muscleGroups } from "@/data/muscles";
import { useWorkoutLogs } from "@/lib/storage/logs";
import { useMe } from "@/lib/storage/me";

// 홈 대시보드에서 내 정보·기록에 따라 바뀌는 부분 (인사말, 이번 주 운동, 지난 운동, 바로가기).
// 날짜는 브라우저 시간으로 정해야 하므로 서버가 그릴 때는 비워 두고 화면이 뜬 뒤 채운다.

const noop = () => () => {};
export function useToday(): string | null {
  return useSyncExternalStore(noop, today, () => null);
}

function parse(date: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function daysAgo(date: string, now: string): number {
  return Math.round((parse(now).getTime() - parse(date).getTime()) / 86_400_000);
}

// 월요일부터 일요일까지 이번 주 날짜 키
function thisWeek(now: string): string[] {
  const d = parse(now);
  const monday = new Date(d);
  monday.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const x = new Date(monday);
    x.setDate(monday.getDate() + i);
    return toKey(x.getFullYear(), x.getMonth(), x.getDate());
  });
}

export function Greeting() {
  const { me } = useMe();
  const now = useToday();
  return (
    <section className="pt-3">
      <p className="h-4 text-xs font-bold text-night-sub">{now ? formatDate(now) : ""}</p>
      <h1 className="mt-1 break-keep text-2xl font-extrabold leading-tight tracking-tight">
        {me.nickname ? (
          <>
            {me.nickname}님, 왔어요?
            <br />
            <span className="text-accent">오늘도 같이 해 봐요</span>
          </>
        ) : (
          <>
            헬스장 왔어요?
            <br />
            <span className="text-accent">같이 골라 봐요</span>
          </>
        )}
      </h1>
    </section>
  );
}

export function WeekCard() {
  const { logs, loading } = useWorkoutLogs();
  const now = useToday();

  if (loading || !now) {
    return <div className="h-[201px] rounded-2xl border border-night-line bg-night-2" aria-busy />;
  }

  const week = thisWeek(now);
  const worked = new Set(logs.map((l) => l.date));
  const count = week.filter((d) => worked.has(d)).length;

  // 가장 최근에 운동한 날의 기록들
  const lastDate = logs.reduce<string | null>((max, l) => (!max || l.date > max ? l.date : max), null);
  const lastLogs = lastDate
    ? logs.filter((l) => l.date === lastDate).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    : [];
  const first = lastLogs[0];
  const firstEquipment = first ? getEquipmentById(first.equipmentId) : undefined;
  const groupNames = muscleGroups
    .filter((g) =>
      lastLogs.some((l) => {
        const e = getEquipmentById(l.equipmentId);
        return e && getMuscle(e.primaryMuscles[0]).group === g.id;
      }),
    )
    .map((g) => g.name);
  const ago = lastDate ? daysAgo(lastDate, now) : null;
  const when = ago === 0 ? "오늘" : ago === 1 ? "어제" : ago !== null && ago < 7 ? `${ago}일 전` : lastDate ? formatDate(lastDate) : "";

  return (
    <section aria-labelledby="week-heading" className="rounded-2xl border border-night-line bg-night-2">
      <Link href="/logs" className="block p-4 pb-3">
        <div className="flex items-baseline justify-between">
          <h2 id="week-heading" className="text-sm font-bold">
            이번 주
          </h2>
          <p className="text-sm font-bold text-accent">{count > 0 ? `${count}일 운동했어요` : "아직 운동 전이에요"}</p>
        </div>
        <ol className="mt-3 grid grid-cols-7 gap-1 text-center" aria-label="이번 주 운동한 날">
          {week.map((d, i) => {
            const on = worked.has(d);
            const isToday = d === now;
            const future = d > now;
            return (
              <li key={d} className="flex flex-col items-center gap-1.5">
                <span className={`text-xs ${isToday ? "font-bold text-white" : "text-night-sub"}`}>{WEEKDAYS[(i + 1) % 7]}</span>
                <span
                  aria-label={future ? formatDate(d) : `${formatDate(d)} ${on ? "운동함" : "운동 안 함"}`}
                  className={`flex h-7 w-7 items-center justify-center rounded-full ${
                    on ? "bg-accent text-on-accent" : isToday ? "border-2 border-white" : future ? "bg-night" : "bg-night-line"
                  }`}
                >
                  {on && (
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden>
                      <path d="m5 12 5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      </Link>

      <div className="border-t border-night-line">
        {first && firstEquipment ? (
          <Link href={`/equipment/${firstEquipment.slug}`} className="flex items-center gap-3 p-4 pt-3">
            <EquipmentImage equipment={firstEquipment} className="h-12 w-12 shrink-0 rounded-xl" sizes="48px" fit="cover" />
            <div className="min-w-0">
              <p className="text-xs text-night-sub">
                지난 운동 · {when}
                {groupNames.length > 0 && ` · ${groupNames.join("·")}`}
              </p>
              <p className="truncate font-bold">{firstEquipment.nameKo}</p>
              <p className="text-sm">
                <span className="font-extrabold text-accent">
                  {first.weightKg}kg × {first.reps}회
                </span>
                {lastLogs.length > 1 && <span className="text-night-sub"> · 외 {lastLogs.length - 1}개 운동</span>}
              </p>
            </div>
          </Link>
        ) : (
          <Link href="/equipment" className="flex items-center justify-between gap-3 p-4 pt-3">
            <div>
              <p className="text-xs text-night-sub">아직 기록이 없어요</p>
              <p className="font-bold">첫 운동을 기록해 보세요</p>
            </div>
            <span className="text-accent" aria-hidden>
              →
            </span>
          </Link>
        )}
      </div>
    </section>
  );
}

// 기구로·부위로·결과지로·내 헬스장 2×2 바로가기
export function QuickTiles() {
  const { me } = useMe();
  const tiles = [
    { href: "/equipment", title: "기구로 찾기", sub: "자세·주의사항", icon: <DumbbellIcon /> },
    { href: "/muscles", title: "부위로 찾기", sub: "근육 지도", icon: <BodyIcon /> },
    { href: "/routine", title: "결과지로 루틴", sub: "AI 주 3회 루틴", icon: <SheetIcon /> },
    { href: "/gym", title: "내 헬스장", sub: me.gym ? me.gym.name : "기구 골라 두기", icon: <PinIcon /> },
  ];
  return (
    <nav aria-label="찾기 방식" className="grid grid-cols-2 gap-2.5">
      {tiles.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          className="flex min-h-24 flex-col justify-between gap-2 rounded-2xl border border-night-line bg-night-2 p-4 transition-colors hover:border-accent"
        >
          {t.icon}
          <span className="min-w-0">
            <span className="block font-extrabold">{t.title}</span>
            <span className="block truncate text-xs text-night-sub">{t.sub}</span>
          </span>
        </Link>
      ))}
    </nav>
  );
}

const iconClass = "h-7 w-7 text-accent";

function DumbbellIcon() {
  return (
    <svg viewBox="0 0 24 24" className={iconClass} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M6 8v8M3.5 10v4M18 8v8M20.5 10v4M6 12h12" strokeLinecap="round" />
    </svg>
  );
}

function BodyIcon() {
  return (
    <svg viewBox="0 0 24 24" className={iconClass} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <circle cx="12" cy="4.5" r="2" />
      <path d="M6 9h12M12 9v6m0 0-3 6m3-6 3 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SheetIcon() {
  return (
    <svg viewBox="0 0 24 24" className={iconClass} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M9 8h6M9 12h6M9 16h3" strokeLinecap="round" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" className={iconClass} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" strokeLinejoin="round" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}

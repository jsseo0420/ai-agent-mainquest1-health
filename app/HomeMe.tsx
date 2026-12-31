"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import EquipmentImage from "@/components/EquipmentImage";
import { formatDate, toKey, today, WEEKDAYS } from "@/components/LogSheet";
import { getEquipmentById } from "@/data/equipment";
import { getMuscle, muscleGroups } from "@/data/muscles";
import { setText } from "@/lib/log-format";
import { useWorkoutLogs } from "@/lib/storage/logs";

// 홈 대시보드에서 내 정보·기록에 따라 바뀌는 부분 (이번 주 운동, 지난 운동).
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

export function WeekCard() {
  const { logs, loading } = useWorkoutLogs();
  const now = useToday();

  if (loading || !now) {
    return <div className="h-[118px] rounded-2xl border border-night-line bg-night-2" aria-busy />;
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

      {first && firstEquipment && (
        <div className="border-t border-night-line">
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
                  {setText(first, firstEquipment)}
                </span>
                {lastLogs.length > 1 && <span className="text-night-sub"> · 외 {lastLogs.length - 1}개 운동</span>}
              </p>
            </div>
          </Link>
        </div>
      )}
    </section>
  );
}

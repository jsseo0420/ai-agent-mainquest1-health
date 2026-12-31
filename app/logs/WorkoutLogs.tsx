"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import SceneThumb from "@/components/SceneThumb";
import LogSheet, { byNewest, formatDate, today, toKey, WEEKDAYS } from "@/components/LogSheet";
import { getEquipmentById, type Equipment } from "@/data/equipment";
import { repUnit, setText } from "@/lib/log-format";
import {
  deleteWorkoutLog,
  useWorkoutLogs,
  type WorkoutLog,
} from "@/lib/storage/logs";

export default function WorkoutLogs() {
  const searchParams = useSearchParams();
  const presetId = searchParams.get("equipment");
  const preset = presetId ? getEquipmentById(presetId) : undefined;

  const { logs, loading } = useWorkoutLogs();
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  // 기구 상세의 "+ 기록 추가"로 들어오면 그 기구가 선택된 입력 창을 바로 연다.
  const [sheet, setSheet] = useState<{ equipmentId: string } | null>(preset ? { equipmentId: preset.id } : null);

  // 날짜 → 그날 마지막에 기록한 운동. 달력 칸에 그 운동 장면을 채운다.
  const scenes = useMemo(() => {
    const map = new Map<string, Equipment | undefined>();
    for (const l of [...logs].sort(byNewest)) {
      if (!map.get(l.date)) map.set(l.date, getEquipmentById(l.equipmentId));
    }
    return map;
  }, [logs]);
  const dayLogs = logs.filter((l) => l.date === selected).sort(byNewest);

  return (
    <>
      <MonthSummary year={month.y} month={month.m} dates={[...scenes.keys()]} loading={loading} />
      <MonthCalendar
        year={month.y}
        month={month.m}
        selected={selected}
        scenes={scenes}
        onSelect={setSelected}
        onMonth={(delta) =>
          setMonth(({ y, m }) => {
            const d = new Date(y, m + delta, 1);
            return { y: d.getFullYear(), m: d.getMonth() };
          })
        }
      />

      <section aria-live="polite" className="pt-6">
        <h2 className="text-lg font-extrabold">
          {formatDate(selected)}
          {selected === today() && <span className="ml-1 text-accent-strong">오늘</span>}
          {!loading && <span className="ml-2 text-sm font-normal text-sub">{dayLogs.length}개</span>}
        </h2>

        {loading ? (
          <p className="py-8 text-center text-sub">불러오는 중…</p>
        ) : dayLogs.length > 0 ? (
          <ul className="mt-2 grid gap-2">
            {dayLogs.map((log) => (
              <LogItem key={log.id} log={log} logs={logs} />
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-sub">
            {logs.length === 0 ? "아직 운동 기록이 없어요. 오늘 한 운동을 기록해 보세요." : "이 날은 기록이 없어요."}
          </p>
        )}

        <button
          type="button"
          onClick={() => setSheet({ equipmentId: "" })}
          className="mt-4 flex h-13 w-full items-center justify-center rounded-full bg-accent text-lg font-extrabold text-on-accent transition-colors hover:bg-accent-hover"
        >
          + 기록 추가
        </button>
      </section>

      {sheet && (
        <LogSheet
          key={sheet.equipmentId || "new"}
          initialEquipmentId={sheet.equipmentId}
          date={sheet.equipmentId && preset ? today() : selected}
          logs={logs}
          onClose={() => setSheet(null)}
          onSaved={(date) => {
            setSheet(null);
            setSelected(date);
            const [y, m] = date.split("-").map(Number);
            setMonth({ y, m: m - 1 });
          }}
        />
      )}
    </>
  );
}

// 보고 있는 달에 며칠 운동했는지 한 문장으로 말해 준다. 전달보다 적으면 비교하지 않고 날수만 알려 준다.
function MonthSummary({ year, month, dates, loading }: { year: number; month: number; dates: string[]; loading: boolean }) {
  const countIn = (y: number, m: number) => {
    const prefix = toKey(y, m, 1).slice(0, 8);
    return dates.filter((d) => d.startsWith(prefix)).length;
  };
  const count = countIn(year, month);
  const before = new Date(year, month - 1, 1);
  const prev = countIn(before.getFullYear(), before.getMonth());
  const prevName = `${before.getMonth() + 1}월`;

  let note = "운동한 날마다 달력에 장면이 채워져요";
  if (count > 0 && prev > 0) {
    if (count > prev) note = `${prevName}보다 ${count - prev}일 더 했어요`;
    else if (count === prev) note = `${prevName}만큼 했어요`;
    else note = `${prevName}에는 ${prev}일 했어요`;
  }

  return (
    <div aria-live="polite" className="pt-2">
      <h2 className="h-8 text-2xl font-extrabold">
        {loading ? null : count > 0 ? (
          <>
            {month + 1}월에 <span className="text-accent">{count}일</span> 운동했어요
          </>
        ) : (
          `${month + 1}월은 아직 비어 있어요`
        )}
      </h2>
      <p className="mt-0.5 h-5 text-sm text-sub">{loading ? null : note}</p>
    </div>
  );
}

// 한 달 달력. 운동한 날은 그날 한 운동 장면으로 채우고, 고른 날은 오렌지 레드(장면이 있으면 테두리),
// 오늘은 테두리(장면이 있으면 흰색)로 표시한다.
function MonthCalendar({
  year,
  month,
  selected,
  scenes,
  onSelect,
  onMonth,
}: {
  year: number;
  month: number;
  selected: string;
  scenes: Map<string, Equipment | undefined>;
  onSelect: (date: string) => void;
  onMonth: (delta: number) => void;
}) {
  const first = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const todayKey = today();

  return (
    <div className="-mx-4 bg-night px-4 pb-4 pt-1 text-white">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => onMonth(-1)}
          aria-label="이전 달"
          className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-night-2"
        >
          ‹
        </button>
        <p className="font-extrabold">
          {year}년 {month + 1}월
        </p>
        <button
          type="button"
          onClick={() => onMonth(1)}
          aria-label="다음 달"
          className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-night-2"
        >
          ›
        </button>
      </div>

      <div className="mt-1 grid grid-cols-7 text-center text-xs text-night-sub" aria-hidden>
        {WEEKDAYS.map((w) => (
          <span key={w} className="py-1">
            {w}
          </span>
        ))}
      </div>
      <div role="grid" aria-label={`${year}년 ${month + 1}월 운동 달력`} className="grid grid-cols-7 gap-y-1">
        {cells.map((day, i) => {
          if (day === null) return <span key={`blank-${i}`} />;
          const key = toKey(year, month, day);
          const isSelected = key === selected;
          const logged = scenes.has(key);
          const scene = scenes.get(key);
          return (
            <button
              key={key}
              type="button"
              role="gridcell"
              aria-selected={isSelected}
              aria-label={`${month + 1}월 ${day}일${logged ? ", 운동함" : ""}`}
              onClick={() => onSelect(key)}
              className={`relative mx-auto flex h-11 w-11 items-center justify-center rounded-xl text-sm transition-colors ${
                scene
                  ? `font-extrabold text-white ${isSelected ? "ring-2 ring-accent ring-offset-2 ring-offset-night" : key === todayKey ? "ring-2 ring-white" : ""}`
                  : isSelected
                    ? "bg-accent font-extrabold text-on-accent"
                    : `hover:bg-night-2 ${key === todayKey ? "border border-night-sub font-bold" : logged ? "font-bold" : "text-night-sub"}`
              }`}
            >
              {scene ? (
                <>
                  <span className="absolute inset-0 overflow-hidden rounded-xl bg-night-2">
                    <SceneThumb equipment={scene} size={44} />
                    <span aria-hidden className="absolute inset-0 bg-linear-to-t from-night/90 to-transparent to-50%" />
                  </span>
                  <span className="absolute bottom-0.5 left-1.5 text-xs">{day}</span>
                </>
              ) : (
                day
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// 같은 기구를 이 날보다 전에 마지막으로 한 날의 가장 좋은 기록(무게, 같으면 횟수)과 비교한다.
// 둘 다 맨몸이면 횟수(플랭크는 초)로 비교한다.
function growth(log: WorkoutLog, logs: WorkoutLog[], equipment: Equipment | undefined): { text: string; up: boolean } {
  const past = logs.filter((l) => l.equipmentId === log.equipmentId && l.date < log.date);
  if (past.length === 0) return { text: "처음 기록했어요", up: false };
  const lastDate = past.reduce((max, l) => (l.date > max ? l.date : max), past[0].date);
  const last = past
    .filter((l) => l.date === lastDate)
    .reduce((best, l) => (l.weightKg > best.weightKg || (l.weightKg === best.weightKg && l.reps > best.reps) ? l : best));

  if (log.weightKg === 0 && last.weightKg === 0) {
    const unit = repUnit(equipment);
    const verb = unit === "초" ? "버텼어요" : "했어요";
    const diff = log.reps - last.reps;
    if (diff > 0) return { text: `지난번보다 ${diff}${unit} 더 ${verb}`, up: true };
    if (diff === 0) return { text: `지난번만큼 ${verb}`, up: false };
    return { text: `지난번에는 ${last.reps}${unit} ${verb}`, up: false };
  }

  const diff = Number((log.weightKg - last.weightKg).toFixed(2));
  if (diff > 0) return { text: `지난번보다 ${diff}kg 더 들었어요`, up: true };
  if (diff === 0) return { text: "지난번과 같은 무게예요", up: false };
  return { text: `지난번에는 ${last.weightKg}kg 들었어요`, up: false };
}

function LogItem({ log, logs }: { log: WorkoutLog; logs: WorkoutLog[] }) {
  const equipment = getEquipmentById(log.equipmentId);
  const [asking, setAsking] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { text, up } = growth(log, logs, equipment);

  const body = (
    <>
      <span className="relative block h-19 w-19 shrink-0 overflow-hidden rounded-xl bg-night-line">
        {equipment && <SceneThumb equipment={equipment} size={76} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block break-keep font-bold ${equipment ? "" : "text-sub"}`}>{equipment?.nameKo ?? "삭제된 기구"}</span>
        <span className="mt-0.5 block font-extrabold text-accent-strong">
          {setText(log, equipment)} × {log.sets}세트
        </span>
        <span className={`mt-0.5 block text-xs ${up ? "font-bold text-ink" : "text-sub"}`}>{text}</span>
      </span>
    </>
  );
  const bodyClass = "flex min-w-0 flex-1 items-center gap-3 rounded-xl";

  return (
    <li className="rounded-2xl bg-surface p-2.5">
      <div className="flex items-start">
        {equipment ? (
          <Link href={`/equipment/${equipment.slug}`} className={`${bodyClass} active:opacity-80`}>
            {body}
          </Link>
        ) : (
          <div className={bodyClass}>{body}</div>
        )}
        <button
          type="button"
          onClick={() => setAsking((v) => !v)}
          aria-expanded={asking}
          aria-label={`${equipment?.nameKo ?? "이"} 기록 지우기`}
          className="-mr-1 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sub hover:bg-night-line"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
            <circle cx="5" cy="12" r="1.75" />
            <circle cx="12" cy="12" r="1.75" />
            <circle cx="19" cy="12" r="1.75" />
          </svg>
        </button>
      </div>
      {log.memo && <p className="mt-2 break-words px-1 text-sm text-sub">{log.memo}</p>}
      {asking && (
        <div className="mt-2 flex items-center gap-2 border-t border-line pt-2">
          <p className="min-w-0 flex-1 px-1 text-sm">지울까요?</p>
          <button
            type="button"
            onClick={() => setAsking(false)}
            className="h-11 shrink-0 rounded-full px-4 text-sm font-bold text-sub hover:bg-night-line"
          >
            그냥 둘게요
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={async () => {
              setDeleting(true);
              setError(await deleteWorkoutLog(log.id));
              setDeleting(false);
            }}
            className="h-11 shrink-0 rounded-full border border-red-400 px-4 text-sm font-bold text-red-400 disabled:opacity-60"
          >
            지울게요
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-1 px-1 text-xs text-red-400">
          {error}
        </p>
      )}
    </li>
  );
}

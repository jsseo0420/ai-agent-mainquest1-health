"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { today } from "@/components/LogSheet";
import { getEquipmentById } from "@/data/equipment";
import { getMuscle, muscleGroups, type MuscleGroupId } from "@/data/muscles";
import { useWorkoutLogs, type WorkoutLog } from "@/lib/storage/logs";
import { useMe } from "@/lib/storage/me";
import ScenePosterRow from "./ScenePosterRow";

// 홈의 "오늘은 ○○ 어때요?". 운동 기록으로 가장 오래 쉰 부위를 먼저 권하고, 부위 칩으로 더하거나 뺀다.
// 고른 부위의 운동이 포스터로 나오고, 아래 버튼으로 바로 /today 루틴을 받는다.

type Suggestion = { group: MuscleGroupId; lead: string };

const noop = () => () => {};

// 받침이 있으면 "을", 없으면 "를" (예: 가슴을, 하체를)
function eulReul(word: string): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return code >= 0 && code <= 11171 && code % 28 !== 0 ? "을" : "를";
}

function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
}

function suggest(logs: WorkoutLog[], now: string): Suggestion {
  if (logs.length === 0) return { group: "legs", lead: "처음엔 큰 근육부터가 좋아요" };

  // 부위별 마지막으로 운동한 날 (기구의 첫 주동근 부위 기준)
  const last = new Map<MuscleGroupId, string>();
  for (const l of logs) {
    const e = getEquipmentById(l.equipmentId);
    if (!e) continue;
    const g = getMuscle(e.primaryMuscles[0]).group;
    if (!last.has(g) || l.date > last.get(g)!) last.set(g, l.date);
  }

  const never = muscleGroups.find((g) => !last.has(g.id));
  if (never) return { group: never.id, lead: `${never.name}${eulReul(never.name)} 아직 안 해 봤어요` };

  // 가장 오래 쉰 부위. 같으면 muscleGroups 순서(가슴 → 등 → …)
  let best = muscleGroups[0];
  let bestDays = -1;
  for (const g of muscleGroups) {
    const d = daysBetween(last.get(g.id)!, now);
    if (d > bestDays) {
      best = g;
      bestDays = d;
    }
  }
  const lead =
    bestDays >= 2
      ? `${bestDays}일 동안 ${best.name}${eulReul(best.name)} 쉬었어요`
      : bestDays === 1
        ? "어제 모든 부위를 골고루 했네요"
        : "오늘 벌써 많이 했네요";
  return { group: best.id, lead };
}

export default function TodayRoutinePicker() {
  const router = useRouter();
  const { logs, loading } = useWorkoutLogs();
  const { me } = useMe();
  const now = useSyncExternalStore(noop, today, () => null);
  // 칩을 건드리기 전에는 추천 부위만 고른 것으로 본다.
  const [picked, setPicked] = useState<MuscleGroupId[] | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const ready = !loading && now !== null;
  const suggestion = ready ? suggest(logs, now) : null;
  const selected = picked ?? (suggestion ? [suggestion.group] : []);
  const ordered = muscleGroups.filter((g) => selected.includes(g.id));

  function toggle(id: MuscleGroupId) {
    setMessage(null);
    setPicked(selected.includes(id) ? selected.filter((g) => g !== id) : [...selected, id]);
  }

  function submit() {
    if (ordered.length === 0) {
      setMessage("운동하고 싶은 부위를 하나 이상 골라 주세요.");
      return;
    }
    router.push(`/today?groups=${ordered.map((g) => g.id).join(",")}`);
  }

  // 칩 줄은 옆으로 넘기므로, 추천 부위가 가려지지 않게 맨 앞에 둔다.
  const chips = suggestion
    ? [...muscleGroups].sort((a, b) => Number(b.id === suggestion.group) - Number(a.id === suggestion.group))
    : muscleGroups;

  const suggestedName = suggestion ? muscleGroups.find((g) => g.id === suggestion.group)!.name : null;
  const buttonLabel = !ready
    ? "오늘의 루틴 받기"
    : ordered.length === 0
      ? "부위를 골라 주세요"
      : ordered.length === 1
        ? `좋아요, ${ordered[0].name} 할래요`
        : `좋아요, ${ordered.map((g) => g.name).join("·")} 할래요`;

  return (
    <section aria-labelledby="today-routine-heading">
      <p className="h-5 truncate text-sm text-night-sub">
        {suggestion && (me.nickname ? `${me.nickname}님, ${suggestion.lead}` : suggestion.lead)}
      </p>
      <h2 id="today-routine-heading" className="mt-0.5 text-2xl font-extrabold">
        {suggestedName ? (
          <>
            오늘은 <span className="text-accent">{suggestedName}</span> 어때요?
          </>
        ) : (
          "오늘은 어디 할까요?"
        )}
      </h2>

      <div
        role="group"
        aria-label="운동할 부위"
        className="-mx-4 mt-3 flex gap-2 overflow-x-auto overscroll-x-contain px-4 [scrollbar-width:none]"
      >
        {chips.map((g) => {
          const on = selected.includes(g.id);
          return (
            <button
              key={g.id}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(g.id)}
              disabled={!ready}
              className={`flex h-11 shrink-0 items-center gap-1 rounded-full px-4 text-sm font-bold transition-colors ${
                on ? "bg-accent text-on-accent" : "border border-night-line text-white hover:border-accent"
              }`}
            >
              {g.name}
              {on && (
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden>
                  <path d="m5 12 5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          );
        })}
      </div>

      <ScenePosterRow groups={ordered.map((g) => g.id)} ready={ready} />

      <button
        type="button"
        onClick={submit}
        disabled={!ready}
        className="mt-4 flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-2 text-lg font-extrabold leading-tight text-on-accent transition-colors hover:bg-accent-hover disabled:opacity-60"
      >
        <span className="break-keep">{buttonLabel}</span>
        <span aria-hidden>→</span>
      </button>

      <p aria-live="polite" className={`text-sm text-accent ${message ? "mt-3" : ""}`}>
        {message}
      </p>
    </section>
  );
}

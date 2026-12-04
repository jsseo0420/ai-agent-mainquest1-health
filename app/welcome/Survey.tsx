"use client";

import Image from "next/image";
import { useEffect, useEffectEvent, useState } from "react";
import GymEquipmentPicker from "@/components/GymEquipmentPicker";
import { equipmentList } from "@/data/equipment";
import type { Sex } from "@/lib/routine/types";
import { bodyTypes, LIMITS, saveMe, useMe, type BodyType, type Experience, type Me, type MePatch } from "@/lib/storage/me";
import { updateTodayPrefs, useTodayPrefs } from "@/lib/storage/today-prefs";
import { goals, type Goal, type Minutes } from "@/lib/today/generate";

// 온보딩 소개 3장 다음의 질문 7개와 마무리 화면.
// 답은 장을 넘길 때마다 저장한다 (로그인 전: 이 기기 / 로그인 후: 계정). 모든 질문은 "나중에 할게요"로 넘길 수 있다.

const QUESTIONS = ["nickname", "goal", "body", "bodyType", "experience", "minutes", "gym"] as const;
type Question = (typeof QUESTIONS)[number];
type Step = Question | "loading" | "done";

type Draft = {
  nickname: string;
  goal: Goal | null;
  heightCm: string;
  weightKg: string;
  sex: Sex | null;
  bodyType: BodyType | null;
  experience: Experience | null;
  minutes: Minutes | null;
  gymName: string;
  missing: string[];
};

const goalNotes: Record<Goal, string> = {
  muscle: "무게를 조금씩 올리며 근육을 키워요",
  fatloss: "가볍게 여러 번, 유산소까지 챙겨요",
  maintain: "지금 몸을 꾸준히 지켜요",
};

const minutesOptions: { value: Minutes; count: number; recommended?: boolean }[] = [
  { value: 30, count: 3 },
  { value: 45, count: 4, recommended: true },
  { value: 60, count: 5 },
];

const benchPress = equipmentList.find((e) => e.id === "flat-bench-press");

function toDraft(me: Me): Draft {
  return {
    nickname: me.nickname ?? "",
    goal: null,
    heightCm: me.heightCm ? String(me.heightCm) : "",
    weightKg: me.weightKg ? String(me.weightKg) : "",
    sex: me.sex ?? null,
    bodyType: me.bodyType ?? null,
    experience: me.experience ?? null,
    minutes: null,
    gymName: me.gym?.name ?? "",
    missing: me.gym?.missing ?? [],
  };
}

// 숫자 칸: 비었으면 undefined, 범위 밖이거나 숫자가 아니면 null
function parseNumber(value: string, { min, max }: { min: number; max: number }): number | null | undefined {
  if (value.trim() === "") return undefined;
  const n = Number(value);
  return Number.isFinite(n) && n >= min && n <= max ? Math.round(n * 10) / 10 : null;
}

export default function Survey({ onBack, onFinish }: { onBack: () => void; onFinish: () => void }) {
  const { me, loading } = useMe();
  const prefs = useTodayPrefs();
  const [step, setStep] = useState<Step>("nickname");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState<string | null>(null);
  // 바로 앞 질문에서 고른 답. 오른쪽 위 말풍선으로 보여준다.
  const [bubble, setBubble] = useState<string | null>(null);

  // 다시 보기로 들어온 사용자는 저장된 답을 채워 둔다.
  if (!draft && !loading) setDraft(toDraft(me));

  const qIndex = QUESTIONS.indexOf(step as Question);
  const nick = draft?.nickname.trim() || null;

  function update(next: Partial<Draft>) {
    setDraft((d) => (d ? { ...d, ...next } : d));
  }

  function save(patch: MePatch) {
    void saveMe(patch).then((message) => message && setError(message));
  }

  function go(next: Step, answer: string | null = null) {
    setBubble(answer);
    setStep(next);
  }

  function nextOf(q: Question): Step {
    const i = QUESTIONS.indexOf(q);
    return i === QUESTIONS.length - 1 ? "loading" : QUESTIONS[i + 1];
  }

  function back() {
    setError(null);
    setBubble(null);
    if (qIndex <= 0) onBack();
    else setStep(QUESTIONS[qIndex - 1]);
  }

  // 한 번 누르면 바로 다음 장으로 가는 선택지. 고른 표시가 잠깐 보이도록 조금 늦게 넘긴다.
  function choose(q: Question, apply: () => void, answer: string) {
    apply();
    window.setTimeout(() => go(nextOf(q), answer), 220);
  }

  if (!draft) {
    return <div className="flex-1" aria-busy />;
  }

  if (step === "loading") {
    return <Preparing nickname={nick} onDone={() => setStep("done")} />;
  }

  if (step === "done") {
    return <Done draft={draft} prefs={prefs} me={me} onFinish={onFinish} />;
  }

  // ---------- 질문별 내용 ----------
  const nicknameValue = draft.nickname.trim();
  const nicknameValid = nicknameValue.length >= LIMITS.nickname.min && nicknameValue.length <= LIMITS.nickname.max;
  const height = parseNumber(draft.heightCm, LIMITS.heightCm);
  const weight = parseNumber(draft.weightKg, LIMITS.weightKg);
  const bodyValid = height !== null && weight !== null && (height !== undefined || weight !== undefined || draft.sex !== null);
  const gymValue = draft.gymName.trim();
  const gymValid = gymValue.length >= LIMITS.gymName.min && gymValue.length <= LIMITS.gymName.max;
  const gymCount = equipmentList.length - draft.missing.length;

  let lead: React.ReactNode = null;
  let title: React.ReactNode = null;
  let sub: string | null = null;
  let body: React.ReactNode = null;
  let primary: { label: string; disabled?: boolean; onClick: () => void } | null = null;
  let later = true;
  let yesNo: React.ReactNode = null;

  function submitNickname() {
    save({ nickname: nicknameValue });
    go("goal", nicknameValue);
  }

  switch (step) {
    case "nickname":
      lead = "반가워요!";
      title = (
        <>
          <Hi>뭐라고</Hi> 불러 드릴까요?
        </>
      );
      sub = "닉네임은 1~20자로 정해 주세요.";
      body = (
        <div className="mt-10 text-center">
          <label htmlFor="onboarding-nickname" className="sr-only">
            닉네임
          </label>
          <input
            id="onboarding-nickname"
            value={draft.nickname}
            onChange={(e) => update({ nickname: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter" && nicknameValid && !e.nativeEvent.isComposing) submitNickname();
            }}
            maxLength={LIMITS.nickname.max}
            autoComplete="nickname"
            enterKeyHint="next"
            placeholder="닉네임"
            className="h-16 w-full border-b-2 border-night-line bg-transparent text-center text-3xl font-black text-white outline-none placeholder:text-night-line focus:border-accent"
          />
          <p aria-live="polite" className="mt-3 h-5 text-sm text-accent">
            {nicknameValid ? "멋진 닉네임이에요!" : ""}
          </p>
        </div>
      );
      primary = {
        label: "다음",
        disabled: !nicknameValid,
        onClick: submitNickname,
      };
      break;

    case "goal":
      lead = nick ? `${nick}님, 반가워요!` : "좋아요!";
      title = (
        <>
          가장 중요한 <Hi>운동 목표</Hi>가 뭐예요?
        </>
      );
      sub = "오늘의 루틴의 세트·횟수가 목표에 맞춰져요.";
      body = (
        <div role="group" aria-label="운동 목표" className="mt-6 grid gap-2.5">
          {goals.map((g) => (
            <OptionCard
              key={g.id}
              selected={draft.goal === g.id}
              onClick={() =>
                choose(
                  "goal",
                  () => {
                    update({ goal: g.id });
                    updateTodayPrefs({ goal: g.id });
                  },
                  g.name,
                )
              }
              title={g.name}
              note={goalNotes[g.id]}
            />
          ))}
        </div>
      );
      break;

    case "body": {
      lead =
        draft.goal === "muscle"
          ? "근육 키우기, 좋은 목표예요!"
          : draft.goal === "fatloss"
            ? "체지방 감량, 같이 해 봐요!"
            : draft.goal === "maintain"
              ? "꾸준함이 제일 어려워요. 같이 지켜요!"
              : null;
      title = (
        <>
          <Hi>키와 몸무게</Hi>를 알려 주세요
        </>
      );
      sub = "결과지 루틴 입력칸의 기본값으로만 써요. 언제든 바꿀 수 있어요.";
      const heightError = height === null ? `키는 ${LIMITS.heightCm.min}~${LIMITS.heightCm.max}cm로 입력해 주세요.` : null;
      const weightError = weight === null ? `몸무게는 ${LIMITS.weightKg.min}~${LIMITS.weightKg.max}kg으로 입력해 주세요.` : null;
      body = (
        <div className="mt-6 grid grid-cols-1 gap-4">
          <div role="group" aria-label="성별" className="grid grid-cols-2 gap-2">
            {(
              [
                ["M", "남성"],
                ["F", "여성"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={draft.sex === value}
                onClick={() => update({ sex: draft.sex === value ? null : value })}
                className={`h-12 rounded-full border text-base font-bold transition-colors ${
                  draft.sex === value ? "border-accent bg-accent text-on-accent" : "border-night-line bg-night-2 text-white hover:border-accent"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <NumberField id="onboarding-height" label="키" unit="cm" value={draft.heightCm} onChange={(v) => update({ heightCm: v })} placeholder="170" />
          <NumberField id="onboarding-weight" label="몸무게" unit="kg" value={draft.weightKg} onChange={(v) => update({ weightKg: v })} placeholder="65" />
          <p aria-live="polite" className="min-h-5 text-sm text-accent">
            {heightError ?? weightError}
          </p>
        </div>
      );
      primary = {
        label: "다음",
        disabled: !bodyValid,
        onClick: () => {
          const patch: MePatch = {};
          if (height) patch.heightCm = height;
          if (weight) patch.weightKg = weight;
          if (draft.sex) patch.sex = draft.sex;
          save(patch);
          go("bodyType", [height && `${height}cm`, weight && `${weight}kg`].filter(Boolean).join(" · ") || null);
        },
      };
      break;
    }

    case "bodyType":
      lead = "고마워요!";
      title = (
        <>
          지금 <Hi>체형</Hi>은 어느 쪽에 가까워요?
        </>
      );
      body = (
        <div role="group" aria-label="체형" className="mt-6 grid grid-cols-2 gap-2.5">
          {bodyTypes.map((b) => (
            <Chip
              key={b.id}
              selected={draft.bodyType === b.id}
              onClick={() =>
                choose(
                  "bodyType",
                  () => {
                    update({ bodyType: b.id });
                    save({ bodyType: b.id });
                  },
                  b.name,
                )
              }
            >
              {b.name}
            </Chip>
          ))}
        </div>
      );
      break;

    case "experience":
      title = (
        <>
          <Hi>바벨 운동</Hi>, 해 본 적 있어요?
        </>
      );
      sub = "벤치프레스나 스쿼트처럼 바벨을 드는 운동이요.";
      body = benchPress?.illustration ? (
        <div className="mx-auto mt-8 w-full max-w-xs overflow-hidden rounded-2xl bg-white">
          <div className="relative aspect-[4/3]">
            <Image src={benchPress.illustration.src} alt={benchPress.illustration.alt} fill sizes="320px" className="object-contain" />
          </div>
        </div>
      ) : null;
      later = false;
      yesNo = (
        <div className="grid grid-cols-2 gap-2.5">
          {(
            [
              ["beginner", "아니요"],
              ["experienced", "네"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                update({ experience: value });
                save({ experience: value });
                go("minutes", value === "beginner" ? "처음이에요" : "해 봤어요");
              }}
              className={`h-14 rounded-full text-lg font-black italic transition-colors ${
                value === "experienced" ? "bg-accent text-on-accent hover:bg-accent-hover" : "bg-night-2 text-white hover:bg-night-line"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      );
      break;

    case "minutes":
      lead =
        draft.experience === "beginner"
          ? "처음이면 자세가 잡히는 머신부터 추천할게요."
          : draft.experience === "experienced"
            ? "좋아요, 프리웨이트도 함께 넣을게요."
            : null;
      title = (
        <>
          한 번 운동할 때 <Hi>얼마나</Hi> 하나요?
        </>
      );
      body = (
        <div role="group" aria-label="한 번 운동 시간" className="mt-6 flex flex-col items-end gap-2.5">
          {minutesOptions.map((m) => (
            <Chip
              key={m.value}
              selected={draft.minutes === m.value}
              onClick={() =>
                choose(
                  "minutes",
                  () => {
                    update({ minutes: m.value });
                    updateTodayPrefs({ minutes: m.value });
                  },
                  `${m.value}분`,
                )
              }
              className="w-44"
            >
              {m.value}분
              <span className="ml-1.5 text-xs font-medium opacity-70">운동 {m.count}개</span>
              {m.recommended && (
                <span className="ml-1.5 rounded-full bg-accent px-1.5 py-0.5 text-[11px] font-bold text-on-accent">추천</span>
              )}
            </Chip>
          ))}
        </div>
      );
      break;

    case "gym":
      lead = "마지막 질문이에요!";
      title = (
        <>
          <Hi>어느 헬스장</Hi>에서 운동하세요?
        </>
      );
      sub = "내 헬스장에 있는 기구로만 루틴을 짜 드려요.";
      body = (
        <div className="mt-6">
          <label htmlFor="onboarding-gym" className="text-sm font-bold">
            헬스장 이름
          </label>
          <input
            id="onboarding-gym"
            value={draft.gymName}
            onChange={(e) => update({ gymName: e.target.value })}
            maxLength={LIMITS.gymName.max}
            enterKeyHint="done"
            placeholder="예: 우리동네 피트니스"
            className="mt-1.5 h-12 w-full rounded-lg border border-night-line bg-night-2 px-4 text-base text-white outline-none placeholder:text-night-sub focus:border-accent"
          />
          <p className="mt-6 text-sm font-bold">
            있는 기구 <span className="text-accent">{gymCount}개</span>
          </p>
          <p className="mt-0.5 text-sm text-night-sub">없는 기구만 꺼 주세요. 나중에 내 헬스장에서 바꿀 수 있어요.</p>
          <div className="mt-3">
            <GymEquipmentPicker missing={draft.missing} onChange={(missing) => update({ missing })} tone="dark" />
          </div>
        </div>
      );
      primary = {
        label: "다음",
        disabled: !gymValid,
        onClick: () => {
          save({ gym: { name: gymValue, missing: draft.missing } });
          go("loading");
        },
      };
      break;
  }

  return (
    <>
      <header className="mx-auto flex h-14 w-full max-w-xl shrink-0 items-center gap-2 px-2">
        <button
          type="button"
          onClick={back}
          aria-label="이전 질문"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white hover:bg-night-2"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="m15 5-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div
          role="progressbar"
          aria-label="질문 진행"
          aria-valuemin={1}
          aria-valuemax={QUESTIONS.length}
          aria-valuenow={qIndex + 1}
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-night-line"
        >
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-500 ease-out"
            style={{ width: `${((qIndex + 1) / QUESTIONS.length) * 100}%` }}
          />
        </div>
        <p className="w-11 shrink-0 text-center text-xs font-bold text-night-sub">
          {qIndex + 1}/{QUESTIONS.length}
        </p>
      </header>

      <main key={step} className="mx-auto min-h-0 w-full max-w-xl flex-1 animate-[survey-in_0.35s_ease-out] overflow-y-auto px-6 pb-6 motion-reduce:animate-none">
        <div className="flex h-11 justify-end">
          {bubble && (
            <p className="flex max-w-[70%] items-center gap-1.5 truncate rounded-full border border-night-line bg-night-2 px-4 text-sm text-night-sub">
              <CheckIcon />
              <span className="truncate">{bubble}</span>
            </p>
          )}
        </div>
        {lead && <p className="mt-4 break-keep text-xl font-bold leading-snug">{lead}</p>}
        <h1 className={`break-keep text-[1.6rem] font-black leading-snug tracking-tight ${lead ? "mt-1" : "mt-4"}`}>{title}</h1>
        {sub && <p className="mt-2 break-keep text-sm leading-relaxed text-night-sub">{sub}</p>}
        {body}
      </main>

      <footer className="mx-auto w-full max-w-xl shrink-0 px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2">
        {error && (
          <p role="alert" className="mb-2 text-center text-sm text-accent">
            {error}
          </p>
        )}
        {later && (
          <button
            type="button"
            onClick={() => go(nextOf(step as Question))}
            className="mx-auto mb-1 flex h-11 items-center px-4 text-sm text-night-sub hover:text-white"
          >
            나중에 할게요
          </button>
        )}
        {yesNo}
        {primary && (
          <button
            type="button"
            disabled={primary.disabled}
            onClick={primary.onClick}
            className="flex h-14 w-full items-center justify-center rounded-full bg-white text-lg font-black italic text-night transition-colors hover:bg-accent-bg disabled:bg-night-2 disabled:text-night-sub"
          >
            {primary.label}
          </button>
        )}
      </footer>
    </>
  );
}

// ---------- 루틴 준비 중 / 마무리 ----------

const PREPARING = ["목표 확인 중", "헬스장 기구 고르는 중", "루틴 규칙 맞추는 중"];

function Preparing({ nickname, onDone }: { nickname: string | null; onDone: () => void }) {
  const [pct, setPct] = useState(0);
  const finish = useEffectEvent(onDone);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = reduce ? 600 : 2400;
    const start = performance.now();
    let id = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / total, 1);
      setPct(Math.round(p * 100));
      if (p < 1) id = requestAnimationFrame(tick);
      else timer = window.setTimeout(finish, 300);
    };
    let timer = 0;
    id = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(timer);
    };
  }, []);

  const r = 54;
  const c = 2 * Math.PI * r;
  const label = PREPARING[Math.min(Math.floor(pct / (100 / PREPARING.length)), PREPARING.length - 1)];

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 text-center" aria-live="polite">
      <div className="relative h-40 w-40">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden>
          <circle cx="60" cy="60" r={r} fill="none" strokeWidth="8" className="stroke-night-line" />
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            className="stroke-accent"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - pct / 100)}
          />
        </svg>
        <p className="absolute inset-0 flex items-center justify-center text-4xl font-black italic">
          {pct}
          <span className="ml-0.5 text-lg">%</span>
        </p>
      </div>
      <p className="mt-8 text-sm font-bold text-night-sub">{label}</p>
      <p className="mt-2 text-2xl font-black italic">{nickname ? `${nickname}님 맞춤 루틴 준비 중` : "맞춤 루틴 준비 중"}</p>
    </main>
  );
}

function Done({
  draft,
  prefs,
  me,
  onFinish,
}: {
  draft: Draft;
  prefs: { goal: Goal; minutes: Minutes };
  me: Me;
  onFinish: () => void;
}) {
  const nick = draft.nickname.trim() || me.nickname;
  const goalName = goals.find((g) => g.id === prefs.goal)!.name;
  const count = minutesOptions.find((m) => m.value === prefs.minutes)?.count;
  const gym = me.gym;
  const rows: [string, string][] = [
    ["운동 목표", goalName],
    ["한 번 운동", `${prefs.minutes}분 · 운동 ${count}개`],
    ["추천 방식", me.experience === "beginner" ? "머신 먼저" : me.experience === "experienced" ? "프리웨이트도 함께" : "고르게"],
    ["내 헬스장", gym ? `${gym.name} · 기구 ${equipmentList.length - gym.missing.length}개` : "정하지 않았어요"],
  ];

  return (
    <>
      <main className="mx-auto flex min-h-0 w-full max-w-xl flex-1 animate-[survey-in_0.35s_ease-out] flex-col justify-center overflow-y-auto px-6 py-8 motion-reduce:animate-none">
        <p className="text-sm font-bold italic text-accent">READY</p>
        <h1 className="mt-1 text-3xl font-black italic leading-tight tracking-tight">
          {nick ? `${nick}님,` : "좋아요,"}
          <br />
          준비가 끝났어요!
        </h1>
        <p className="mt-3 leading-relaxed text-night-sub">홈에서 오늘 할 부위만 고르면 이대로 루틴을 짜 드려요.</p>
        <dl className="mt-8 divide-y divide-night-line rounded-2xl border border-night-line bg-night-2 px-5">
          {rows.map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-4 py-4">
              <dt className="shrink-0 text-sm text-night-sub">{k}</dt>
              <dd className="min-w-0 break-keep text-right font-bold">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-center text-xs text-night-sub">내 정보와 헬스장은 언제든 바꿀 수 있어요.</p>
      </main>
      <footer className="mx-auto w-full max-w-xl shrink-0 px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2">
        <button
          type="button"
          onClick={onFinish}
          className="flex h-14 w-full items-center justify-center rounded-full bg-accent text-lg font-black italic text-on-accent hover:bg-accent-hover"
        >
          시작할게요!
        </button>
      </footer>
    </>
  );
}

// ---------- 작은 부품 ----------

function Hi({ children }: { children: React.ReactNode }) {
  return <span className="text-accent">{children}</span>;
}

function OptionCard({ selected, onClick, title, note }: { selected: boolean; onClick: () => void; title: string; note: string }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`flex min-h-16 w-full flex-col justify-center rounded-2xl border px-5 py-3 text-left transition-colors ${
        selected ? "border-accent bg-accent text-on-accent" : "border-night-line bg-night-2 hover:border-accent"
      }`}
    >
      <span className="text-lg font-bold">{title}</span>
      <span className={`text-sm ${selected ? "text-on-accent/75" : "text-night-sub"}`}>{note}</span>
    </button>
  );
}

function Chip({
  selected,
  onClick,
  children,
  className = "",
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`flex h-14 items-center justify-center rounded-full border px-5 text-base font-bold transition-colors ${
        selected ? "border-accent bg-accent text-on-accent" : "border-night-line bg-night-2 text-white hover:border-accent"
      } ${className}`}
    >
      {children}
    </button>
  );
}

function NumberField({
  id,
  label,
  unit,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  label: string;
  unit: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    // 칸 어디를 눌러도 입력할 수 있게 줄 전체를 label로 감싼다.
    <label
      htmlFor={id}
      className="flex cursor-text items-center gap-3 rounded-2xl border border-night-line bg-night-2 px-5 focus-within:border-accent"
    >
      <span className="w-14 shrink-0 text-sm font-bold text-night-sub">{label}</span>
      <input
        id={id}
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, "").slice(0, 5))}
        placeholder={placeholder}
        className="h-14 w-0 min-w-0 flex-1 bg-transparent text-right text-2xl font-black text-white outline-none placeholder:text-night-line"
      />
      <span className="w-6 shrink-0 text-sm text-night-sub">{unit}</span>
    </label>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden>
      <path d="m5 12 5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

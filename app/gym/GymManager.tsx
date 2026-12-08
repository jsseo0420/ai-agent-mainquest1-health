"use client";

import Link from "next/link";
import { useState } from "react";
import EquipmentTile from "@/components/EquipmentTile";
import GymEquipmentPicker from "@/components/GymEquipmentPicker";
import LocalOnlyNotice from "@/components/LocalOnlyNotice";
import { equipmentList, equipmentTypes, type EquipmentType } from "@/data/equipment";
import { gymEquipmentIds, LIMITS, saveMe, useMe } from "@/lib/storage/me";

type Draft = { name: string; missing: string[] };

// 내 헬스장: 보기(있는 기구 격자) ↔ 고치기(이름 + 기구 켜고 끄기)
export default function GymManager() {
  const { me, loading } = useMe();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [type, setType] = useState<EquipmentType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (loading) return <p className="py-8 text-center text-sub">불러오는 중…</p>;

  const gym = me.gym;

  async function save() {
    if (!draft) return;
    const name = draft.name.trim();
    if (name.length < LIMITS.gymName.min || name.length > LIMITS.gymName.max) {
      setError(`헬스장 이름을 ${LIMITS.gymName.min}~${LIMITS.gymName.max}자로 입력해 주세요.`);
      return;
    }
    if (draft.missing.length >= equipmentList.length) {
      setError("있는 기구를 하나 이상 켜 주세요.");
      return;
    }
    setSaving(true);
    const message = await saveMe({ gym: { name, missing: draft.missing } });
    setSaving(false);
    if (message) setError(message);
    else {
      setDraft(null);
      setError(null);
    }
  }

  async function remove() {
    if (!window.confirm("내 헬스장을 지울까요? 오늘의 루틴이 다시 도감 전체 기구로 짜여요.")) return;
    const message = await saveMe({ gym: null });
    if (message) setError(message);
    else setDraft(null);
  }

  // ---------- 고치기 / 처음 만들기 ----------
  if (draft) {
    const count = equipmentList.length - draft.missing.length;
    return (
      <div className="pb-28">
        <div className="-mx-4 bg-night px-4 pb-5 pt-1 text-white">
          <label htmlFor="gym-name" className="text-sm font-bold">
            헬스장 이름
          </label>
          <input
            id="gym-name"
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            maxLength={LIMITS.gymName.max}
            placeholder="예: 우리동네 피트니스"
            className="mt-1.5 h-12 w-full rounded-lg border border-night-line bg-night-2 px-4 text-base text-white outline-none placeholder:text-night-sub focus:border-accent"
          />
        </div>
        <p className="mt-4 text-sm font-bold">
          있는 기구 <span className="text-accent-strong">{count}개</span>
        </p>
        <p className="mt-0.5 text-sm text-sub">우리 헬스장에 없는 기구만 꺼 주세요.</p>
        <div className="mt-3">
          <GymEquipmentPicker missing={draft.missing} onChange={(missing) => setDraft({ ...draft, missing })} />
        </div>

        <div className="fixed inset-x-0 bottom-[var(--bottom-nav-h,3.5rem)] z-10 border-t border-line bg-white/95 px-4 pb-3 pt-3 backdrop-blur">
          <div className="mx-auto max-w-xl">
            {error && (
              <p role="alert" className="mb-2 text-center text-sm text-accent-strong">
                {error}
              </p>
            )}
            <div className="grid grid-cols-[1fr_2fr] gap-2">
              <button
                type="button"
                onClick={() => {
                  setDraft(null);
                  setError(null);
                }}
                className="h-12 rounded-lg border border-line font-bold hover:bg-surface"
              >
                취소
              </button>
              <button
                type="button"
                onClick={save}
                disabled={saving}
                className="h-12 rounded-lg bg-accent font-black italic text-on-accent hover:bg-accent-hover disabled:opacity-60"
              >
                {saving ? "저장하는 중…" : "저장"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------- 아직 없음 ----------
  if (!gym) {
    return (
      <>
        <div className="mt-6 rounded-lg bg-surface px-4 py-12 text-center">
          <p className="font-bold">아직 내 헬스장이 없어요</p>
          <p className="mt-1 text-sm text-sub">헬스장에 있는 기구를 골라 두면 오늘의 루틴을 그 기구로만 짜 드려요.</p>
          <button
            type="button"
            onClick={() => setDraft({ name: "", missing: [] })}
            className="mt-4 inline-flex h-11 items-center rounded-lg bg-accent px-5 font-black italic text-on-accent"
          >
            내 헬스장 만들기
          </button>
        </div>
        <LocalOnlyNotice />
      </>
    );
  }

  // ---------- 보기 ----------
  const ids = gymEquipmentIds(me)!;
  const present = equipmentList.filter((e) => ids.has(e.id));
  const shown = type ? present.filter((e) => e.type === type) : present;

  return (
    <>
      <div className="-mx-4 bg-night px-4 pb-5 pt-1 text-white">
        <p className="text-xs font-bold italic text-accent">MY GYM</p>
        <div className="mt-0.5 flex items-center justify-between gap-3">
          <h2 className="min-w-0 truncate text-2xl font-black italic">{gym.name}</h2>
          <button
            type="button"
            onClick={() => setDraft({ name: gym.name, missing: gym.missing })}
            className="h-11 shrink-0 rounded-lg border border-night-line px-4 text-sm font-bold hover:border-accent"
          >
            고치기
          </button>
        </div>
        <p className="mt-1 text-sm text-night-sub">
          기구 {present.length}개 · 오늘의 루틴은 이 기구로만 짜요
        </p>
      </div>

      <div className="-mx-4 flex items-center border-b border-line px-4">
        <div role="group" aria-label="종류 필터" className="flex gap-4 overflow-x-auto [scrollbar-width:none]">
          {[{ id: null, name: "전체" }, ...equipmentTypes].map((t) => {
            const active = type === t.id;
            const n = t.id ? present.filter((e) => e.type === t.id).length : present.length;
            return (
              <button
                key={t.id ?? "all"}
                type="button"
                aria-pressed={active}
                onClick={() => setType(t.id)}
                className={`h-11 shrink-0 border-b-2 text-sm font-bold ${
                  active ? "border-accent text-ink" : "border-transparent text-sub"
                }`}
              >
                {t.name} {n}
              </button>
            );
          })}
        </div>
      </div>

      {shown.length > 0 ? (
        <ul className="mt-3 grid grid-cols-2 gap-2.5">
          {shown.map((e) => (
            <li key={e.id}>
              <EquipmentTile equipment={e} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-3 rounded-lg bg-surface px-4 py-12 text-center">
          <p className="font-semibold">이 종류의 기구가 없어요</p>
          <p className="mt-1 text-sm text-sub">고치기에서 우리 헬스장에 있는 기구를 켜 주세요.</p>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-center text-sm text-accent-strong">
          {error}
        </p>
      )}

      <div className="mt-6 flex items-center justify-between">
        <Link href="/" className="inline-flex h-11 items-center text-sm font-bold text-accent-strong">
          오늘의 루틴 만들러 가기
        </Link>
        <button type="button" onClick={remove} className="h-11 px-1 text-sm text-sub underline underline-offset-4">
          헬스장 지우기
        </button>
      </div>
      <LocalOnlyNotice />
    </>
  );
}

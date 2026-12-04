"use client";

import { equipmentList } from "@/data/equipment";
import { getAuthState, useAuth } from "@/lib/auth";
import type { Sex } from "@/lib/routine/types";
import { getSupabase } from "@/lib/supabase/client";
import { createLocalStore } from "./local-store";
import { createMemoryStore } from "./memory-store";

// 온보딩에서 받은 내 정보: 닉네임, 키·몸무게·성별, 체형, 운동 경험, 내 헬스장.
// 로그인 전: 이 기기의 localStorage / 로그인 후: Supabase profiles 행
// (20261204120000_onboarding_profile.sql). 모두 선택 항목이라 비어 있을 수 있다.

export type BodyType = "slim" | "average" | "muscular" | "chubby";
export type Experience = "beginner" | "experienced";
// 헬스장 기구는 "없는 기구"만 저장한다. 도감에 새 운동이 생기면 자동으로 있는 것으로 본다.
export type Gym = { name: string; missing: string[] };

export type Me = {
  nickname?: string;
  heightCm?: number;
  weightKg?: number;
  sex?: Sex;
  bodyType?: BodyType;
  experience?: Experience;
  gym?: Gym;
};

// 저장할 때 null은 "지우기"
export type MePatch = { [K in keyof Me]?: Me[K] | null };

export const bodyTypes: { id: BodyType; name: string }[] = [
  { id: "slim", name: "마른 편" },
  { id: "average", name: "보통" },
  { id: "muscular", name: "근육형" },
  { id: "chubby", name: "통통한 편" },
];

export const LIMITS = {
  nickname: { min: 1, max: 20 },
  heightCm: { min: 100, max: 250 },
  weightKg: { min: 20, max: 300 },
  gymName: { min: 1, max: 30 },
} as const;

type ProfileRow = {
  nickname: string | null;
  height_cm: number | string | null;
  weight_kg: number | string | null;
  sex: string | null;
  body_type: string | null;
  experience: string | null;
  gym_name: string | null;
  gym_missing: string[] | null;
};

const COLUMNS = "nickname, height_cm, weight_kg, sex, body_type, experience, gym_name, gym_missing";
const equipmentIds = new Set(equipmentList.map((e) => e.id));

type RemoteMe = { status: "idle" | "loading" | "ready" | "error"; value: Me };

const EMPTY: Me = {};
const IDLE: RemoteMe = { status: "idle", value: EMPTY };
const local = createLocalStore<Me>("health-dogam:me", EMPTY);
const remote = createMemoryStore<RemoteMe>(IDLE);

function inRange(n: unknown, { min, max }: { min: number; max: number }): number | undefined {
  const v = typeof n === "string" ? Number(n) : n;
  return typeof v === "number" && Number.isFinite(v) && v >= min && v <= max ? v : undefined;
}

function text(s: unknown, { min, max }: { min: number; max: number }): string | undefined {
  if (typeof s !== "string") return undefined;
  const v = s.trim();
  return v.length >= min && v.length <= max ? v : undefined;
}

// 저장소에서 읽은 값(모양을 믿을 수 없음)을 화면에서 쓸 수 있는 값만 남긴다.
function sanitize(raw: Record<string, unknown>): Me {
  const me: Me = {};
  const nickname = text(raw.nickname, LIMITS.nickname);
  if (nickname) me.nickname = nickname;
  const heightCm = inRange(raw.heightCm, LIMITS.heightCm);
  if (heightCm) me.heightCm = heightCm;
  const weightKg = inRange(raw.weightKg, LIMITS.weightKg);
  if (weightKg) me.weightKg = weightKg;
  if (raw.sex === "M" || raw.sex === "F") me.sex = raw.sex;
  if (bodyTypes.some((b) => b.id === raw.bodyType)) me.bodyType = raw.bodyType as BodyType;
  if (raw.experience === "beginner" || raw.experience === "experienced") me.experience = raw.experience;
  const gym = raw.gym as { name?: unknown; missing?: unknown } | undefined;
  const gymName = text(gym?.name, LIMITS.gymName);
  if (gymName) {
    const missing = Array.isArray(gym?.missing) ? gym.missing.filter((id): id is string => typeof id === "string" && equipmentIds.has(id)) : [];
    me.gym = { name: gymName, missing };
  }
  return me;
}

function fromRow(row: ProfileRow): Me {
  return sanitize({
    nickname: row.nickname,
    heightCm: row.height_cm,
    weightKg: row.weight_kg,
    sex: row.sex,
    bodyType: row.body_type,
    experience: row.experience,
    gym: row.gym_name ? { name: row.gym_name, missing: row.gym_missing ?? [] } : undefined,
  });
}

function toRow(patch: MePatch): Partial<ProfileRow> {
  const row: Partial<ProfileRow> = {};
  if ("nickname" in patch) row.nickname = patch.nickname ?? null;
  if ("heightCm" in patch) row.height_cm = patch.heightCm ?? null;
  if ("weightKg" in patch) row.weight_kg = patch.weightKg ?? null;
  if ("sex" in patch) row.sex = patch.sex ?? null;
  if ("bodyType" in patch) row.body_type = patch.bodyType ?? null;
  if ("experience" in patch) row.experience = patch.experience ?? null;
  if ("gym" in patch) {
    row.gym_name = patch.gym?.name ?? null;
    row.gym_missing = patch.gym?.missing ?? [];
  }
  return row;
}

function merge(base: Me, patch: MePatch): Me {
  const next: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(patch)) {
    if (v === null || v === undefined) delete next[k];
    else next[k] = v;
  }
  return sanitize(next);
}

export function useMe(): { me: Me; loading: boolean } {
  const auth = useAuth();
  const localValue = local.useValue();
  const remoteState = remote.useValue();

  if (auth.status === "loading") return { me: EMPTY, loading: true };
  if (auth.status === "signedOut") return { me: sanitize(localValue), loading: false };
  return {
    me: remoteState.value,
    loading: remoteState.status === "idle" || remoteState.status === "loading",
  };
}

// 내 헬스장에 있는 기구 id. 헬스장을 정하지 않았으면 null (모든 기구를 쓴다).
export function gymEquipmentIds(me: Me): Set<string> | null {
  if (!me.gym) return null;
  const missing = new Set(me.gym.missing);
  return new Set(equipmentList.filter((e) => !missing.has(e.id)).map((e) => e.id));
}

export async function saveMe(patch: MePatch): Promise<string | null> {
  const supabase = getSupabase();
  const auth = getAuthState();
  if (auth.status !== "signedIn" || !supabase) {
    local.write(merge(sanitize(local.read()), patch));
    return null;
  }

  // 화면을 먼저 바꾸고, 서버 저장에 실패하면 되돌린다.
  const before = remote.read();
  remote.write({ status: "ready", value: merge(before.value, patch) });
  const { error } = await supabase.from("profiles").update(toRow(patch)).eq("id", auth.user.id);
  if (error) {
    remote.write(before);
    return "내 정보를 저장하지 못했어요. 잠시 후 다시 시도해 주세요.";
  }
  return null;
}

// 로그인 직후: 이 기기에 있던 온보딩 답변 중 계정에 아직 없는 항목만 계정으로 옮기고 계정 정보를 불러온다.
export async function syncMeOnSignIn(userId: string): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;
  remote.write({ status: "loading", value: EMPTY });
  const { data, error } = await supabase.from("profiles").select(COLUMNS).eq("id", userId).maybeSingle<ProfileRow>();
  if (error) {
    remote.write({ status: "error", value: EMPTY });
    return;
  }
  const server = data ? fromRow(data) : EMPTY;
  const mine = sanitize(local.read());
  const patch: MePatch = {};
  for (const key of Object.keys(mine) as (keyof Me)[]) {
    if (server[key] === undefined) Object.assign(patch, { [key]: mine[key] });
  }
  if (Object.keys(patch).length === 0) {
    local.write(EMPTY);
    remote.write({ status: "ready", value: server });
    return;
  }
  const { error: saveError } = await supabase.from("profiles").update(toRow(patch)).eq("id", userId);
  // 실패하면 이 기기의 데이터를 남겨 두고 다음 로그인 때 다시 시도한다.
  if (!saveError) local.write(EMPTY);
  remote.write({ status: "ready", value: saveError ? server : merge(server, patch) });
}

export function resetRemoteMe() {
  remote.write(IDLE);
}


"use client";

import type { User } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";
import { getRecoveryRequestClient, getSupabase } from "./supabase/client";

export type AuthState =
  | { status: "loading"; user: null }
  | { status: "signedOut"; user: null }
  | { status: "signedIn"; user: User };

const LOADING: AuthState = { status: "loading", user: null };
const SIGNED_OUT: AuthState = { status: "signedOut", user: null };

let state: AuthState = LOADING;
let started = false;
const listeners = new Set<(s: AuthState) => void>();

function setState(next: AuthState) {
  // 토큰 갱신 등으로 같은 사용자가 다시 들어오면 상태를 바꾸지 않는다.
  if (next.status === state.status && next.user?.id === state.user?.id) return;
  state = next;
  listeners.forEach((l) => l(state));
}

function start() {
  if (started) return;
  started = true;
  const supabase = getSupabase();
  if (!supabase) {
    setState(SIGNED_OUT);
    return;
  }
  // INITIAL_SESSION 이벤트로 저장된 세션을 복원한다.
  supabase.auth.onAuthStateChange((_event, session) => {
    // 콜백 안에서 Supabase를 다시 호출하면 교착될 수 있어 다음 틱으로 미룬다.
    setTimeout(() => {
      setState(session?.user ? { status: "signedIn", user: session.user } : SIGNED_OUT);
    }, 0);
  });
}

export function getAuthState(): AuthState {
  return state;
}

// 로그인 상태가 바뀔 때마다 호출된다. 구독 즉시 현재 상태로 한 번 호출한다.
export function onAuthChange(listener: (s: AuthState) => void): () => void {
  start();
  listeners.add(listener);
  listener(state);
  return () => listeners.delete(listener);
}

function subscribe(onChange: () => void) {
  start();
  const listener = () => onChange();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAuth(): AuthState {
  return useSyncExternalStore(subscribe, getAuthState, () => LOADING);
}

// Supabase 영어 오류 메시지를 화면에 보여줄 한국어로 바꾼다.
export function authErrorMessage(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "이메일 또는 비밀번호가 맞지 않아요.";
  if (m.includes("already registered") || m.includes("already been registered"))
    return "이미 가입된 이메일이에요. 로그인해 주세요.";
  if (m.includes("password should be") || m.includes("weak password"))
    return "비밀번호가 너무 약해요. 6자 이상으로 입력해 주세요.";
  if (m.includes("email not confirmed")) return "이메일 인증이 필요해요. 받은 메일을 확인해 주세요.";
  if (m.includes("invalid") && m.includes("email")) return "이메일 형식이 올바르지 않아요.";
  if (m.includes("rate limit") || m.includes("too many"))
    return "요청이 너무 많아요. 잠시 후 다시 시도해 주세요.";
  if (m.includes("fetch")) return "서버에 연결할 수 없어요. 인터넷 연결을 확인해 주세요.";
  return "문제가 생겼어요. 잠시 후 다시 시도해 주세요.";
}

export async function signIn(email: string, password: string): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return "로그인 서버가 설정되지 않았어요.";
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return error ? authErrorMessage(error.message) : null;
}

export async function signUp(
  email: string,
  password: string,
  nickname: string,
): Promise<{ error: string | null; needsConfirmation: boolean }> {
  const supabase = getSupabase();
  if (!supabase) return { error: "로그인 서버가 설정되지 않았어요.", needsConfirmation: false };
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    // 가입 트리거(handle_new_user)가 이 값으로 profiles.nickname을 채운다.
    options: { data: nickname ? { nickname } : {} },
  });
  if (error) return { error: authErrorMessage(error.message), needsConfirmation: false };
  // 이메일 인증이 켜져 있으면 세션 없이 사용자만 생성된다.
  return { error: null, needsConfirmation: !data.session };
}

export async function signOut(): Promise<void> {
  await getSupabase()?.auth.signOut();
}

// 비밀번호 재설정 메일을 보낸다. 메일의 링크를 누르면 /account/reset-password로 돌아와
// 그 브라우저에서 잠시 로그인된 상태가 되고, 거기서 새 비밀번호를 정한다.
// PKCE로 요청하면 링크가 요청한 브라우저에서만 열려서(Gmail 앱이 다른 브라우저로 열면 실패)
// implicit 클라이언트로 요청한다. 링크는 #access_token=…&type=recovery로 돌아온다.
// Redirect URLs에 이 주소가 없으면 Supabase가 Site URL로 보내므로 둘 다 맞춰 둔다.
export async function requestPasswordReset(email: string): Promise<string | null> {
  const supabase = getRecoveryRequestClient();
  if (!supabase) return "로그인 서버가 설정되지 않았어요.";
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/account/reset-password`,
  });
  return error ? authErrorMessage(error.message) : null;
}

// 재설정 메일 링크로 돌아온 주소에서 로그인 정보를 읽는다. 없으면 null.
// - #access_token=…&refresh_token=…&type=recovery : 기본 메일 링크 (implicit 요청)
// - ?token_hash=…&type=recovery : 메일 문구를 supabase/email-templates/recovery.html로 바꿨을 때
// - #error=… : 만료됐거나 이미 쓴 링크
export type RecoveryLink =
  | { kind: "session"; accessToken: string; refreshToken: string }
  | { kind: "tokenHash"; tokenHash: string }
  | { kind: "error" };

export function readRecoveryLink(href: string): RecoveryLink | null {
  const u = new URL(href);
  const hash = new URLSearchParams(u.hash.slice(1));
  if (hash.get("error") || hash.get("error_code")) return { kind: "error" };
  const accessToken = hash.get("access_token");
  const refreshToken = hash.get("refresh_token");
  if (hash.get("type") === "recovery" && accessToken && refreshToken)
    return { kind: "session", accessToken, refreshToken };
  const tokenHash = u.searchParams.get("token_hash");
  if (u.searchParams.get("type") === "recovery" && tokenHash) return { kind: "tokenHash", tokenHash };
  return null;
}

// 재설정 링크의 정보로 이 브라우저에서 로그인시킨다. 실패하면 한국어 오류 문구.
// 기본 클라이언트(PKCE)는 #access_token 링크를 스스로 처리하지 않으므로 여기서 setSession으로 넣는다.
export async function applyRecoveryLink(link: RecoveryLink): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return "로그인 서버가 설정되지 않았어요.";
  if (link.kind === "error") return "링크가 만료됐거나 이미 썼어요.";
  const { error } =
    link.kind === "session"
      ? await supabase.auth.setSession({ access_token: link.accessToken, refresh_token: link.refreshToken })
      : await supabase.auth.verifyOtp({ token_hash: link.tokenHash, type: "recovery" });
  return error ? authErrorMessage(error.message) : null;
}

export async function updatePassword(password: string): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return "로그인 서버가 설정되지 않았어요.";
  const { error } = await supabase.auth.updateUser({ password });
  if (!error) return null;
  if (error.message.toLowerCase().includes("different from the old"))
    return "지금 비밀번호와 다른 비밀번호로 정해 주세요.";
  return authErrorMessage(error.message);
}

// 회원 탈퇴: 본인 계정과 즐겨찾기·운동 기록을 모두 지운다 (DB 함수 delete_my_account).
export async function deleteAccount(): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return "로그인 서버가 설정되지 않았어요.";
  const { error } = await supabase.rpc("delete_my_account");
  if (error) {
    // 함수가 아직 DB에 없으면 (마이그레이션을 실행하지 않았으면) 404·PGRST202가 온다.
    if (error.code === "PGRST202" || error.message.includes("Could not find the function"))
      return "탈퇴 기능이 아직 준비되지 않았어요. 잠시 후 다시 시도해 주세요.";
    return authErrorMessage(error.message);
  }
  // 서버에서 계정이 지워졌으므로 이 브라우저의 세션도 정리한다.
  await supabase.auth.signOut({ scope: "local" });
  return null;
}

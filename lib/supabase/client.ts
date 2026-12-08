"use client";

import { createBrowserClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

let client: SupabaseClient | null | undefined;

// 환경변수가 없으면 null을 돌려주고, 앱은 로그인 없이 localStorage 모드로 동작한다.
export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  client = url && publishableKey ? createBrowserClient(url, publishableKey) : null;
  return client;
}

// 비밀번호 재설정 메일 요청 전용 클라이언트 (implicit 방식).
// 기본 클라이언트(PKCE)로 요청하면 메일 링크가 요청한 브라우저에서만 열린다.
// implicit으로 요청하면 링크가 #access_token=…으로 돌아와 어느 브라우저에서든 열린다
// (Supabase 무료 메일 서버는 메일 문구를 못 바꿔서 token_hash 링크를 쓸 수 없다).
// 세션은 저장하지 않으므로 기본 클라이언트의 로그인 상태와 섞이지 않는다.
export function getRecoveryRequestClient(): SupabaseClient | null {
  if (!url || !publishableKey) return null;
  return createClient(url, publishableKey, {
    auth: {
      flowType: "implicit",
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
      storageKey: "mapscle-recovery-request",
    },
  });
}

export function isSupabaseConfigured(): boolean {
  return Boolean(url && publishableKey);
}

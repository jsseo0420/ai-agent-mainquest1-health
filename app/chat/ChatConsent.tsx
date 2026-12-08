"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

// 운동 물어보기를 처음 쓸 때(또는 동의 문구가 바뀌었을 때) 아래에서 올라오는 동의 창.
// 동의해야 질문을 보낼 수 있고, 동의하지 않으면 챗봇을 닫는다. 앱의 다른 기능은 그대로 쓸 수 있다.
export default function ChatConsent({ onAgree, onDecline }: { onAgree: () => void; onDecline: () => void }) {
  const agreeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    agreeRef.current?.focus();
  }, []);

  return (
    <div className="fixed inset-0 z-[60] flex flex-col justify-end">
      <div aria-hidden className="absolute inset-0 bg-black/50" />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="chat-consent-title"
        className="relative mx-auto w-full max-w-xl rounded-t-2xl bg-night px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 text-white"
      >
        <div aria-hidden className="mx-auto h-1 w-10 rounded-full bg-night-line" />
        <h2 id="chat-consent-title" className="mt-5 text-xl font-extrabold">
          AI 질문 동의가 필요해요
        </h2>
        <p className="mt-1.5 text-sm text-night-sub">동의하지 않아도 운동 물어보기 말고는 지금처럼 쓸 수 있어요</p>

        <div className="mt-6">
          <div className="flex items-start justify-between gap-3">
            <p className="font-bold">AI(Google Gemini) 처리 동의 (필수)</p>
            <Link href="/privacy" className="-my-3 flex h-11 shrink-0 items-center text-sm text-night-sub underline">
              보기
            </Link>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-night-sub">
            적은 질문을 미국의 Google(Gemini API)에 보내 답을 만들어요. 무료 등급이라 Google이 서비스 개선에 쓰거나 사람이
            검토할 수 있어요. 이름·연락처나 아픈 곳 같은 건강 정보는 적지 말아 주세요.
          </p>
        </div>

        <ul className="mt-5 space-y-1.5 rounded-2xl bg-night-2 p-4 text-sm leading-relaxed text-night-sub">
          <li>· 대화는 이 기기에만 남고 MAPSCLE 서버에는 저장하지 않아요.</li>
          <li>· 로그인해서 👍/👎를 누른 답만 품질 확인용으로 저장해요.</li>
        </ul>

        <p className="mt-4 text-xs text-night-sub">내 정보 &gt; AI 질문 동의에서 언제든 철회할 수 있어요</p>

        <div className="mt-5 flex flex-col gap-2">
          <button
            ref={agreeRef}
            type="button"
            onClick={onAgree}
            className="h-14 rounded-full bg-accent text-lg font-extrabold text-on-accent hover:bg-accent-hover"
          >
            동의하고 시작하기
          </button>
          <button type="button" onClick={onDecline} className="h-14 rounded-full bg-night-2 text-lg font-extrabold text-accent">
            동의하지 않음
          </button>
        </div>
      </section>
    </div>
  );
}

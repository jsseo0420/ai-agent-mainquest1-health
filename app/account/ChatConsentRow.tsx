"use client";

import { useState } from "react";
import { useChatConsent, useChatConsentDate, withdrawChat } from "@/lib/storage/chat";

// 내 정보 > 앱 메뉴의 "AI 질문 동의" 줄. 동의 상태를 보여 주고, 동의했으면 철회할 수 있다.
export default function ChatConsentRow() {
  const status = useChatConsent();
  const agreedAt = useChatConsentDate();
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <li className="px-4 py-3 text-[15px]">
        <p className="font-bold">AI 질문 동의를 철회할까요?</p>
        <p className="mt-1 text-sm text-sub">이 기기의 운동 물어보기 대화도 함께 지워져요. 다시 쓰려면 동의하면 돼요.</p>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => {
              withdrawChat();
              setConfirming(false);
            }}
            className="h-11 flex-1 rounded-full bg-night-line font-extrabold text-white"
          >
            철회할게요
          </button>
          <button type="button" onClick={() => setConfirming(false)} className="h-11 flex-1 rounded-full border border-line font-bold">
            그냥 둘게요
          </button>
        </div>
      </li>
    );
  }

  return (
    <li className="flex min-h-12 items-center justify-between gap-3 px-4 py-1 text-[15px]">
      <span>
        AI 질문 동의
        <span className="block text-xs text-sub">
          {status === "agreed" && agreedAt
            ? `${koDate(agreedAt)}에 동의했어요`
            : status === "none"
              ? "아직 동의하지 않았어요. 운동 물어보기를 열면 물어봐요"
              : "\u00a0"}
        </span>
      </span>
      {status === "agreed" && (
        <button type="button" onClick={() => setConfirming(true)} className="h-11 shrink-0 rounded-full border border-line px-4 text-sm font-bold">
          철회
        </button>
      )}
    </li>
  );
}

function koDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
}

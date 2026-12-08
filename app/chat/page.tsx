import type { Metadata } from "next";
import { Suspense } from "react";
import PageHeader from "@/components/PageHeader";
import ChatRoom from "./ChatRoom";

export const metadata: Metadata = { title: "운동 물어보기" };

export default function ChatPage() {
  return (
    <main>
      <PageHeader title="운동 물어보기" backHref="/" backLabel="홈으로" tone="dark" />
      {/* ?about=<slug>(기구 상세에서 들어옴)을 읽으므로 Suspense 안에 둔다 */}
      <Suspense fallback={<p className="py-8 text-center text-sub">불러오는 중…</p>}>
        <ChatRoom />
      </Suspense>
    </main>
  );
}

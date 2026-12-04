import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import GymManager from "./GymManager";

export const metadata: Metadata = { title: "내 헬스장" };

// 내가 다니는 헬스장에 있는 기구만 모아 본다. 온보딩에서 정한 헬스장을 여기서 고친다.
export default function GymPage() {
  return (
    <main>
      <PageHeader title="내 헬스장" backHref="/" backLabel="홈으로" tone="dark" />
      <GymManager />
    </main>
  );
}

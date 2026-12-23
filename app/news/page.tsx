import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import NewsList from "./NewsList";

export const metadata: Metadata = { title: "이번 주 헬스 소식" };

export default function NewsPage() {
  return (
    <main>
      <PageHeader title="이번 주 헬스 소식" backHref="/" backLabel="홈으로" tone="dark" />
      <NewsList />
    </main>
  );
}

import { Suspense } from "react";
import PageModal from "@/components/PageModal";
import TodayRoutine from "@/app/today/TodayRoutine";

// 홈 등 앱 안에서 /today 로 이동하면 전체 화면 대신 팝업으로 띄운다. 주소로 바로 들어오면 app/today/page.tsx 가 열린다.
export default function TodayModal() {
  return (
    <PageModal title="오늘의 루틴">
      <Suspense fallback={<p className="py-8 text-center text-sub">루틴을 짜는 중…</p>}>
        <TodayRoutine />
      </Suspense>
    </PageModal>
  );
}

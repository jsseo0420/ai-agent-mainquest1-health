import { Suspense } from "react";
import PageModal from "@/components/PageModal";
import RoutineRecommender from "@/app/routine/RoutineRecommender";

// 홈 등 앱 안에서 /routine 로 이동하면 전체 화면 대신 팝업으로 띄운다. 주소로 바로 들어오면 app/routine/page.tsx 가 열린다.
export default function RoutineModal() {
  return (
    <PageModal title="결과지로 루틴 추천">
      <Suspense fallback={<p className="py-8 text-center text-sub">불러오는 중…</p>}>
        <RoutineRecommender />
      </Suspense>
    </PageModal>
  );
}

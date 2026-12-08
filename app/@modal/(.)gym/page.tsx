import { Suspense } from "react";
import PageModal from "@/components/PageModal";
import GymManager from "@/app/gym/GymManager";

// 홈 등 앱 안에서 /gym 로 이동하면 전체 화면 대신 팝업으로 띄운다. 주소로 바로 들어오면 app/gym/page.tsx 가 열린다.
export default function GymModal() {
  return (
    <PageModal title="내 헬스장">
      <Suspense fallback={<p className="py-8 text-center text-sub">불러오는 중…</p>}>
        <GymManager />
      </Suspense>
    </PageModal>
  );
}

import { Suspense } from "react";
import PageModal from "@/components/PageModal";
import EquipmentBrowser from "@/app/equipment/EquipmentBrowser";

// 홈 등 앱 안에서 /equipment 로 이동하면 전체 화면 대신 팝업으로 띄운다. 주소로 바로 들어오면 app/equipment/page.tsx 가 열린다.
export default function EquipmentModal() {
  return (
    <PageModal title="기구로 찾기">
      <Suspense fallback={<p className="py-8 text-center text-sub">불러오는 중…</p>}>
        <EquipmentBrowser />
      </Suspense>
    </PageModal>
  );
}

import { Suspense } from "react";
import ChatModal from "@/components/ChatModal";
import ChatRoom from "@/app/chat/ChatRoom";

// 앱 안에서 /chat 으로 이동하면(물어보기 버튼·이 운동 물어보기) 보던 화면 위에 반투명 전체 팝업으로 띄운다.
// 주소로 바로 들어오면 app/chat/page.tsx 가 열린다.
export default function ChatPopup() {
  return (
    <ChatModal title="운동 물어보기">
      <Suspense fallback={<p className="py-8 text-center text-sub">불러오는 중…</p>}>
        <ChatRoom inModal />
      </Suspense>
    </ChatModal>
  );
}

import type { Metadata, Viewport } from "next";
import AuthSync from "@/components/AuthSync";
import { NavTracker } from "@/components/BackLink";
import BottomNav from "@/components/BottomNav";
import ChatFab from "@/components/ChatFab";
import FavoritesPopup from "@/components/FavoritesPopup";
import Splash from "@/components/Splash";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "MAPSCLE 맵슬 | 헬스장 왔어요? 같이 골라 봐요",
    template: "%s | MAPSCLE",
  },
  applicationName: "MAPSCLE",
  // 아이폰에서 홈 화면에 추가했을 때의 이름과 상단 상태 표시줄 색
  appleWebApp: {
    capable: true,
    title: "MAPSCLE",
    statusBarStyle: "black",
  },
  description: "헬스 입문자를 위한 기구·근육 지도. 기구별 운동 자세와 자극 부위, 부위별 운동 기구, 체성분 결과지 루틴 추천까지.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#131313",
};

export default function RootLayout({ children, modal }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full">
        <Splash />
        <div className="mx-auto min-h-full max-w-xl px-4 pb-24">{children}</div>
        <ChatFab />
        <BottomNav />
        {/* 홈에서 연 화면(오늘의 루틴·기구로 찾기 등)을 띄우는 팝업 자리. app/@modal 참고 */}
        {modal}
        <FavoritesPopup />
        <AuthSync />
        <NavTracker />
      </body>
    </html>
  );
}

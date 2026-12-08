import type { Metadata } from "next";
import OpenFavorites from "./OpenFavorites";

export const metadata: Metadata = { title: "즐겨찾기" };

// 즐겨찾기는 이제 화면 오른쪽 위 별 버튼으로 여는 팝업이다.
// 예전 주소(북마크·홈 화면 바로가기)로 들어오면 홈으로 옮긴 뒤 팝업을 띄운다.
export default function FavoritesPage() {
  return (
    <main className="py-20 text-center text-sub">
      <OpenFavorites />
    </main>
  );
}

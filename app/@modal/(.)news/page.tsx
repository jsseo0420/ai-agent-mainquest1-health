import PageModal from "@/components/PageModal";
import NewsList from "@/app/news/NewsList";

// 홈 등 앱 안에서 /news 로 이동하면 전체 화면 대신 팝업으로 띄운다. 주소로 바로 들어오면 app/news/page.tsx 가 열린다.
export default function NewsModal() {
  return (
    <PageModal title="이번 주 헬스 소식">
      <NewsList />
    </PageModal>
  );
}

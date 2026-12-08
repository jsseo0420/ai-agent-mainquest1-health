import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = { title: "개인정보처리방침" };

// 실제 데이터 흐름(lib/storage, lib/routine, Supabase 테이블)과 맞춰 쓴다. 기능을 바꾸면 이 문서도 고친다.
const sections: { title: string; body: React.ReactNode }[] = [
  {
    title: "1. 수집하는 정보",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>
          <b>회원가입·로그인 시:</b> 이메일, 비밀번호(암호화되어 로그인 서비스 Supabase Auth만 보관하며 MAPSCLE은 볼 수
          없어요), 닉네임(선택)
        </li>
        <li>
          <b>앱을 쓰는 동안:</b> 즐겨찾기한 기구, 운동 기록(기구, 날짜, 무게, 횟수, 세트, 메모)
        </li>
        <li>
          <b>첫 방문 소개에서 답할 때(모두 선택):</b> 닉네임, 키, 몸무게, 성별, 체형, 바벨 운동 경험, 내 헬스장 이름과
          헬스장에 있는 기구 목록. 운동 목표와 한 번 운동 시간은 이 기기에만 저장해요
        </li>
        <li>
          <b>결과지로 루틴 추천을 쓸 때:</b> 올린 체성분 결과지 사진과 그 수치(체중, 골격근량, 체지방 등), 성별
        </li>
        <li>
          <b>사진으로 기구 찾기를 쓸 때:</b> 찍거나 고른 기구 사진. 사진에 사람이나 주변이 함께 찍힐 수 있어요
        </li>
        <li>
          <b>운동 물어보기를 쓸 때:</b> AI 질문 동의 여부와 날짜(이 기기에만), 적은 질문. 로그인하고 👍/👎를 누르면 그 질문과 답, 참고한 도감 페이지
        </li>
      </ul>
    ),
  },
  {
    title: "2. 정보를 쓰는 목적",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>로그인과 계정 관리</li>
        <li>즐겨찾기·운동 기록을 저장하고 다른 기기에서도 보여주기</li>
        <li>
          오늘의 루틴을 내 헬스장 기구와 운동 경험에 맞춰 짜고, 결과지 루틴 입력칸에 몸무게·성별을 미리 채우기
        </li>
        <li>결과지 수치를 읽고 도감 운동으로 루틴을 추천하기</li>
        <li>기구 사진을 보고 도감에서 맞는 운동을 찾기</li>
        <li>운동 질문에 도감 내용으로 답하고, 남긴 의견으로 답의 품질을 고치기</li>
      </ul>
    ),
  },
  {
    title: "3. 저장 위치와 보관 기간",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>
          <b>로그인 전:</b> 즐겨찾기·운동 기록과 소개에서 답한 내 정보는 이 기기의 브라우저(localStorage)에만 저장되고 서버로 보내지 않아요.
          브라우저 기록을 지우면 사라져요.
        </li>
        <li>
          <b>로그인 후:</b> 계정 정보, 소개에서 답한 내 정보, 즐겨찾기·운동 기록은 Supabase 데이터베이스에 저장되고,
          본인만 조회할 수 있어요. 로그인하면 이 기기에 있던 답 중 계정에 없는 항목을 계정으로 옮겨요. 회원 탈퇴할
          때까지 보관해요.
        </li>
        <li>
          <b>결과지 사진과 수치:</b> 사진은 수치를 읽기 위해, 수치와 성별은 루틴을 만들기 위해 Google Gemini API로
          보내요. MAPSCLE은 사진과 수치를 저장하지 않고, 추천이 끝나면 버려요.
        </li>
        <li>
          <b>기구 사진:</b> 어떤 기구인지 알아보기 위해 브라우저에서 크기를 줄인 뒤 Google Gemini API로 보내요. MAPSCLE은
          사진을 저장하지 않고, 결과를 보여 준 뒤 버려요.
        </li>
        <li>
          <b>운동 질문:</b> 질문은 도감에서 맞는 내용을 찾고 답을 만들기 위해 Google Gemini API로 보내요. 대화 내용은
          이 기기의 브라우저(localStorage)에만 남고 &quot;새 대화&quot;를 누르면 지워져요. MAPSCLE 서버에는 저장하지
          않아요. 로그인하고 👍/👎를 누른 경우에만 그 질문과 답이 Supabase에 저장되고, 회원 탈퇴할 때 함께 지워져요.
          운동 물어보기는 처음 열 때 AI 처리에 동의한 경우에만 쓸 수 있고, 동의 여부는 이 기기에 저장돼요. 내 정보 &gt;
          AI 질문 동의에서 언제든 철회할 수 있고, 철회하면 이 기기의 대화도 지워져요.
        </li>
      </ul>
    ),
  },
  {
    title: "4. 외부 서비스에 맡기는 정보",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>
          <b>Supabase:</b> 로그인과 데이터 저장
        </li>
        <li>
          <b>Google (Gemini API):</b> 결과지 사진의 수치 읽기와 루틴 추천, 기구 사진으로 운동 찾기, 운동 질문에 답하기
          <ul className="mt-1 list-[circle] space-y-1 pl-5">
            <li>
              <b>보내는 정보:</b> 결과지 사진(사진으로 올릴 때만), 체성분 수치, 성별, 기구 사진(사진으로 기구 찾기를 쓸
              때만), 운동 물어보기에 적은 질문. 이메일·닉네임 같은 계정 정보와 운동 기록은 보내지 않아요.
            </li>
            <li>
              <b>Google의 처리:</b> 현재 Gemini API 무료 등급을 쓰고 있어요. Google 약관에 따라 보낸 내용이 Google 서비스
              개선과 머신러닝 기술 개발에 쓰일 수 있고, 사람 검토자가 읽을 수도 있어요. Google은 검토 전에 계정·API
              키와의 연결을 끊는다고 밝히고 있어요.
            </li>
            <li>
              <b>줄이는 방법:</b> &quot;수치 직접 입력하기&quot;를 쓰면 사진은 보내지 않아요. 다만 루틴을 만들려면 수치와
              성별은 보내야 해요. 원하지 않으면 결과지로 루틴 추천을 쓰지 마시고, 대신 &quot;오늘의 루틴&quot;을
              쓰세요(AI를 쓰지 않아요). 기구 사진은 사람 얼굴이 나오지 않게 찍고, 원하지 않으면 이름 검색을 쓰세요. 운동 질문에는 이름·연락처 같은 개인정보를 적지 마세요.
            </li>
            <li>
              자세한 내용:{" "}
              <a
                href="https://aistudio.google.com/docs/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-accent-strong underline"
              >
                Gemini API 추가 서비스 약관
              </a>
            </li>
          </ul>
        </li>
        <li>
          <b>Vercel:</b> 웹사이트 운영(접속 기록 등 일반적인 서버 로그)
        </li>
      </ul>
    ),
  },
  {
    title: "5. 내 정보 지우기",
    body: (
      <p>
        내 정보 화면 아래의 <b>회원 탈퇴</b>를 누르면 계정, 닉네임, 키·몸무게 등 내 정보, 내 헬스장, 계정에 저장된 즐겨찾기·운동 기록이 바로 모두
        지워지고 되돌릴 수 없어요. 내 헬스장은 내 헬스장 화면의 &quot;헬스장 지우기&quot;로 따로 지울 수 있어요. 로그인 전
        기록은 브라우저의 사이트 데이터를 지우면 사라져요.
      </p>
    ),
  },
  {
    title: "6. 건강 정보 안내",
    body: (
      <p>
        MAPSCLE의 판정과 루틴 추천은 참고용이며 의료 조언이 아니에요. 통증이 있거나 질환이 있으면 전문가와 상의하세요.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <main>
      <PageHeader title="개인정보처리방침" backHref="/account" backLabel="내 정보로" tone="dark" />
      <p className="mt-4 text-sm text-sub">
        MAPSCLE(맵슬)은 개인이 만든 비상업 프로젝트예요. 어떤 정보를 왜 쓰는지 아래에 정리했어요.
      </p>
      <div className="mt-4 space-y-6 leading-relaxed">
        {sections.map((s) => (
          <section key={s.title}>
            <h2 className="font-extrabold">{s.title}</h2>
            <div className="mt-2 text-[15px]">{s.body}</div>
          </section>
        ))}
      </div>
      <p className="mt-8 text-xs text-sub">시행일: 2026년 12월 6일 (이전: 2026년 12월 5일)</p>
    </main>
  );
}

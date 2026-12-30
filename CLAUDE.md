# MAPSCLE 맵슬 (구 나만의 헬스도감)

헬스 입문자가 기구별 운동 자세·자극 부위를 찾고, 부위별로 맞는 기구를 찾는 모바일 웹 도감.
기획과 요구사항은 [PRD.md](PRD.md)가 기준이다. 기능을 바꾸면 PRD도 함께 고친다.
색·글자·모양·컴포넌트·문구 톤은 [DESIGN.md](DESIGN.md)를 따른다. 디자인 규칙을 바꾸면 DESIGN.md도 함께 고친다.

@AGENTS.md

## 명령

- `npm run dev`: 개발 서버
- `npm run lint`: ESLint
- `npm run build`: 프로덕션 빌드 (타입 검사 포함)

## 구조

- `components/Splash.tsx`: 앱 시작 화면. 레이아웃에서 그리며, 함께 넣는 인라인 스크립트(`lib/storage/onboarding.ts`의 `startupScript`)가 화면이 그려지기 전에 ① 첫 방문자를 `/welcome`으로 보내고 ② 세션 첫 화면이면 스플래시를 띄운다
- `app/welcome/`: 첫 방문 온보딩
- `app/@modal/`: 홈 위 팝업. 앱 안에서 `/today`·`/equipment`·`/muscles`·`/routine`·`/gym`·`/news`로 이동하면 `(.)xxx`가 가로채 `components/PageModal.tsx` 팝업으로 띄우고, 주소로 바로 들어오면 원래 `app/xxx/page.tsx`가 열린다. `page.tsx`·`[...catchAll]`은 다른 화면으로 가면 팝업을 닫는 빈 자리. 이 화면들 안에서 주소의 검색 조건을 바꿀 때는 `router.replace` 대신 `window.history.replaceState`를 쓴다(팝업이 다시 뜨지 않게). 팝업 안 스크롤은 `window.scrollTo` 대신 `scrollToTop()`(PageModal), 하단 메뉴 위 고정 막대는 `bottom-[var(--bottom-nav-h,3.5rem)]`
- `components/ScenePlayer.tsx`, `data/scenes.ts`: 애니를 보듯 자세를 보는 화면(64개 운동 모두). `data/scenes.ts`에 운동을 더하면 그 상세 맨 위와 목록 카드 그림이 바뀐다. 주인공 기준 그림은 `docs/character/`. 홈 포스터는 `app/SceneHero.tsx`이고 날짜별 순서는 `data/hero-posters.ts`(운동을 더하면 여기에도 넣는다). 자막은 영상 재생 시각으로 바뀌므로 장면 길이(`sceneSeconds`)를 영상과 맞춘다
- `scripts/media-make.mjs`·`media-prompts.json`: 운동 그림을 Gemini API로 만들고 판정을 기록한다(유료, 사용자가 요청할 때만). 그림마다 최대 3번이며, 횟수 기록인 `.media/`의 JSON은 지우지 않는다. `scripts/media-cuts.py`·`media-cuts.json`: 통과한 두 그림을 만화 컷 영상으로 잇는다(무료). 순서는 `exercise-video` 스킬, 만든 기록은 `docs/exercise_video_prompts.md`. 통과한 두 그림은 `docs/character/`에 남긴다
- `components/Logo.tsx`: MAPSCLE 로고. 모든 화면이 어두운 바탕(`bg-paper`)이라 `tone="dark"`를 쓴다
- `components/FavoritesPopup.tsx`: 헤더 오른쪽 위 별 버튼(`FavoritesButton`)과 즐겨찾기 팝업. 팝업은 레이아웃에서 한 번 그리고 `openFavorites()`로 연다. 예전 `/favorites` 주소는 홈으로 옮긴 뒤 팝업을 연다. "+ 기구 추가"는 팝업 위에 `FavoritePicker.tsx`(기구 고르기 창)를 겹쳐 연다
- `app/`: 화면. 서버 컴포넌트가 기본이고, 상태·브라우저 API가 필요한 부분만 `"use client"` 파일로 분리한다 (예: `EquipmentBrowser.tsx`, `MuscleFinder.tsx`)
- `components/`: 공통 컴포넌트. 부위로 찾기의 주인공 앞·뒷모습은 `CharacterMap.tsx`(그림은 `public/images/muscle-map/`, 원본은 `docs/character/muscle-map-*.webp`), 기구 상세의 작은 인체 그림은 `BodyMap.tsx`
- `data/equipment.ts`, `data/muscles.ts`: 기구·부위 데이터. 기구는 DB가 아니라 이 파일에 있다
- `lib/auth.ts`: 로그인 상태(`useAuth`)와 로그인·가입·로그아웃
- `lib/storage/`: 즐겨찾기·운동 기록 저장소. 로그인 전은 `localStorage`, 로그인 후는 Supabase. 닉네임은 `profile.ts`. 비밀번호 재설정·회원 탈퇴(`delete_my_account` RPC)는 `lib/auth.ts`
- `lib/supabase/client.ts`: 브라우저용 Supabase 클라이언트. 환경변수가 없으면 `null`
- `lib/routine/`: 결과지로 루틴 추천(`/routine`). 수치 판정(`assess.ts`), 프롬프트(`prompts.ts`), 도감 밖 운동 제거(`filter.ts`), 서버 전용 Gemini 호출(`gemini.ts`, `app/api/routine/*`에서만 import)
- `lib/chat/`: 운동 물어보기(`/chat`). 실습 저장소(mapscle-rag)에서 옮긴 순수 TS 검색(`analyze`·`bm25`·`search`), 도감 → 청크(`chunks.ts`), 엄격 인용 프롬프트(`prompt.ts`), 규칙 거절(`refusal.ts`). 서버 전용은 `embed.ts`·`answer.ts`·`store.ts`·`rate-limit.ts`(`app/api/chat`에서만 import). 도감을 고치면 `npm run chat:embed`로 `vectors.json`을 다시 만들고, `npm run chat:eval`로 검색 회귀를 확인한다. 떠 있는 버튼은 `components/ChatFab.tsx`(팝업 닫힘 흡수·테두리 반짝임 신호는 `lib/chat/fab.ts`, 키프레임은 `globals.css`의 `fab-*`), 앱 안에서 열면 `app/@modal/(.)chat`이 가로채 `components/ChatModal.tsx`(반투명 전체 팝업, 닫기 오른쪽 위)로 띄운다, 대화·👍/👎·AI 질문 동의(`useChatConsent`, 동의 창 `app/chat/ChatConsent.tsx`, 철회 `app/account/ChatConsentRow.tsx`) 저장은 `lib/storage/chat.ts`. 동의 문구를 바꾸면 `CONSENT_VERSION`을 올린다
- `lib/news/load.ts`: 이번 주 헬스 소식(`/news`, 홈 카드 `app/news/NewsCard.tsx`). 뉴스레터 에이전트가 만든 JSON(`NEWS_FEED_URL`)을 서버에서 읽고 검사한다. 못 읽으면 `null`이고 홈 카드를 숨긴다. `sample.json`은 개발용
- `lib/today/generate.ts`: 오늘의 루틴(`/today`) 생성 규칙. LLM 없이 부위·목표·시간·기록·즐겨찾기로 고른다. 기록 입력 창은 `components/LogSheet.tsx`를 운동 기록과 함께 쓴다
- `app/api/keepalive/`: Supabase 무료 프로젝트 멈춤 방지. Vercel Schedules(`vercel.json`)가 6시간마다 불러 `keepalive` 표의 한 줄을 읽고, 못 읽으면 500으로 실패를 남긴다
- `supabase/migrations/`: DB 스키마와 RLS 정책 SQL
- `supabase/email-templates/`: Supabase 인증 메일 문구. 대시보드(Authentication → Emails)에서 바꾸려면 custom SMTP가 있어야 해서 지금은 쓰지 않는다(기본 문구 사용). 비밀번호 재설정은 `getRecoveryRequestClient()`(implicit)로 요청해야 메일 링크가 다른 브라우저에서도 열린다

## 코드 규칙

- 화면 문구는 한국어 해요체로, 친구에게 말 거는 듯 가볍게 쓴다 (예: "검색 결과가 없어요", "같이 골라 봐요"). 명령조·영어 라벨(READY 등)은 피한다. 오류 문구도 사용자가 할 일을 알려준다
- 글자는 기울이지 않는다(`italic` 금지, 로고만 예외). 굵은 제목·버튼은 `font-extrabold`, 카드·입력칸은 `rounded-2xl`, 버튼·칩은 `rounded-full`
- 화면 컴포넌트는 Supabase나 `localStorage`를 직접 호출하지 않고 `lib/storage/`의 함수와 훅만 쓴다
- 로그인과 데이터 조회는 브라우저에서 한다. 서버에서 세션(`cookies()`)을 읽으면 Cache Components 때문에 정적 페이지가 깨지므로, 꼭 필요하면 먼저 `node_modules/next/dist/docs/01-app/02-guides/authentication-with-cache-components.md`를 읽는다
- `params`, `searchParams`, `useSearchParams`를 쓰는 부분은 `<Suspense>` 안에 둔다
- 색상은 `app/globals.css`의 테마 토큰(`accent`, `sub`, `line`, `surface`, `night` 등)을 쓴다. `bg-accent` 위 글자는 `text-on-accent`, 화면 바탕(`bg-paper`) 위 강조 글자는 `text-accent-strong`
- 모바일 우선: 375px 너비에서 가로 스크롤이 없어야 하고, 터치 영역은 최소 44px (`h-11` 이상)

## 보안 규칙

- 새 테이블은 반드시 RLS를 켜고 정책을 만든다. 조건은 `(select auth.uid()) = user_id` 형태로 쓴다
- `anon` 권한은 회수하고, 정책은 `to authenticated`로 제한한다. 예외는 개인정보가 없는 `keepalive` 표의 읽기뿐이다
- Supabase Secret key(`sb_secret_`, `service_role`)는 코드·환경변수·채팅 어디에도 쓰지 않는다
- `.env.local`은 커밋하지 않는다. 새 환경변수는 `.env.example`에 이름과 설명만 추가한다
- 사용자 비밀번호는 Supabase Auth만 다룬다. 앱 코드나 DB에 저장하지 않는다
- Supabase MCP는 읽기 전용이다. 스키마 변경은 `supabase/migrations/`에 SQL 파일로 만들고 사용자가 SQL Editor에서 실행한다

## 완료 기준

- `npm run lint`와 `npm run build`가 통과한다
- 바꾼 화면을 모바일 크기(375px)에서 직접 확인한다
- 요구사항이 바뀌었으면 PRD.md에 반영한다

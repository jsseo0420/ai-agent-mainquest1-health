# MAPSCLE 디자인 시스템

MAPSCLE 화면을 만들거나 고칠 때 따르는 디자인 기준이다. 지금 코드에서 실제로 쓰는 값을 정리했다.
색 값의 원본은 `app/globals.css`의 `@theme`이고, 이 문서와 다르면 코드를 기준으로 이 문서를 고친다.
기능·요구사항은 [PRD.md](PRD.md), 코드 규칙은 [CLAUDE.md](CLAUDE.md)를 본다.

## 1. 분위기

- **애니 한 편을 보듯 편하게.** 다른 헬스앱의 딱딱한 설명서 느낌을 피한다. 긴 글보다 장면과 자막, 주인공 캐릭터로 알려 준다(2026-12-30 확정).
- **화면 전체가 검정 + 오렌지 레드.** 헬스장의 에너지를 내되, 입문자가 겁먹지 않게 **친구처럼 가볍게** 말한다.
- 강하게 보이는 건 색과 굵기로 하고, 모양과 말투는 부드럽게 한다. 기울인 글자, 명령조, 영어 라벨은 쓰지 않는다.
- 한 화면에서 주황은 "지금 누를 것" 하나와 "핵심 숫자·단어" 몇 개에만 쓴다. 주황이 많아지면 아무것도 강조되지 않는다.

## 2. 색

### 토큰

| 토큰 | 값 | 쓰는 곳 |
|---|---|---|
| `accent` | `#ff4d2e` | 주요 버튼 면, 고른 칩, 검정 배경 위 강조 글자, 자극 부위 |
| `accent-hover` | `#ff6a4f` | 주요 버튼 hover |
| `on-accent` | `#131313` | `bg-accent` 위 글자·아이콘 (흰 글자 금지) |
| `accent-strong` | `#ff6a4f` | 화면 바탕(`paper`) 위 강조 글자·아이콘 |
| `accent-soft` | `#8a3524` | 연한 강조 선·장식 |
| `accent-bg` | `#2e1914` | 화면 바탕 위 강조 상자(완료 안내, 자극 부위 태그) |
| `paper` | `#131313` | 모든 화면·카드·시트의 바탕 |
| `night` | `#131313` | 화면 머리, 온보딩, 홈 배경 (`paper`와 같은 색) |
| `night-2` | `#1f1f1f` | 바탕 위에 도드라져야 하는 카드·안내 상자·입력칸 |
| `night-line` | `#2e2e2e` | 검정 영역 위 테두리·구분선 |
| `night-sub` | `#9a9a9a` | 검정 영역 위 보조 글자 |
| `ink` | `#ffffff` | 본문 글자 |
| `sub` | `#a3a3a3` | 보조 글자 |
| `line` | `#2e2e2e` | 테두리·구분선 |
| `surface` | `#1f1f1f` | 바탕보다 조금 밝은 상자 (빈 상태, 안내, 눌림) |
| `body` / `muscle` | `#2a2a2a` / `#575757` | 인체 그림 |
| `body-dark` / `muscle-dark` | `#2a2a2a` / `#575757` | 검정 배경 위 인체 그림 |

- 코드에 hex를 직접 쓰지 않고 토큰(`bg-accent`, `text-sub` 등)을 쓴다. 예외는 `shadow-[…#ff4d2e]` 같은 빛 효과뿐이다.
- 오류는 Tailwind 빨강을 쓴다: 글자 `text-red-400`, 입력칸 테두리 `border-red-400`, 상자 `bg-red-950/50` + `text-red-300`.
- 어두운 막(팝업 뒤): `bg-black/50`. 반투명 머리·탭바: `bg-paper/95` + `backdrop-blur`.

### 바탕과 상자

- 모든 화면의 바탕은 `bg-paper`다. 글자는 `text-ink`, 보조 글자는 `text-sub`, 강조 글자는 `text-accent`나 `text-accent-strong`을 쓴다.
- 바탕 위에 도드라져야 하는 상자는 `bg-night-2`나 `bg-surface`, 그 위에서 한 번 더 도드라져야 하면 `bg-night-line`을 쓴다. `bg-night` 상자는 바탕에 묻힌다.
- `night-*` 토큰을 쓰는 예전 코드와 `ink`·`line` 토큰을 쓰는 코드는 이제 같은 어두운 색이다. 새 코드는 `paper`·`ink`·`sub`·`line`·`surface`를 쓴다.
- 기본 입력칸(날짜 고르기 등)도 어둡게 나오도록 `html`에 `color-scheme: dark`를 둔다.

## 3. 글자

### 글꼴

- `--font-sans`: Pretendard → Apple SD Gothic Neo → 맑은 고딕 → 시스템 글꼴.
- **주의**: Pretendard는 이름만 적혀 있고 실제로 불러오지 않는다. 그래서 아이폰은 Apple SD Gothic Neo, Windows는 맑은 고딕으로 보인다. Pretendard를 불러오게 바꾸면 이 줄을 고친다.
- 로고(`components/Logo.tsx`)만 기울인 굵은 영문이다. 그 밖의 글자는 **기울이지 않는다**(`italic` 금지).

### 크기

| 클래스 | 크기 | 쓰는 곳 |
|---|---|---|
| `text-xs` | 12px | 메타 정보, 태그, 하단 탭 이름, 입력칸 아래 오류 |
| `text-sm` | 14px | 보조 설명, 칩, 라벨, 작은 버튼 (가장 많이 씀) |
| `text-base` | 16px | 본문, **모든 입력칸** (16px 미만이면 아이폰이 확대한다) |
| `text-lg` | 18px | 화면 머리 제목, 시트·팝업 제목, 큰 버튼 |
| `text-xl` | 20px | 카드 안 큰 제목 |
| `text-2xl` | 24px | 홈 포스터의 운동 이름, 화면 안 섹션 큰 제목("하체 하는 날") |
| `text-3xl` | 30px | 온보딩 제목 |

- 제목과 본문이 크기로 잘 안 나뉘는 곳(예: 운동 기록의 16px 소제목)은 굵기로 나눈다. 새 화면에서는 제목을 본문보다 한 단계 이상 크게 잡는다.
- 한국어 제목은 `break-keep`으로 단어 중간에서 줄이 바뀌지 않게 한다.

### 굵기

| 클래스 | 쓰는 곳 |
|---|---|
| `font-extrabold` | 화면·섹션 제목, 주요 버튼, 핵심 숫자 ("3세트 × 8~12회") |
| `font-bold` | 카드 제목, 고른 칩, 보조 버튼, 라벨 강조 |
| `font-medium` | 입력칸 라벨 |
| `font-normal` | 굵은 줄 안의 작은 보조 숫자 ("10개", "0/4 완료") |

`font-black`은 로고에만 쓴다(그 밖에는 너무 무겁다).

## 4. 모양

### 모서리

| 클래스 | 쓰는 곳 |
|---|---|
| `rounded-2xl` (16px) | 카드, 입력칸, 안내 상자, 보조 버튼, 이미지 상자 |
| `rounded-t-2xl` | 아래에서 올라오는 시트·팝업의 위쪽 |
| `rounded-full` | 주요 버튼, 칩, 별 버튼, 동그란 아이콘 버튼, 토글 |
| `rounded-xl` (12px) | 카드 안의 작은 요소 (썸네일, 작은 태그, 세그먼트 안쪽 버튼) |

바깥이 `rounded-2xl`이면 안쪽은 `rounded-xl` 이하로 줄인다.

### 테두리와 그림자

- 구분은 **1px 테두리**(`border-line` / `border-night-line`)와 배경색 차이로 한다.
- 그림자는 화면 위에 떠 있는 것에만 쓴다: 물어보기 버튼(`ChatFab`), 사진 위 별 버튼, 토글 손잡이. 카드에는 그림자를 넣지 않는다.
- 둥근 카드에 한쪽만 두꺼운 색 테두리를 붙이지 않는다.

## 5. 간격과 배치

- 화면 폭: 가운데 `max-w-xl`(576px), 좌우 여백 `px-4`. 검정 영역은 `-mx-4 px-4`로 화면 끝까지 칠한다.
- **375px 너비에서 가로 스크롤이 없어야 한다.** 가로로 넘기는 칩 줄만 예외(`overflow-x-auto` + 스크롤바 숨김, `-mx-4 px-4`로 끝까지).
- 목록은 2열 격자(`grid grid-cols-2 gap-2`~`gap-3`). 격자 칸 안 요소에는 `min-w-0`을 줘서 칸을 넘지 않게 한다(아이폰 날짜 칸처럼 고유 너비가 있는 요소 주의).
- 간격 단계: 묶인 것끼리 `gap-1`~`gap-2`, 카드 안 덩어리 `mt-3`~`mt-4`, 섹션 사이 `mt-6`~`mt-7`. 빈 상태 상자는 `py-8`~`py-12`.

### 높이

| 클래스 | 크기 | 쓰는 곳 |
|---|---|---|
| `h-11` | 44px | **터치 최소 크기.** 칩, 아이콘 버튼, 작은 버튼, 링크 |
| `h-12` | 48px | 입력칸, 일반 버튼, 시트 아래 버튼 |
| `h-13` | 52px | 화면의 가장 중요한 버튼 하나 (홈 "좋아요, ○○ 할래요") |
| `h-14` | 56px | 화면 머리, 하단 탭바, 팝업 머리, 물어보기 버튼 |

## 6. 컴포넌트 패턴

새 화면은 아래 모양을 먼저 가져다 쓴다.

| 이름 | 모양 |
|---|---|
| 주요 버튼 | `h-12 rounded-full bg-accent font-extrabold text-on-accent hover:bg-accent-hover` (화면에 하나) |
| 보조 버튼 | `h-12 rounded-2xl border border-line font-bold hover:bg-surface` (홈에서는 `border-night-line hover:border-accent`) |
| 글자 버튼 | `h-11` 안에 `text-sm` + `underline underline-offset-4`, 또는 `text-accent-strong font-bold` |
| 칩 | `h-11 rounded-full px-4 text-sm font-bold`. 꺼짐: `border` / 켜짐: `bg-accent text-on-accent` + 체크 아이콘, `aria-pressed` |
| 카드 | `rounded-2xl border border-line bg-paper`, 도드라져야 하면 `bg-night-2`, 안쪽 `p-4`~`p-5` |
| 입력칸 | `h-12 w-full rounded-2xl border border-line px-3 text-base focus:border-accent`, 오류 `aria-invalid` → `border-red-400` |
| 홈 포스터 | `app/SceneHero.tsx`: 홈 맨 위 8:7 그림(하루에 하나씩 바뀜, 목록용 4:3 그림을 얼굴과 자극 부위가 보이게 자른다. 위치는 `data/hero-posters.ts`), 아래쪽 어두운 그라데이션 위에 운동 이름(`text-2xl font-extrabold`)과 주황 버튼을 한 줄로 |
| 포스터 줄 | `app/ScenePosterRow.tsx`: 옆으로 넘기는 `w-32` 4:5 그림(`rounded-2xl`) + 아래 이름 `text-sm font-bold`. 다음 그림이 살짝 잘려 보여 넘길 수 있음을 알린다 |
| 바로가기 아이콘 | `app/QuickLinks.tsx`: 4칸 한 줄, `h-14 w-14 rounded-2xl bg-night-2` 안 주황 아이콘 + 아래 `text-xs font-bold` |
| 화면 머리 | `components/PageHeader.tsx`: 검정 `h-14`, 왼쪽 뒤로, 제목 `text-lg font-extrabold`, 오른쪽 즐겨찾기 별 |
| 장면 네모 칸 | `components/SceneThumb.tsx`: 4:3 장면을 네모에 꽉 차게 자른다. 달력 칸(44px, 아래 어두운 그라데이션 위 날짜), 기록 카드(76px)에 쓴다 |
| 하단 탭바 | `components/BottomNav.tsx`: 홈·운동 기록·내 정보, `h-14`, 지금 탭은 주황 |
| 시트·팝업 | 뒤에 `bg-black/50`, 아래에서 올라오는 `rounded-t-2xl bg-paper` 상자(높이 92dvh), 위쪽 검정 머리에 제목과 닫기(✕). Esc·바깥 터치로 닫힘 (`PageModal`, `FavoritesPopup`, `LogSheet`) |
| 기구 타일 | `components/EquipmentTile.tsx`: 2열, 4:3 그림 + 이름 + 종류·주동근 태그, 오른쪽 위 별 |
| 빈 상태 | `rounded-2xl bg-surface px-4 py-12 text-center`: 굵은 한 줄 + 보조 설명 + 할 일 버튼 하나 |
| 장면 보기 | `components/ScenePlayer.tsx`: 화면 폭 정사각형 영상, 위쪽 진행 막대, 아래 가운데 자막(`text-xl font-extrabold` 흰 글자 + 검은 외곽선 `.scene-caption`, 두 줄까지), 좌우를 눌러 장면 이동 |
| 세그먼트 | 검정 영역 안 `bg-night-2` 띠에 `rounded-xl` 버튼, 고른 것만 `bg-accent` |

## 7. 아이콘과 이미지

- **아이콘**: 코드 안 SVG, `fill="none" stroke="currentColor" strokeWidth="2"`, 끝은 `strokeLinecap="round"`. 하단 탭 `h-6 w-6`, 바로가기 `h-7 w-7 text-accent`. 체크 표시만 `strokeWidth="3"`. 이모지는 화면에 쓰지 않는다.
- **주인공 캐릭터**: 모든 새 그림·영상에 같은 인물을 쓴다. 기준은 `docs/character/mapscle-hero-sheet.png`. 어두운 콘크리트 헬스장, 천장 조명, 가는 청록 테두리 빛, 차분한 표정. 자극 부위만 주황으로 빛난다.
- **동작 그림**(`illustration`): 예전 실루엣 그림(흰 배경). 새 캐릭터 그림으로 바꿀 때까지 `.art-on-dark`(색 뒤집기)로 어두운 화면에 맞춘다. 바꾼 운동에는 이 클래스를 쓰지 않는다.
- **기구 사진**(`equipmentPhoto`): 흰 배경 스튜디오 제품 사진, 4:3. 만드는 법은 `docs/equipment_photo_prompts.md`.
- **운동 장면**(만화 컷·영상): 상세 맨 위, 720×720 정사각형, 3.5초 장면 3~5개와 자막. 자극 부위의 주황 빛은 코드로 칠한다. 목록 카드에는 4:3 그림을 쓴다. 만드는 법은 `exercise-video` 스킬.
- 부위로 찾기(`CharacterMap.tsx`)는 주인공 앞·뒷모습(상의를 벗고 검은 운동 반바지)을 쓴다. 고른 근육만 운동 장면과 같은 주황으로 켜지고, 옷에 가린 근육은 옷 위에 칠한다. 어두운 바탕에 옷이 묻히지 않게 가는 청록 테두리 빛을 둔다.
- 기구 상세의 작은 인체 지도(`BodyMap.tsx`)는 `body`/`muscle`, 고른 부위는 `accent`.

## 8. 움직임

- 짧고 부드럽게: 색·테두리 변화는 `transition-colors`, 나타날 때는 아래에서 살짝 올라오기(`survey-in`, 0.35초 ease-out).
- 누르면 반응한다: `active:scale-95`(떠 있는 버튼), `active:bg-surface`(카드).
- 모든 반복·큰 움직임은 `motion-safe:` / `motion-reduce:`로 "동작 줄이기" 설정을 따른다.
- `globals.css`의 키프레임: `splash-pop`(시작 화면), `survey-in`(온보딩), `scan-line`(사진 분석 중), `fab-bump`·`fab-halo`·`fab-glow`(물어보기 버튼 위치 알림).
- 통통 튀는(bounce) 움직임은 피한다. 지금 운동 물어보기의 답변 기다림 점(`animate-bounce`)만 예외로 남아 있다.

## 9. 문구

- **해요체, 친구에게 말 거는 투.** "헬스장 왔어요? 같이 골라 봐요", "좋아요, 하체 할래요", "처음엔 큰 근육부터가 좋아요".
- 버튼은 할 일을 말한다("새 비밀번호 정하기", "기록 추가"). "확인", "제출"만 쓰지 않는다.
- 빈 상태는 사과 대신 다음 할 일을 권한다("첫 운동을 기록해 보세요").
- 오류는 무슨 일이 있었는지 + 사용자가 할 일("두 비밀번호가 달라요. 같은 비밀번호를 한 번 더 입력해 주세요.").
- 영어 라벨(READY, MY GYM), 명령조("망설이지 마"), 느낌표 남발은 피한다.

## 10. 하지 않는 것

- 기울인 글자, `font-black` (둘 다 로고만 예외)
- 보라·파랑 그라데이션, 그라데이션 글자, 크림·베이지 배경
- 카드 안에 또 카드, 모든 카드에 그림자
- 흰 화면·흰 카드(`bg-white`). 토글 손잡이와 온보딩의 흰 버튼만 예외다
- `bg-accent` 위 흰 글자 (→ `text-on-accent`)
- 44px보다 작은 터치 영역, 16px보다 작은 입력칸 글자
- 375px에서 가로로 넘치는 요소
- 제목 위의 작은 영어 대문자 라벨

## 11. 바꿀 때

- 색·글꼴: `app/globals.css`의 `@theme`을 고치고 이 문서의 표를 함께 고친다.
- 새 패턴을 두 화면 이상에서 쓰게 되면 6장에 추가한다.
- 분위기 자체를 바꾸면(예: 2026-12-08 캐주얼 톤) PRD.md 머리말과 이 문서 1장·9장을 함께 고친다.

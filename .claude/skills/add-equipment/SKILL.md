---
name: add-equipment
description: 헬스도감에 운동 기구를 추가하거나 기존 기구의 자세·자극 부위·주의사항·TIP·기구 사진을 고칠 때 사용한다. data/equipment.ts 형식, 작성 기준, 장면·홈 포스터·챗봇 등록, 확인 절차를 담고 있다.
---

# 기구 추가·수정

기구 데이터는 DB가 아니라 `data/equipment.ts`의 `equipmentList`에 있다. 상세 페이지는 이 목록으로 빌드할 때 정적 생성되므로, 항목을 추가하면 페이지도 자동으로 생긴다.

## 1. 항목 작성

```ts
{
  id: "leg-press",            // slug와 같게. 소문자·숫자·하이픈만 (DB 제약: ^[a-z0-9-]{1,64}$)
  slug: "leg-press",          // URL: /equipment/leg-press
  nameKo: "레그 프레스",       // 헬스장에서 흔히 부르는 이름
  nameEn: "Leg Press",
  primaryMuscles: ["quads", "glutes"],          // 주동근 1~2개
  secondaryMuscles: ["hamstrings", "adductors"], // 보조근 0~3개
  type: "machine",            // machine | free-weight | bodyweight
  steps: [ /* 3~5단계 */ ],
  cautions: [ /* 2~3개 */ ],
  tips: [ /* 1~2개 */ ],
  // equipmentPhoto: 기구 사진이 있을 때만 (3번 참고)
}
```

- 부위 ID는 `data/muscles.ts`의 `MuscleId`만 쓴다. 새 부위가 필요하면 `muscles`와 `BodyMap.tsx`의 도형도 함께 추가해야 하므로 먼저 사용자에게 확인한다
- 이미 저장된 즐겨찾기·기록이 `id`를 참조하므로, 기존 기구의 `id`는 바꾸지 않는다. 주소를 바꿔야 하면 `slug`만 바꾸고 예전 주소를 `legacySlugs`에 넣는다 (예: `assisted-pullup`)
- 비슷한 기구끼리 목록에서 붙어 있도록 부위 순서(가슴 → 등 → 어깨 → 하체 → 팔 → 복근)에 맞춰 넣는다

## 2. 문장 작성 기준

- 대상은 헬스 입문자다. 전문 용어는 쉬운 말로 풀어 쓴다
- `steps`: 시트·패드 조절 → 시작 자세 → 동작(호흡 포함) → 돌아오기 순서. 한 단계에 한 동작, "~한다"로 끝낸다
- `cautions`: 부상 위험이 큰 실수를 먼저 쓴다 (관절 잠금, 반동, 허리 젖힘 등). 안전 레버·걸쇠가 있는 기구는 반드시 언급한다
- `tips`: 자세를 더 잘 하기 위한 요령을 쓴다. 주의사항이 "하지 말 것"이라면 TIP은 "이렇게 하면 자극이 더 잘 온다" 같은 느낌·감각 위주로 쓴다. 모든 기구에 하나 이상 넣는다
- 일반적으로 알려진 자세만 쓰고, 확실하지 않은 내용은 넣지 말고 사용자에게 묻는다

## 3. 장면과 기구 사진

**장면 (모든 운동에 넣는다)**

- 상세 맨 위와 목록 카드에는 주인공 캐릭터의 만화 컷이나 영상이 나온다. `data/equipment.ts`가 아니라 `data/scenes.ts`에 넣는다. 만드는 법과 자막 쓰는 법은 `exercise-video` 스킬을 따른다
- 그림 만들기는 유료다. 운동을 고른 뒤 예상 금액을 알리고 승인받는다
- 장면이 없으면 주동근을 강조한 인체 그림이 대신 나온다. 그림이 늦어지면 글을 먼저 넣고, 남은 운동을 사용자에게 알린다
- `video`와 `illustration`은 예전 실루엣 그림용이다. 장면이 있으면 상세와 목록에 나오지 않으므로 새 운동에는 넣지 않는다. 예전 운동에 남아 있는 값은 지우지 않는다(온보딩 등에서 아직 쓴다)

**기구 사진 `equipmentPhoto` (선택)**

- 헬스장에서 기구를 알아보는 용도다. 덤벨·바벨·케이블 타워처럼 여러 운동이 같은 기구를 쓰면 비워 둔다
- 지금 상세 화면은 장면이 있으면 기구 사진을 보여 주지 않는다. 장면 그림을 만들 때 기구 모양 참고(`media-prompts.json`의 `photo`)로는 쓴다
- `public/images/equipment/<slug>.jpg`에 두고 `{ src: "/images/...", alt: "사진 설명" }`를 넣는다. 만드는 법은 `docs/equipment_photo_prompts.md`를 따른다
- 인터넷에서 임의로 찾아 넣지 않는다. 외부 무료 이미지를 쓰게 되면 라이선스를 확인하고 `credit`에 작가, 사이트, 원본 URL을 적는다
- 이미 있는 사진을 바꿀 때는 `next/image` 캐시 때문에 `<slug>-v2.jpg`처럼 새 이름으로 넣는다

## 4. 함께 고칠 곳

새 운동을 더하면 모두 고친다. 글만 고쳤으면 챗봇 줄만 하면 된다.

| 곳 | 할 일 |
|---|---|
| `data/hero-posters.ts` | 장면이 생긴 운동을 넣는다 (`exercise-video` 스킬 참고) |
| `lib/chat/analyze.ts` | 이름과 다르게 부르는 말을 별칭에 넣는다 (예: 스컬 크러셔). 이름에 "바벨"·"덤벨"이 없는데 그 기구를 쓰면 해당 목록에도 넣는다 |
| `lib/chat/chunks.ts` | 이름으로 동작 종류(`MOVEMENTS`)를 못 찾으면 더한다 |
| 챗봇 검색 데이터 | `npm run chat:embed`(바뀐 부분만 다시 만듦, 아주 적은 비용) 뒤 `npm run chat:eval`. `lib/chat/vectors.json`과 `docs/chat-retrieval.md`가 바뀐다 |
| 운동 개수 | PRD.md(4.6 표뿐 아니라 R1·R3-9·화면 표·홈 포스터 설명), README.md, CLAUDE.md. `grep -nE "[0-9]+개 운동|운동 [0-9]+개|도감 [0-9]+개" PRD.md README.md CLAUDE.md`로 찾되, 지난 변경 기록의 숫자는 그대로 둔다 |

## 5. 확인

1. `npm run lint`와 `npm run build`가 통과하고, 출력의 `/equipment/[slug]` 경로 수가 늘었는지 본다
2. `npm run chat:eval`에서 새로 틀린 질문이 없는지 본다
3. 개발 서버에서 375px 너비로 확인한다
   - `/equipment/<slug>` 상세: 장면과 자막, 자극 부위 강조, 단계, 주의사항, TIP
   - `/equipment`에서 한글·영문 이름 검색과 부위 필터에 걸리는지
   - `/muscles`에서 주동근 부위를 눌렀을 때 목록에 나오는지
4. "내 헬스장"을 이미 정해 둔 사용자에게는 새 운동이 "있는 기구"로 표시된다는 점을 알린다

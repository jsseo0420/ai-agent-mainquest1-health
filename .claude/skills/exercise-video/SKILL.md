---
name: exercise-video
description: 운동 상세 맨 위 장면(주인공 캐릭터 만화 컷·영상)을 만들거나 고칠 때 사용한다. 시작·끝 그림 만들기와 검수, 두 그림을 만화 컷으로 잇기(scripts/media-cuts.py), Gemini(Veo) 영상을 3.5초 장면으로 자르기, data/scenes.ts 자막, 홈 포스터 등록, 확인 절차를 담고 있다. "만화 컷 만들어줘", "끝 그림 만들었어, 확인해줘", "운동 영상이야", "영상 넣어줘", "영상이 끊겨", "운동 그림 바꿔줘" 같은 요청에 쓴다.
---

# 운동 장면 만들기 (만화 컷·영상)

상세 맨 위는 `components/ScenePlayer.tsx`가 `data/scenes.ts`를 읽어 그린다. 여기에 운동이 있으면 `data/equipment.ts`의 `video`·`illustration`은 상세와 목록에 나오지 않는다. **새 장면은 언제나 `data/scenes.ts`에 넣는다.**

| 방식 | 언제 | 재료 |
|---|---|---|
| **만화 컷** (기본) | 거의 모든 운동 | 시작·끝 그림 두 장. 잇는 데 돈이 들지 않는다 |
| 영상 | 사용자가 영상을 줬을 때, 그림으로 동작이 안 나올 때 (예: 카프 레이즈 머신) | 시작 그림으로 만든 Gemini(Veo) 영상 |

두 방식 모두 결과의 모양이 같다.

- `public/videos/scenes/<slug>.mp4`: 720×720, 24fps, 소리 없음, **3.5초 장면 3~5개**, 장면이 바뀌는 곳마다 키프레임
- `public/images/scenes/<slug>.jpg`: 첫 장면(정사각형) / `<slug>-thumb.jpg`: 목록 카드용 4:3(800×600)
- 그림체는 DESIGN.md 7장의 주인공 캐릭터를 따른다. 자극 부위의 **주황색은 코드로 칠한다**. 그림이나 영상 프롬프트에는 `No glowing or orange muscles`를 넣는다

## 꼭 지킬 것

- **유료 생성은 예상 금액을 알리고 승인받은 뒤에만** 한다(그림 한 장에 약 0.08달러). 429가 나오면 멈추고 알린다
- 그림마다 최대 3번(처음 1번 + 다시 2번). `scripts/media-make.mjs`가 막으니 돌아가지 않는다. 횟수 기록인 `.media/<slug>/*.json`은 지우지 않는다
- 자세가 맞는지는 사용자가 최종 판단한다. 이상해 보여도 마음대로 버리지 말고 걱정되는 점을 알린다
- 키 `GEMINI_MEDIA_API_KEY`는 `.env.local`에만 둔다. 출력하거나 묻지 않는다
- 커밋·PR·머지는 사용자가 요청할 때만 한다

## 만화 컷

### 1. 시작·끝 그림 만들기

`scripts/media-prompts.json`의 `exercises`에 운동을 적는다. `start`와 `end`는 영어로, 몸의 위치를 눈에 보이게 쓴다(각도, 어디에 닿는지, 무엇이 움직이지 않는지). 예전 실루엣 그림이 있으면 `pose`에 파일 이름을 적고, 없으면 뺀다. 기구 사진이 있으면 `photo`에 적는다.

```bash
npm run media:check                                # 키 확인, 무료
npm run -s media:make -- make start <slug>         # 유료
npm run -s media:make -- review <slug> start pass  # 떨어지면: fail "이유"
npm run -s media:make -- make end <slug>           # 시작 그림이 통과한 뒤, 유료
npm run -s media:make -- status                    # 남은 횟수와 비용
```

**`make`에는 언제나 slug를 적는다.** 비우면 아직 통과하지 않은 운동을 모두 만든다. `.media/`는 커밋하지 않으므로 다른 컴퓨터에서는 모든 운동이 "아직 없음"이라 큰돈이 나간다.

떨어진 이유는 다음 요청에 자동으로 들어간다. 더 자세히 고치려면 `"fix": { "end": { "after": 1, "text": "..." } }`를 적는다(1번째 시도를 바탕으로 이 부분만 고침).

### 2. 사용자가 직접 만들 때

한도에 걸렸거나 사용자가 직접 만들겠다고 하면 다음을 준다.

1. 시작 그림 파일을 `SendUserFile`로 바로 열리게 보낸다
2. "배경·카메라·크기·얼굴·옷은 그대로, 자세만 바꾼다"는 영어 프롬프트를 준다

받은 그림은 다음 빈 번호로 `.media/<slug>/end-<n>.jpg`에 저장한다. 같은 이름의 `.json`에 `{"status":"made","by":"사용자가 Gemini 앱에서 직접 만듦","verdict":"pass","note":""}`를 적는다. 이미 있는 번호는 덮어쓰지 않는다.

### 3. 검수

시작 그림과 끝 그림을 나란히 놓고, 작은 부분은 크게 잘라 본다.

- 배경·카메라·몸 크기가 같은가. 움직이지 않아야 할 발·기구·벤치가 그대로인가
- 관절 각도와 기구 위치가 `steps`와 맞는가. 기구가 몸을 뚫거나 떠 있지 않은가
- 손가락·팔다리 수, 글자, 주황색이 섞이지 않았는가
- **몸 전체가 오르내리는 운동은 머리 높이도 비교한다.** AI는 발만 기울이고 몸은 그대로 두는 일이 많다. 이때는 시작 그림에서 몸을 떼어 코드로 옮기는 편이 빠르다(스탠딩 덤벨 카프 레이즈)

자세가 `steps`와 다르지만 사용자가 그 자세를 원하면 `data/equipment.ts`의 설명을 그림에 맞춘다.

### 4. 만화 컷으로 잇기

`scripts/media-cuts.json`에 운동을 더한다. 좌표는 그림을 1344×756으로 줄였을 때 기준이다.

| 칸 | 뜻 |
|---|---|
| `muscle` | 빛날 근육의 테두리 점들. 여러 개 넣을 수 있다. 보통 끝 그림 기준 |
| `soft` | 주황색 가장자리가 번지는 폭(없으면 14). 어깨·팔처럼 작은 근육은 4~7로 줄여 옷·배경·옆 근육으로 새지 않게 한다 |
| `D` | 움직이는 방향 `[x, y]`. 위로 가면 y가 음수 |
| `bbox` | 사람과 기구 `[x0, x1, y0, y1]`. 전체 장면과 목록 그림의 구도를 정한다 |
| `f0`, `f1` | 1·2번째 장면에서 가까이 볼 곳 |
| `f2` (선택) | 3번째 장면에서 근육을 가까이 볼 곳. 기구가 잘릴 때 쓴다 |
| `move` (선택) | 움직이는 범위 `[x0, x1, y0, y1]`. 가만히 있어야 할 다리·발이 번질 때 쓴다 |
| `on` (선택) | `"A"`면 시작 자세에서 빛난다(데드리프트) |

```bash
python scripts/media-cuts.py sheet <slug>    # .media/<slug>/cuts.jpg로 미리 보기
python scripts/media-cuts.py render <slug>   # 영상·첫 장면·목록 그림 저장
```

미리 보기에서 머리·발·기구가 잘리지 않는지, 근육 색이 몸 밖으로 나가지 않는지, 안 움직일 곳이 번지지 않는지 본다. 네 장면은 준비 → 준비 자세 → 동작(근육이 빛남) → 돌아오기 순서로 정해져 있다.

### 5. 원본 보관

`.media/`는 GitHub에 올라가지 않는다. 통과한 두 그림을 `docs/character/<slug>-start.webp`, `<slug>-end.webp`로 남긴다.

```bash
ffmpeg -v error -n -i .media/<slug>/end-<n>.jpg -vf scale=1344:756:flags=lanczos -c:v libwebp -quality 82 docs/character/<slug>-end.webp
```

## 영상

### 1. 프롬프트

시작 그림(`docs/character/<slug>-start.webp`)을 시작 이미지로 올리게 하고, 파일도 함께 보낸다. 효과가 있었던 규칙이다.

- 카메라 고정, 첫 프레임은 그림 그대로, 머리부터 발끝까지 계속 보이게
- 한 번에 약 4초로 천천히, 반쯤만 하는 반복 없이(`with no partial repetitions`)
- 동작의 양 끝 자세를 구체적으로 쓴다(예: `both arms fully straight`). "끝까지"라고만 쓰면 덜 움직인다
- 기구가 함께 움직이는 부분과 틀리기 쉬운 관절 방향을 적는다(`the cable stays attached to the handles`)
- 근육을 주황색으로 칠하지 않게 한다

### 2. 살펴보고 쓸 구간 고르기

받은 영상은 보통 Downloads에 있다. 작업 파일은 스크래치패드에 만든다. 4fps 시트는 한 줄(8칸)이 2초다.

```bash
ffprobe -v error -show_entries stream=width,height,r_frame_rate:format=duration -of compact "$IN"
ffmpeg -v error -y -i "$IN" -vf "fps=4,scale=320:-2,tile=8x5:padding=3" -frames:v 1 "$D/sheet.png"
python -E -P .claude/skills/exercise-video/scripts/find_loop.py "$IN" --skip 0-1.5   # numpy 필요
```

- 카메라가 다가가 발이 잘리거나, 자세가 틀어지거나, 케이블이 끊긴 구간은 뺀다. 처음부터 끝까지 문제면 프롬프트를 고쳐 다시 받는다
- `find_loop.py`는 시작과 끝이 비슷한 구간(완전한 반복 한 번)과 움직임이 멈추는 때를 찾아 준다. 점수만 믿지 말고 시트로 확인한다

### 3. 3.5초 장면으로 만들기

동작을 준비 → 내리기 → 올리기처럼 나눠 **장면마다 정확히 3.5초(84프레임)** 로 맞춘다. 정해진 스크립트는 없어서 운동마다 맞춰 만든다. 지금까지 쓴 방법은 `docs/exercise_video_prompts.md`의 "애니풍 장면 영상"에 있다.

- 준비 장면은 첫 프레임을 천천히 훑어 만들 수 있다
- 돌아오는 동작이 없거나 이상하면 내려가는 구간을 거꾸로 돌린다
- **같은 자세에서 이어지는 장면끼리는 끝과 처음 프레임을 맞춘다.** 자세가 다르면 몸이 툭 튄다. 구도가 바뀌는 만화 컷식 전환은 괜찮다
- 속도를 많이 늦추면 같은 그림이 겹쳐 덜컥거린다. 원본에서 더 긴 구간을 쓴다
- 근육은 움직임을 따라가며 코드로 칠한다

저장할 때 장면이 바뀌는 곳에 키프레임을 넣어야 좌우를 눌러 장면을 옮길 때 바로 넘어간다.

```bash
ffmpeg -v error -y -i <이은 영상> -an -r 24 -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -force_key_frames 0,3.5,7,10.5 -movflags +faststart public/videos/scenes/<slug>.mp4
```

첫 장면(`<slug>.jpg`)과 4:3 목록 그림(`<slug>-thumb.jpg`)도 함께 만든다. 목록 그림은 근육이 빛나는 장면에서 고른다.

## 앱에 넣기

1. `data/scenes.ts`에 추가한다

   ```ts
   "barbell-row": {
     src: "/videos/scenes/barbell-row.mp4",
     alt: "검은 민소매를 입은 애니 캐릭터가 …하는 만화 컷 영상. 힘을 줄 때 등이 주황색으로 빛난다",
     poster: "/images/scenes/barbell-row.jpg",
     thumb: "/images/scenes/barbell-row-thumb.jpg",
     sceneSeconds: 3.5,
     captions: ["…하고\n…해요"],   // 장면 수와 같게. steps를 줄인 해요체, 두 줄까지
     feel: { muscles: "등", rest: "에 힘이 들어와요." },
     say: "…",                    // tips에서 고른 한마디
   },
   ```
   `alt`에는 만화 컷이면 "만화 컷 영상", 영상이면 "영상"이라고 쓴다
2. `data/hero-posters.ts`에 `{ slug, x }`를 넣는다. 같은 부위가 이틀 이어지지 않는 자리에 두고, `x`는 4:5로 잘랐을 때 얼굴과 자극 부위가 보이게 맞춘다
3. 이미 있는 목록 그림을 바꿀 때는 `next/image` 캐시 때문에 새 파일 이름(`-v2`)을 쓰고 `thumb`도 고친다

## 확인하기

1. `ffprobe`로 720×720, 24fps, 길이 = 3.5초 × 자막 수인지 본다
2. `npm run lint`, `npm run build`
3. 375px로 `/equipment/<slug>`를 열어 모든 장면에서 자막과 동작이 맞는지, 기구가 잘리지 않는지, 가로 스크롤이 없는지 본다. 목록 카드도 본다
4. 사용자에게 검수 결과와 아쉬운 점을 알린다
5. 나아진 방법이나 새로 겪은 문제는 `docs/exercise_video_prompts.md`에 적는다

---
name: exercise-video
description: Gemini(Veo)로 만든 운동 시범 영상을 기구 상세 맨 위에 넣을 때 사용한다. 반복 재생할 때 끊기거나 튀지 않도록 프롬프트 쓰기, 쓸 반복 고르기, 이음매가 가장 덜 튀는 구간 찾기(scripts/find_loop.py), 4:3 변환, 크로스페이드, 확인 절차를 담고 있다. "영상 넣어줘", "운동 영상이야", "영상이 끊겨", "자연스럽게 이어지게" 같은 요청에 쓴다.
---

# 운동 영상 넣기 (끊김 없는 반복)

상세 화면의 영상(`components/EquipmentVideo.tsx`)은 소리 없이 `loop`로 계속 돈다. 그래서 **마지막 장면 → 첫 장면**으로 넘어가는 순간이 매번 보인다. 이 이음매가 튀면 영상 전체가 끊기는 느낌이 든다. 아래 순서를 지키면 대부분 막을 수 있다.

운동별 프롬프트와 지금까지 받은 영상 기록은 `docs/exercise_video_prompts.md`에 있다.

## 준비

- ffmpeg: `ffmpeg`가 PATH에 없으면 WinGet 설치 경로를 쓴다.
  `FF=/c/Users/jsseo/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.1-full_build/bin`
- 구간 찾기 스크립트에는 numpy가 필요하다: `python -m pip install --user numpy`
- 스크립트는 `python -E -P`로 실행한다. `-I`로 실행하면 사용자 폴더의 numpy를 못 찾는다.
- 받은 영상은 Downloads에 있다. 작업 파일(프레임 시트 등)은 스크래치패드에 만든다.

## 1. 프롬프트: 처음부터 반복하기 좋은 영상을 받는다

자르기보다 처음부터 잘 받는 게 낫다. 지금까지 효과가 있었던 규칙은 다음과 같다.

| 규칙 | 이유 (실제로 겪은 문제) |
|---|---|
| 동작 그림(`public/images/equipment/<ID>-illust.jpg` 또는 `<ID>.jpg`)을 **시작 이미지로 올린다** | 그림체·기구 모양이 그대로 이어진다 |
| **시작과 끝을 "그림 속 자세 그대로"** 로 정한다: `The clip starts and ends in the exact pose of the illustration` | 그림과 다른 자세로 시작하라고 하면 Gemini가 그림을 다시 그리면서 주황색 모양까지 바뀌었다 (하이 투 로우) |
| 반복의 양 끝 자세를 구체적으로 쓴다 (예: `both arms fully straight, elbows extended in a straight line from shoulder to wrist`) | "끝까지"라고만 쓰면 덜 펴거나 덜 모으는 반복이 나왔다 (체스트 딥스, 펙덱) |
| `with no partial repetitions` 를 넣는다 | 반쯤만 하는 반복이 섞이면 쓸 구간이 줄어든다 |
| 주황색은 **그림과 같은 모양·크기·위치**로 고정하고, 칠하면 안 되는 부위를 적는다: `The only orange fill is ..., exactly the same shape, size, and position as in the illustration, in every frame. The abdomen ... never turn orange.` | "the target muscles filled solid orange"를 쓰면 복근·어깨까지 칠했다. 이 문장은 빼고 쓴다 |
| 기구가 같이 움직이는 부분을 적는다 (`the knee pad moves down together with the knees`, `the cable stays attached to the handles`) | 패드를 뚫거나 케이블이 끊기는 장면이 나오기 쉽다 |
| 팔꿈치 방향처럼 틀리기 쉬운 자세를 적는다 (`bends the elbows outward to the sides ... never folding straight back`) | 어시스트 딥스에서 팔꿈치가 뒤로 접혔다 |
| 카메라는 `at the same view as the illustration` | 그림과 다른 시점을 적으면 그림과 부딪힌다 |

## 2. 받은 영상 살펴보기

전체를 한 장의 프레임 시트로 본다. 4fps로 뽑으면 한 줄이 2초다.

```bash
IN="C:/Users/jsseo/Downloads/<파일>.mp4"; D=<스크래치패드>/<ID>; mkdir -p $D
"$FF/ffprobe.exe" -v error -show_entries format=duration -of compact "$IN"
"$FF/ffmpeg.exe" -v error -y -i "$IN" -vf "fps=4,crop=ih*4/3:ih,scale=220:-2,tile=8x5:padding=3:color=gray" -frames:v 1 $D/sheet.png
```

작아서 안 보이면 몸 주변만 잘라 크게 본다: `-vf "fps=4,crop=460:460:<x>:<y>,scale=210:-2,tile=8x5:..."`

확인할 것:
- 반복이 몇 번 있고, 각각 몇 초부터 몇 초까지인가
- 반쯤만 하는 반복, 주황색이 번지는 장면, 케이블이 끊기는 장면이 있는가. 사용자가 짚은 문제("초반에 살짝 펴는 부분")가 몇 초인지 찾는다
- 문제가 처음부터 끝까지 있으면(예: 모든 장면에서 주황색이 번짐) 자르지 말고 프롬프트를 고쳐 다시 받는다

## 3. 이음매가 가장 덜 튀는 구간 찾기

눈으로 "위 자세 → 위 자세"를 고르면 잘 틀린다. 두 장면이 둘 다 "올라오는 중"이어도 높이가 다르면 반복할 때마다 몸이 툭 떨어진다 (어시스트 딥스 첫 버전의 끊김이 이것이었다). 스크립트로 시작·끝 장면이 가장 비슷한 구간을 찾는다.

```bash
FFMPEG="$FF/ffmpeg.exe" python -E -P .claude/skills/exercise-video/scripts/find_loop.py "$IN" --skip 0-1.5
```

- `--skip`: 2단계에서 찾은, 쓰면 안 되는 구간(초). 쉼표로 여러 개 쓴다
- `--min`/`--max`: 구간 길이(기본 2.5~6초). 반복 한 번이 들어가게 잡는다
- 결과 점수 기준: **0.5 아래**면 이음매가 안 보이고, **0.5~1.0**이면 거의 안 보인다. **1.5가 넘으면** 튀므로 5단계 크로스페이드를 쓴다
- 점수만 보지 말고, 고른 구간에 **완전한 반복이 한 번 다 들어가는지** 프레임 시트로 꼭 확인한다. 같이 찍히는 motion 표에서 0.1 아래는 멈춘 장면이다

## 4. 자르고 변환하기

```bash
"$FF/ffmpeg.exe" -v error -y -i "$IN" -an -filter_complex "[0:v]trim=start=<시작>:end=<끝>,setpts=PTS-STARTPTS,crop=ih*4/3:ih,scale=720:-2:flags=lanczos,fps=24[v]" -map "[v]" -c:v libx264 -pix_fmt yuv420p -crf 26 -movflags +faststart public/videos/<ID>.mp4
```

- 16:9를 가운데 4:3으로 자르고, 소리를 빼고, 720px·24fps·CRF 26으로 줄인다. 보통 50~150KB다
- **속도를 늦추지 않는다** (`setpts=1.2*...` 금지). 24fps를 늦추면 같은 그림이 두 번 나오는 프레임이 생겨 덜컥거린다. 너무 빠르면 프롬프트의 `slow, controlled` 를 강조해 다시 받는다
- 두 구간을 이어 붙이는 것(`concat`)은 붙는 두 장면이 거의 같을 때만 쓴다. 이어 붙이는 지점도 반복 이음매와 똑같이 튈 수 있다

## 5. 그래도 튈 때: 크로스페이드

영상 안에 시작과 끝이 맞는 구간이 없으면(점수 1.5 넘음), 끝의 0.4초를 첫 장면으로 서서히 겹친다. 멈춘 자세(motion 0.1 근처)에서 겹쳐야 두 겹으로 보이는 게 덜하다.

```bash
# 쓸 구간 S~E, 겹칠 길이 0.4초: 본편은 S+0.4~E, 머리는 S~S+0.4
"$FF/ffmpeg.exe" -v error -y -i "$IN" -an -filter_complex "[0:v]split[x][y];[x]trim=start=<S+0.4>:end=<E>,setpts=PTS-STARTPTS[m];[y]trim=start=<S>:end=<S+0.4>,setpts=PTS-STARTPTS[h];[m][h]xfade=transition=fade:duration=0.4:offset=<E-S-0.8>,crop=ih*4/3:ih,scale=720:-2:flags=lanczos,fps=24[v]" -map "[v]" -c:v libx264 -pix_fmt yuv420p -crf 26 -movflags +faststart public/videos/<ID>.mp4
```

결과는 머리 구간의 끝(S+0.4) 장면으로 끝나고, 그 장면이 본편의 첫 장면이라 이어진다. 사용자에게는 마지막 0.4초에 팔 등이 잠깐 두 겹으로 보일 수 있다고 알린다.

## 6. 확인하기

1. 결과 길이·크기: `"$FF/ffprobe.exe" -v error -show_entries format=duration,size -of compact public/videos/<ID>.mp4`
2. 결과 프레임 시트: `-vf "fps=4,scale=170:-2,tile=8x3:padding=3:color=gray"`. 반복 한 번이 다 있고 문제 장면이 없는지 본다
3. **이음매 확인**: 마지막 장면과 첫 장면을 나란히 놓고 본다
   ```bash
   "$FF/ffmpeg.exe" -v error -y -sseof -0.05 -i public/videos/<ID>.mp4 -frames:v 1 $D/last.png
   "$FF/ffmpeg.exe" -v error -y -i public/videos/<ID>.mp4 -frames:v 1 $D/first.png
   "$FF/ffmpeg.exe" -v error -y -i $D/last.png -i $D/first.png -filter_complex hstack $D/seam.png
   ```
4. `data/equipment.ts`의 해당 항목에 `video`를 넣는다. `illustration:` 바로 위, `type:` 다음에 둔다. alt는 한 문장으로 동작을 설명한다
   ```ts
   video: {
     src: "/videos/<ID>.mp4",
     alt: "레그 프레스에 앉은 실루엣이 발판을 밀어 다리를 폈다가 천천히 굽히는 영상",
   },
   ```
5. 개발 서버에서 `/videos/<ID>.mp4`를 열어 `loop`로 돌려 사용자에게 보여 준다 (`video.loop = true; video.play()`). `/equipment/<ID>`를 375px로 열어 영상이 나오고 가로 스크롤이 없는지도 본다
6. 사용자에게 알린다: 원본에서 쓴 구간, 뺀 구간과 이유, 길이·크기, 남은 아쉬운 점

## 7. 기록하기

- 프롬프트를 고쳐서 나아진 점이 있으면 `docs/exercise_video_prompts.md`에 적는다 (어떤 문제 → 어떤 문장을 더함)
- 사용자가 "이대로 쓸게요"라고 하면 다음 운동으로 넘어간다. 순서는 `docs/exercise_video_prompts.md`의 표 순서다
- 커밋·PR·머지는 사용자가 요청할 때만 한다

## 참고: 주황색이 번진 영상을 살릴 때

프롬프트를 두 번 고쳐도 주황색이 번지면, 프레임마다 번진 주황 칠을 회색으로 칠해 살릴 수 있다 (하이 투 로우 케이블 플라이에서 복근 칠을 지운 방법).
- 주황 칠은 침식(erosion)으로 찾는다. 3~5px의 가는 테두리 선은 침식하면 사라지고 칠만 남는다
- 남길 부위의 위치(예: 가슴 띠의 아래 경계)를 정하고, 그 밖의 칠을 몸 회색(약 `225,225,222`)으로 바꾼다. 밝기 비율을 지켜 바꾸면 칠 위의 근육 선이 짙은 회색으로 남는다
- 반투명하게 옅어지는 장면도 있으니 붉은 기 기준(`r - g`)을 낮게(8 정도) 잡는다
- 운동마다 몸 위치와 남길 부위가 달라서 스크립트를 그때그때 맞춰 써야 한다. 사용자에게 시간이 더 든다고 먼저 알린다

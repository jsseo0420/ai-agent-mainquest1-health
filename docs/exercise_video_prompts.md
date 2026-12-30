# MAPSCLE 동작 영상 생성 프롬프트

> **지금 쓰는 방식은 맨 아래 "애니풍 장면 영상"과 `exercise-video` 스킬이다.** 그 위의 공통 틀·운동별 한 줄·변환·데이터에 넣기는 예전 실루엣 그림(4:3) 기록이라 새 운동에는 쓰지 않는다.

- 도구: Gemini 앱의 영상 만들기 (Veo). 네거티브 칸 없음 → 비움
- 화면 칸: 상세 맨 위 **4:3 가로**. Veo는 16:9로 나오므로 아래 "변환"에서 4:3으로 자른다. 가운데에 사람과 기구가 다 들어오게 찍게 한다
- 그림체: 온보딩·동작 그림과 같다. 얼굴 없는 밝은 회색 실루엣, 주황(#ff4d2e) 테두리, 무광 검정·회색 기구, 흰 배경, 주동근만 주황색
- **가장 중요한 요령:** 이미 있는 동작 그림(`public/images/equipment/<ID>-illust.jpg` 또는 `<ID>.jpg`)을 **시작 이미지로 함께 올린다.** 그림체·기구 모양이 그림과 똑같이 이어져서, 상세 화면에서 영상이 끝나도 그림과 어긋나지 않는다
- 첫 영상(레그 프레스, 2026-12-07)은 그림체·반복은 잘 맞았지만 동작 폭이 작았다. 그래서 공통 틀에 "동작 범위를 크게" 문장을 더했다. 둘째 영상(체스트 프레스)은 팔을 뻗을 때 가슴 주황색이 옅어져서 "주황 부위는 모든 장면에서 같은 색" 문장도 더했다
- 저장: 받은 영상을 대화창에 올리고 어느 운동인지 알려 주면 변환해서 `public/videos/<ID>.mp4`로 넣고 `data/equipment.ts`의 `video`를 채운다

---

## 공통 틀 (영문, `{MOTION}` 자리에 운동별 한 줄)

```
Animate this illustration into a seamless looping fitness demonstration clip. Keep the exact same flat vector art style: a faceless light-gray human silhouette with a clean orange (#ff4d2e) outline, the target muscles filled solid orange, matte black and gray gym equipment, on a plain pure white background. The orange muscle areas stay the same solid orange in every frame. {MOTION} Make the movement clearly visible with a full range of motion, so the limbs travel a large, obvious distance between the start and the end of the repetition. Show exactly one slow, controlled repetition at a steady beginner-friendly tempo, and end in the same pose as the first frame so the clip loops smoothly. Locked-off static camera at a three-quarter side view, the whole body and equipment centered with white space on every side. No text, no logos, no other people, no camera movement, no background change, no sound.
```

### 한국어 대응
이 그림을 끊김 없이 반복되는 운동 시범 영상으로 움직여 줘. 그림체는 그대로: 얼굴 없는 밝은 회색 실루엣에 주황 테두리, 주동근은 주황으로 채움, 무광 검정·회색 기구, 흰 배경. {동작} 동작 범위를 크게 해서 시작과 끝의 차이가 분명히 보이게. 입문자에게 맞는 느리고 일정한 속도로 정확히 한 번 반복하고, 첫 장면과 같은 자세로 끝나서 자연스럽게 반복되게. 카메라는 3/4 측면에 고정, 몸과 기구 전체가 가운데에 사방 여백과 함께. 글자·로고·다른 사람·카메라 움직임·배경 변화·소리 없음.

| 칸 | 내용 |
|---|---|
| 피사체 | 동작 그림과 같은 실루엣과 기구 (시작 이미지로 고정) |
| 동작 | 운동별 한 줄, 느린 1회 반복, 처음 자세로 끝남 |
| 카메라 | 3/4 측면 고정, 가운데 배치 |
| 조명·환경 | 평면 그림, 흰 배경 |
| 스타일 | 평면 벡터 실루엣, 주황 테두리, 주동근 주황 |

시작 이미지가 없는 운동은 첫 문장을 `Create a seamless looping fitness demonstration clip in a flat vector art style:`로 바꿔 쓴다.

---

## 운동별 한 줄 (`{MOTION}` 자리에 넣기)

### 가슴
| ID | 운동 | 넣을 문장 |
|---|---|---|
| `chest-press` | 체스트 프레스 머신 | Seated with the back flat on the pad, the figure pushes the chest-height handles straight forward until the arms are nearly straight, then slowly brings them back. |
| `pec-deck` | 펙덱 플라이 머신 | Seated upright, the figure sweeps the two vertical handles together in front of the chest in a wide hugging arc, then slowly opens the arms back out. |
| `flat-bench-press` | 플랫 벤치프레스 | Lying on a flat bench, the figure lowers the barbell to the middle of the chest, then presses it straight back up over the shoulders. |
| `incline-bench-press` | 인클라인 벤치프레스 | Lying on an incline bench, the figure lowers the barbell to the upper chest, then presses it straight back up. |
| `incline-dumbbell-press` | 인클라인 덤벨 프레스 | Lying on an incline bench, the figure lowers two dumbbells beside the upper chest, then presses them up until they nearly touch above the chest. |
| `cable-crossover` | 케이블 크로스오버 | Standing between two cable towers with a slight forward lean, the figure pulls both shoulder-height handles together in front of the chest, then slowly lets them open back out. |
| `decline-dumbbell-press` | 디클라인 덤벨 프레스 | Lying on a decline bench with the head lower than the hips, the figure lowers two dumbbells beside the lower chest, then presses them back up. |
| `chest-dips` | 체스트 딥스 | Supporting the body on parallel bars with the torso leaning forward, the figure bends the elbows to lower the body, then pushes back up. |
| `assisted-dip` | 어시스트 딥스 머신 | Kneeling on the assist pad and gripping the dip handles, the figure lowers the body by bending the elbows, then pushes back up to straight arms. |
| `high-to-low-cable-fly` | 하이 투 로우 케이블 플라이 | Standing between two cable towers, the figure pulls both high handles down and together in front of the hips in a smooth arc, then slowly returns them up. |
| `push-up` | 푸시업 (팔굽혀펴기) | With the hands and toes on a mat, the figure bends the elbows back toward the feet to lower the whole straight, rigid body like a board hinged at the toes until the chest is just above the mat, then pushes back up to straight arms. |

- 푸시업 (2026-12-30): 동작 그림이 없어서 플랫 벤치프레스 그림을 그림체 참고로 첨부해 팔을 편 자세를 먼저 그렸다. 허리·허벅지의 옷 경계선은 지웠다. "몸 전체가 발끝을 축으로 도는 곧은 판자"와 "맨 아래 자세"를 적으니 첫 영상에서 허리가 처지지 않고 손발도 제자리에 있었다. 올라온 자세가 처음과 조금 어긋나서, 내려가는 구간(0.67~4.21초)을 앞으로, 거꾸로 이어 붙였다(7.1초). 그림과 크기가 같도록 800×600 영역(x 240, y 60)을 잘라 720×540으로 줄였다.

### 등
| ID | 운동 | 넣을 문장 |
|---|---|---|
| `lat-pulldown` | 랫풀다운 머신 | Seated with the thighs under the pads, the figure pulls the wide overhead bar down to the upper chest, squeezing the shoulder blades, then slowly lets it rise. |
| `seated-cable-row` | 시티드 케이블 로우 | Seated with the feet on the platform and the back upright, the figure rows the cable handle to the stomach, elbows close to the body, then slowly extends the arms. |
| `dumbbell-row` | 원암 덤벨 로우 | With one knee and one hand on a flat bench and the back flat, the figure rows a dumbbell up to the hip with the free arm, then lowers it slowly. |
| `t-bar-row` | 티바 로우 머신 | Keeping the chest on the pad and the legs still, the figure slowly rows the grips straight up toward the lower chest by bending the elbows and driving them back close to the body, so the whole lever swings up around the lower-left hinge and the weight plates rise, then slowly lowers them until both arms are fully straight. (아래 메모의 기구 문장을 함께 넣는다) |
| `seated-row-machine` | 시티드 로우 머신 | Seated with the chest against the pad, the figure pulls the handles back toward the body, squeezing the shoulder blades, then slowly lets them forward. |
| `assisted-pullup-dip` | 어시스트 풀업 머신 | Kneeling on the assist pad, the figure pulls the body up until the chin passes the handles, then lowers slowly to straight arms. |
| `back-extension` | 백 익스텐션 벤치 | With the hips on the pad and the ankles locked under the rollers, the figure lowers the upper body forward, then raises it until the body forms a straight line. |
| `dumbbell-shrug` | 덤벨 슈러그 | Standing tall with a dumbbell in each hand at the sides, the figure lifts the shoulders straight up toward the ears, holds briefly, then lowers them. |
| `pull-up` | 풀업 (턱걸이) | Seen from directly behind and hanging with straight arms, the figure pulls the whole straight body up to a fixed bar until the head is above it, elbows travelling down toward the ribs, then slowly lowers back to straight arms. |

- 티바 로우 (2026-12-08): 첫 영상은 레버 가운데에 선 손잡이 기둥이 레버에서 떨어지고, 레버가 경첩을 축으로 돌지 않았다. 그림부터 다시 그렸다. 경첩은 왼쪽 아래, 원판은 오른쪽 끝, 원판 바로 앞 레버 위에 손잡이 틀과 좌우 곧은 손잡이 한 쌍을 두고, 팔을 아래로 뻗은 자세로 그렸다. Gemini 이미지는 고칠수록 구조가 바뀌어서 GPT로 그렸고, 실제 기구 사진을 두 번째로 첨부하니 맞게 나왔다. 영상에는 다음 기구 문장을 더했다: `The machine is one rigid lever: the lever bar, the handle frame, the grips, and the weight plates are welded together as a single solid piece that rotates only around the round hinge at the lower left next to the footplate. They never bend, separate, slide, or change shape. The A-shaped chest pad support, the chest pad, the floor frame, and the footplate are fixed and never move.`

- 시티드 로우 머신 (2026-12-08): 티바 로우의 "한 덩어리 레버, 축 하나" 문장을 넣어 기존 그림으로 받았다. 앞 2.5초는 손잡이 틀이 레버에서 떨어져 버리고, 2.9~6.7초(당긴 자세 → 뻗기 → 당기기)를 썼다. 이 그림은 레버 축이 손잡이 옆 높이에 있어 손잡이가 앞뒤로 움직이기 어려운 구조라, 팔이 끝까지 펴지지는 않는다.
- 어시스트 풀업 (2026-12-08): 세 번 받아도 몸이 조금만 오르내렸다. 시작 그림이 팔꿈치를 반쯤 굽힌 중간 자세라 Veo가 그 근처에서만 움직이는 것 같다. 몸이 오르는 거리를 적거나 초 단위 시간표를 줘도 나아지지 않았다. 시간표 프롬프트에서 그림체 문장을 줄였더니 배경이 회색이 되고 실루엣이 짙어졌다. 그림체 문장은 줄이지 않는다. 세 번째 영상의 3.46~8.96초를 그대로 썼다(`assisted-pullup.mp4`). 다시 할 때는 팔을 다 편 매달린 자세로 시작 그림을 새로 그린다.
- 백 익스텐션 벤치 (2026-12-08): 첫 영상의 0.71~6.63초를 썼다(`back-extension.mp4`). 다리와 상체가 거의 일직선인 채로 내려갔다 올라오는데, 사용자가 맞는 자세라고 확인했다.
- 덤벨 슈러그 (2026-12-08): "어깨를 귀 쪽으로 들어 올린다"만 쓰니 팔을 옆으로 들고 귀 옆까지 올리는 다른 운동이 나왔다. 팔·손·덤벨이 모든 장면에서 허벅지 옆에 붙어 있고, 덤벨은 허벅지를 따라 몇 센티미터만 오른다고 적고, 두 번 반복하게 하니 맞게 나왔다. 둘째 반복(4.13~9.63초)을 썼다.
- 풀업 (2026-12-30): 동작 그림이 없어서 랫풀다운 그림을 그림체 참고로 첨부해 팔을 다 편 매달린 뒷모습을 먼저 그렸다. 발끝이 바닥 그림자에 겹쳐서 기둥을 늘려 바닥을 내렸다. 팔을 다 편 자세에서 시작하고 "철봉과 손은 움직이지 않고 몸이 올라간다"를 적으니 어시스트 풀업과 달리 크게 오르내렸다. 다만 맨 위에서 철봉이 귀 높이라 턱이 철봉을 넘지는 않는다. 둘째 반복은 덜 올라가서, 첫 반복의 올라가는 구간(0.88~4.0초)을 앞으로, 거꾸로 이어 붙였다(6.3초).

### 어깨

- 숄더 프레스 머신 (2026-12-08): 손잡이가 머리 위까지만 내려와 가동범위가 짧았고, 화면 전체가 좌우로 조금씩 흘렀다. 두 번째 반복(2.9~5.9초)을 쓰고 끝 0.4초를 첫 장면에 겹쳤다. 겹치는 동안 팔이 잠깐 두 겹으로 보인다.
- 레터럴 레이즈 머신 (2026-12-09): 첫 영상은 팔이 45도까지만 내려왔다. 그림체 문장은 그대로 두고, 아래 자세("위팔이 몸통 옆에 틈 없이 붙고 팔꿈치가 엉덩이에 닿음, 기계 팔은 몸 옆으로 곧게 아래")와 초 단위 시간표(0~3초 내림, 3~4초 아래에서 멈춤, 4~7초 올림, 7~8초 시작 자세)를 넣으니 팔이 몸 가까이까지 내려왔다. 시간표는 그림체 문장을 줄이지 않으면 그림체가 바뀌지 않았다. 0.75~6.33초를 썼다.
- 리버스 펙덱 플라이 (2026-12-09): 그림을 GPT로 다시 그렸다(손등이 위로 오게 가로 손잡이를 잡고, 손잡이는 기계 팔 안쪽). 첨부한 예전 그림의 손 모양을 따라 그려서, 예전 그림 대신 레터럴 레이즈 그림을 첨부하고 "손 모양만 따라 하라"고 적으니 맞게 나왔다. 영상은 뒤에서 본 장면이라 "앞으로"를 로우처럼 손을 어깨 쪽으로 당기는 동작으로 그렸다. "카메라에서 멀어지는 쪽, 손이 몸통 너머로 가려짐, 팔은 끌어안듯 곧게, 이건 로우가 아님, 위쪽 틀 크기는 그대로"를 넣으니 맞게 나왔다. 4.96~8.29초를 썼다.
- 덤벨 숄더 프레스 (2026-12-09): 아래 자세(덤벨은 귀 옆 어깨 높이, 아래팔 수직, 위팔은 어깨와 수평)와 시간표를 넣으니 한 번에 가동범위가 맞게 나왔다. 0.04~5.42초를 썼다. Veo가 몸에 가깝게 잡아 위 자세에서 덤벨이 화면 위 끝에 닿는다.
- 덤벨 사이드 레터럴 레이즈 (2026-12-09): 레터럴 레이즈 머신의 아래 자세 설명과 시간표를 그대로 쓰니 팔이 몸 옆까지 한 번에 내려왔다. 반복이 한 번뿐이고 처음과 끝의 팔 높이가 조금 달라서, 0.2~6.2초에 끝 0.4초를 첫 장면에 겹쳤다. 겹치는 동안 덤벨이 잠깐 두 겹으로 보인다.
- 덤벨 프론트 레이즈 (2026-12-09): 아래 자세(덤벨이 허벅지 바로 앞)와 시간표, "팔은 앞과 아래로만, 옆으로 벌어지지 않음, 상체를 젖히지 않음"을 넣으니 한 번에 맞게 나왔다. 0.42~6.13초를 썼다.
- 페이스 풀 (2026-12-09): 시간표와 "케이블은 도르래와 로프에 항상 붙은 팽팽한 직선, 손은 턱 아래로 내려가지 않음"을 넣으니 케이블이 끊기지 않고 맞게 나왔다. 반복이 한 번뿐이라 0~6.3초에 끝 0.4초를 첫 장면에 겹쳤다(겹치는 동안 팔이 잠깐 두 겹). 팔을 뻗을 때 주황색이 어깨 앞과 가슴 쪽으로 번진다.
- 바벨 오버헤드 프레스 (2026-12-09): 아래 자세(바가 쇄골 바로 위, 아래팔 수직)와 시간표, "바벨은 휘지 않는 곧은 막대, 항상 수평", 그림 배경의 옅은 무늬를 막는 "perfectly clean plain white background with no pattern"을 넣으니 한 번에 맞게 나왔다. 0.04~6.04초를 썼다.
- 바벨 비하인드 넥 프레스 (2026-12-09): 시작 그림이 아래 자세(머리 뒤 귀 높이)인데도 처음 1초는 바가 몸 앞에 있다가 머리를 통과했고, 6초 뒤는 가동범위가 짧았다. 가운데 1.96~5.75초(오르는 중 → 위 → 귀 높이 → 오르는 중)를 썼다. 화면이 조금씩 확대·축소돼서 위 자세끼리, 아래 자세끼리는 잘 이어지지 않았다.
- 아놀드 프레스 (2026-12-09): 첫 프롬프트에 "팔꿈치를 옆으로 벌린 뒤 민다"는 단계를 넣었더니 일반 숄더프레스처럼 팔이 골대 모양으로 벌어졌다. 벌리는 단계를 빼고 "밀면서 천천히 손목을 돌린다", "팔꿈치는 몸통 앞, 옆으로 벌리지 않는다"로 고치자 첫 반복은 제대로 나왔지만 5.5초 뒤는 이상하게 들었다. 첫 반복 0.25~5.33초를 쓰고, 시작·끝 정지 자세 사이를 0.3초 크로스페이드로 이었다.
- 덤벨 리어 델트 레이즈 (2026-12-09): 위 자세 그림에서 시작해 "not a row", "날개처럼 어깨를 축으로 호를 그린다", 아래 자세(팔이 바닥 쪽으로 곧게, 덤벨이 무릎 앞)를 적었더니 로우로 바뀌지 않고 가동범위도 충분했다. 다만 상체 고정을 적었는데도 아래 자세에서 상체가 조금 일어섰고, 반복이 빨라 10초에 4번 들었다. 위 자세끼리 맞는 0.04~7.71초(3번 반복)를 크로스페이드 없이 썼다.
- 케이블 레터럴 레이즈 (2026-12-09): "케이블은 언제나 도르래에서 손잡이까지 팽팽한 직선, 손이 내려가면 짧아진다"를 적었더니 선이 끝까지 끊기거나 휘지 않았고, 한 팔만 움직였다. 화면이 그림보다 확대돼 발끝이 조금 잘렸다. 5.5초 뒤 위에서 조금씩 흔들리는 구간을 빼고, 위 자세끼리 맞는 0.33~5.83초(1번 반복)를 크로스페이드 없이 썼다.
| ID | 운동 | 넣을 문장 |
|---|---|---|
| `shoulder-press` | 숄더 프레스 머신 | Seated with the back on the pad, the figure presses the shoulder-height handles straight overhead, then slowly lowers them back to the shoulders. |
| `lateral-raise` | 레터럴 레이즈 머신 | Seated with the arms against the side pads, the figure raises the elbows out to shoulder height, then slowly lowers them. |
| `reverse-pec-deck-fly` | 리버스 펙덱 플라이 머신 | Seated facing the pad, the figure sweeps the handles backward in a wide arc until the arms are in line with the shoulders, then slowly returns them. |
| `dumbbell-shoulder-press` | 덤벨 숄더 프레스 | Seated on an upright bench, the figure presses two dumbbells from shoulder height straight overhead, then lowers them back to the shoulders. |
| `dumbbell-side-lateral-raise` | 덤벨 사이드 레터럴 레이즈 | Standing tall, the figure raises two dumbbells out to the sides up to shoulder height with slightly bent elbows, then slowly lowers them. |
| `dumbbell-front-raise` | 덤벨 프론트 레이즈 | Standing tall, the figure raises two dumbbells straight forward to shoulder height, then slowly lowers them to the thighs. |
| `face-pull` | 페이스 풀 | Standing facing a cable tower, the figure pulls the rope from head height toward the face, spreading the hands apart beside the ears, then slowly extends the arms. |
| `barbell-overhead-press` | 바벨 오버헤드 프레스 | Standing tall, the figure presses the barbell from the front of the shoulders straight overhead, then lowers it back to the shoulders. |
| `behind-neck-press` | 바벨 비하인드 넥 프레스 | Seated upright, the figure presses the barbell from behind the neck straight overhead, then slowly lowers it behind the head. |
| `arnold-press` | 아놀드 프레스 | Seated, the figure starts with dumbbells in front of the shoulders, palms facing the body, and presses them overhead while rotating the palms forward, then reverses the motion. |
| `cable-lateral-raise` | 케이블 레터럴 레이즈 | Standing sideways to a low cable pulley, the figure raises the handle across the body and out to shoulder height, then slowly lowers it. |
| `dumbbell-rear-delt-raise` | 덤벨 리어 델트 레이즈 | Bent forward at the hips with a flat back, the figure raises two dumbbells out to the sides, then slowly lowers them. |

### 하체

- 레그 익스텐션 (2026-12-09): "레버는 무릎 옆 회전축만 중심으로 정강이와 함께 돌고, 패드는 정강이에서 떨어지지 않는다"를 적었더니 레버와 다리가 함께 움직였다. 다만 처음 2초는 무릎을 45도만 굽혔고, 두 번째 반복(2.4~6초)만 직각 가까이 내려갔으며 6초 뒤로는 멈춰 있었다. 두 번째 반복 2.63~7.0초를 쓰고, 화면 확대가 조금 달라 다리 편 정지 자세끼리 0.25초 크로스페이드로 이었다(발끝이 잠깐 겹쳐 보임).
- 레그 컬 (2026-12-09): 레그 익스텐션과 같은 레버·패드 문장에 "엉덩이는 벤치에 붙어 들리지 않는다"를 더했더니 동작은 맞게 나왔다. 그런데 화면이 그림보다 넓어지면서 오른쪽에 그림에 없던 무게 추 기둥이 하나 더 생겼다. 4:3 가운데 자르기 대신 820×615 영역(x 200, y 60)을 잘라 그 기둥을 뺐다. 올라가는 중간 자세끼리 맞는 0.75~7.0초를 크로스페이드 없이 썼다. 다음에는 "only one machine, nothing else in the frame"을 넣어 볼 만하다.
- 스미스 머신 스쿼트 (2026-12-09): "바는 두 레일에 고정돼 위아래로만, 늘 수평", "바는 등 위에 얹혀 어깨와 같이 움직인다", "There is only one machine in the frame"을 넣었더니 바가 레일을 벗어나지 않았고 머신도 하나만 나왔다. 5.5초 뒤에는 반쯤 일어났다 다시 앉는 동작이 섞여, 아래 자세끼리 맞는 앞쪽 0.58~5.42초(1번 반복)를 크로스페이드 없이 썼다.
- 핵 스쿼트 머신 (2026-12-09): 등판·어깨 패드·손잡이를 "한 덩어리로 레일을 따라 비스듬히 미끄러진다", 틀·발판·원판은 고정이라고 나눠 적었더니 기계는 망가지지 않았다. 하지만 다리를 거의 펴는 위 자세까지는 올라오지 않았고, 처음부터 끝까지 앉은 자세 근처에서만 움직였다(7.5초 뒤는 멈춤). 허벅지 주황 영역 위치로 깊이를 재서, 가장 깊게 앉았다 가장 높이 올라오는 1.71~6.50초를 크로스페이드 없이 썼다.
- 덤벨 스쿼트 (고블릿) (2026-12-10): 앉은 자세 그림이 세로를 꽉 채워서, 첫 영상은 일어설 때 머리가 화면 위로 잘렸고 끝까지 일어서지도 않았다. 잘라서는 고칠 수 없었다. 그림을 70%로 줄여 아래쪽에 두고 위를 흰 여백으로 채운 시작 이미지(배경 무늬도 흰색으로 정리)를 쓰고, "사람은 화면 아래 가운데에 같은 크기로, 위 빈 공간은 일어설 때 머리가 들어갈 자리, no zoom"과 "쉬고 있는 사람처럼 무릎·골반이 완전히 펴진다"를 넣었더니 끝까지 일어서고 머리도 잘리지 않았다. 앉은 자세 → 선 자세 → 앉은 자세인 0.08~6.04초를 크로스페이드 없이 썼다. 앉은 시작 그림으로 선 자세까지 가는 운동은 처음부터 위 여백을 넣은 시작 이미지를 쓰는 게 좋다.
- 바벨 스쿼트 (2026-12-30): 동작 그림이 없어서 덤벨 스쿼트 그림을 그림체 참고로 첨부해 앉은 자세를 먼저 그렸다. 머리 위 여백을 늘린 시작 이미지와 "바벨·손·머리·어깨가 한 덩어리로 움직인다"로 한 번에 성공했다. 앉는 구간은 중간에 멈칫해서, 일어서는 구간(0.33~3.25초)을 앞으로, 거꾸로 이어 붙였다(5.8초). 일어서면 바가 화면 오른쪽으로 조금 기울어 보인다.
- 런지 (2026-12-30): 동작 그림이 없어서 덤벨 스쿼트 그림을 그림체 참고로 첨부해 가장 낮은 자세를 먼저 그리고, 허리의 검은 줄을 지웠다. "앞발만 움직이고 뒷발은 제자리"라고 적었지만 일어설 때 뒷발이 앞으로 따라왔다. 두 발을 모으는 장면은 빼기로 해서, 뒷발이 움직이기 전 구간(0.71~1.63초)만 앞으로, 거꾸로 이어 붙였다. 구간이 짧고 맨 위에서 속도가 빨라서, 중간 장면을 채워(minterpolate) 양 끝에서 느려지게 늘렸다(4.75초). 다음에는 처음부터 "두 발은 제자리, 몸만 위아래"로 적는다.
- 바벨 데드리프트 (2026-12-30): 덤벨 루마니안 데드리프트 그림을 그림체 참고로 첨부했다. 첫 그림은 바벨이 무릎 높이에 떠 있어서, 원판이 바닥에 닿게 고쳐 달라고 다시 요청했다. 그 시작 이미지로 한 번에 성공했다. 원본은 시작과 끝 그림이 조금 달라(차이 0.97) 그대로 이으면 튀어서, 들어 올리는 구간(0.46~4.13초)을 앞으로, 거꾸로 이어 붙였다(7.3초). 사람이 작아 보여서 움직이는 범위에 맞춰 800×600 영역(x 240, y 76)을 잘랐고 그림도 같은 범위로 잘랐다. 일어섰을 때 허리에 얇은 선이 보인다.
- 덤벨 루마니안 데드리프트 (2026-12-10): 처음부터 그림을 80%로 줄여 위 여백을 넣은 시작 이미지와 화면 고정 단락을 썼더니 똑바로 설 때도 머리가 잘리지 않았다. "hip hinge, not a squat and not a row", "무릎 각도는 그대로", "팔은 밧줄처럼 곧게"로 스쿼트·로우로 바뀌지 않았다. 다만 덤벨은 정강이 중간이 아니라 무릎 바로 아래까지만 내려갔다. 사람이 작게 나와서 4:3 가운데 자르기 대신 사람이 움직이는 범위에 맞춰 880×660 영역(x 173, y 40)을 잘랐고, 내려가는 중간 자세끼리 맞는 1.25~8.0초를 크로스페이드 없이 썼다.
- 힙 어브덕션/어덕션 머신 (2026-12-10): 레버·패드 문장과 "두 다리는 가위처럼 골반에서, 언제나 거울처럼"을 적었더니 레버와 두 다리가 함께, 대칭으로 움직였다. 다만 모은 자세에서도 발이 골반 너비보다 조금 넓게 떨어져 있어 다리가 다 모이지 않았다. 벌린 자세끼리 맞는 1.13~7.13초를 크로스페이드 없이 썼다.
- 힙 쓰러스트 머신 (2026-12-10): 예전 그림은 원판이 뒤쪽 틀에 따로 걸려 있고 롤러는 시트에 꽂힌 막대 위에 있어서, 엉덩이를 들 때 롤러 레버와 원판이 함께 올라가는 구조가 아니었다. 영상 전에 그림을 GPT로 다시 그렸다. "등 패드 뒤 경첩에서 긴 레버, 원판은 레버 끝"처럼 길게 적으니 레버와 원판이 공중에 떴고, "발판 앞 기둥 경첩"으로 바꾸니 원판이 레버 위에 눕혀 쌓였다. 최종 그림은 롤러 레버가 시트 앞 아래 회전축에 달리고, 원판이 레버 옆 봉에 세워 걸린 엉덩이를 내린 자세다. 이 그림으로 영상을 세 번 만들었지만, 프롬프트에 "엉덩이가 무릎 높이까지", "몸통이 바닥과 수평", "머리 길이보다 더 높이"를 넣어도 엉덩이가 거의 들리지 않았다. 등 패드가 가파르고 몸이 거의 앉아 있어서 Veo가 앉은 자세로 읽는 것 같았다. 그래서 등 패드를 낮은 벤치로 바꾸고 어깨뼈만 걸친 채 누운 자세로 다시 그렸다. 프롬프트로 안 바뀌는 동작은 그림 구도부터 의심한다. 새 그림에서는 엉덩이가 조금 올라갔지만, 레버만 혼자 세워지면서 롤러가 골반 앞에서 허벅지 쪽으로 미끄러졌다. "롤러는 안전벨트처럼 골반 앞 한 자리에 묶여 있다"를 맨 앞에 넣어도 같았다. 그래서 영상은 보류하고 다음 운동부터 했다(2026-12-10).
- 스탠딩 힙 어브덕션 머신 (2026-12-11): 예전 그림은 두 다리를 함께 벌리는 머신을 뒤에서 비스듬히 본 모습이었다. 영상에서 머리가 잘려 16:9 위 여백 시작 이미지를 쓰니 머리는 살았지만, 패드가 다리와 따로 움직였다("패드는 보호대처럼 허벅지에 묶여 있다"를 넣어도 같음). 바로 뒤에서 본 좌우 대칭 그림으로 바꾸니 패드가 다리를 따라왔다. 비스듬한 구도에서는 Veo가 레버가 도는 축을 못 읽는다. 결국 도감 설명대로 한 다리용 머신(골반 옆 둥근 회전축, 아래로 내려온 레버 끝 롤러 패드, 뒤쪽 무게 추)으로 사진과 그림을 모두 바꿨다. 머신 사진은 참고 그림에서 사람만 뺀 구조로 만든 뒤 앱 사진 스타일(무광 검정, 흰 배경, 4:3)로 다시 그렸다. 그림은 "회전축은 골반 관절 높이", "롤러 패드는 무릎 위 허벅지 바깥에 틈 없이"를 따로 고쳐 달라고 해야 맞았다. 새 그림 영상 첫 번째는 앱 원본 그림이 올라가 머리가 잘렸고 레버가 제자리에 있었다. 두 번째는 16:9 여백 시작 이미지에 "롤러 패드는 무릎 바로 바깥에 붙어 무릎과 같은 길로 움직인다", 움직이는 것과 고정된 것 목록, "이 이미지가 최종 구도, 확대·축소·자르기 금지"를 넣어 만들었다. 이번에는 머리가 잘리지 않았고, 처음 0.5초만 패드가 다리 위에 떴다. 처음에는 선 자세끼리 맞춰 3.21~9.13초를 썼는데, 사용자가 보니 선 자세(3~4초, 8.5~9.75초)에서 패드가 다리 앞으로 떨어져 나가 있었다. 선 자세를 빼고 4.42~8.33초를 0.25초 크로스페이드로 이었더니 이음매에서 다리가 겹쳐 보였다. 그래서 다리를 드는 4.42~6.5초만 앞으로 재생하고 이어서 거꾸로 재생해(내리는 동작) 반복했다. 앞뒤가 같은 장면이라 이음매가 없다. 위아래로 오가는 동작에서 쓸 만한 구간이 한쪽 방향뿐일 때 쓰기 좋다. 사람이 작아서 840×630 영역(x 220, y 80)을 720×540으로 줄였다. 패드처럼 몸에 닿아야 하는 부품은 선 자세처럼 멈춘 장면에서도 떨어지기 쉬우니, 쉬는 자세 구간도 따로 확인한다.
- 카프 레이즈 머신 (2026-12-15): 까치발 그림을 16:9 위 여백 시작 이미지로 바꾸고, "발목만 굽고 몸은 머리부터 발목까지 일직선", "뒤꿈치가 발판 윗면보다 확실히 아래로", 어깨 패드 레버 문장, 화면 고정 문장을 넣었다. 머리·발은 잘리지 않았지만, 첫 반복(1.1~3.8초)은 뒤꿈치를 내린 뒤 무릎을 굽혀 더 내려갔다. 머리 높이를 장면마다 재서 동작 구간을 찾고, 무릎을 편 채 오르내리는 두 번째 반복이 든 7.21~9.96초를 썼다. 처음에는 7.21~9.96초를 0.25초 크로스페이드로 이었는데, 이음매에서 흐릿하게 순간이동하는 것처럼 보였다. 그래서 위 자세에서 뒤꿈치를 끝까지 내리는 7.75~9.38초만 앞으로 재생하고 이어서 거꾸로 재생해(올라오는 동작) 반복했다. 몸이 위치를 바꾸는 동작에서는 크로스페이드가 두 장면을 겹쳐 보이게 하니, 앞뒤 재생을 먼저 쓴다. 사람이 작아서 720×540 영역(x 310, y 130)을 잘랐다.

| ID | 운동 | 넣을 문장 |
|---|---|---|
| `leg-press` | 레그 프레스 | Seated in the leg press, the figure bends the knees to lower the footplate toward the chest, then pushes it back until the legs are nearly straight. |
| `leg-extension` | 레그 익스텐션 | Seated with the ankles behind the roller pad, the figure straightens the knees to lift the pad, then slowly lowers it. |
| `leg-curl` | 레그 컬 | Seated with the lower legs on the roller pad, the figure bends the knees to pull the pad down and back, then slowly lets it return. |
| `smith-machine` | 스미스 머신 스쿼트 | Standing under the smith machine bar resting on the upper back, the figure squats down with the chest up until the thighs are about parallel, then stands back up. |
| `hack-squat` | 핵 스쿼트 머신 | Standing on the angled platform with the back against the pad, the figure bends the knees to squat down until the thighs are about parallel, then pushes back up. |
| `dumbbell-squat` | 덤벨 스쿼트 (고블릿) | Standing and holding one dumbbell vertically at the chest, the figure squats down with the chest up until the thighs are about parallel, then stands back up. |
| `barbell-squat` | 바벨 스쿼트 | Starting in a deep squat with the thighs parallel to the floor and a barbell resting on the upper back, the figure stands up until the legs are straight, then slowly sits back down, bar and shoulders moving as one piece. |
| `lunge` | 런지 | With the feet planted in a long split stance, an upright torso and hands on the hips, the figure lowers straight down until the back knee almost touches the floor, then rises again, both feet staying in place. |
| `barbell-deadlift` | 바벨 데드리프트 | Starting with the plates on the floor, the hips back and the back flat, the figure pushes the floor away and stands fully upright with straight arms and the bar close to the legs, then slowly lowers the barbell back to the floor. |
| `dumbbell-romanian-deadlift` | 덤벨 루마니안 데드리프트 | Standing with a dumbbell in each hand, the figure pushes the hips back and lowers the dumbbells along the legs to mid-shin with a flat back, then stands back up. |
| `hip-abduction-adduction` | 힙 어브덕션/어덕션 머신 | Seated in the machine with the knees against the pads, the figure presses the knees outward apart, then slowly brings them back together. |
| `hip-thrust-machine` | 힙 쓰러스트 머신 | With the upper back on the pad and the belt across the hips, the figure drives the hips up until the body is straight from knees to shoulders, then lowers slowly. |
| `standing-hip-abduction` | 스탠딩 힙 어브덕션 머신 | Standing sideways in the machine, the figure lifts one straight leg out to the side against the pad, then slowly lowers it. |
| `calf-raise` | 카프 레이즈 머신 | Standing with the balls of the feet on the platform edge and shoulders under the pads, the figure rises high onto the toes, then slowly lowers the heels. |

### 팔
- 프리처 컬 머신 (2026-12-16): 16:9 위 여백 시작 이미지와 화면 고정 문장, "아래팔만 경첩처럼, 위팔은 패드에 붙어 들리지 않는다", "손잡이 레버는 패드 끝 팔꿈치 옆 회전축을 중심으로"를 넣었다. 확대 없이 한 번 내렸다 올리는 동작이 나왔고, 1.17~5.46초를 크로스페이드 없이 썼다. 다만 아래 자세에서 팔이 패드 경사를 따라 내려가지 않고 앞으로 수평에 가깝게 뻗었다. 사람이 작아서 720×540 영역(x 280, y 130)을 잘랐다.
- 덤벨 컬 (2026-12-17, 보류): 덤벨이 내려갈 때마다 손 안에서 빙글 돌았다. "덤벨은 돌지 않는다, 손목은 비틀지 않는다, 손에 붙은 스티커처럼"을 넣어도 그대로였다. 옆모습은 팔꿈치가 옆구리에 붙은 게 안 보여서 3/4 앞모습으로 다시 그렸다. 원판이 정면 동그라미로 그려져 손잡이 방향(좌우)과 맞지 않는 게 원인으로 보여 원판을 옆에서 본 타원으로 고쳐 그렸지만(첫 수정 요청은 거의 안 바뀌어, 영상 속 원판 장면을 참고 이미지로 붙여 다시 요청했다), 사용자가 넘어가기로 했다. 영상은 빼고 그림만 둔다. 덤벨처럼 손에 쥔 물체는 그림의 원근이 손잡이 방향과 맞는지부터 본다.
- 덤벨 컬 (2026-12-30, 코드로 제작): 보류했던 영상을 Gemini 없이 코드로 만들었다. 앱 그림의 몸을 벡터(SVG)로 따라 그리고, 양 아래팔·손·덤벨만 3차원 좌표로 계산해 그렸다. 손바닥이 위를 보는 컬은 손잡이가 늘 좌우 방향이라 덤벨 기울기를 고정하고 손만 따라가게 하면 된다. 팔꿈치 고정, 팔 각도 10~132도, 내리기 2.1초·올리기 1.7초(4.3초 반복). sharp로 장면을 그려 ffmpeg로 묶었다. 한두 관절만 움직이는 동작은 이 방법이 Gemini보다 정확하다.
- 해머 컬 (2026-12-29): 첫 영상을 그대로 썼다. "덤벨은 돌지 않는다" 대신 "손·손목·덤벨이 아래팔과 한 덩어리로, 손에 쥔 망치처럼 움직인다", "손바닥은 끝까지 마주 본다"를 넣고, 맨 아래 자세(엄지와 손잡이가 앞을 향한다)까지 적었더니 덤벨이 팔을 따라 자연스럽게 기울고 손목이 돌지 않았다. 0.13~5초를 크로스페이드 없이 쓰고 720×540 영역(x 280, y 110)을 잘랐다. 손에 쥔 물체는 "움직이지 마"보다 실제로 어떻게 따라 움직이는지와 끝 자세를 적는 편이 낫다.
- 케이블 컬 (2026-12-29): 첫 영상을 그대로 썼다. "케이블은 낮은 도르래에서 바까지 팽팽한 직선, 내려가면 짧아지고 올라가면 길어진다"와 해머 컬에서 통한 "손·손목·바가 아래팔과 한 덩어리로 움직인다", 맨 아래 자세(바는 허벅지 앞, 손바닥은 기둥 쪽)를 넣었더니 선이 끊기거나 휘지 않고 팔꿈치도 제자리에 있었다. 0.25~5.21초를 크로스페이드 없이 쓰고 720×540 영역(x 265, y 135)을 잘랐다.
- 케이블 푸시다운 (2026-12-29): 첫 영상을 그대로 썼다. 그림이 다 밀어 내린 자세라 올라갔다 내려오는 순서로 시간표를 썼다. 케이블 컬과 같은 케이블·한 덩어리 문장에 "가장 높을 때 아래팔은 바닥과 평행, 바는 팔꿈치 높이, 가슴까지 올라가지 않는다"를 넣었더니 아래팔이 평행보다 아주 조금 높은 데서 멈췄고 케이블도 끝까지 팽팽했다. 0.21~6.04초를 크로스페이드 없이 쓰고 720×540 영역(x 270, y 132)을 잘랐다.
- 덤벨 오버헤드 익스텐션 (2026-12-29): 덤벨이 머리 위로 올라가서 시작 이미지를 720×538로 줄이고 아래로 내려(x 280, y 182) 위 여백을 넉넉히 뒀더니 잘리지 않았다. "한 번만 반복"이라고 적었지만 두 번 넘게 반복했다. 첫 반복은 팔을 끝까지 편 자세에서 덤벨이 옆으로 누웠고("덤벨은 늘 세로로 매달린다"고 적어도 그랬다), 사용자가 두 번째 반복만 쓰기로 했다. 두 번째는 팔을 덜 펴서 덤벨이 비스듬한 정도에 그친다. 5.33~8.71초를 크로스페이드 없이 쓰고 720×540 영역(x 281, y 138)을 잘랐다.

| ID | 운동 | 넣을 문장 |
|---|---|---|
| `preacher-curl` | 프리처 컬 머신 | Seated with the upper arms on the angled pad, the figure curls the handle up toward the shoulders, then slowly lowers it until the arms are nearly straight. |
| `dumbbell-curl` | 덤벨 컬 | Standing tall with the elbows at the sides, the figure curls two dumbbells up toward the shoulders, palms up, then slowly lowers them. |
| `hammer-curl` | 해머 컬 | Standing tall with the palms facing each other, the figure curls two dumbbells up toward the shoulders, then slowly lowers them. |
| `cable-curl` | 케이블 컬 | Standing facing a low cable pulley, the figure curls the straight bar up toward the chest with the elbows fixed at the sides, then slowly lowers it. |
| `cable-pushdown` | 케이블 푸시다운 | Standing facing a high cable pulley with the elbows at the sides, the figure pushes the bar down until the arms are straight, then lets it rise to chest height. |
| `dumbbell-overhead-extension` | 덤벨 오버헤드 익스텐션 | Seated, holding one dumbbell overhead with both hands, the figure lowers it behind the head by bending the elbows, then extends the arms back up. |

### 복근
| ID | 운동 | 넣을 문장 |
|---|---|---|
| `ab-crunch` | 앱도미널 크런치 머신 | Seated with the shoulder pads on the shoulders and both hands on the handles, the figure uncurls the spine until the back touches the backrest, then curls the upper body forward and down again by rounding the spine. The pads, handles, and lever arm move with the shoulders as one solid piece. |
| `captains-chair-leg-raise` | 캡틴스 체어 레그레이즈 | Supported on the forearm pads with the back against the backrest, the figure raises the bent knees up toward the chest, then slowly lowers them. |
| `cable-crunch` | 케이블 크런치 | Kneeling below a high cable pulley holding the rope beside the head, the figure crunches the elbows down toward the knees, then slowly rises back up. |

- 플랭크 (2026-12-30, 코드로 제작한 입체 마네킹 시안): Gemini 없이 그림과 영상을 모두 코드로 만들었다. 몸을 거리 함수(SDF)로 만들고 헤드리스 Chrome의 WebGL로 그려 ffmpeg로 묶었다. 숨 쉬는 움직임(3초에 한 번)과 시점을 좌우로 약 11도씩 돌리는 움직임을 6초마다 반복한다. 다른 운동의 평면 그림체와 달라서 시험 삼아 하나만 만들었다.
- 앱도미널 크런치 머신 (2026-12-29): 그림이 몸을 만 자세라 "펴기 → 말기" 순서로 적으니 어깨 패드와 손잡이가 몸에 잘 붙어서 움직였다. 무게 추는 멈춰 있으라고 적었는데도 앞쪽에서 몸을 펼 때 올라가고 말 때 내려가서 실제와 반대였다. 추가 바닥에 멈춰 있는 7.0초(가장 깊게 만 자세)~끝(등을 편 자세)만 골라 앞으로, 거꾸로 이어 붙였다(5.9초).
- 캡틴스 체어 레그레이즈 (2026-12-29): 원래 그림은 기구가 낮아 다리를 펴면 발이 바닥을 뚫었다. 기구 기둥만 길게 늘인 그림(`captains-chair-leg-raise-illust-v2.jpg`)으로 바꾸고 시작 이미지로 썼다. 올리는 구간은 무릎을 편 채 다리를 들어 올려서 쓰지 않았다. 내리는 구간(1.25~4.04초)을 앞으로, 거꾸로 이어 붙였다(5.6초). 다시 받을 때는 "올릴 때 무릎을 먼저 굽히고, 발이 무릎보다 앞으로 나가지 않는다"를 넣는다.
- 케이블 크런치 (2026-12-30): 그림보다 더 깊이 숙이게 하면 팔이 앞으로 내려가 팔로 당기는 모습이 됐다. 팔을 얼굴 앞에 고정하라고 자세히 적고 등을 편 자세에서 시작해도 똑같았고, 케이블 기둥까지 사라졌다. 그래서 첫 영상에서 팔이 얼굴 앞에 있는 장면(그림 자세) 하나를 골라 스크립트로 변형해 전체 움직임을 만들었다. 머리·팔·손은 한 덩어리로 돌리고 허리만 둥글게 휘었으며, 케이블과 로프는 새로 그렸다. 허리를 쭉 펴는 구간은 사용자 요청으로 빼고, 등이 말린 자세에서 팔꿈치가 허벅지에 닿는 자세까지만 오간다(4.75초).

---

## 변환 (Veo 영상 → 앱용 MP4)

Veo 영상은 16:9, 8초, 소리 포함이라 그대로 쓰면 용량이 크다. 아래 명령으로 **4:3으로 가운데 자르기 · 앞 5초만 · 소리 빼기 · 가로 720px · 1MB 안팎**으로 바꾼다. 처음 한 번 `winget install ffmpeg`로 ffmpeg를 설치한다.

```powershell
ffmpeg -i veo.mp4 -t 5 -an -vf "crop=ih*4/3:ih,scale=720:-2:flags=lanczos,fps=30" -c:v libx264 -pix_fmt yuv420p -crf 26 -movflags +faststart public/videos/<ID>.mp4
```

- 반복이 끊겨 보이면 `-t 5`를 4~6 사이에서 바꿔 첫 장면과 비슷한 자세에서 끝나게 한다
- 1MB가 넘으면 `-crf 28`로 올린다 (숫자가 클수록 작고 흐려진다)

## 데이터에 넣기

```ts
video: {
  src: "/videos/leg-press.mp4",
  alt: "레그 프레스에 앉은 실루엣이 발판을 가슴 쪽으로 내렸다가 다리를 펴며 밀어내는 영상",
},
```

- `alt`는 영상에서 보이는 동작을 한 문장으로 쓴다
- 첫 장(포스터)은 동작 그림을 자동으로 쓰므로 `poster`는 비워 둔다

## 애니풍 장면 영상

- 바벨 스쿼트 (2026-12-30): Gemini로 만든 10초 영상(1280×720)의 앞 49프레임만 썼다. 뒤쪽은 카메라가 다가가 발이 잘린다. 랙 → 어깨 → 발 → 앉기 → 일어서기 다섯 장면을 3.5초씩 잘라 이었고, 앞 세 장면은 첫 프레임을 천천히 훑는다. 일어서기는 앉기를 거꾸로 돌렸다. 앉기·일어서기에서는 허벅지와 엉덩이를 코드로 주황색으로 칠했다. 720×720, 24fps, 장면이 바뀌는 곳마다 키프레임.
- 플랭크 (2026-12-30): 버티는 운동이라 영상 없이 그림 한 장(1344×756)으로 만들었다. 팔꿈치 → 발끝에서 머리까지 → 전체 모습 세 장면을 3.5초씩 훑고, 숨 쉬는 것처럼 등이 살짝 오르내리게 했다. 마지막 장면에서 배를 코드로 주황색으로 칠했다.
- 푸시업 (2026-12-30): 시작 그림(`docs/character/push-up.webp`)으로 만든 10초 영상(1280×720)의 앞 104프레임만 썼다. 준비(첫 프레임) → 내려가기(12~60) → 올라오기(60~103) 세 장면, 3.5초씩. 가슴은 코드로 주황색으로 칠했다. "카메라 고정, 첫 프레임 그대로, 4초에 한 번, 몸은 발끝을 축으로 한 일직선" 프롬프트가 한 번에 통했다.
- 런지 만화 컷 (2026-12-30): 영상 없이 시작·끝 그림 두 장(`docs/character/lunge-start.webp`, `lunge-end.webp`)으로 만들었다. 끝 그림은 같은 대화창에서 "배경·카메라·크기는 그대로, 자세만 바꿔 줘"로 고쳐서 배경이 똑같다. 두 그림을 비교해 주인공만 떼어 내고, 0.5초 동안 번지며 움직이게 해서 이었다. 네 장면, 3.5초씩.
- 풀업 만화 컷 (2026-12-30): Gemini API로 그림 두 장을 만든 첫 운동. 지금은 `media:make`로 만든다(모델 gemini-nano-banana-3, 2K). 시작 그림은 주인공 기준 그림과 `lunge-start.webp`를, 끝 그림은 방금 만든 시작 그림만 참고로 넣었다. 사람 없는 배경은 `lunge-start.webp`에서 가져왔다. 연결 확인은 `npm run media:check`(무료).
- 만화 컷 50개 (2026-12-30, 카프 레이즈 머신은 시작 그림이 3번 모두 떨어져 건너뜀): 나머지 운동을 한꺼번에 만들었다. 순서는 아래와 같다.
  1. `scripts/media-prompts.json`에 운동별 시작·끝 자세를 적는다.
  2. `npm run -s media:make -- make start [slug...]`로 시작 그림을 만든다(유료, 한 장에 약 0.08달러). 결과는 `.media/`에 쌓이고 커밋하지 않는다.
  3. 그림을 보고 `node scripts/media-make.mjs review <slug> <start|end> <pass|fail> "이유"`로 판정한다. 이유는 다음 시도의 프롬프트에 들어간다.
  4. 시작 그림이 통과하면 `make end`로 끝 그림을 만들고 똑같이 판정한다.
  5. `scripts/media-cuts.json`에 구도와 근육 위치를 적고 `python scripts/media-cuts.py sheet <slug>`로 미리 본 뒤 `render <slug>`로 저장한다(무료).
  - 그림마다 최대 3번(처음 1번 + 다시 2번)까지만 요청한다. 요청하기 전에 남기는 `.media/<slug>/<start|end>-<번호>.json`이 횟수 기록이라 지우면 안 된다. 남은 횟수와 계산한 비용은 `node scripts/media-make.mjs status`로 본다.
- 새 운동 8개 (2026-12-30): 예전 실루엣 그림이 없는 운동이라 `media-prompts.json`에 `pose`를 적지 않았다. 그러면 주인공·배경 그림만 참고로 넣고 자세는 글로만 알려 준다(`common.startAlone`). 시작 그림 8장 가운데 5장이 한 번에, 나머지 3장이 두 번째에 통과했다. 덤벨 벤치 프레스·케이블 암 풀다운·글루트 브릿지·라잉 레그 레이즈는 만화 컷까지 끝냈다. 나머지 4개는 월 지출 한도(429)로 멈춰서 끝 그림을 사용자가 직접 만들었다. 바벨 로우·크런치·라잉 트라이셉스 익스텐션 끝 그림은 사용자가 통과한 시작 그림과 같은 프롬프트로 Gemini 앱에서 직접 만들었다(1344×756). 받은 그림은 `.media/<slug>/end-<번호>.jpg`로 두고 판정 JSON에 직접 만들었다고 적는다. 라잉 트라이셉스 익스텐션은 위팔이 수직이던 첫 그림을 사용자가 고쳐, 위팔을 머리 쪽으로 눕히고 바를 정수리 너머로 넘겼다. 스탠딩 덤벨 카프 레이즈는 API로도 앱으로도 발만 기울고 몸 높이가 그대로였다. 그래서 사용자가 만든 신발을 발끝 기준으로 14도 더 돌리고, 시작 그림에서 떼어 낸 몸을 28px(1344×756 기준) 올려 코드로 합쳤다. AI는 몸 전체를 조금 올리는 일을 잘 못하므로 이런 동작은 코드로 옮기는 편이 빠르다.
- 카프 레이즈 머신 (2026-12-30): 그림으로는 뒤꿈치가 내려가지 않아 영상으로 만들었다. 까치발 그림을 시작 이미지로 올린 10초 영상(1280×720)에서 내리기(12~80)와 올라오기(90~155) 프레임만 썼다. 준비(그림) → 내리기 → 올라오기 → 다시 내리기 네 장면, 3.5초씩. 종아리는 다리 움직임을 따라가며 코드로 칠했다. 뒤꿈치는 발끝 높이까지만 내려간다.
- 만화 컷 순서: 남은 운동은 시작·끝 그림 두 장으로 만화 컷을 먼저 넣고, 영상은 나중에 같은 시작 그림으로 만든다.
- 다음 영상을 만들 때: 카메라 고정, 머리부터 발끝까지 보이게, 정사각형이나 세로, 표정은 편안하게, 원판은 가볍게.
- 주인공 기준 그림: `docs/character/mapscle-hero-sheet.png`(정면·옆·뒤·표정 4개, 2026-12-30 사용자 제공). 새 그림을 만들 때마다 같이 올려 얼굴·머리·옷을 맞춘다. 표정은 왼쪽 위(차분한 얼굴)를 기본으로 쓴다.
- 자극 부위의 주황색은 Gemini에 시키지 않고 코드로 칠한다(엉뚱한 곳이 빛나는 것을 막기 위해).

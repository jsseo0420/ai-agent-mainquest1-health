# MAPSCLE 동작 영상 생성 프롬프트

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

- 티바 로우 (2026-12-08): 첫 영상은 레버 가운데에 선 손잡이 기둥이 레버에서 떨어지고, 레버가 경첩을 축으로 돌지 않았다. 그림부터 다시 그렸다. 경첩은 왼쪽 아래, 원판은 오른쪽 끝, 원판 바로 앞 레버 위에 손잡이 틀과 좌우 곧은 손잡이 한 쌍을 두고, 팔을 아래로 뻗은 자세로 그렸다. Gemini 이미지는 고칠수록 구조가 바뀌어서 GPT로 그렸고, 실제 기구 사진을 두 번째로 첨부하니 맞게 나왔다. 영상에는 다음 기구 문장을 더했다: `The machine is one rigid lever: the lever bar, the handle frame, the grips, and the weight plates are welded together as a single solid piece that rotates only around the round hinge at the lower left next to the footplate. They never bend, separate, slide, or change shape. The A-shaped chest pad support, the chest pad, the floor frame, and the footplate are fixed and never move.`

- 시티드 로우 머신 (2026-12-08): 티바 로우의 "한 덩어리 레버, 축 하나" 문장을 넣어 기존 그림으로 받았다. 앞 2.5초는 손잡이 틀이 레버에서 떨어져 버리고, 2.9~6.7초(당긴 자세 → 뻗기 → 당기기)를 썼다. 이 그림은 레버 축이 손잡이 옆 높이에 있어 손잡이가 앞뒤로 움직이기 어려운 구조라, 팔이 끝까지 펴지지는 않는다.
- 어시스트 풀업 (2026-12-08): 세 번 받아도 몸이 조금만 오르내렸다. 시작 그림이 팔꿈치를 반쯤 굽힌 중간 자세라 Veo가 그 근처에서만 움직이는 것 같다. 몸이 오르는 거리를 적거나 초 단위 시간표를 줘도 나아지지 않았다. 시간표 프롬프트에서 그림체 문장을 줄였더니 배경이 회색이 되고 실루엣이 짙어졌다. 그림체 문장은 줄이지 않는다. 세 번째 영상의 3.46~8.96초를 그대로 썼다(`assisted-pullup.mp4`). 다시 할 때는 팔을 다 편 매달린 자세로 시작 그림을 새로 그린다.
- 백 익스텐션 벤치 (2026-12-08): 첫 영상의 0.71~6.63초를 썼다(`back-extension.mp4`). 다리와 상체가 거의 일직선인 채로 내려갔다 올라오는데, 사용자가 맞는 자세라고 확인했다.
- 덤벨 슈러그 (2026-12-08): "어깨를 귀 쪽으로 들어 올린다"만 쓰니 팔을 옆으로 들고 귀 옆까지 올리는 다른 운동이 나왔다. 팔·손·덤벨이 모든 장면에서 허벅지 옆에 붙어 있고, 덤벨은 허벅지를 따라 몇 센티미터만 오른다고 적고, 두 번 반복하게 하니 맞게 나왔다. 둘째 반복(4.13~9.63초)을 썼다.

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
| ID | 운동 | 넣을 문장 |
|---|---|---|
| `leg-press` | 레그 프레스 | Seated in the leg press, the figure bends the knees to lower the footplate toward the chest, then pushes it back until the legs are nearly straight. |
| `leg-extension` | 레그 익스텐션 | Seated with the ankles behind the roller pad, the figure straightens the knees to lift the pad, then slowly lowers it. |
| `leg-curl` | 레그 컬 | Seated with the lower legs on the roller pad, the figure bends the knees to pull the pad down and back, then slowly lets it return. |
| `smith-machine` | 스미스 머신 스쿼트 | Standing under the smith machine bar resting on the upper back, the figure squats down with the chest up until the thighs are about parallel, then stands back up. |
| `hack-squat` | 핵 스쿼트 머신 | Standing on the angled platform with the back against the pad, the figure bends the knees to squat down until the thighs are about parallel, then pushes back up. |
| `dumbbell-squat` | 덤벨 스쿼트 (고블릿) | Standing and holding one dumbbell vertically at the chest, the figure squats down with the chest up until the thighs are about parallel, then stands back up. |
| `dumbbell-romanian-deadlift` | 덤벨 루마니안 데드리프트 | Standing with a dumbbell in each hand, the figure pushes the hips back and lowers the dumbbells along the legs to mid-shin with a flat back, then stands back up. |
| `hip-abduction-adduction` | 힙 어브덕션/어덕션 머신 | Seated in the machine with the knees against the pads, the figure presses the knees outward apart, then slowly brings them back together. |
| `hip-thrust-machine` | 힙 쓰러스트 머신 | With the upper back on the pad and the belt across the hips, the figure drives the hips up until the body is straight from knees to shoulders, then lowers slowly. |
| `standing-hip-abduction` | 스탠딩 힙 어브덕션 머신 | Standing sideways in the machine, the figure lifts one straight leg out to the side against the pad, then slowly lowers it. |
| `calf-raise` | 카프 레이즈 머신 | Standing with the balls of the feet on the platform edge and shoulders under the pads, the figure rises high onto the toes, then slowly lowers the heels. |

### 팔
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
| `ab-crunch` | 앱도미널 크런치 머신 | Seated with the chest against the pads, the figure curls the upper body forward and down by rounding the spine, then slowly returns upright. |
| `captains-chair-leg-raise` | 캡틴스 체어 레그레이즈 | Supported on the forearm pads with the back against the backrest, the figure raises the bent knees up toward the chest, then slowly lowers them. |
| `cable-crunch` | 케이블 크런치 | Kneeling below a high cable pulley holding the rope beside the head, the figure crunches the elbows down toward the knees, then slowly rises back up. |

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

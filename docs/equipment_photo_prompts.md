# MAPSCLE 기구 사진 생성 프롬프트

- 도구: Gemini (이미지 생성). 네거티브 칸 없음 → 비움
- 비율: **4:3 가로** (화면의 사진 칸 비율)
- 대상: 머신·벤치·케이블 기구 27개 (덤벨만 쓰는 운동 11개는 이번에 제외). 2026-12-02에 새 머신 4개(`t-bar-row`, `seated-row-machine`, `hip-thrust-machine`, `standing-hip-abduction`)를 더했다
- 쓰는 법: 아래 **공통 틀**의 `{EQUIPMENT}` 자리에 기구별 한 줄을 그대로 넣는다
- 저장: 받은 이미지를 대화창에 올리고 어느 기구인지 알려 주면 `public/images/equipment/<ID>.jpg`로 넣는다

---

## 공통 틀 (영문, 약 85단어 + 기구 한 줄)

```
Studio product photograph of {EQUIPMENT}. The equipment is unbranded, with a matte black steel frame and dark gray upholstery, and it is empty with no one using it. Three-quarter front view from slightly above eye level, the whole machine centered in a landscape 4:3 frame with generous white space on every side. Soft, even softbox lighting from above and the front, with a faint soft shadow under the base. Seamless pure white background. Clean, sharp, realistic catalog style with plain surfaces.
```

### 한국어 대응
{기구}를 찍은 스튜디오 제품 사진. 로고 없는 무광 검정 철제 프레임과 짙은 회색 쿠션, 사용하는 사람 없이 빈 상태. 눈높이보다 살짝 위에서 본 3/4 정면 구도, 4:3 가로 화면 가운데에 기구 전체가 들어가고 사방에 흰 여백. 위·앞쪽 소프트박스의 고르고 부드러운 빛, 바닥에 옅은 그림자. 이음매 없는 흰 배경. 깔끔하고 선명한 실사 카탈로그 스타일.

| 칸 | 내용 | 출처 |
|---|---|---|
| 피사체 | 기구 1대 (기구별 한 줄), 로고 없음, 검정 프레임·회색 쿠션, 빈 상태 | 사용자(무채색) + 기구별 |
| 동작 | 없음 (빈 기구) | (기본값) |
| 카메라 | 3/4 정면 · 눈높이 살짝 위 · 4:3 가운데 배치 | (기본값) |
| 조명 | 위·앞 소프트박스, 바닥 옅은 그림자 | (기본값) |
| 환경 | 이음매 없는 흰 배경 | 사용자 |
| 스타일 | 실사 제품 카탈로그 사진 | 사용자 |
| 재질 | 무광 검정 철제, 짙은 회색 쿠션 | 사용자(무채색) |

네거티브: 비움 (Gemini에 네거티브 칸이 없음)

---

## 기구별 한 줄 (`{EQUIPMENT}` 자리에 넣기)

### 가슴
| ID | 기구 | 넣을 문장 |
|---|---|---|
| `incline-bench-press` | 인클라인 벤치프레스 | an incline bench press station: a padded bench fixed at about a 35-degree incline with an empty straight barbell resting on the upright rack hooks above it |
| `cable-crossover` | 케이블 크로스오버 | a cable crossover station: two tall weight-stack towers joined by an overhead frame, each with an adjustable pulley and a single D-handle |

### 등
| ID | 기구 | 넣을 문장 |
|---|---|---|
| `lat-pulldown` | 랫풀다운 머신 | a lat pulldown machine: a seat with padded thigh rollers, a tall frame with a weight stack, and a long wide bar hanging from a cable above the seat |
| `seated-cable-row` | 시티드 케이블 로우 | a seated cable row machine: a long low bench with angled foot plates at the front and a V-shaped handle attached to a low cable from a weight stack |
| `assisted-pullup-dip` | 어시스트 풀업/딥스 머신 | an assisted pull-up and dip machine: a tall frame with pull-up handles at the top, parallel dip handles in the middle, a padded knee platform and a weight stack |
| `t-bar-row` | 티바 로우 머신 | a chest-supported T-bar row machine: an angled padded chest rest above a raised foot platform, with a lever arm in front holding wide and narrow handles, and plate-loading horns |
| `seated-row-machine` | 시티드 로우 머신 | a seated chest-supported row machine: an upright padded seat facing a vertical chest pad, with two handles on pivoting arms in front of the pad, and a weight stack |
| `back-extension` | 백 익스텐션 벤치 | a 45-degree back extension bench: an angled frame with a padded hip support and padded ankle rollers above a foot platform |

### 어깨
| ID | 기구 | 넣을 문장 |
|---|---|---|
| `shoulder-press` | 숄더 프레스 머신 | a seated shoulder press machine: an upright padded seat and backrest with two handles at shoulder height that press upward, and a weight stack |
| `lateral-raise` | 레터럴 레이즈 머신 | a seated lateral raise machine: a padded seat with two arm pads on pivoting arms at the sides, and a weight stack |
| `reverse-pec-deck-fly` | 리버스 펙덱 플라이 머신 | a pec deck machine set up for reverse flyes: a seat facing a tall chest pad, with two handles on swing arms at shoulder height in front of the pad |
| `face-pull` | 페이스 풀 | a single cable tower with the pulley set at face height and a rope attachment with two knotted ends hanging from it |

### 하체
| ID | 기구 | 넣을 문장 |
|---|---|---|
| `smith-machine` | 스미스 머신 | a Smith machine: an empty barbell fixed inside two vertical steel guide rails with safety stops, within a tall rectangular frame |
| `leg-press` | 레그 프레스 | a 45-degree plate-loaded leg press machine: a reclined padded seat, a large angled foot platform on a sliding sled, and safety handles at the sides |
| `leg-extension` | 레그 익스텐션 | a seated leg extension machine: a padded seat and backrest with a padded ankle roller in front of the shins on a lever arm, and a weight stack |
| `leg-curl` | 레그 컬 | a lying leg curl machine: a padded bench to lie face down on, with a padded ankle roller at the far end on a lever arm |
| `hack-squat` | 핵 스쿼트 머신 | a hack squat machine: an angled back pad with shoulder pads on a sled that slides along a 45-degree rail, above a large foot platform |
| `hip-abduction-adduction` | 힙 어브덕션/어덕션 머신 | a hip abduction and adduction machine: a reclined seat with two padded thigh pads on swinging arms, and a weight stack |
| `hip-thrust-machine` | 힙 쓰러스트 머신 | a seated hip thrust machine: a low padded back rest, a padded hip pad on a lever arm across the lap, and a foot platform in front, close to the floor |
| `standing-hip-abduction` | 스탠딩 힙 어브덕션 머신 | a standing multi-hip machine: a small standing platform beside a pivoting lever arm with a padded leg roller at knee height, a tall handle bar to hold, and a weight stack |
| `calf-raise` | 카프 레이즈 머신 | a standing calf raise machine: two padded shoulder pads above a small raised foot block, with a weight stack |

### 팔
| ID | 기구 | 넣을 문장 |
|---|---|---|
| `preacher-curl` | 프리처 컬 머신 | a seated preacher curl machine: an angled padded arm rest in front of a seat, with a curl handle on a lever arm |
| `cable-curl` | 케이블 컬 | a single cable tower with the pulley set at the lowest position and a short straight bar attachment resting near the floor |
| `cable-pushdown` | 케이블 푸시다운 | a single cable tower with the pulley set at the highest position and a short straight bar attachment hanging at chest height |

### 복근
| ID | 기구 | 넣을 문장 |
|---|---|---|
| `ab-crunch` | 앱도미널 크런치 머신 | a seated abdominal crunch machine: a padded seat with two overhead handles on a pivoting arm, padded foot rollers, and a weight stack |
| `captains-chair-leg-raise` | 캡틴스 체어 레그레이즈 | a captain's chair (vertical knee raise station): a tall upright frame with a padded backrest, two padded forearm rests with handles, and foot steps at the bottom |
| `cable-crunch` | 케이블 크런치 | a single cable tower with the pulley at the highest position and a rope attachment hanging down, with a small black exercise mat on the floor in front of it |

---

## 덤벨 운동: 동작 일러스트 (2026-12-03 추가)

덤벨만 쓰는 운동은 기구만 찍으면 사진이 모두 "덤벨 한 쌍"으로 같아져서, 동작하는 사람을 그린다. 그림체는 온보딩 일러스트(`public/images/onboarding/`)와 같은 **얼굴 없는 실루엣 + 주황 테두리 + 회색 기구** 플랫 스타일로 맞추고, 목록에서 기구 사진과 밝기가 맞도록 배경은 흰색으로 한다. `equipmentPhoto` 자리에 넣고, 동작은 힘이 가장 많이 들어가는 순간으로 잡는다.

### 공통 틀

```
Flat vector illustration of {EXERCISE}. The person is a simple faceless human silhouette with a smooth bald head, filled solid light gray (#e6e6e6) with a bold orange-red (#ff4d2e) outline and a few thin black lines for the arms and legs, no clothing details, no hair, no facial features. Only {MUSCLES} are filled orange-red (#ff4d2e) to show the target muscles; every other part of the body stays light gray. Dumbbells and bench are flat dark gray (#4a4a4a) with small orange-red accents. Side three-quarter view, the whole figure and equipment centered in a landscape 4:3 frame with generous empty space on every side. Plain pure white background, no floor line except a faint flat gray shadow under the feet. Clean minimal flat style, no gradients, no textures, no text, no logo.
```

- 근육 강조: `{MUSCLES}`에는 아래 표의 "강조할 근육"을 넣는다. 데이터의 주동근(`primaryMuscles`)과 같다. 받은 그림에서 주황색 부위가 맞는지 꼭 확인한다 (첫 숄더 프레스는 가슴이 칠해져서 다시 만들었다).
- 화풍 맞추기: 첫 장은 온보딩 이미지(`public/images/onboarding/1.webp`)를 첨부하고 "Same illustration style as the attached image, but on a pure white background."를 앞에 붙인다. 마음에 드는 첫 장이 나오면 다음부터는 그 그림을 첨부하고 "Same figure, illustration style and background as the attached image, but a different exercise."를 앞에 붙인다.

### 운동별 한 줄 (`{EXERCISE}`, `{MUSCLES}` 자리에 넣기)

| ID | 운동 | 넣을 문장 (`{EXERCISE}`) | 강조할 근육 (`{MUSCLES}`) |
|---|---|---|---|
| `incline-dumbbell-press` | 인클라인 덤벨 프레스 | an incline dumbbell press, lying back on a padded bench set at about a 35-degree incline with feet flat on the floor, pressing two dumbbells straight up above the upper chest with arms almost fully extended | the upper chest muscles |
| `dumbbell-row` | 원암 덤벨 로우 | a one-arm dumbbell row, with one knee and the same-side hand resting on a flat padded bench, back flat and parallel to the floor, pulling one dumbbell up beside the hip with the elbow bent | the large wing-shaped back muscles on the side of the back (latissimus dorsi) |
| `dumbbell-shrug` | 덤벨 슈러그 | a dumbbell shrug, standing upright with arms hanging straight at the sides holding two dumbbells, shoulders raised up toward the ears | the trapezius muscles between the neck and the shoulders |
| `dumbbell-shoulder-press` | 덤벨 숄더 프레스 | a seated dumbbell shoulder press, sitting upright on a bench with a vertical backrest, pressing two dumbbells overhead with arms almost fully extended | the shoulder muscles (the rounded deltoid caps on top of both shoulders) |
| `dumbbell-side-lateral-raise` | 덤벨 사이드 레터럴 레이즈 | a dumbbell side lateral raise, standing upright with slightly bent elbows, both arms raised out to the sides to shoulder height holding two dumbbells | the side of the shoulder caps (lateral deltoids) |
| `dumbbell-front-raise` | 덤벨 프론트 레이즈 | a dumbbell front raise, standing upright, both arms raised straight in front of the body to shoulder height holding two dumbbells | the front of the shoulder caps (front deltoids) |
| `dumbbell-squat` | 덤벨 스쿼트 (고블릿) | a dumbbell goblet squat, holding one dumbbell vertically against the chest with both hands, feet slightly wider than shoulder width, squatting down with thighs parallel to the floor and chest up | the front thigh muscles (quadriceps) and the buttocks (glutes) |
| `dumbbell-romanian-deadlift` | 덤벨 루마니안 데드리프트 | a dumbbell Romanian deadlift, knees slightly bent, hips pushed back and back flat, upper body leaning forward with two dumbbells lowered along the front of the legs to mid-shin | the back of the thighs (hamstrings) and the buttocks (glutes) |
| `dumbbell-curl` | 덤벨 컬 | a standing dumbbell curl, elbows tucked at the sides, both forearms curled up with palms facing up, holding two dumbbells near the shoulders | the front of the upper arms (biceps) |
| `hammer-curl` | 해머 컬 | a standing hammer curl, elbows tucked at the sides, both forearms curled up with palms facing each other and thumbs pointing up, holding two dumbbells | the front of the upper arms (biceps) |
| `dumbbell-overhead-extension` | 덤벨 오버헤드 익스텐션 | a seated dumbbell overhead triceps extension, sitting upright on a bench, holding one dumbbell with both hands behind the head, elbows pointing up beside the ears | the back of the upper arms (triceps) |

### 어깨 운동 (2026-12-04 추가)

같은 공통 틀로 만든다. 바벨 운동도 기구 사진은 서로 비슷해지므로 실루엣으로 그렸다.

| ID | 운동 | 넣을 문장 (`{EXERCISE}`) | 강조할 근육 (`{MUSCLES}`) |
|---|---|---|---|
| `barbell-overhead-press` | 바벨 오버헤드 프레스 | a standing barbell overhead press, standing upright with feet hip-width apart, no bench, pressing a long straight barbell with weight plates straight overhead with arms almost fully extended | the rounded deltoid caps on top of both shoulders (not the armpits) |
| `behind-neck-press` | 바벨 비하인드 넥 프레스 | a seated barbell behind-the-neck press seen from behind, sitting upright on a flat bench, a long barbell held with a wide grip BEHIND the head at ear level | the rounded deltoid caps on top of both shoulders |
| `arnold-press` | 아놀드 프레스 | the starting position of an Arnold press, sitting on a bench with an upright backrest, two dumbbells held in front of the chin, palms facing the face so the backs of the hands face forward, elbows together in front of the chest | the rounded deltoid caps on top of both shoulders |
| `cable-lateral-raise` | 케이블 레터럴 레이즈 | a one-arm cable lateral raise, standing beside a cable tower with the pulley at the lowest position, the far hand raising a D-handle out to the side to shoulder height, the cable crossing in front of the body | only the small rounded cap on the outer side of the raised arm's shoulder (not the upper arm) |
| `dumbbell-rear-delt-raise` | 덤벨 리어 델트 레이즈 | a bent-over dumbbell rear delt raise seen from the side, upper body bent far forward with a flat back, both arms raised out to the sides holding two dumbbells | only the small rounded area at the back of each shoulder where the upper arm joins the torso (not the upper back or shoulder blades) |

- 만들며 알게 된 점
  - 같은 Gemini 채팅에서는 직전 그림을 계속 따라 그린다. 자세가 크게 다른 운동은 새 채팅을 열고, 가장 비슷한 완성 그림 하나만 첨부한다. 아놀드 프레스는 숄더 프레스 그림을 기준으로 해야 나왔다.
  - 색만 고칠 때는 같은 채팅에서 "Edit the attached image. Keep everything exactly the same ... change only the orange-red color"로 요청하면 잘 된다.
  - 배경에 옅은 무늬가 생기면 "perfectly clean plain white background with no pattern"을 붙인다.

### 아랫가슴 운동 (2026-12-04 추가)

| ID | 운동 | 넣을 문장 (`{EXERCISE}`) | 강조할 근육 (`{MUSCLES}`) |
|---|---|---|---|
| `decline-dumbbell-press` | 디클라인 덤벨 프레스 | a decline dumbbell press seen from the side, on a bench shaped like a slide going DOWNHILL toward the head: head at the low end near the floor, ankles hooked under rollers at the raised end, two dumbbells pressed straight up | the lower half of the chest, just above the ribs |
| `chest-dips` | 체스트 딥스 | chest dips on parallel bars seen from the side, no bench and no dumbbells, body lowered between the bars, upper body leaning forward about 30 degrees, knees bent and feet off the floor | the lower half of the chest, just above the ribs (not the upper chest) |
| `high-to-low-cable-fly` | 하이 투 로우 케이블 플라이 | a high-to-low cable fly seen from the front, two cable towers with pulleys above head height, cables running diagonally down to the hands, both hands brought together in front of the belly | the lower half of the chest, just above the ribs |

- 디클라인은 첨부한 인클라인 그림을 따라 계속 머리가 높게 나왔다. 새 채팅에서 첨부 없이 "IMPORTANT: this is NOT an incline press. The HEAD must be the LOWEST point"를 맨 앞에 두고, 벤치를 미끄럼틀에 비유하니 맞게 나왔다.
- 아랫가슴은 처음에 가슴 전체나 옆구리가 칠해지기 쉽다. 색만 고칠 때 "the lower half of the chest … the upper chest stays light gray"처럼 칠하지 않을 곳까지 적는다.

### 케이블 타워 운동 (2026-12-04, 기구 사진에서 바꿈)

케이블 타워 사진은 손잡이만 달라 서로 구분이 안 돼서, 케이블 운동도 모두 실루엣으로 바꾼다. 기둥은 `cable-lateral-raise` 그림과 같은 단순한 짙은 회색 기둥으로 그린다.

| ID | 운동 | 넣을 문장 (`{EXERCISE}`) | 강조할 근육 (`{MUSCLES}`) |
|---|---|---|---|
| `face-pull` | 페이스 풀 | a cable face pull seen from the side, standing facing a cable tower with the pulley at face height, pulling a rope attachment toward the face with both hands, elbows raised high and out to the sides at shoulder height, rope ends beside the ears | the back of the shoulder caps (rear deltoids) |
| `cable-curl` | 케이블 컬 | a standing cable curl seen from the side, facing a cable tower with the pulley at the lowest position, elbows tucked at the sides, curling a short straight bar up to the chest with palms facing up | the front of the upper arms (biceps) |
| `cable-pushdown` | 케이블 푸시다운 | a cable triceps pushdown seen from the side, facing a cable tower with the pulley at the highest position, elbows tucked at the sides, pushing a short straight bar down until the arms are straight in front of the thighs | the back of the upper arms (triceps) |
| `cable-crunch` | 케이블 크런치 | a kneeling cable crunch seen from the side, kneeling on a small mat facing a cable tower with the pulley at the highest position, holding a rope beside the head, back rounded and elbows brought down toward the knees | the front of the belly (abs) |
| `cable-crossover` | 케이블 크로스오버 | a cable crossover seen from the front, standing between two cable towers with pulleys at shoulder height, both arms swept forward and hands brought together in front of the chest with elbows slightly bent | the chest muscles |

### 머신·벤치 운동 동작 그림 (2026-12-04 추가)

동작 그림과 기구 사진을 나눠서(`illustration` / `equipmentPhoto`), 기구 사진이 있는 운동에도 실루엣을 더한다. 기구 사진은 그대로 두고, 그림은 `public/images/equipment/<slug>-illust.jpg`로 넣는다.

공통 틀에서 기구 문장만 바꾼다.

```
Flat vector illustration of {EXERCISE}. The person is a simple faceless human silhouette with a smooth bald head, filled solid light gray (#e6e6e6) with a bold orange-red (#ff4d2e) outline and a few thin black lines for the arms and legs, no clothing details, no hair, no facial features. Only {MUSCLES} are filled orange-red (#ff4d2e) to show the target muscles; every other part of the body stays light gray. The machine is drawn simply in flat dark gray (#4a4a4a) with small orange-red accents, keeping only its main shape (seat, pads, handles, frame). The whole figure and machine centered in a landscape 4:3 frame with generous empty space on every side. Perfectly clean plain white background with no pattern, no floor line except a faint flat gray shadow. Clean minimal flat style, no gradients, no textures, no text, no logo.
```

- 첨부: 자세가 가장 비슷한 완성 실루엣 하나를 첨부하고 "Same figure and illustration style as the attached image, but a different exercise and machine."를 앞에 붙인다. 기구 모양이 틀리게 나오면 기구 사진(`<slug>.jpg`)을 두 번째로 첨부하고 "Draw the machine shape like the second image, in the flat style of the first image."를 붙인다.
- 어시스트 풀업/딥스는 2026-12-04에 `assisted-pullup`(풀업, id는 예전 `assisted-pullup-dip`)과 `assisted-dip`(딥스)으로 나눴다. 기구 사진은 둘이 같은 `assisted-pullup-dip.jpg`를 쓴다. `hip-abduction-adduction`은 다리를 벌리는 자세로 그리고 엉덩이 바깥쪽만 칠한다.

| ID | 운동 | 넣을 문장 (`{EXERCISE}`) | 강조할 근육 (`{MUSCLES}`) |
|---|---|---|---|
| `chest-press` | 체스트 프레스 머신 | a seated chest press machine exercise seen from the side, sitting upright with the back against the tall backrest, pressing two handles straight forward at mid-chest height with arms almost fully extended | the chest muscles |
| `pec-deck` | 펙덱 플라이 머신 | a pec deck fly seen from the front, sitting upright against the backrest, forearms pressed against two vertical arm pads, bringing both arms together in front of the chest | the chest muscles |
| `flat-bench-press` | 플랫 벤치프레스 | a flat barbell bench press seen from the side, lying on a flat bench under a rack with feet flat on the floor, pressing a long barbell with weight plates straight up above the chest | the chest muscles |
| `incline-bench-press` | 인클라인 벤치프레스 | an incline barbell bench press seen from the side, lying on a bench with the backrest raised to about 30 degrees under a rack, pressing a long barbell with weight plates straight up above the upper chest | the upper chest muscles |
| `lat-pulldown` | 랫풀다운 머신 | a lat pulldown seen from behind at a three-quarter angle, sitting with the thighs locked under the knee pads, pulling a long wide bar from the overhead cable down to the upper chest, elbows pointing down | the large wing-shaped muscles on the sides of the back (latissimus dorsi) |
| `seated-cable-row` | 시티드 케이블 로우 | a seated cable row seen from the side, sitting on a long low bench with feet on the angled footplate and knees slightly bent, torso upright, pulling a V-handle to the belly with the elbows going back past the torso | the large wing-shaped muscles on the sides of the back (latissimus dorsi) |
| `t-bar-row` | 티바 로우 머신 | a chest-supported T-bar row seen from the side, standing on the rear footplate and leaning forward with the chest on the angled pad, pulling the lever handles up toward the chest with the elbows going back | the large wing-shaped muscles on the sides of the back (latissimus dorsi) |
| `seated-row-machine` | 시티드 로우 머신 | a seated row machine seen from the side, sitting upright with the chest against the vertical chest pad, pulling a pair of handles back toward the torso with the elbows going back | the large wing-shaped muscles on the sides of the back (latissimus dorsi) |
| `assisted-pullup` | 어시스트 풀업 머신 | an assisted pull-up seen from behind at a three-quarter angle, kneeling on the assistance knee pad, gripping the top handles wide, body pulled up with the chin above the hands | the large wing-shaped muscles on the sides of the back (latissimus dorsi) |
| `assisted-dip` | 어시스트 딥스 머신 | an assisted dip seen from the side, kneeling on the assistance knee pad, gripping the middle parallel dip handles, upper body leaning slightly forward, body lowered until the elbows are bent about 90 degrees | the lower half of the chest, just above the ribs (not the upper chest) |
| `back-extension` | 백 익스텐션 벤치 | a 45-degree back extension seen from the side, hips resting on the upper pad, ankles locked under the rollers, body raised in a straight line from head to heels, arms crossed over the chest | the long muscles running along both sides of the spine in the lower back (erector spinae) |
| `shoulder-press` | 숄더 프레스 머신 | a seated machine shoulder press seen from the side, sitting upright against the vertical backrest, pressing two handles overhead with arms almost fully extended | the rounded deltoid caps on top of both shoulders (not the armpits) |
| `lateral-raise` | 레터럴 레이즈 머신 | a lateral raise machine seen from the front, sitting upright, upper arms pressed against the round side pads, both arms raised out to the sides to shoulder height | only the outer side of the shoulder caps (lateral deltoids) |
| `reverse-pec-deck-fly` | 리버스 펙덱 플라이 머신 | a reverse pec deck fly seen from behind at a three-quarter angle, sitting facing the tall chest pad, both arms swept out wide to the sides holding the handles | only the small rounded area at the back of each shoulder (rear deltoids, not the upper back) |
| `smith-machine-squat` | 스미스 머신 스쿼트 | a Smith machine squat seen from the side, standing between the two vertical rails with the fixed barbell across the upper back, squatting down with the thighs parallel to the floor | the front thigh muscles (quadriceps) and the buttocks (glutes) |
| `leg-press` | 레그 프레스 | a 45-degree leg press seen from the side, reclined in the seat with the back flat against the backrest, both feet on the large angled footplate, knees bent at about 90 degrees | the front thigh muscles (quadriceps) and the buttocks (glutes) |
| `leg-extension` | 레그 익스텐션 | a leg extension machine seen from the side, sitting upright with the ankles behind the lower roller pad, both knees straightened so the legs extend forward almost straight | the front thigh muscles (quadriceps) |
| `leg-curl` | 레그 컬 | a lying leg curl seen from the side, lying face down on the angled bench holding the front handles, ankles under the roller pad, both knees bent so the heels curl up toward the buttocks | the back of the thighs (hamstrings) |
| `hack-squat` | 핵 스쿼트 머신 | a hack squat machine seen from the side, back against the 45-degree back pad with shoulders under the shoulder pads, feet on the large footplate, squatting down with the knees bent about 90 degrees | the front thigh muscles (quadriceps) |
| `hip-abduction-adduction` | 힙 어브덕션/어덕션 머신 | a hip abduction machine seen from the front, sitting upright against the backrest, outer thighs against the pads, pushing both knees out wide | only the outer side of the hips (gluteus medius) |
| `hip-thrust-machine` | 힙 쓰러스트 머신 | a hip thrust machine seen from the side, upper back on the low pad, the roller pad across the hips, feet flat on the footplate, hips pushed up until the body is straight from shoulders to knees | the buttocks (glutes) |
| `standing-hip-abduction` | 스탠딩 힙 어브덕션 머신 | a standing hip abduction machine seen from behind at a three-quarter angle, standing on the platform holding the top handles, one straight leg pushed out to the side against the outer pad | the buttock of the working leg (glutes) |
| `preacher-curl` | 프리처 컬 머신 | a preacher curl machine seen from the side, sitting with the upper arms resting on the angled pad, curling the handles up toward the shoulders | the front of the upper arms (biceps) |
| `calf-raise` | 카프 레이즈 머신 | a standing calf raise machine seen from the side, standing under the shoulder pads with the balls of the feet on the edge of the small footplate, legs straight, heels raised high onto tiptoes | the calf muscles on the back of the lower legs |
| `ab-crunch` | 앱도미널 크런치 머신 | an abdominal crunch machine seen from the side, sitting with the ankles under the rollers, holding the handles beside the shoulders under the shoulder pads, upper body curled forward and down | the front of the belly (abs) |
| `captains-chair-leg-raise` | 캡틴스 체어 레그레이즈 | a captain's chair leg raise seen from the side, back against the vertical back pad, forearms on the elbow pads gripping the handles, feet off the floor, knees raised up to hip height | the front of the belly (abs) |

---

## 고쳐 가는 법
- **한 번에 한 칸만 바꾼다.** 예: 기구가 너무 작게 나오면 카메라 칸의 "generous white space"를 "some white space"로만 바꾼다.
- **기구 모양이 틀리면** 기구별 한 줄만 고친다. 실제 헬스장 기구 사진을 한 장 같이 첨부하고 "same machine type as the attached photo"를 덧붙이면 더 정확해진다.
- **글자나 로고가 생기면** 그 부분만 "remove the text and logo"로 고친다.
- **사람이 들어가면** "empty machine, nobody in the frame"를 기구 한 줄 뒤에 덧붙인다.
- **화풍 맞추기:** 마음에 드는 한 장이 나오면 다음 기구를 만들 때 그 이미지를 첨부하고 "same photo style, lighting and background as the attached image"를 앞에 붙인다.

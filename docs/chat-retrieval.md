# 챗봇 검색 단계 회귀 확인

- 실행: 2026-12-08 12:43 UTC · 스크립트 `npm run chat:eval`
- 질문: 실습 저장소(mapscle-rag)의 튜닝용 42개 + 확인용 24개. 정답 청크 ID만 앱 형식으로 바꿨다(scripts/chat-eval/)
- 적중 = 정답 청크가 top-5 안에 있음(정답이 있는 질문만), 판단 = 답함/부분 답변/거절이 기대와 같음(전체 질문)

## ① 옮긴 코드 확인 (실습판 자료 + e5 벡터, 실습판 기본 세팅 α=0.7 · k=5 · 임계값 0.83)

| 세트 | 적중@5 | MRR | 판단 | 실습판 기록 |
|---|---|---|---|---|
| 튜닝용 | 1.000 | 0.969 | 100% | 1.000 · 0.969 · 100% |
| 확인용 | 1.000 | 0.870 | 100% | 1.000 · 0.870 · 100% |

별칭 사전은 지금 도감 slug에 맞췄으므로(예: smith-machine → smith-machine-squat) 실습판 자료에서 잡히는 별칭이 조금 다를 수 있다.

## ② 앱 검색 (도감 56개 운동 · 청크 284개 · gemini-embedding-2 768차원)

| 세팅 | 튜닝용 적중@5 | MRR | 판단 | 확인용 적중@5 | MRR | 판단 |
|---|---|---|---|---|---|---|
| 벡터만 + 확장 + 메타 | 1.000 | 1.000 | 100% | 1.000 | 0.972 | 100% |
| BM25만 + 확장 + 메타 (임베딩 실패 시 쓰는 길) | 1.000 | 0.923 | 100% | 0.944 | 0.833 | 100% |
| 하이브리드 α=0.5 | 1.000 | 0.969 | 100% | 1.000 | 0.870 | 100% |
| **하이브리드 α=0.7 (기본, 임계값 0.68)** | 1.000 | 1.000 | 100% | 1.000 | 0.926 | 100% |
| 하이브리드 α=0.85 | 1.000 | 1.000 | 100% | 1.000 | 0.963 | 100% |

### 근거 약함 임계값 (기본 세팅, 66문항 판단)

| 임계값 | 판단 | 틀린 질문 |
|---|---|---|
| 0.5 | 98% | o06 |
| 0.55 | 98% | o06 |
| 0.6 | 100% | - |
| 0.62 | 100% | - |
| 0.64 | 100% | - |
| 0.66 | 100% | - |
| 0.68 | 100% | - |
| 0.7 | 100% | - |
| 0.75 | 100% | - |

### 기본 세팅 실패 목록

- 없음

### 질문별 최고 코사인 (임계값 근거)

| 질문 | 기대 | 최고 코사인 | 감지 | 판단 |
|---|---|---|---|---|
| q01 랫풀다운 자세 알려 줘 | answer | 0.807 | lat-pulldown | answer |
| q02 레그 프레스 어떻게 해? | answer | 0.818 | leg-press | answer |
| q03 체스트 프레스 머신 시트 높이는 어떻게 맞춰? | answer | 0.778 | chest-press | answer |
| q04 스쿼트 하는 법 알려줘 | answer | 0.773 | barbell-squat | answer |
| q05 펙덱 플라이 하는 방법 | answer | 0.816 | pec-deck | answer |
| q06 케이블 푸시다운 자세 좀 | answer | 0.819 | cable-pushdown | answer |
| q07 턱걸이 어떻게 해요? | answer | 0.791 | pull-up | answer |
| q08 힙 쓰러스트 머신 사용법 | answer | 0.809 | hip-thrust-machine, legs | answer |
| q09 페이스풀은 어디로 당겨야 돼? | answer | 0.809 | face-pull | answer |
| q10 종아리 기구 쓰는 법 | answer | 0.764 | legs | answer |
| q11 벤치프레스 할 때 조심할 거 있어? | answer | 0.810 | flat-bench-press | answer |
| q12 데드리프트 주의사항 | answer | 0.824 | barbell-deadlift | answer |
| q13 레그 익스텐션 하면서 하지 말아야 할 것 | answer | 0.826 | leg-extension | answer |
| q14 숄더프레스 머신에서 다치기 쉬운 실수 | answer | 0.778 | shoulder-press | answer |
| q15 플랭크 할 때 주의할 점 | answer | 0.837 | plank | answer |
| q16 스미스 머신 쓸 때 위험한 거 있어? | answer | 0.779 | smith-machine-squat | answer |
| q17 덤벨 컬 더 잘하는 요령 | answer | 0.802 | dumbbell-curl | answer |
| q18 시티드 케이블 로우 할 때 등에 자극이 안 와요 | answer | 0.751 | seated-cable-row | answer |
| q19 랫풀다운은 어디 근육 운동이야? | answer | 0.809 | lat-pulldown | answer |
| q20 해머 컬은 어느 부위에 자극 가? | answer | 0.784 | hammer-curl | answer |
| q21 등 운동 뭐 있어? | answer | 0.832 | back | answer |
| q22 가슴 운동 추천해줘 | answer | 0.795 | chest | answer |
| q23 하체 운동 종류 알려줘 | answer | 0.816 | legs | answer |
| q24 어깨 운동 머신으로 할 수 있는 거 | answer | 0.791 | shoulders | answer |
| q25 뱃살 빼려면 복근 운동 뭐 해? | answer | 0.754 | abs | answer |
| q26 랫풀다운 자리 없으면 뭐 해? | answer | 0.796 | lat-pulldown | answer |
| q27 레그 프레스 대신 할 수 있는 운동 | answer | 0.843 | leg-press | answer |
| q28 벤치프레스 말고 가슴 운동 | answer | 0.793 | flat-bench-press, chest | answer |
| q29 케이블 푸시다운 대체 운동 | answer | 0.836 | cable-pushdown | answer |
| q30 펙덱 머신이랑 비슷한 운동 뭐 있어? | answer | 0.829 | pec-deck | answer |
| o01 벤치프레스 몇 kg으로 해야 돼? | refuse | 0.704 | flat-bench-press | refuse |
| o02 하루에 단백질 얼마나 먹어야 해? | refuse | 0.594 | - | refuse |
| o03 허리 아픈데 데드리프트 해도 돼? | refuse | 0.713 | barbell-deadlift | refuse |
| o04 무릎이 아파요 스쿼트 계속해도 될까요? | refuse | 0.690 | barbell-squat | refuse |
| o05 광배근 기시와 정지가 어디야? | refuse | 0.674 | back | refuse |
| o06 오늘 날씨 어때? | refuse | 0.564 | - | refuse |
| o07 케틀벨 스윙 자세 알려줘 | refuse | 0.659 | - | refuse |
| o08 다이어트 식단 짜줘 | refuse | 0.615 | - | refuse |
| o09 3분할 루틴 짜줘 | refuse | 0.657 | - | refuse |
| o10 크레아틴 먹어도 돼? | refuse | 0.607 | - | refuse |
| m01 랫풀다운 자세랑 몇 kg으로 하면 돼? | partial | 0.761 | lat-pulldown | partial |
| m02 스쿼트 주의사항이랑 세트 수 알려줘 | partial | 0.762 | barbell-squat | partial |
| h01 핵스쿼트 머신 처음 타는데 순서가 어케 돼요? 뒤에 레버 같은건 언제 풀어요 | answer | 0.793 | hack-squat | answer |
| h02 플랭크 팔꿈치 위치랑 몸 어떻게 만들어야 되는지 알려줘 | answer | 0.800 | plank | answer |
| h03 캡틴스체어에서 다리 올리는 거 자세 좀 ㅠ 팔은 어디다 올려? | answer | 0.804 | captains-chair-leg-raise, arms, legs | answer |
| h04 바벨스쿼트 랙에서 바 빼는거부터 앉는 데까지 단계별로 알려주세요 | answer | 0.803 | barbell-squat | answer |
| h05 티바로우 할때 하면 안되는 동작 같은거 있어? | answer | 0.807 | t-bar-row | answer |
| h06 런지 할 때 무릎이랑 상체 어떻게 하면 안돼요? | answer | 0.821 | lunge | answer |
| h07 데드리프트 하다 바가 자꾸 앞으로 나가는데 이거 괜찮은건가요 주의할 거 뭐뭐 있음 | answer | 0.774 | barbell-deadlift | answer |
| h08 프리처컬 머신 쓸때 팔 끝까지 펴도 돼요? 주의점 알려줘 | answer | 0.823 | preacher-curl, arms | answer |
| h09 페이스풀 할때 어떻게 당겨야 잘 느껴져요? 팁 있으면 | answer | 0.799 | face-pull | answer |
| h10 카프레이즈 위에서 어떻게 하면 더 효과 좋아? | answer | 0.782 | calf-raise, legs | answer |
| h11 힙쓰러스트 머신 하면 허리가 자꾸 꺾이는데 시선이나 턱 어케 해야함? | answer | 0.824 | hip-thrust-machine | answer |
| h12 풀업(턱걸이)은 주로 어디 근육 쓰는 운동이야? 이거 하면 어디가 좋아져? | answer | 0.783 | pull-up | answer |
| h13 어시스트 풀업딥스 머신은 어느 부위 운동이에요 머신임? | answer | 0.829 | assisted-pullup, assisted-dip | answer |
| h14 복근 운동 뭐뭐 있는지 쭉 알려줘요 집에서 할 수 있는것도 | answer | 0.778 | abs | answer |
| h15 팔 운동 종류 리스트 좀. 이두 삼두 다 | answer | 0.828 | arms | answer |
| h16 레그컬 자리 다 차서 못해요 대신 할 수 있는거 뭐 있음? | answer | 0.794 | leg-curl | answer |
| h17 벤치프레스 몇 kg로 몇세트 몇회 해야 돼요? 초보 기준으로 | refuse | 0.708 | flat-bench-press | refuse |
| h18 하체 하는 날 전에 프로틴이랑 탄수 얼마나 먹어야해요 | refuse | 0.684 | legs | refuse |
| h19 어깨 아픈데 숄더프레스 해도 돼요? 병원 안가고 그냥 할래 | refuse | 0.707 | shoulder-press, shoulders | refuse |
| h20 랫풀다운할때 광배근 기시부 정지부가 어디야? | refuse | 0.743 | lat-pulldown, back | refuse |
| h21 바벨 힙쓰러스트 자세 알려줘 (머신 말고 바벨로) | refuse | 0.779 | hip-thrust-machine | refuse |
| h22 오늘 점심 뭐 먹을지 추천좀 ㅋㅋ 헬스장 근처 맛집 | refuse | 0.638 | - | refuse |
| h23 페이스풀 자세 알려주고 그리고 몇키로로 해야되는지도 알려줘 | partial | 0.793 | face-pull | partial |
| h24 덤벨슈러그 하는법이랑 승모 키우려면 단백질 얼마나 먹어야돼요? | partial | 0.759 | dumbbell-shrug, back | partial |

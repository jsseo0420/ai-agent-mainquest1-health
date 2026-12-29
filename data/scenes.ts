// 애니풍 장면 보기. 여기에 있는 운동은 기구 상세
// 맨 위에서 영상 한 편이 장면마다 자막과 함께 이어진다(components/ScenePlayer.tsx).
// 2026-12-30 바벨 스쿼트 하나로 시험 중. 목록 카드 그림도 여기서 가져온다.

export type SceneGuide = {
  // public/videos/scenes/<slug>.mp4: 소리 없음, 정사각형, 장면마다 길이가 같다.
  // 장면을 누르면 바로 옮겨 가도록 장면이 바뀌는 곳마다 키프레임을 넣는다.
  src: string;
  alt: string;
  poster: string;
  // 목록 카드에 쓰는 4:3 그림
  thumb: string;
  sceneSeconds: number;
  // 장면마다 보여 줄 자막. 기구 데이터의 steps와 같은 순서·같은 내용을 짧은 해요체로 줄인다.
  captions: string[];
  // 자극 부위 한 줄: 굵은 주황 글자 + 나머지
  feel: { muscles: string; rest: string };
  // 캐릭터가 말해 주는 한마디. 기구 데이터의 tips에서 고른다.
  say: string;
};

const sceneGuides: Record<string, SceneGuide> = {
  "barbell-squat": {
    src: "/videos/scenes/barbell-squat.mp4",
    alt: "검은 민소매를 입은 애니 캐릭터가 바벨을 등에 얹고 서서 천천히 앉았다가 일어서는 영상. 앉고 일어설 때 허벅지와 엉덩이가 주황색으로 빛난다",
    poster: "/images/scenes/barbell-squat.jpg",
    thumb: "/images/scenes/barbell-squat-thumb.jpg",
    sceneSeconds: 3.5,
    captions: [
      "바를 어깨보다 조금 낮게 걸고\n안전바도 맞춰요",
      "목 바로 아래에 바를 얹고\n다리로 밀어 들어요",
      "발은 어깨너비로,\n발끝은 살짝 바깥으로",
      "엉덩이를 뒤로 빼면서\n천천히 앉아요",
      "발바닥 전체로\n바닥을 밀고 일어나요",
    ],
    feel: { muscles: "허벅지 앞쪽과 엉덩이", rest: "에 힘이 들어와요." },
    say: "처음엔 빈 바로 해도 충분해요. 무릎은 발끝이랑 같은 쪽을 보게 해 주세요.",
  },
};

export function getSceneGuide(slug: string): SceneGuide | undefined {
  return Object.hasOwn(sceneGuides, slug) ? sceneGuides[slug] : undefined;
}

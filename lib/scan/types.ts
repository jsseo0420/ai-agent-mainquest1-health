// 사진으로 기구 찾기 API의 응답 모양 (서버·화면 공용)
export type IdentifyResponse = {
  // 사진에서 보인 기구 (예: "레그 프레스 머신"). 기구가 없으면 빈 문자열
  seen: string;
  // 도감 운동 후보, 비슷한 순서. confidence는 0~1
  candidates: { id: string; confidence: number }[];
};

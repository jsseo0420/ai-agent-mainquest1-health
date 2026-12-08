"use client";

import { useSyncExternalStore } from "react";

// 떠 있는 물어보기 버튼(components/ChatFab)과 챗봇 팝업(components/ChatModal)이 주고받는 작은 신호.
// - 버튼 위치: 팝업을 닫을 때 버튼 쪽으로 빨려 들어가게 하려고, 버튼이 보일 때마다 가운데 좌표를 남긴다.
// - 반짝임: 흡수 애니메이션이 끝나면 버튼 테두리를 따라 빛이 3바퀴 돌게 한다.

type Point = { x: number; y: number };
let origin: Point | null = null;

export function setFabOrigin(rect: DOMRect) {
  origin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

/** 마지막으로 보였던 버튼의 가운데. 없으면 오른쪽 아래 기본 자리 */
export function getFabOrigin(): Point {
  return origin ?? { x: window.innerWidth - 44, y: window.innerHeight - 100 };
}

let glowNonce = 0;
const listeners = new Set<() => void>();

export function requestFabGlow() {
  glowNonce += 1;
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** 반짝임 요청 번호. 바뀌면 버튼이 한 번 반짝인다 */
export function useFabGlow(): number {
  return useSyncExternalStore(subscribe, () => glowNonce, () => 0);
}

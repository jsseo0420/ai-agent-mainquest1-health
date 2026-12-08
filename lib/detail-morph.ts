"use client";

// 기구로 찾기·부위로 찾기에서 기구 카드를 누르면 상세 화면이 그 카드에서 커지며 열리고,
// 상세의 V를 누르면 그 카드로 줄어들며 닫힌다.
//
// 브라우저 View Transitions API를 직접 쓴다: 지금 화면에서 한쪽(카드 또는 상세 <main>)에 이름을 붙여 찍어 두고
// → 화면을 옮긴 뒤 → 새 화면의 짝(상세 <main> 또는 같은 기구 카드)에 같은 이름을 붙이면 브라우저가 크기·위치를 이어 준다.
// React <ViewTransition>은 상세가 미리 받아져 있어야만 짝을 짓고, 뒤로 가기(popstate)는 Next가 전환 없이 그려서
// 애니메이션이 아예 안 되기 때문에 쓰지 않는다.
// 짝이 안 보이거나, 지원하지 않는 브라우저거나, 동작 줄이기 설정이면 애니메이션 없이 그냥 옮겨 간다.
// 짝: 카드 [data-morph-tile=slug](components/EquipmentTile), 상세 [data-morph-detail=slug](app/equipment/[slug]/page.tsx)
// 모양: app/globals.css 의 detail-morph

const NAME = "detail-morph";

function canAnimate() {
  return (
    typeof document.startViewTransition === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** 카드를 누르면: 카드 → 상세 화면으로 커진다 */
export function openDetailFromTile(slug: string, tile: HTMLElement, navigate: () => void) {
  if (!canAnimate()) return navigate();
  morph(tile, navigate, `[data-morph-detail="${CSS.escape(slug)}"]`, "detail-opening");
}

/** 상세의 V를 누르면: 상세 화면 → 열 때 눌렀던 카드로 줄어든다 */
export function closeDetailIntoTile(slug: string, goBack: () => void) {
  const main = document.querySelector<HTMLElement>(`[data-morph-detail="${CSS.escape(slug)}"]`);
  if (!main || !canAnimate()) return goBack();
  morph(main, goBack, `[data-morph-tile="${CSS.escape(slug)}"]`, "detail-closing");
}

function morph(from: HTMLElement, go: () => void, toSelector: string, htmlClass: string) {
  const root = document.documentElement;
  const path = window.location.pathname;
  let to: HTMLElement | null = null;
  from.style.viewTransitionName = NAME;
  root.classList.add(htmlClass);

  const transition = document.startViewTransition(async () => {
    from.style.viewTransitionName = "";
    go();
    to = await waitForVisible(toSelector, path);
    if (to) to.style.viewTransitionName = NAME;
  });
  transition.finished.finally(() => {
    from.style.viewTransitionName = "";
    if (to) to.style.viewTransitionName = "";
    root.classList.remove(htmlClass);
  });
}

// 주소가 바뀌고 짝이 보일 때까지 기다린다(최대 1초). 그동안 화면은 누르기 직전 모습으로 멈춰 있다.
async function waitForVisible(selector: string, from: string): Promise<HTMLElement | null> {
  for (let i = 0; i < 50; i++) {
    if (window.location.pathname !== from) {
      const found = [...document.querySelectorAll<HTMLElement>(selector)].find((el) => el.checkVisibility());
      if (found) return found;
    }
    await new Promise((r) => setTimeout(r, 20));
  }
  return null;
}

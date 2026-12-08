"use client";

// 기구로 찾기·부위로 찾기에서 기구 카드를 누르면 기구 상세 화면 전체가 그 카드 자리에서 커지며 열리고,
// 상세의 V를 누르면 상세 화면 전체가 그 카드 자리로 줄어들며 닫힌다.
//
// 브라우저 View Transitions API로 화면 전체(root)를 찍어 두고, 새 화면(열 때)·옛 화면(닫을 때)을
// 카드 크기의 둥근 사각형으로 잘라 보여 주다가 화면 전체로 넓힌다(또는 반대로 좁힌다). 카드 위치는 --morph-* 변수로 넘긴다.
// 헤더·하단 메뉴·기록 추가 막대까지 한 덩어리로 움직이므로 일부만 늦게 뜨지 않는다.
// React <ViewTransition>은 뒤로 가기(Next가 popstate에서 전환 없이 그림)에서 동작하지 않아서 쓰지 않는다.
// 카드나 상세를 못 찾거나, 지원하지 않는 브라우저거나, 동작 줄이기 설정이면 애니메이션 없이 그냥 옮겨 간다.
// 카드 [data-morph-tile=slug](components/EquipmentTile), 상세 [data-morph-detail=slug](app/equipment/[slug]/page.tsx)
// 모양: app/globals.css 의 detail-opening / detail-closing

function canAnimate() {
  return (
    typeof document.startViewTransition === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** 카드를 누르면: 상세 화면이 카드 자리에서 커진다 */
export function openDetailFromTile(slug: string, tile: HTMLElement, navigate: () => void) {
  if (!canAnimate()) return navigate();
  setCardRect(tile.getBoundingClientRect());
  run("detail-opening", navigate, `[data-morph-detail="${CSS.escape(slug)}"]`, async (main) => {
    // 첫 사진·영상이 준비될 때까지 아주 잠깐 기다려 빈 칸으로 커지지 않게 한다.
    await firstMediaReady(main);
  });
}

/** 상세의 V를 누르면: 상세 화면이 열 때 눌렀던 카드 자리로 줄어든다 */
export function closeDetailIntoTile(slug: string, goBack: () => void) {
  if (!document.querySelector(`[data-morph-detail="${CSS.escape(slug)}"]`) || !canAnimate()) return goBack();
  run("detail-closing", goBack, `[data-morph-tile="${CSS.escape(slug)}"]`, async (tile) => {
    // 돌아간 목록은 스크롤 위치가 되돌려진 뒤라 카드가 원래 자리에 있다.
    setCardRect(tile.getBoundingClientRect());
  });
}

function run(htmlClass: string, go: () => void, targetSelector: string, onTarget: (el: HTMLElement) => Promise<void>) {
  const root = document.documentElement;
  const from = window.location.pathname;
  root.classList.add(htmlClass);
  const transition = document.startViewTransition(async () => {
    go();
    const target = await waitForVisible(targetSelector, from);
    // 짝을 못 찾으면 이상한 자리에서 움직이지 않도록 애니메이션을 건너뛴다.
    if (target) await onTarget(target);
    else transition.skipTransition();
  });
  transition.finished.finally(() => root.classList.remove(htmlClass));
}

function setCardRect(r: DOMRect) {
  const s = document.documentElement.style;
  s.setProperty("--morph-top", `${r.top}px`);
  s.setProperty("--morph-right", `${window.innerWidth - r.right}px`);
  s.setProperty("--morph-bottom", `${window.innerHeight - r.bottom}px`);
  s.setProperty("--morph-left", `${r.left}px`);
}

// 주소가 바뀌고 대상이 보일 때까지 기다린다(최대 1초). 그동안 화면은 누르기 직전 모습으로 멈춰 있다.
async function waitForVisible(selector: string, from: string): Promise<HTMLElement | null> {
  for (let i = 0; i < 50; i++) {
    if (window.location.pathname !== from) {
      const found = [...document.querySelectorAll<HTMLElement>(selector)].find((el) => el.checkVisibility());
      if (found) return found;
    }
    await sleep(20);
  }
  return null;
}

// 상세 맨 위 사진·영상의 첫 장면이 준비될 때까지(최대 0.25초).
function firstMediaReady(main: HTMLElement) {
  const media = main.querySelector<HTMLImageElement | HTMLVideoElement>("img, video");
  let ready: Promise<unknown> = Promise.resolve();
  if (media instanceof HTMLImageElement && !media.complete) ready = media.decode().catch(() => {});
  else if (media instanceof HTMLVideoElement && media.readyState < 2)
    ready = new Promise((r) => media.addEventListener("loadeddata", r, { once: true }));
  return Promise.race([ready, sleep(250)]);
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

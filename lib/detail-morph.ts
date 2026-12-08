"use client";

// 기구로 찾기·부위로 찾기에서 기구 카드를 누르면 기구 상세 화면이 그 카드 자리에서 커지며 열리고,
// 상세의 V를 누르면 상세 화면 전체가 그 카드 자리로 줄어들며 닫힌다.
//
// 열 때: 화면을 찍어 두는 View Transitions를 쓰지 않는다. iOS Safari가 상세를 받아 오는 동안 찍어 둔 화면을
// 어긋나게(홈은 맨 위, 팝업은 아래로 밀린 채) 보여 줘서 홈이 잠깐 보였다. 대신 카드 모양의 흰 판(위쪽은 헤더 색)을
// 우리가 직접 카드 자리에서 화면 전체로 키우고(0.4초), 다 덮은 뒤 그 밑에서 상세로 옮겨 가고,
// 상세와 첫 사진이 준비되면 판을 살짝 흐리며 걷어 낸다. 상세는 누르는 순간부터 미리 받아 둔다.
// 닫을 때: 팝업이 숨겨진 채 남아 있어 기다릴 게 없으므로 View Transitions로 상세 화면 전체를 카드 자리로 줄인다.
// 지원하지 않는 브라우저거나 동작 줄이기 설정이면 애니메이션 없이 그냥 옮겨 간다.
// 카드 [data-morph-tile=slug](components/EquipmentTile), 상세 [data-morph-detail=slug](app/equipment/[slug]/page.tsx)
// 닫기 모양: app/globals.css 의 detail-closing

const GROW_MS = 400;
const FADE_MS = 180;

function reduceMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function canAnimate() {
  return typeof document.startViewTransition === "function" && !reduceMotion();
}

/** 카드를 누르면: 카드 자리에서 판이 커져 화면을 덮고, 그 밑에서 상세로 옮긴 뒤 판을 걷어 낸다 */
export function openDetailFromTile(
  slug: string,
  tile: HTMLElement,
  { prefetch, navigate }: { prefetch: () => void; navigate: () => void },
) {
  if (reduceMotion() || typeof tile.animate !== "function") return navigate();
  prefetch();

  const r = tile.getBoundingClientRect();
  const from = `inset(${r.top}px ${window.innerWidth - r.right}px ${window.innerHeight - r.bottom}px ${r.left}px round 1rem)`;
  const sheet = document.createElement("div");
  sheet.setAttribute("aria-hidden", "true");
  // 상세 맨 위 검정 헤더(56px) 아래는 흰 화면. 애니메이션 중 누르는 것은 막는다.
  sheet.style.cssText =
    "position:fixed;inset:0;z-index:100;pointer-events:auto;" +
    "background:linear-gradient(var(--color-night) 0 56px, #fff 56px);" +
    `clip-path:${from};`;
  document.body.appendChild(sheet);

  const grow = sheet.animate(
    [
      { clipPath: from, opacity: 0.4 },
      { opacity: 1, offset: 0.3 },
      { clipPath: "inset(0px 0px 0px 0px round 0px)", opacity: 1 },
    ],
    { duration: GROW_MS, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "forwards" },
  );

  const path = window.location.pathname;
  grow.finished
    .catch(() => {})
    .then(async () => {
      navigate();
      const main = await waitForVisible(`[data-morph-detail="${CSS.escape(slug)}"]`, path, 3000);
      if (main) await firstMediaReady(main);
      const fade = sheet.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE_MS, easing: "ease-out", fill: "forwards" });
      await fade.finished.catch(() => {});
    })
    .finally(() => sheet.remove());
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

// 주소가 바뀌고 대상이 보일 때까지 기다린다(기본 최대 1초).
async function waitForVisible(selector: string, from: string, maxMs = 1000): Promise<HTMLElement | null> {
  for (let i = 0; i < maxMs / 20; i++) {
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

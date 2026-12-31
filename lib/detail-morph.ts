"use client";

// 기구로 찾기·부위로 찾기에서 기구 카드를 누르면 기구 상세 화면이 그 카드 자리에서 커지며 열린다.
// 닫을 때(V)는 애니메이션 없이 바로 돌아간다(components/BackLink). 화면을 복사해 줄이는 방식은 1~2초씩 걸려서 뺐다.
//
// 화면을 찍어 두는 View Transitions를 쓰지 않는다. iOS Safari가 찍어 둔 화면을 어긋나게 보여 줘서
// 깜빡였다. 대신 실제 화면 위에 우리가 그린 판을 움직인다.
// 카드 모양의 판을 카드 자리에서 화면 전체로 키우고(0.4초), 다 덮은 뒤 그 밑에서 상세로 옮겨 가고,
//   상세와 첫 사진이 준비되면 판을 살짝 흐리며 걷어 낸다. 상세는 누르는 순간부터 미리 받아 둔다.
// 동작 줄이기 설정이면 애니메이션 없이 그냥 옮겨 간다.
// 상세 [data-morph-detail=slug](app/equipment/[slug]/page.tsx)

const GROW_MS = 400;
const FADE_MS = 180;

function reduceMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** 카드를 누르면: 카드 자리에서 판이 커져 화면을 덮고, 그 밑에서 상세로 옮긴 뒤 판을 걷어 낸다 */
export function openDetailFromTile(
  slug: string,
  tile: HTMLElement,
  { prefetch, navigate }: { prefetch: () => void; navigate: () => void },
) {
  if (reduceMotion() || typeof tile.animate !== "function") return navigate();
  prefetch();

  const from = cardClip(tile.getBoundingClientRect());
  const sheet = document.createElement("div");
  sheet.setAttribute("aria-hidden", "true");
  // 상세 맨 위 검정 헤더(56px) 아래는 화면 바탕색(paper). 애니메이션 중 누르는 것은 막는다.
  sheet.style.cssText =
    "position:fixed;inset:0;z-index:100;pointer-events:auto;" +
    `background:linear-gradient(var(--color-night) 0 56px, var(--color-paper) 56px);` +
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

function cardClip(r: DOMRect) {
  return `inset(${r.top}px ${window.innerWidth - r.right}px ${window.innerHeight - r.bottom}px ${r.left}px round 1rem)`;
}

// 주소가 바뀌고 대상이 보일 때까지 기다린다(최대 maxMs).
async function waitForVisible(selector: string, from: string, maxMs: number): Promise<HTMLElement | null> {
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

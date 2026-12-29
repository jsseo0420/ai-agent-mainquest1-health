"use client";

// 기구로 찾기·부위로 찾기에서 기구 카드를 누르면 기구 상세 화면이 그 카드 자리에서 커지며 열리고,
// 상세의 V를 누르면 상세 화면 전체가 그 카드 자리로 줄어들며 닫힌다.
//
// 둘 다 화면을 찍어 두는 View Transitions를 쓰지 않는다. iOS Safari가 찍어 둔 화면을 어긋나게 보여 줘서
// (홈이 잠깐 보이거나, 내려 둔 상세가 밀려 검은 띠가 생기거나) 깜빡였고, 찍는 동안 팝업 스크롤 복원이 늦어져
// 목록이 맨 위에 떴다가 튀었다. 대신 실제 화면 위에 우리가 그린 덮개를 움직인다.
// 열 때: 카드 모양의 판을 카드 자리에서 화면 전체로 키우고(0.4초), 다 덮은 뒤 그 밑에서 상세로 옮겨 가고,
//   상세와 첫 사진이 준비되면 판을 살짝 흐리며 걷어 낸다. 상세는 누르는 순간부터 미리 받아 둔다.
// 닫을 때: 지금 상세 화면을 그대로 복사한 덮개를 씌우고, 그 밑에서 뒤로 가 목록 스크롤이 되돌려지면
//   덮개를 그 카드 자리로 줄이며 흐리게 없앤다(0.34초).
// 동작 줄이기 설정이면 애니메이션 없이 그냥 옮겨 간다.
// 카드 [data-morph-tile=slug](components/EquipmentTile), 상세 [data-morph-detail=slug](app/equipment/[slug]/page.tsx)

const GROW_MS = 400;
const FADE_MS = 180;
const SHRINK_MS = 340;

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

/** 상세의 V를 누르면: 상세 화면 복사본으로 덮고, 뒤로 간 뒤 그 복사본을 열 때 눌렀던 카드 자리로 줄인다 */
export function closeDetailIntoTile(slug: string, goBack: () => void) {
  const main = document.querySelector<HTMLElement>(`[data-morph-detail="${CSS.escape(slug)}"]`);
  if (!main || reduceMotion() || typeof main.animate !== "function") return goBack();

  const cover = copyOfScreen(main);
  const path = window.location.pathname;
  goBack();

  (async () => {
    // 돌아간 목록은 스크롤 위치가 되돌려진 뒤라 카드가 원래 자리에 있다.
    const tile = await waitForVisible(`[data-morph-tile="${CSS.escape(slug)}"]`, path);
    const to = tile ? cardClip(tile.getBoundingClientRect()) : "inset(50% 50% 50% 50% round 1rem)";
    const shrink = cover.animate(
      [
        { clipPath: "inset(0px 0px 0px 0px round 0px)", opacity: 1 },
        { opacity: 1, offset: 0.7 },
        { clipPath: to, opacity: 0 },
      ],
      { duration: SHRINK_MS, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" },
    );
    await shrink.finished.catch(() => {});
  })().finally(() => cover.remove());
}

// 지금 보이는 상세 화면(<main>)을 그대로 복사해 화면에 고정한 덮개를 만든다.
// 헤더·탭처럼 붙어 있던(sticky) 줄은 지금 보이는 자리에, 영상은 지금 장면을 사진으로 바꿔 넣는다.
// 하단 메뉴처럼 <main> 밖에 떠 있는 것은 [data-morph-keep]을 달아 두면 함께 복사한다.
function copyOfScreen(main: HTMLElement) {
  const cover = document.createElement("div");
  cover.setAttribute("aria-hidden", "true");
  cover.inert = true;
  cover.style.cssText = `position:fixed;inset:0;z-index:100;overflow:hidden;background:var(--color-paper);pointer-events:auto;`;
  // 레이아웃의 본문 칸(app/layout.tsx)과 같은 폭·여백으로 놓고, 내려 본 만큼 위로 올린다.
  const column = document.createElement("div");
  column.className = "mx-auto max-w-xl px-4";
  column.style.cssText = `position:absolute;left:0;right:0;top:${-window.scrollY}px;`;
  const copy = main.cloneNode(true) as HTMLElement;
  column.appendChild(copy);
  cover.appendChild(column);
  // <main> 밖에 떠 있는 하단 메뉴·물어보기 버튼도 함께 복사해야 아래쪽이 비어 보이지 않는다.
  for (const el of document.querySelectorAll<HTMLElement>("[data-morph-keep]")) {
    if (el.checkVisibility()) cover.appendChild(el.cloneNode(true));
  }
  // 자리를 재려면 잠깐 화면에 붙여야 한다. 원본과 똑같이 생겨서 눈에 띄지 않는다.
  document.body.appendChild(cover);

  const real = [...main.querySelectorAll<HTMLElement>("*")];
  const copied = [...copy.querySelectorAll<HTMLElement>("*")];
  real.forEach((el, i) => {
    const twin = copied[i];
    if (!twin) return;
    if (getComputedStyle(el).position === "sticky") {
      twin.style.position = "relative";
      twin.style.top = "0px";
      const shift = el.getBoundingClientRect().top - twin.getBoundingClientRect().top;
      twin.style.top = `${shift}px`;
    }
    if (el instanceof HTMLVideoElement) {
      const frame = videoFrame(el);
      if (frame) {
        const img = document.createElement("img");
        img.src = frame;
        img.alt = "";
        img.className = el.className;
        twin.replaceWith(img);
      }
    }
  });
  return cover;
}

// 재생 중인 영상의 지금 장면. 아직 장면이 없으면 null(복사본은 포스터를 보여 준다).
function videoFrame(video: HTMLVideoElement) {
  if (video.readyState < 2 || !video.videoWidth) return null;
  try {
    const scale = Math.min(1, 720 / video.videoWidth);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } catch {
    return null;
  }
}

function cardClip(r: DOMRect) {
  return `inset(${r.top}px ${window.innerWidth - r.right}px ${window.innerHeight - r.bottom}px ${r.left}px round 1rem)`;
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

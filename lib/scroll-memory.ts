"use client";

import { useLayoutEffect, type RefObject } from "react";

// 기구로 찾기·부위로 찾기에서 내려 본 위치를 기억했다가, 상세 화면에서 뒤로 돌아오면 그대로 되돌린다.
//
// 상세로 가도 Next는 팝업을 지우지 않고 숨겨 둔다(display: none). 숨겨진 스크롤 영역은 위치를 잃어서
// 다시 보일 때 맨 위로 올라가 있다. 그래서 스크롤할 때마다 주소(pathname)별로 sessionStorage에 적어 두고,
// 뒤로·앞으로 가기(popstate)로 그 주소에 돌아왔을 때만 꺼내 쓴다. 홈에서 새로 열면 맨 위에서 시작한다.
// 사용자 데이터가 아니라 화면 상태라서 lib/storage가 아니라 여기에 둔다.

const PREFIX = "mapscle:scroll:";

// 마지막 뒤로·앞으로 가기로 도착한 주소. 링크를 누르면 지운다(새로 들어간 것이므로).
let returnedTo: string | null = null;
// 훅이 이미 처리한 popstate 이벤트
let handled: Event | undefined;

if (typeof window !== "undefined") {
  window.addEventListener("popstate", (e) => {
    // 같은 popstate로 이미 되돌렸으면 다시 적지 않는다(나중에 새로 열 때 잘못 되돌리지 않게).
    returnedTo = handled === e ? null : window.location.pathname;
  });
  // '<' 버튼도 클릭이지만 router.back()의 popstate가 클릭 뒤에 오므로 그대로 남는다.
  document.addEventListener("click", () => (returnedTo = null), true);
}

function read(key: string) {
  try {
    const v = Number(sessionStorage.getItem(PREFIX + key));
    return Number.isFinite(v) && v > 0 ? v : 0;
  } catch {
    return 0;
  }
}

function write(key: string, top: number) {
  try {
    sessionStorage.setItem(PREFIX + key, String(Math.round(top)));
  } catch {
    // 저장이 막힌 브라우저(사생활 보호 모드 등)에서는 기억하지 않는다.
  }
}

// 팝업 스크롤 영역(ref)이 보일 때마다(처음 열 때, 숨겨졌다 다시 보일 때) 실행된다.
// 돌아온 것이면 저장해 둔 위치로, 아니면 맨 위로 둔다.
// 주소로 바로 들어온 /equipment·/muscles 같은 페이지는 브라우저가 창 스크롤을 알아서 되돌려 주므로 쓰지 않는다.
export function useScrollMemory(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const key = window.location.pathname;

    let raf = 0;
    // Next는 자기 popstate 처리 안에서 바로 다시 그려서 위 리스너보다 이 코드가 먼저 돈다.
    // 그때는 지금 처리 중인 이벤트가 popstate인지로 판단한다.
    if (returnedTo === key || window.event?.type === "popstate") {
      returnedTo = null;
      handled = window.event;
      const target = read(key);
      // 목록이 아직 덜 그려져 끝까지 못 내려가면 몇 프레임 더 시도한다.
      let tries = 0;
      const apply = () => {
        el.scrollTo({ top: target });
        if (Math.abs(el.scrollTop - target) > 1 && ++tries < 30) raf = requestAnimationFrame(apply);
      };
      apply();
    } else {
      // 홈에서 새로 열면 맨 위에서 시작한다. Next가 예전 팝업을 숨겨 뒀다 다시 쓰기도 해서 직접 올린다.
      el.scrollTo({ top: 0 });
      write(key, 0);
    }

    // 스크롤할 때마다 적고, 혹시 scroll 이벤트를 놓쳤어도 상세로 가는 탭 순간에 한 번 더 적는다.
    const save = () => write(key, el.scrollTop);
    el.addEventListener("scroll", save, { passive: true });
    el.addEventListener("click", save, true);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", save);
      el.removeEventListener("click", save, true);
    };
  }, [ref]);
}

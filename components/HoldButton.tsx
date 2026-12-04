"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  onComplete: () => void;
  // 다 채우는 데 걸리는 시간 (ms)
  duration?: number;
  idleLabel: string;
  holdingLabel: string;
  doneLabel: string;
  hint: string;
};

const DRAIN_MS = 400;

// 꾹 누르고 있으면 게이지가 왼쪽부터 차오르고, 다 차면 onComplete를 부르는 버튼.
// 중간에 손을 떼거나 손가락이 버튼 밖으로 나가면 게이지가 빠르게 줄어든다.
// 키보드는 Space/Enter를 누르고 있는 동안 찬다.
export default function HoldButton({ onComplete, duration = 1200, idleLabel, holdingLabel, doneLabel, hint }: Props) {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const [done, setDone] = useState(false);
  const state = useRef({ holding: false, progress: 0, last: 0, raf: 0, done: false });
  const completeRef = useRef(onComplete);

  useEffect(() => {
    completeRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const s = state.current;
    return () => cancelAnimationFrame(s.raf);
  }, []);

  function tick(now: number) {
    const s = state.current;
    const dt = now - s.last;
    s.last = now;
    s.progress = s.holding ? Math.min(1, s.progress + dt / duration) : Math.max(0, s.progress - dt / DRAIN_MS);
    setProgress(s.progress);

    if (s.progress >= 1) {
      s.done = true;
      s.holding = false;
      setDone(true);
      setHolding(false);
      navigator.vibrate?.(30);
      window.setTimeout(() => completeRef.current(), 200);
      return;
    }
    if (s.holding || s.progress > 0) s.raf = requestAnimationFrame(tick);
    else s.raf = 0;
  }

  function run() {
    const s = state.current;
    if (s.raf) return;
    s.last = performance.now();
    s.raf = requestAnimationFrame(tick);
  }

  function start() {
    const s = state.current;
    if (s.done) return;
    s.holding = true;
    setHolding(true);
    run();
  }

  function stop() {
    const s = state.current;
    if (s.done || !s.holding) return;
    s.holding = false;
    setHolding(false);
    run();
  }

  const label = done ? doneLabel : holding ? holdingLabel : idleLabel;

  return (
    <div>
      <button
        type="button"
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          // 터치는 누른 요소에 포인터가 묶여 버튼 밖으로 나가도 leave가 오지 않으므로 풀어 둔다.
          if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
          start();
        }}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        onKeyDown={(e) => {
          if ((e.key === " " || e.key === "Enter") && !e.repeat) {
            e.preventDefault();
            start();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === " " || e.key === "Enter") stop();
        }}
        onBlur={stop}
        // 길게 누를 때 뜨는 메뉴·글자 선택·확대를 막는다 (특히 iOS Safari)
        onContextMenu={(e) => e.preventDefault()}
        style={{ WebkitTouchCallout: "none" }}
        className={`relative flex h-16 w-full touch-none select-none items-center justify-center overflow-hidden rounded-full bg-white text-lg font-black italic text-on-accent transition-transform duration-150 ${
          holding ? "scale-[0.98]" : ""
        }`}
      >
        <span
          aria-hidden
          // 흰 버튼 위로 주황 게이지가 찬다. 글자는 두 색 위 모두 검정이라 읽기 쉽다.
          className="absolute inset-y-0 left-0 bg-accent"
          style={{ width: `${progress * 100}%` }}
        />
        <span className="relative flex flex-col items-center leading-tight">
          {label}
          {!done && <span className="text-xs font-bold not-italic text-on-accent/65">{hint}</span>}
        </span>
      </button>
    </div>
  );
}

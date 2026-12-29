"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { SceneGuide } from "@/data/scenes";

// 애니를 보듯 운동 자세를 보는 화면. 영상 한 편이 장면마다 자막과 함께 이어지고, 끝나면 처음부터 다시 나온다.
// - 오른쪽을 누르면 다음 장면, 왼쪽을 누르면 이전 장면. 위쪽 막대가 지금 어느 장면인지 알려 준다.
// - 자막과 막대는 영상의 재생 시각에서 계산해서 화면과 어긋나지 않는다.
// - 화면에서 벗어나면 멈춘다. "동작 줄이기"가 켜져 있으면 저절로 재생하지 않고, 누를 때마다 장면 그림만 바뀐다.

function subscribeReduced(onChange: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
const readReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 멈춘 채 장면을 넘길 때 보여 줄 순간(장면이 시작되고 몇 초 뒤). 앉는 장면이면 다 앉은 모습이 나온다.
const STILL_AT = 2;

export default function ScenePlayer({ guide }: { guide: SceneGuide }) {
  const { captions, sceneSeconds } = guide;
  const video = useRef<HTMLVideoElement>(null);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const reduced = useSyncExternalStore(subscribeReduced, readReduced, () => false);
  const [choice, setChoice] = useState<"play" | "pause" | null>(null);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  const [scene, setScene] = useState(0);
  const wantPlay = choice === "play" || (choice === null && !reduced);
  const playing = wantPlay && visible && !failed;

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (!playing) {
      el.pause();
      return;
    }
    el.play().catch((e: Error) => {
      // 화면을 옮기는 중에 끊긴 재생(AbortError)은 사용자가 멈춘 것이 아니다
      if (e.name !== "AbortError") setChoice("pause");
    });
    let frame = 0;
    const tick = () => {
      if (!el.seeking) {
        const at = el.currentTime / sceneSeconds;
        const now = Math.min(captions.length - 1, Math.floor(at));
        setScene(now);
        fill(now, at - now);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, sceneSeconds, captions.length]);

  function fill(now: number, part: number) {
    bars.current.forEach((bar, i) => {
      if (bar) bar.style.transform = `scaleX(${i < now ? 1 : i === now ? Math.min(1, part) : 0})`;
    });
  }

  function go(step: number) {
    const next = (scene + step + captions.length) % captions.length;
    setScene(next);
    fill(next, wantPlay ? 0 : 1);
    // 장면 경계에 딱 맞추면 앞 장면의 마지막 그림이 스칠 수 있어 아주 조금 뒤로 간다
    if (video.current) video.current.currentTime = next * sceneSeconds + (wantPlay ? 0.02 : STILL_AT);
  }

  return (
    <div className="relative aspect-square w-full overflow-hidden bg-night">
      <video
        ref={video}
        muted
        loop
        playsInline
        preload="auto"
        poster={guide.poster}
        aria-label={guide.alt}
        onError={() => setFailed(true)}
        src={guide.src}
        className="h-full w-full object-cover"
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-linear-to-t from-night via-transparent via-45% to-night/50" />

      <div aria-hidden className="absolute inset-x-4 top-2 flex gap-1">
        {captions.map((_, i) => (
          <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
            <span
              ref={(el) => {
                bars.current[i] = el;
              }}
              style={{ transform: "scaleX(0)" }}
              className="block h-full origin-left rounded-full bg-accent"
            />
          </span>
        ))}
      </div>

      <button
        type="button"
        onClick={() => go(-1)}
        aria-label="이전 장면"
        className="absolute inset-y-0 left-0 w-1/2 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent"
      />
      <button
        type="button"
        onClick={() => go(1)}
        aria-label="다음 장면"
        className="absolute inset-y-0 right-0 w-1/2 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent"
      />

      {/* 자막: 그림 위에서도 잘 읽히게 검은 외곽선을 두른다 */}
      <p className="scene-caption pointer-events-none absolute inset-x-4 bottom-4 whitespace-pre-line break-keep text-center text-xl font-extrabold leading-snug text-white">
        {captions[scene]}
      </p>

      {!failed && (
        <button
          type="button"
          onClick={() => setChoice(wantPlay ? "pause" : "play")}
          aria-label={wantPlay ? "영상 멈추기" : "영상 재생"}
          className="absolute right-2 top-4 flex h-11 w-11 items-center justify-center text-white focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-night/70">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
              {wantPlay ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="M8 5v14l12-7z" />}
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}

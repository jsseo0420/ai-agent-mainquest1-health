"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Video } from "@/data/equipment";

// 기구 상세 맨 위의 동작 영상. 소리 없이 반복 재생한다.
// - 화면에 보일 때만 재생하고, 스크롤로 벗어나면 멈춰서 배터리를 아낀다.
// - 휴대폰의 "동작 줄이기"가 켜져 있으면 저절로 재생하지 않고, 재생 버튼을 누를 때만 움직인다.
// - 움직이는 화면은 언제든 멈출 수 있어야 하므로(접근성) 오른쪽 아래에 멈춤/재생 버튼을 둔다.
// - playsInline: iPhone에서 전체 화면으로 튀지 않고 이 자리에서 재생한다.

function subscribeReduced(onChange: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
const readReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function EquipmentVideo({ video, fallbackPoster }: { video: Video; fallbackPoster?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useSyncExternalStore(subscribeReduced, readReduced, () => false);
  // 사용자가 직접 멈추거나 재생한 상태. null이면 아직 건드리지 않음(동작 줄이기면 멈춤, 아니면 재생)
  const [choice, setChoice] = useState<"play" | "pause" | null>(null);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  const wantPlay = choice === "play" || (choice === null && !reduced);
  const playing = wantPlay && visible && !failed;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (playing) el.play().catch(() => setChoice("pause"));
    else el.pause();
  }, [playing]);

  return (
    <div className="relative h-full w-full bg-paper">
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="metadata"
        poster={video.poster ?? fallbackPoster}
        aria-label={video.alt}
        onError={() => setFailed(true)}
        className="art-on-dark h-full w-full object-contain"
      >
        <source src={video.src} type="video/mp4" />
      </video>
      {!failed && (
        <button
          type="button"
          onClick={() => setChoice(wantPlay ? "pause" : "play")}
          aria-label={wantPlay ? "영상 멈추기" : "영상 재생"}
          className="absolute bottom-1 right-1 flex h-11 w-11 items-center justify-center"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-night/70 text-white">
            {wantPlay ? (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4" fill="currentColor" aria-hidden>
                <path d="M7 5v14l12-7z" />
              </svg>
            )}
          </span>
        </button>
      )}
    </div>
  );
}

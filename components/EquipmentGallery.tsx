"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Equipment } from "@/data/equipment";
import EquipmentImage from "./EquipmentImage";
import EquipmentVideo from "./EquipmentVideo";

const slideNames = { video: "동작 영상", illustration: "동작 그림", photo: "기구 사진" } as const;

type Slide =
  | { kind: "video"; video: NonNullable<Equipment["video"]> }
  | { kind: "illustration" | "photo"; photo: NonNullable<Equipment["equipmentPhoto"]> };

// 기구 상세 맨 위. 첫 장은 동작 영상(없으면 동작 그림을 대신), 옆으로 넘기면 기구 사진이 나온다.
// 한 장만 있으면 넘기기 없이 그 장만, 아무것도 없으면 인체 그림을 보여준다.
export default function EquipmentGallery({
  equipment,
  className = "",
}: {
  equipment: Equipment;
  className?: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const slides: Slide[] = [];
  if (equipment.video) slides.push({ kind: "video", video: equipment.video });
  else if (equipment.illustration) slides.push({ kind: "illustration", photo: equipment.illustration });
  if (equipment.equipmentPhoto) slides.push({ kind: "photo", photo: equipment.equipmentPhoto });

  function content(s: Slide, i: number) {
    if (s.kind === "video") return <EquipmentVideo video={s.video} fallbackPoster={equipment.illustration?.src} />;
    return (
      <Image
        src={s.photo.src}
        alt={s.photo.alt}
        fill
        sizes="(max-width: 640px) 100vw, 640px"
        priority={i === 0}
        className={`object-contain ${s.kind === "illustration" ? "art-on-dark" : ""}`}
      />
    );
  }

  if (slides.length === 0) {
    return <EquipmentImage equipment={equipment} className={className} priority />;
  }
  if (slides.length === 1) {
    return <div className={`relative overflow-hidden bg-paper ${className}`}>{content(slides[0], 0)}</div>;
  }

  function go(i: number) {
    const el = scroller.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  }

  return (
    <div>
      <div className={`relative overflow-hidden bg-paper ${className}`}>
        <div
          ref={scroller}
          onScroll={(e) => {
            const el = e.currentTarget;
            setIndex(Math.round(el.scrollLeft / el.clientWidth));
          }}
          className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {slides.map((s, i) => (
            <div
              key={s.kind}
              role="group"
              aria-roledescription="slide"
              aria-label={`${slideNames[s.kind]} (${i + 1}/${slides.length})`}
              className="relative h-full w-full shrink-0 snap-center"
            >
              {content(s, i)}
            </div>
          ))}
        </div>

        {/* 점 하나가 한 장. 누르기 쉽게 버튼은 44px로 크게 두고 점만 작게 그린다 */}
        <div className="absolute inset-x-0 bottom-0 flex justify-center">
          {slides.map((s, i) => (
            <button
              key={s.kind}
              type="button"
              onClick={() => go(i)}
              aria-label={`${slideNames[s.kind]} 보기`}
              aria-current={i === index}
              className="flex h-11 w-8 items-center justify-center"
            >
              <span
                className={`h-2 rounded-full transition-all ${i === index ? "w-5 bg-accent" : "w-2 bg-line"}`}
              />
            </button>
          ))}
        </div>
      </div>

      <p className="mt-2 text-xs text-night-sub" aria-live="polite">
        {slides[index]?.kind === "photo"
          ? "헬스장에서 이렇게 생긴 기구를 찾으세요."
          : "옆으로 넘기면 기구 사진을 볼 수 있어요."}
      </p>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { createPortal } from "react-dom";
import EquipmentImage from "./EquipmentImage";
import { equipmentTypeName, getEquipmentById, type Equipment } from "@/data/equipment";
import { identifyEquipment, type IdentifyResponse } from "@/lib/scan/client";

// 검색창 오른쪽의 카메라 버튼. 기구 사진을 찍거나 사진 보관함에서 골라 도감 운동을 찾는다.
// 사진은 브라우저에서 줄인 뒤 /api/equipment/identify(Gemini)로 보내고, 저장하지 않는다.

type State =
  | { step: "idle" }
  | { step: "menu" }
  | { step: "loading"; preview: string }
  | { step: "done"; preview: string; result: IdentifyResponse }
  | { step: "error"; preview: string | null; message: string };

// 받침이 있으면 "이", 없으면 "가"
function iGa(word: string): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return code >= 0 && code <= 11171 && code % 28 !== 0 ? "이" : "가";
}

function matchLabel(confidence: number): string {
  if (confidence >= 0.8) return "거의 확실해요";
  if (confidence >= 0.5) return "비슷해요";
  return "혹시 이건가요?";
}

export default function PhotoSearch({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const [state, setState] = useState<State>({ step: "idle" });
  const cameraRef = useRef<HTMLInputElement>(null);
  const libraryRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<string | null>(null);

  // 미리보기 blob URL은 다 쓰면 풀어 준다.
  function setPreview(url: string | null) {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = url;
  }
  useEffect(() => () => setPreview(null), []);

  const open = state.step !== "idle";
  const onEscape = useEffectEvent(() => close());
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onEscape();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function close() {
    setPreview(null);
    setState({ step: "idle" });
  }

  async function analyze(file: File | undefined) {
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setPreview(preview);
    setState({ step: "loading", preview });
    try {
      const result = await identifyEquipment(file);
      if (previewRef.current === preview) setState({ step: "done", preview, result });
    } catch (e) {
      if (previewRef.current === preview) {
        setState({ step: "error", preview, message: e instanceof Error ? e.message : "사진을 분석하지 못했어요. 잠시 뒤 다시 시도해 주세요." });
      }
    } finally {
      if (cameraRef.current) cameraRef.current.value = "";
      if (libraryRef.current) libraryRef.current.value = "";
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setState({ step: "menu" })}
        aria-label="사진으로 기구 찾기"
        className={`absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md transition-colors ${
          tone === "dark" ? "text-white hover:text-accent" : "text-ink hover:text-accent-strong"
        }`}
      >
        <CameraIcon className="h-6 w-6" />
      </button>

      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => analyze(e.target.files?.[0])} />
      <input ref={libraryRef} type="file" accept="image/*" className="hidden" onChange={(e) => analyze(e.target.files?.[0])} />

      {/* 고정 헤더(sticky) 안에서도 하단 메뉴 위로 덮이도록 body에 그린다 */}
      {state.step === "menu" &&
        createPortal(
        <div className="fixed inset-0 z-50 flex items-end bg-night/70" onClick={close}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="photo-search-title"
            onClick={(e) => e.stopPropagation()}
            className="mx-auto w-full max-w-xl rounded-t-2xl bg-night-2 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 text-white"
          >
            <h2 id="photo-search-title" className="text-xl font-black italic">
              사진으로 기구 찾기
            </h2>
            <p className="mt-1 text-sm text-night-sub">기구 전체가 밝게 나오게 찍으면 더 잘 찾아요.</p>
            <div className="mt-4 grid gap-2">
              <button
                type="button"
                onClick={() => cameraRef.current?.click()}
                className="flex h-14 items-center gap-3 rounded-xl bg-accent px-4 text-left font-bold text-on-accent hover:bg-accent-hover"
              >
                <CameraIcon className="h-6 w-6" />
                사진 찍기
              </button>
              <button
                type="button"
                onClick={() => libraryRef.current?.click()}
                className="flex h-14 items-center gap-3 rounded-xl border border-night-line px-4 text-left font-bold hover:border-accent"
              >
                <PhotoIcon />
                사진 보관함에서 고르기
              </button>
              <button type="button" onClick={close} className="h-12 text-sm text-night-sub hover:text-white">
                취소
              </button>
            </div>
            <p className="text-center text-xs leading-relaxed text-night-sub">
              사진은 기구를 알아보는 데만 Google Gemini로 보내고 저장하지 않아요.{" "}
              <Link href="/privacy" className="underline underline-offset-2">
                개인정보처리방침
              </Link>
            </p>
          </div>
        </div>,
          document.body,
        )}

      {(state.step === "loading" || state.step === "done" || state.step === "error") &&
        createPortal(
        <div role="dialog" aria-modal="true" aria-label="사진으로 기구 찾기 결과" className="fixed inset-0 z-50 flex flex-col bg-night text-white">
          <header className="mx-auto flex h-14 w-full max-w-xl shrink-0 items-center gap-1 px-2">
            <button
              type="button"
              onClick={close}
              aria-label="닫기"
              className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-night-2"
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
              </svg>
            </button>
            <h2 className="text-lg font-black italic">사진으로 기구 찾기</h2>
          </header>

          <div className="mx-auto w-full max-w-xl flex-1 overflow-y-auto px-4 pb-6">
            {state.preview && (
              <div className="relative mx-auto aspect-[4/3] w-full max-w-sm overflow-hidden rounded-2xl bg-night-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- 사용자가 고른 사진의 미리보기(blob URL) */}
                <img src={state.preview} alt="고른 기구 사진" className="h-full w-full object-cover" />
                {state.step === "loading" && (
                  <span
                    aria-hidden
                    className="absolute inset-x-0 h-0.5 bg-accent shadow-[0_0_12px_2px_#ff4d2e] motion-safe:animate-[scan-line_1.6s_ease-in-out_infinite_alternate] motion-reduce:top-1/2"
                  />
                )}
              </div>
            )}

            <div aria-live="polite" className="mt-5">
              {state.step === "loading" && (
                <p className="text-center text-lg font-black italic">
                  기구를 알아보는 중<span className="motion-safe:animate-pulse">…</span>
                  <span className="mt-1 block text-sm font-normal not-italic text-night-sub">10초쯤 걸려요</span>
                </p>
              )}
              {state.step === "error" && <p className="text-center text-accent">{state.message}</p>}
              {state.step === "done" && <Result result={state.result} onPick={close} />}
            </div>
          </div>

          {state.step !== "loading" && (
            <footer className="mx-auto grid w-full max-w-xl shrink-0 grid-cols-2 gap-2 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2">
              <button
                type="button"
                onClick={() => setState({ step: "menu" })}
                className="h-12 rounded-full bg-accent font-black italic text-on-accent hover:bg-accent-hover"
              >
                다시 찍기
              </button>
              <Link
                href="/equipment"
                onClick={close}
                className="flex h-12 items-center justify-center rounded-full border border-night-line font-bold hover:border-accent"
              >
                이름으로 찾기
              </Link>
            </footer>
          )}
        </div>,
          document.body,
        )}
    </>
  );
}

function Result({ result, onPick }: { result: IdentifyResponse; onPick: () => void }) {
  const items = result.candidates
    .map((c) => ({ ...c, equipment: getEquipmentById(c.id) }))
    .filter((c): c is { id: string; confidence: number; equipment: Equipment } => !!c.equipment);

  if (items.length === 0) {
    return (
      <div className="text-center">
        <p className="text-lg font-black italic">{result.seen ? "도감에 아직 없는 기구예요" : "기구를 알아보지 못했어요"}</p>
        <p className="mt-1 text-sm text-night-sub">
          {result.seen
            ? `사진에서 ${result.seen}${iGa(result.seen)} 보이지만 도감에는 아직 없어요.`
            : "기구 전체가 밝게 나오게 다시 찍거나, 이름으로 찾아 주세요."}
        </p>
      </div>
    );
  }

  return (
    <>
      {result.seen && (
        <p className="text-center text-sm text-night-sub">
          사진에서 <b className="text-white">{result.seen}</b>
          {iGa(result.seen)} 보여요
        </p>
      )}
      <ol className="mt-3 grid gap-2">
        {items.map((c, i) => (
          <li key={c.id}>
            <Link
              href={`/equipment/${c.equipment.slug}`}
              onClick={onPick}
              className={`flex items-center gap-3 rounded-xl border p-2.5 transition-colors hover:border-accent ${
                i === 0 ? "border-accent bg-night-2" : "border-night-line"
              }`}
            >
              <EquipmentImage equipment={c.equipment} className="h-14 w-14 shrink-0 rounded-lg" sizes="56px" fit="cover" />
              <div className="min-w-0 flex-1">
                <p className={`text-xs font-bold ${i === 0 ? "text-accent" : "text-night-sub"}`}>
                  {i === 0 ? `가장 비슷해요 · ${matchLabel(c.confidence)}` : matchLabel(c.confidence)}
                </p>
                <p className="truncate font-bold">{c.equipment.nameKo}</p>
                <p className="text-xs text-night-sub">{equipmentTypeName(c.equipment.type)}</p>
              </div>
              <span aria-hidden className="text-night-sub">
                →
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-center text-xs text-night-sub">AI가 고른 결과라 틀릴 수 있어요. 그림과 비교해 보세요.</p>
    </>
  );
}

function CameraIcon({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" strokeLinejoin="round" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  );
}

function PhotoIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="2" />
      <path d="m3 17 5-5 4 4 3-3 6 6" strokeLinejoin="round" />
    </svg>
  );
}

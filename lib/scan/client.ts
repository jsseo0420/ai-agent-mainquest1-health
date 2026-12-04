"use client";

// 화면에서 쓰는 "사진으로 기구 찾기" API 호출. 사진은 보내기 전에 브라우저에서 줄인다.
import type { IdentifyResponse } from "./types";
import { resizeImage } from "@/lib/routine/client";

export type { IdentifyResponse };

export async function identifyEquipment(file: File): Promise<IdentifyResponse> {
  let blob: Blob;
  try {
    blob = await resizeImage(file);
  } catch {
    throw new Error("이 사진은 열 수 없어요. 다른 사진을 골라 주세요.");
  }
  const form = new FormData();
  form.append("image", blob, "equipment.jpg");
  const res = await fetch("/api/equipment/identify", { method: "POST", body: form });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.message ?? "사진을 분석하지 못했어요. 잠시 뒤 다시 시도해 주세요.");
  }
  return res.json();
}

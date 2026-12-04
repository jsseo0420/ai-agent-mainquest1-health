// 기구 사진 → 도감 운동 후보. 사진은 Gemini로 보내 분석만 하고 저장하지 않는다.
import { getEquipmentById } from "@/data/equipment";
import { generateJson, RoutineError } from "@/lib/routine/gemini";
import { IDENTIFY_PROMPT, IDENTIFY_SCHEMA, type IdentifyRaw } from "@/lib/scan/prompt";
import type { IdentifyResponse } from "@/lib/scan/types";

export const maxDuration = 60;

const MAX_BYTES = 4 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function POST(request: Request) {
  try {
    const form = await request.formData().catch(() => null);
    const image = form?.get("image");
    if (!(image instanceof File)) {
      return Response.json({ message: "기구 사진을 골라 주세요." }, { status: 400 });
    }
    if (!IMAGE_TYPES.includes(image.type)) {
      return Response.json({ message: "JPG, PNG, WEBP 사진만 올릴 수 있어요." }, { status: 400 });
    }
    if (image.size > MAX_BYTES) {
      return Response.json({ message: "사진이 너무 커요. 4MB 이하로 다시 골라 주세요." }, { status: 413 });
    }

    const data = Buffer.from(await image.arrayBuffer()).toString("base64");
    const { data: raw } = await generateJson<IdentifyRaw>(
      [{ inlineData: { mimeType: image.type, data } }, { text: IDENTIFY_PROMPT }],
      IDENTIFY_SCHEMA,
    );

    // 도감에 없는 id, 중복, 이상한 값은 버린다.
    const seenIds = new Set<string>();
    const candidates = (Array.isArray(raw.candidates) ? raw.candidates : [])
      .map((c) => c as { id?: unknown; confidence?: unknown })
      .filter((c): c is { id: string; confidence: number } => typeof c.id === "string" && typeof c.confidence === "number")
      .filter((c) => getEquipmentById(c.id) && !seenIds.has(c.id) && seenIds.add(c.id))
      .map((c) => ({ id: c.id, confidence: Math.max(0, Math.min(1, c.confidence)) }))
      .slice(0, 5);
    const seen = typeof raw.seen === "string" ? raw.seen.trim().slice(0, 40) : "";

    return Response.json({ seen, candidates } satisfies IdentifyResponse);
  } catch (e) {
    if (e instanceof RoutineError) return Response.json({ message: e.message }, { status: e.status });
    console.error(e);
    return Response.json({ message: "사진을 분석하지 못했어요. 잠시 뒤 다시 시도해 주세요." }, { status: 500 });
  }
}

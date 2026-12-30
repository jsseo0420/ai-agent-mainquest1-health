// 주인공 운동 그림(시작·끝)을 Gemini로 만들고 검수 결과를 적는다. 그림 한 장에 약 0.08달러가 든다.
//
//   npm run -s media:make -- make <start|end> [운동 slug...]   아직 없거나 검수에서 떨어진 그림만 만든다
//   npm run -s media:make -- review <slug> <start|end> <pass|fail> "이유"
//   npm run -s media:make -- status
//
// 횟수 제한: 그림마다 처음 1번 + 다시 만들기 2번 = 최대 3번. 만들기 전에 번호표 파일(<종류>-1~3.json)을
// 먼저 만들고, 번호표가 없으면 요청 자체를 보내지 않는다. 번호표는 1~3번만 있고 이미 있으면 못 만드므로
// 여러 개를 동시에 돌리거나 중간에 꺼져도 3번을 넘을 수 없다.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";

const MAX_RETRIES = 2;
const MAX_ATTEMPTS = 1 + MAX_RETRIES;
const PARALLEL = 6;
const DIR = ".media";
const HERO = "docs/character/mapscle-hero-sheet.png";
const ROOM = "docs/character/lunge-start.webp";
const mime = { ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" };
const { common, exercises } = JSON.parse(readFileSync("scripts/media-prompts.json", "utf8"));

const ticketPath = (slug, kind, n) => join(DIR, slug, `${kind}-${n}.json`);
const imagePath = (slug, kind, n) => join(DIR, slug, `${kind}-${n}.jpg`);

function attempts(slug, kind) {
  const list = [];
  for (let n = 1; n <= MAX_ATTEMPTS; n++) {
    const p = ticketPath(slug, kind, n);
    if (existsSync(p)) list.push({ n, ...JSON.parse(readFileSync(p, "utf8")) });
  }
  return list;
}

function state(slug, kind) {
  const list = attempts(slug, kind);
  const passed = list.find((a) => a.verdict === "pass");
  if (passed) return { name: "passed", n: passed.n, list };
  if (list.some((a) => a.status === "made" && !a.verdict)) return { name: "review", list };
  if (list.length >= MAX_ATTEMPTS) return { name: "gave-up", list };
  return { name: list.length ? "retry" : "new", list };
}

// 다음 번호표를 만든다. "wx"는 파일이 이미 있으면 실패하므로 같은 번호를 두 번 쓸 수 없다.
function takeTicket(slug, kind) {
  mkdirSync(join(DIR, slug), { recursive: true });
  for (let n = 1; n <= MAX_ATTEMPTS; n++) {
    try {
      writeFileSync(ticketPath(slug, kind, n), JSON.stringify({ status: "reserved" }), { flag: "wx" });
      return n;
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
    }
  }
  return null;
}

function request(slug, kind) {
  const ex = exercises[slug];
  // 거의 맞는 그림이 있으면 새로 그리지 않고 틀린 곳만 고친다. after번째 그림이 가장 최근 것일 때만 쓴다.
  const edit = ex.fix?.[kind];
  if (edit && attempts(slug, kind).at(-1)?.n === edit.after)
    return { refs: [imagePath(slug, kind, edit.from ?? edit.after)], text: `${common.fix}\n\n${edit.text}\n\n${common.endFrame}` };
  const failed = attempts(slug, kind).filter((a) => a.verdict === "fail" && a.note);
  const fix = failed.length ? `\n\nEarlier versions were rejected. Make sure these problems do not happen again: ${failed.map((a) => a.note).join(" ")}` : "";
  if (kind === "end") {
    const start = state(slug, "start");
    if (start.name !== "passed") return null;
    return { refs: [imagePath(slug, "start", start.n)], text: `${common.end}\n\n${ex.end}\n\n${common.endFrame}${fix}` };
  }
  // 예전 동작 그림(pose)이 없는 새 운동은 글로만 자세를 알려 준다.
  const refs = [HERO, ROOM];
  if (ex.pose) refs.push(`public/images/equipment/${ex.pose}`);
  if (ex.photo) refs.push(`public${ex.photo}`);
  return { refs, text: [ex.pose ? common.start : common.startAlone, ex.photo ? common.photo : "", ex.start, common.startFrame + fix].filter(Boolean).join("\n\n") };
}

let stop = false;
async function makeOne(slug, kind, key) {
  if (stop) return;
  const now = state(slug, kind).name;
  if (now !== "new" && now !== "retry") return;
  const req = request(slug, kind);
  if (!req) return;
  const n = takeTicket(slug, kind);
  if (n === null) return;
  const save = (data) => writeFileSync(ticketPath(slug, kind, n), JSON.stringify({ ...data, at: new Date().toISOString() }));

  let res, body;
  try {
    res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: { "x-goog-api-key": key, "Content-Type": "application/json", "Api-Revision": "2026-05-20" },
      body: JSON.stringify({
        model: "gemini-nano-banana-3",
        input: [
          ...req.refs.map((f) => ({ type: "image", mime_type: mime[extname(f)], data: readFileSync(f).toString("base64") })),
          { type: "text", text: req.text },
        ],
        response_format: { type: "image", mime_type: "image/jpeg", aspect_ratio: "16:9", image_size: "2K" },
      }),
      signal: AbortSignal.timeout(200_000),
    });
    body = await res.json();
  } catch (e) {
    // 그림이 만들어졌는지 알 수 없으므로 한 번 쓴 것으로 센다.
    save({ status: "error", note: e.name });
    return console.log(`${slug} ${kind} ${n}번째: 연결 문제(${e.name}), 한 번 쓴 것으로 셈`);
  }
  if (!res.ok) {
    // 서버가 요청을 거절해 그림이 만들어지지 않았다. 번호표를 돌려놓는다.
    rmSync(ticketPath(slug, kind, n));
    if ([400, 401, 402, 403, 429].includes(res.status)) stop = true;
    return console.log(`${slug} ${kind}: 거절됨 ${res.status} ${body?.error?.message ?? ""}`.slice(0, 300));
  }
  const image = (body.steps ?? [])
    .filter((s) => s.type === "model_output")
    .flatMap((s) => s.content ?? [])
    .findLast((c) => c.type === "image" && c.data);
  const tokens = { in: body.usage?.total_input_tokens ?? 0, think: body.usage?.total_thought_tokens ?? 0 };
  if (!image) {
    save({ status: "error", note: "그림이 없는 답", tokens });
    return console.log(`${slug} ${kind} ${n}번째: 그림이 없는 답`);
  }
  writeFileSync(imagePath(slug, kind, n), Buffer.from(image.data, "base64"));
  save({ status: "made", tokens });
  console.log(`${slug} ${kind} ${n}번째: 만듦`);
}

const slugs = Object.keys(exercises);
const [command, ...args] = process.argv.slice(2);

if (command === "make") {
  const key = process.env.GEMINI_MEDIA_API_KEY?.trim();
  const [kind, ...only] = args;
  if (!key || !["start", "end"].includes(kind) || only.some((s) => !exercises[s])) {
    console.error("키, 그림 종류(start·end), 운동 이름을 확인해 주세요.");
    process.exit(1);
  }
  const queue = [...new Set(only.length ? only : slugs)];
  await Promise.all(Array.from({ length: PARALLEL }, async () => { while (queue.length && !stop) await makeOne(queue.shift(), kind, key); }));
  if (stop) console.log("서버가 요청을 거절해서 멈췄어요.");
} else if (command === "review") {
  const [slug, kind, verdict, note = ""] = args;
  const target = exercises[slug] && attempts(slug, kind).find((a) => a.status === "made" && !a.verdict);
  if (!target || !["pass", "fail"].includes(verdict) || (verdict === "fail" && !note)) {
    console.error(`검수할 그림이 없거나 결과·이유가 빠졌어요: ${slug} ${kind}`);
    process.exit(1);
  }
  const { n, ...rest } = target;
  writeFileSync(ticketPath(slug, kind, n), JSON.stringify({ ...rest, verdict, note }));
} else if (command === "status") {
  let dollars = 0;
  for (const slug of slugs) {
    const s = state(slug, "start"), e = state(slug, "end");
    for (const a of [...s.list, ...e.list])
      if (a.tokens) dollars += (a.status === "made" ? 0.0504 : 0) + (a.tokens.in * 1.5 + a.tokens.think * 9) / 1e6;
    console.log(`${slug}\t시작 ${s.name} ${s.list.length}/${MAX_ATTEMPTS}\t끝 ${e.name} ${e.list.length}/${MAX_ATTEMPTS}`);
  }
  console.log(`계산한 비용: 약 ${dollars.toFixed(2)}달러`);
} else {
  console.error("make, review, status 중 하나를 적어 주세요.");
  process.exit(1);
}

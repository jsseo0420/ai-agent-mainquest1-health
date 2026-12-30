// 운동 그림·영상을 만드는 Gemini API 키가 잘 연결됐는지 확인한다. 모델 목록만 읽으므로 비용이 들지 않는다.
// 실행: npm run media:check
const key = process.env.GEMINI_MEDIA_API_KEY?.trim();
const need = { "gemini-nano-banana-3": "그림 만들기", "gemini-omni-1.2-flash": "영상 만들기" };

async function main() {
  if (!key) return fail("키가 없어요. .env.local에 GEMINI_MEDIA_API_KEY=키 를 넣고 저장해 주세요.");
  if (key === process.env.GEMINI_API_KEY?.trim())
    return fail("앱이 쓰는 키와 같아요. 결제를 연결한 새 프로젝트의 키를 넣어 주세요.");

  const names = new Set();
  let page = "";
  do {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000${page && `&pageToken=${encodeURIComponent(page)}`}`;
    const res = await fetch(url, { headers: { "x-goog-api-key": key }, signal: AbortSignal.timeout(20_000) });
    if (!res.ok)
      return fail(`키를 확인하지 못했어요 (${res.status}). 방금 만든 키라면 1분 뒤에 다시 해 보고, 그래도 안 되면 키를 다시 복사해 주세요.`);
    const body = await res.json();
    for (const m of body.models ?? []) names.add(m.name.replace(/^models\//, ""));
    page = body.nextPageToken ?? "";
  } while (page);

  console.log("키가 연결됐어요.");
  for (const [name, use] of Object.entries(need)) console.log(`${names.has(name) ? "있음" : "없음"}: ${use} (${name})`);
  console.log("결제가 연결됐는지는 여기서 알 수 없어요. 첫 그림을 만들 때 확인돼요.");
}

function fail(message) {
  console.error(message);
  process.exitCode = 1;
}

main().catch(() => fail("인터넷 연결을 확인하고 다시 해 주세요."));

// Supabase 무료 프로젝트가 활동 부족으로 멈추지 않도록 실제 표(keepalive)에서 한 줄을 읽는다.
// Vercel Schedules가 6시간마다 부른다(vercel.json). 읽지 못하면 500을 돌려줘 실행 기록에 실패로 남긴다.

export const maxDuration = 30;

function fail(reason: string, status = 500) {
  console.error("keepalive 실패:", reason);
  return Response.json({ ok: false }, { status });
}

export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return fail("CRON_SECRET이 없어요");
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ ok: false }, { status: 401 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return fail("Supabase 환경변수가 없어요");

  try {
    const res = await fetch(`${url}/rest/v1/keepalive?select=id&limit=1`, {
      headers: { apikey: key },
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) return fail(`Supabase 응답 ${res.status}`);
    const rows: unknown = await res.json();
    if (!Array.isArray(rows) || rows.length !== 1) return fail("keepalive 표에서 한 줄을 읽지 못했어요");
  } catch (e) {
    return fail(e instanceof Error ? e.message : String(e));
  }

  console.log("keepalive 성공: 1줄 읽음");
  return Response.json({ ok: true, rows: 1 });
}

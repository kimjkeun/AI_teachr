// 브라우저는 이 주소만 부릅니다. Apps Script 주소와 암호는 서버(store.ts)에만 있습니다.
import { CHOICE_IDS } from "@/lib/cards";
import { listPicks, savePick } from "@/lib/store";

export async function GET() {
  try {
    const rows = await listPicks();
    return Response.json({ ok: true, rows });
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message }, { status: 502 });
  }
}

const clean = (v: unknown, max: number) =>
  String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "잘못된 요청입니다." }, { status: 400 });
  }
  const name = clean(body.name, 20);
  const choice = clean(body.choice, 10);
  const appName = clean(body.appName, 40);
  const sentence = clean(body.sentence, 200);

  if (!name) return Response.json({ ok: false, error: "이름을 적어 주세요." }, { status: 400 });
  if (!CHOICE_IDS.includes(choice)) return Response.json({ ok: false, error: "카드를 골라 주세요." }, { status: 400 });
  if (choice === "free" && !appName) return Response.json({ ok: false, error: "자율을 골랐다면 앱 이름을 적어 주세요." }, { status: 400 });
  if (!sentence) return Response.json({ ok: false, error: "한 문장을 적어 주세요." }, { status: 400 });

  try {
    await savePick({ name, choice, appName, sentence });
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message }, { status: 502 });
  }
}

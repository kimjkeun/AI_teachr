// 서버에서만 쓰는 저장소. 구글 시트(Apps Script)에 응답을 쓰고 읽습니다.
// APPS_SCRIPT_URL 은 .env.local(내 PC)이나 Vercel 환경 변수에만 둡니다. APPS_SCRIPT_SECRET 은 선택입니다.
// 주소가 비어 있으면 개발용으로 서버 메모리에 잠깐 저장합니다(서버를 끄면 사라짐).
import "server-only";

export type Pick = {
  time: string;
  name: string;
  choice: string;
  appName: string;
  sentence: string;
};

const URL_ = process.env.APPS_SCRIPT_URL;
const SECRET = process.env.APPS_SCRIPT_SECRET;
export const usingSheet = Boolean(URL_);

const memory: Pick[] = [];

async function callScript(body: Record<string, unknown>) {
  const res = await fetch(URL_!, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(SECRET ? { ...body, secret: SECRET } : body),
    redirect: "follow",
    cache: "no-store",
  });
  const text = await res.text();
  let data: { ok?: boolean; error?: string; rows?: Pick[] };
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("Apps Script 응답을 읽지 못했습니다. 배포 주소와 '모든 사용자' 접근 설정을 확인하세요.");
  }
  if (!data.ok) throw new Error("Apps Script 오류: " + (data.error || "알 수 없음"));
  return data;
}

export async function listPicks(): Promise<Pick[]> {
  if (!usingSheet) return [...memory];
  const data = await callScript({ action: "list" });
  return data.rows || [];
}

export async function savePick(p: Omit<Pick, "time">): Promise<void> {
  if (!usingSheet) {
    const i = memory.findIndex((m) => m.name === p.name);
    const row = { ...p, time: new Date().toISOString() };
    if (i >= 0) memory[i] = row;
    else memory.push(row);
    return;
  }
  await callScript({ action: "submit", ...p });
}

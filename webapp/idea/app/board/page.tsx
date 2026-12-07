"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ALL_CHOICES } from "@/lib/cards";

type Row = { time: string; name: string; choice: string; appName: string; sentence: string };

function Board() {
  const me = useSearchParams().get("me") || "";
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const res = await fetch("/api/picks", { cache: "no-store" });
        const data = await res.json();
        if (!alive) return;
        if (!data.ok) throw new Error(data.error);
        setRows(data.rows);
        setError("");
      } catch (e) {
        if (alive) setError((e as Error).message || "불러오지 못했습니다.");
      }
    }
    load();
    const t = setInterval(load, 8000);
    return () => { alive = false; clearInterval(t); };
  }, []);

  const total = rows?.length || 0;
  const max = Math.max(1, ...ALL_CHOICES.map((c) => rows?.filter((r) => r.choice === c.id).length || 0));

  return (
    <>
      <section className="hero small">
        <h1>결과판</h1>
        <p className="goal">지금까지 <b>{total}명</b>의 선생님이 만들고 싶은 웹 페이지를 제출했어요. 8초마다 새로 불러옵니다.</p>
        {me && <p className="thanks">✓ {me} 선생님, 제출했어요. 바꾸고 싶으면 <Link href="/pick">다시 제출하기</Link>.</p>}
      </section>

      {error && <p className="error" role="alert">{error}</p>}
      {!rows && !error && <p className="lead">불러오는 중…</p>}

      {rows && (
        <>
          <section className="step">
            <h2>선생님들의 프로젝트</h2>
            {total === 0 && <p className="lead">아직 제출한 선생님이 없어요. <Link href="/pick">첫 번째로 제출해 보세요.</Link></p>}
            <div className="ideas">
              {[...rows].reverse().map((r) => {
                const c = ALL_CHOICES.find((x) => x.id === r.choice);
                return (
                  <article key={r.name} className={"idea" + (r.name === me ? " me" : "")}>
                    {c && c.id !== "free" && <small className="chip">예시 {c.no} 참고 · {c.title}</small>}
                    <b>{r.appName || c?.title}</b>
                    <p>{r.sentence}</p>
                    <span className="who">{r.name} 선생님</span>
                  </article>
                );
              })}
            </div>
          </section>
          <section className="step">
            <h2>참고한 예시</h2>
            <div className="tally">
              {ALL_CHOICES.map((c) => {
                const n = rows.filter((r) => r.choice === c.id).length;
                return (
                  <div key={c.id} className="tally-row">
                    <span className="tl"><span className="no">{c.no}</span>{c.title}</span>
                    <span className="track"><i style={{ width: (n / max) * 100 + "%" }} /></span>
                    <b>{n}</b>
                  </div>
                );
              })}
            </div>
          </section>

        </>
      )}
    </>
  );
}

export default function BoardPage() {
  return (
    <Suspense fallback={<p className="lead">불러오는 중…</p>}>
      <Board />
    </Suspense>
  );
}

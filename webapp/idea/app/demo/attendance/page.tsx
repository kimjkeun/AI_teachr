"use client";

import { useMemo, useState } from "react";
import {
  BarChart3, CalendarDays, CheckCheck, ChevronLeft, ChevronRight, ClipboardCheck, Download, Home, Settings,
} from "lucide-react";
import { DemoBanner } from "@/components/DemoBanner";
import { AppHero, Browser, Phone, Section } from "@/components/Devices";
import s from "./att.module.css";

type St = "p" | "a" | "l" | "e";
const ORDER: St[] = ["p", "a", "l", "e"];
const LABEL: Record<St, string> = { p: "출석", a: "결석", l: "지각", e: "조퇴" };
const REASONS = ["질병", "인정(공결)", "미인정", "기타"];
const N = 28;
const DAYS = [1, 2, 3, 4, 7, 8, 9].map((d) => {
  const dt = new Date(2026, 11, d);
  return { d, key: "12-" + String(d).padStart(2, "0"), w: "일월화수목금토"[dt.getDay()] };
});
const TODAY = DAYS.length - 1;

type Rec = { st: St; reason?: string; memo?: string };
type Book = Record<string, Record<number, Rec>>;

function seed(): Book {
  const book: Book = {};
  let x = 7;
  const rnd = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
  DAYS.forEach(({ key }, di) => {
    book[key] = {};
    if (di === TODAY) { book[key][18] = { st: "a", reason: "질병", memo: "어머니 연락, 진료확인서 내일 제출" }; book[key][6] = { st: "l", reason: "기타" }; return; }
    for (let n = 1; n <= N; n++) {
      const r = rnd();
      if (r < 0.03) book[key][n] = { st: "a", reason: REASONS[Math.floor(rnd() * 3)] };
      else if (r < 0.07) book[key][n] = { st: "l", reason: "기타" };
      else if (r < 0.085) book[key][n] = { st: "e", reason: "질병" };
    }
  });
  return book;
}

function useBook() {
  const [book, setBook] = useState<Book>(seed);
  const rec = (key: string, n: number): Rec => book[key]?.[n] || { st: "p" };
  function setRec(key: string, n: number, r: Partial<Rec>) {
    setBook((b) => {
      const cur = { ...(b[key]?.[n] || { st: "p" as St }), ...r };
      const day = { ...b[key] };
      if (cur.st === "p") delete day[n]; else day[n] = cur;
      return { ...b, [key]: day };
    });
  }
  function cycle(key: string, n: number) {
    const next = ORDER[(ORDER.indexOf(rec(key, n).st) + 1) % ORDER.length];
    setRec(key, n, { st: next, reason: next === "p" ? undefined : rec(key, n).reason || REASONS[0] });
  }
  return { book, rec, setRec, cycle };
}
type BookApi = ReturnType<typeof useBook>;

const count = (api: BookApi, key: string) => {
  const c = { p: 0, a: 0, l: 0, e: 0 } as Record<St, number>;
  for (let n = 1; n <= N; n++) c[api.rec(key, n).st]++;
  return c;
};

/* ---------------- 휴대폰 ① 오늘 체크 (움직임) ---------------- */
function PhoneToday({ api }: { api: BookApi }) {
  const key = DAYS[TODAY].key;
  const c = count(api, key);
  return (
    <div className={s.m}>
      <header className={s.mHead}>
        <div><small>2학년 3반</small><b>오늘 출결</b></div>
        <span className={s.mDate}>12.9 수</span>
      </header>
      <div className={s.mSum}>
        {ORDER.map((k) => <div key={k} data-st={k}><b>{c[k]}</b><small>{LABEL[k]}</small></div>)}
      </div>
      <div className={s.mGrid}>
        {Array.from({ length: N }, (_, i) => i + 1).map((n) => {
          const st = api.rec(key, n).st;
          return <button key={n} data-st={st} onClick={() => api.cycle(key, n)}><b>{n}</b>{st !== "p" && <small>{LABEL[st]}</small>}</button>;
        })}
      </div>
      <button className={s.mDone}><CheckCheck size={18} />체크 완료 · 출석 {c.p}명</button>
      <nav className={s.mTab}>
        <span data-on="true"><Home size={19} />오늘</span><span><CalendarDays size={19} />달력</span><span><BarChart3 size={19} />통계</span><span><Settings size={19} />설정</span>
      </nav>
    </div>
  );
}

/* ---------------- 휴대폰 ② 사유 적기 (바텀 시트) ---------------- */
function PhoneSheet({ api }: { api: BookApi }) {
  const key = DAYS[TODAY].key, n = 18;
  const r = api.rec(key, n);
  return (
    <div className={s.m}>
      <header className={s.mHead}><div><small>2학년 3반</small><b>오늘 출결</b></div><span className={s.mDate}>12.9 수</span></header>
      <div className={s.mGrid + " " + s.blur}>{Array.from({ length: 20 }, (_, i) => <button key={i} data-st={i === 17 ? "a" : i === 5 ? "l" : "p"}><b>{i + 1}</b></button>)}</div>
      <div className={s.dim} />
      <div className={s.sheet}>
        <span className={s.grab} />
        <div className={s.sheetHead}><span className={s.bigNo}>{n}</span><div><b>{n}번 학생</b><small>12월 9일 (수)</small></div></div>
        <div className={s.seg}>
          {ORDER.map((k) => <button key={k} data-st={k} aria-pressed={r.st === k} onClick={() => api.setRec(key, n, { st: k, reason: k === "p" ? undefined : r.reason || REASONS[0] })}>{LABEL[k]}</button>)}
        </div>
        {r.st !== "p" && (
          <>
            <small className={s.lbl}>사유</small>
            <div className={s.chips}>{REASONS.map((x) => <button key={x} aria-pressed={r.reason === x} onClick={() => api.setRec(key, n, { reason: x })}>{x}</button>)}</div>
            <small className={s.lbl}>메모</small>
            <div className={s.memo}>{r.memo || "메모를 적어 두세요"}</div>
          </>
        )}
        <button className={s.save}>저장</button>
      </div>
    </div>
  );
}

/* ---------------- 휴대폰 ③ 이번 달 달력 ---------------- */
function PhoneMonth({ api }: { api: BookApi }) {
  const first = new Date(2026, 11, 1).getDay();
  const cells = [...Array(first).fill(null), ...Array.from({ length: 31 }, (_, i) => i + 1)];
  const byDay = Object.fromEntries(DAYS.map(({ d, key }) => [d, count(api, key)]));
  const tot = DAYS.reduce((t, { key }) => { const c = count(api, key); return { a: t.a + c.a, l: t.l + c.l, e: t.e + c.e }; }, { a: 0, l: 0, e: 0 });
  return (
    <div className={s.m}>
      <header className={s.mHead}><div><small>2학년 3반</small><b>12월</b></div><span className={s.mNav}><ChevronLeft size={18} /><ChevronRight size={18} /></span></header>
      <div className={s.cal}>
        {"일월화수목금토".split("").map((w) => <span key={w} className={s.calW}>{w}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={"e" + i} />;
          const c = byDay[d];
          return (
            <span key={d} className={s.calD} data-today={d === 9} data-off={!c && (i % 7 === 0 || i % 7 === 6)}>
              {d}
              {c && <i>{c.a > 0 && <em data-st="a" />}{c.l > 0 && <em data-st="l" />}{c.e > 0 && <em data-st="e" />}</i>}
            </span>
          );
        })}
      </div>
      <div className={s.monthSum}>
        <div data-st="a"><b>{tot.a}</b><small>결석</small></div>
        <div data-st="l"><b>{tot.l}</b><small>지각</small></div>
        <div data-st="e"><b>{tot.e}</b><small>조퇴</small></div>
      </div>
      <button className={s.export}><Download size={16} />엑셀로 내보내기</button>
      <nav className={s.mTab}>
        <span><Home size={19} />오늘</span><span data-on="true"><CalendarDays size={19} />달력</span><span><BarChart3 size={19} />통계</span><span><Settings size={19} />설정</span>
      </nav>
    </div>
  );
}

/* ---------------- 교실 PC (움직임) ---------------- */
function Desk({ api }: { api: BookApi }) {
  const [day, setDay] = useState(TODAY);
  const [sel, setSel] = useState<number | null>(18);
  const [tab, setTab] = useState<"today" | "month">("today");
  const key = DAYS[day].key;
  const c = count(api, key);
  const monthly = useMemo(() => Array.from({ length: N }, (_, i) => {
    const n = i + 1, t = { a: 0, l: 0, e: 0 };
    DAYS.forEach(({ key: k }) => { const st = api.book[k]?.[n]?.st; if (st && st !== "p") t[st]++; });
    return { n, ...t };
  }), [api.book]);
  const totals = monthly.reduce((a, m) => ({ a: a.a + m.a, l: a.l + m.l, e: a.e + m.e }), { a: 0, l: 0, e: 0 });

  function download() {
    const head = ["번호", ...DAYS.map((d) => `12/${d.d}(${d.w})`), "결석", "지각", "조퇴"];
    const rows = monthly.map((m) => [m.n, ...DAYS.map(({ key: k }) => { const r = api.book[k]?.[m.n]; return r ? LABEL[r.st] + (r.reason ? "(" + r.reason + ")" : "") : ""; }), m.a, m.l, m.e]);
    const csv = "﻿" + [head, ...rows].map((r) => r.join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = "2-3반_12월_출결(시안).csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }
  const S = sel ? api.rec(key, sel) : null;

  return (
    <div className={s.app}>
      <header className={s.appTop}>
        <div className={s.brand}><span><ClipboardCheck size={18} /></span><div><b>우리반 출석부</b><small>2학년 3반 · 담임 김민지</small></div></div>
        <nav className={s.segTop}>
          <button aria-pressed={tab === "today"} onClick={() => setTab("today")}>오늘 체크</button>
          <button aria-pressed={tab === "month"} onClick={() => setTab("month")}>12월 통계</button>
        </nav>
      </header>
      {tab === "today" ? (
        <div className={s.todayGrid}>
          <section className={s.main}>
            <div className={s.dateBar}>
              <button onClick={() => setDay(Math.max(0, day - 1))} disabled={day === 0} aria-label="이전 날"><ChevronLeft size={18} /></button>
              <h2>12월 {DAYS[day].d}일 ({DAYS[day].w}){day === TODAY && <em>오늘</em>}</h2>
              <button onClick={() => setDay(Math.min(TODAY, day + 1))} disabled={day === TODAY} aria-label="다음 날"><ChevronRight size={18} /></button>
            </div>
            <div className={s.summary}>{ORDER.map((k) => <div key={k} data-st={k}><small>{LABEL[k]}</small><b>{c[k]}</b></div>)}</div>
            <div className={s.seats}>
              {Array.from({ length: N }, (_, i) => i + 1).map((n) => {
                const r = api.rec(key, n);
                return <button key={n} className={s.seat} data-st={r.st} data-sel={sel === n} onClick={() => { api.cycle(key, n); setSel(n); }}><b>{n}</b><small>{LABEL[r.st]}</small></button>;
              })}
            </div>
          </section>
          <aside className={s.side}>
            {S && sel ? (
              <>
                <h3>{sel}번 · 12월 {DAYS[day].d}일</h3>
                <div className={s.stBtns}>
                  {ORDER.map((k) => <button key={k} data-st={k} aria-pressed={S.st === k} onClick={() => api.setRec(key, sel, { st: k, reason: k === "p" ? undefined : S.reason || REASONS[0] })}>{LABEL[k]}</button>)}
                </div>
                {S.st !== "p" && (
                  <>
                    <label>사유<select value={S.reason} onChange={(e) => api.setRec(key, sel, { reason: e.target.value })}>{REASONS.map((r) => <option key={r}>{r}</option>)}</select></label>
                    <label>메모<textarea rows={3} value={S.memo || ""} placeholder="예: 진료확인서 받음" onChange={(e) => api.setRec(key, sel, { memo: e.target.value })} /></label>
                  </>
                )}
                <div className={s.mini}>
                  <small>{sel}번 12월 기록</small>
                  <div className={s.dots}>{DAYS.map(({ key: k, d }) => <i key={k} data-st={api.rec(k, sel).st} title={`12/${d}`} />)}</div>
                </div>
              </>
            ) : <div className={s.empty}>번호를 누르면 사유와 메모를 적을 수 있어요.</div>}
          </aside>
        </div>
      ) : (
        <section className={s.month}>
          <div className={s.monthTop}>
            <div className={s.kpis}>
              <div><small>결석</small><b>{totals.a}</b></div><div><small>지각</small><b>{totals.l}</b></div><div><small>조퇴</small><b>{totals.e}</b></div>
              <div><small>출석률</small><b>{(100 - (totals.a / (N * DAYS.length)) * 100).toFixed(1)}%</b></div>
            </div>
            <button className={s.dl} onClick={download}><Download size={16} />엑셀(CSV)로 내려받기</button>
          </div>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead><tr><th>번호</th>{DAYS.map((d) => <th key={d.key}>{d.d}<small>{d.w}</small></th>)}<th>결</th><th>지</th><th>조</th></tr></thead>
              <tbody>
                {monthly.map((m) => (
                  <tr key={m.n}>
                    <td className={s.num}>{m.n}</td>
                    {DAYS.map(({ key: k }) => { const st = api.rec(k, m.n).st; return <td key={k}><i data-st={st}>{st === "p" ? "" : LABEL[st][0]}</i></td>; })}
                    <td className={s.t}>{m.a || ""}</td><td className={s.t}>{m.l || ""}</td><td className={s.t}>{m.e || ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

export default function AttendanceDemo() {
  const api = useBook();
  return (
    <div className={s.page}>
      <DemoBanner title="학급 출결 체크 (담임용)" />
      <AppHero icon={<ClipboardCheck size={34} />} name="우리반 출석부" color="#2F6BFF"
        tagline="담임이 휴대폰과 교실 PC에서 같은 출결 기록을 보고 고치는 앱"
        chips={["👥 휴대폰·PC 같은 기록", "🧭 오늘 체크 · 달력 · 통계", "📄 엑셀 내보내기"]} />

      <Section title="① 담임 휴대폰" sub="조회 시간에 번호를 눌러 체크합니다. 첫 화면은 직접 눌러 볼 수 있고, 아래 교실 PC 화면에도 바로 반영돼요.">
        <div className="dv-phones">
          <Phone label="오늘 체크 · 눌러 보세요"><PhoneToday api={api} /></Phone>
          <Phone label="사유 적기"><PhoneSheet api={api} /></Phone>
          <Phone label="이번 달 달력"><PhoneMonth api={api} /></Phone>
        </div>
      </Section>

      <Section title="② 교실 PC" sub="같은 기록을 큰 화면에서. 월 통계를 보고 엑셀로 내려받아 나이스에 옮겨 적습니다.">
        <Browser url="our-class.vercel.app/today"><Desk api={api} /></Browser>
      </Section>

      <p className={s.note}>학생은 번호로만 표시하고 이름은 넣지 않습니다. 출결의 공식 기록은 나이스이고, 이 앱은 체크를 돕는 연습용입니다. 담임 화면은 비밀번호로 잠급니다.</p>
    </div>
  );
}

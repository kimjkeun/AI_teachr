"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, BookOpen, ChevronRight, FlaskConical, Home, Search, Sparkles, Timer, Upload } from "lucide-react";
import { DemoBanner } from "@/components/DemoBanner";
import { AppHero, Browser, Phone, Section } from "@/components/Devices";
import s from "./archive.module.css";

/* ================= 수업 노트형 ================= */
type Post = { id: string; title: string; tag: string; date: string; lead: string; sections: { h: string; p?: string; formula?: string; list?: string[] }[]; check?: { q: string; a: string } };

const POSTS: Post[] = [
  {
    id: "binom", title: "이항분포, 같은 시행을 n번 반복할 때", tag: "확률분포", date: "12월 2주 · 4차시",
    lead: "성공 확률이 p인 시행을 n번 반복할 때, 성공 횟수 X의 분포를 이항분포 B(n, p)라고 합니다.",
    sections: [
      { h: "오늘 배운 것", list: ["독립시행: 매번 같은 조건, 결과가 서로 영향을 주지 않음", "성공 횟수 X는 0, 1, …, n 중 하나", "평균과 분산을 공식으로 바로 구할 수 있음"] },
      { h: "핵심 공식", formula: "P(X = k) = ₙCₖ · pᵏ · (1 − p)ⁿ⁻ᵏ", p: "평균 E(X) = np, 분산 V(X) = np(1 − p)" },
      { h: "예제", p: "동전을 10번 던질 때 앞면이 나오는 횟수 X는 B(10, 1/2)를 따른다. 따라서 평균은 10 × 1/2 = 5(번)." },
    ],
    check: { q: "주사위를 30번 던질 때 1의 눈이 나오는 횟수의 평균은?", a: "B(30, 1/6)이므로 평균은 30 × 1/6 = 5(번)" },
  },
  {
    id: "cond", title: "조건부확률, ‘~일 때’가 붙으면", tag: "확률", date: "12월 1주 · 3차시",
    lead: "사건 A가 일어났을 때 사건 B가 일어날 확률을 P(B|A)로 씁니다.",
    sections: [
      { h: "핵심 공식", formula: "P(B|A) = P(A ∩ B) / P(A)" },
      { h: "자주 하는 실수", list: ["P(B|A)와 P(A|B)를 바꿔 쓰기", "표본공간이 A로 줄어든다는 점을 잊기"] },
    ],
    check: { q: "P(A) = 0.5, P(A ∩ B) = 0.2일 때 P(B|A)는?", a: "0.2 / 0.5 = 0.4" },
  },
  {
    id: "indep", title: "독립과 종속, 서로 영향을 줄까", tag: "확률", date: "11월 4주 · 2차시",
    lead: "P(A ∩ B) = P(A)P(B)이면 두 사건은 서로 독립입니다.",
    sections: [{ h: "확인 방법", list: ["곱셈 공식이 성립하는지 계산", "P(B|A) = P(B)인지 확인"] }],
  },
  {
    id: "perm", title: "순열과 조합 다시 보기", tag: "경우의 수", date: "11월 3주 · 1차시",
    lead: "순서를 생각하면 순열, 생각하지 않으면 조합.",
    sections: [{ h: "핵심 공식", formula: "ₙPᵣ = n! / (n − r)!   ·   ₙCᵣ = n! / (r!(n − r)!)" }],
  },
];
const TAGS = ["전체", "경우의 수", "확률", "확률분포"];

const MEMO = `오늘 수업 메모
- 정규분포 들어감. 종 모양, 평균 m 표준편차 σ
- 표준화 Z=(X-m)/σ 꼭 강조
- 표준정규분포표 보는법 연습 (P(0≤Z≤1)=0.3413)
- 예: 키 평균170 표준편차5, 180이상 확률?
- 다음시간 이항분포→정규분포 근사`;

const AI_POST: Post = {
  id: "normal", title: "정규분포, 종 모양의 분포", tag: "확률분포", date: "12월 2주 · 5차시",
  lead: "평균 m, 표준편차 σ인 정규분포 N(m, σ²)는 평균을 중심으로 좌우 대칭인 종 모양입니다.",
  sections: [
    { h: "오늘 배운 것", list: ["정규분포 곡선은 평균 m에서 가장 높고 좌우 대칭", "표준화하면 어떤 정규분포든 표준정규분포 N(0, 1)로 바꿀 수 있음", "표준정규분포표로 확률을 읽음"] },
    { h: "핵심 공식", formula: "Z = (X − m) / σ", p: "예: P(0 ≤ Z ≤ 1) = 0.3413" },
    { h: "예제", p: "키가 N(170, 5²)를 따를 때 180cm 이상일 확률은 Z = (180 − 170)/5 = 2 이므로 P(Z ≥ 2) = 0.5 − 0.4772 = 0.0228." },
    { h: "다음 시간", p: "이항분포를 정규분포로 근사하기" },
  ],
  check: { q: "N(50, 10²)에서 X = 70을 표준화하면?", a: "Z = (70 − 50)/10 = 2" },
};

function PostView({ p, onBack }: { p: Post; onBack: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <article className={s.post}>
      <button className={s.back} onClick={onBack}>← 목록</button>
      <p className={s.meta}><span>#{p.tag}</span> {p.date}</p>
      <h2>{p.title}</h2>
      <p className={s.lead}>{p.lead}</p>
      {p.sections.map((sec) => (
        <section key={sec.h}>
          <h3>{sec.h}</h3>
          {sec.formula && <div className={s.formula}>{sec.formula}</div>}
          {sec.p && <p>{sec.p}</p>}
          {sec.list && <ul>{sec.list.map((l) => <li key={l}>{l}</li>)}</ul>}
        </section>
      ))}
      {p.check && (
        <div className={s.check}>
          <b>✏️ 확인 문제</b>
          <p>{p.check.q}</p>
          {open ? <p className={s.ans}>{p.check.a}</p> : <button onClick={() => setOpen(true)}>정답 보기</button>}
        </div>
      )}
    </article>
  );
}

function Notes() {
  const [posts, setPosts] = useState<Post[]>(POSTS);
  const [tag, setTag] = useState("전체");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Post | null>(null);
  const [writing, setWriting] = useState(false);
  const [memo, setMemo] = useState(MEMO);
  const [gen, setGen] = useState<"idle" | "run" | "done">("idle");
  const [shown, setShown] = useState(0);
  const total = AI_POST.sections.length + 2;

  useEffect(() => {
    if (gen !== "run") return;
    if (shown >= total) return;
    const t = setTimeout(() => {
      setShown(shown + 1);
      if (shown + 1 >= total) setGen("done");
    }, 550);
    return () => clearTimeout(t);
  }, [gen, shown, total]);

  const list = posts.filter((p) => (tag === "전체" || p.tag === tag) && (p.title + p.lead).includes(q.trim()));

  return (
    <div className={s.blog}>
      <header className={s.blogTop}>
        <div>
          <small>2학년 확률과 통계</small>
          <h1>김쌤의 수학 수업 노트</h1>
        </div>
        <button className={s.write} onClick={() => { setWriting(!writing); setOpen(null); }}>{writing ? "닫기" : "✍️ 새 글 (교사)"}</button>
      </header>

      {writing ? (
        <div className={s.writer}>
          <div className={s.pane}>
            <b>1. 수업 메모 붙여 넣기</b>
            <textarea value={memo} onChange={(e) => setMemo(e.target.value)} rows={10} />
            <button className={s.ai} disabled={gen === "run"} onClick={() => { setShown(0); setGen("run"); }}>
              {gen === "run" ? "AI가 정리하는 중…" : "✨ AI로 복습용 글 만들기"}
            </button>
            <small>실제 앱에서는 서버가 AI에게 보냅니다. API 키는 서버에만 있어요.</small>
          </div>
          <div className={s.pane + " " + s.preview}>
            <b>2. 미리 보기</b>
            {gen === "idle" ? <p className={s.wait}>왼쪽 버튼을 누르면 여기에 글이 만들어져요.</p> : (
              <div className={s.genPost}>
                {shown > 0 && <h2 className={s.fade}>{AI_POST.title}</h2>}
                {shown > 1 && <p className={s.fade + " " + s.lead}>{AI_POST.lead}</p>}
                {AI_POST.sections.slice(0, Math.max(0, shown - 2)).map((sec) => (
                  <section key={sec.h} className={s.fade}>
                    <h3>{sec.h}</h3>
                    {sec.formula && <div className={s.formula}>{sec.formula}</div>}
                    {sec.p && <p>{sec.p}</p>}
                    {sec.list && <ul>{sec.list.map((l) => <li key={l}>{l}</li>)}</ul>}
                  </section>
                ))}
                {gen === "run" && <span className={s.cursor} />}
                {gen === "done" && (
                  <button className={s.publish} onClick={() => {
                    if (!posts.some((p) => p.id === AI_POST.id)) setPosts([AI_POST, ...posts]);
                    setWriting(false); setGen("idle"); setOpen(AI_POST);
                  }}>게시하기 →</button>
                )}
              </div>
            )}
          </div>
        </div>
      ) : open ? (
        <PostView p={open} onBack={() => setOpen(null)} />
      ) : (
        <div className={s.listWrap}>
          <aside className={s.tags}>
            <input placeholder="🔍 검색" value={q} onChange={(e) => setQ(e.target.value)} />
            {TAGS.map((t) => (
              <button key={t} aria-pressed={tag === t} onClick={() => setTag(t)}>
                {t}<small>{t === "전체" ? posts.length : posts.filter((p) => p.tag === t).length}</small>
              </button>
            ))}
          </aside>
          <div className={s.list}>
            {list.map((p, i) => (
              <button key={p.id} className={s.item} onClick={() => setOpen(p)} data-first={i === 0}>
                <span className={s.meta}><span>#{p.tag}</span> {p.date}</span>
                <b>{p.title}</b>
                <p>{p.lead}</p>
              </button>
            ))}
            {list.length === 0 && <p className={s.wait}>검색 결과가 없어요.</p>}
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= 디지털 교실형: 진자 실험 ================= */
const G = 9.8;
const period = (cm: number) => 2 * Math.PI * Math.sqrt(cm / 100 / G);
const CLASS = (() => {
  let x = 11;
  const rnd = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: 26 }, () => {
    const L = 15 + Math.round(rnd() * 17) * 5;
    return { L, T: +(period(L) * (1 + (rnd() - 0.5) * 0.06)).toFixed(2) };
  });
})();

function Lab() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [L, setL] = useState(60);
  const [measuring, setMeasuring] = useState(false);
  const [watch, setWatch] = useState(0);
  const [result, setResult] = useState<number | null>(null);
  const [mine, setMine] = useState<{ L: number; T: number }[]>([]);
  const [sqrtAxis, setSqrtAxis] = useState(false);
  const stateRef = useRef({ th: 0.32, w: 0, L: 60 });

  function changeL(v: number) {
    setL(v); setResult(null);
    stateRef.current = { th: 0.32, w: 0, L: v };
  }

  useEffect(() => {
    const cv = canvasRef.current!; const ctx = cv.getContext("2d")!;
    let raf = 0, last = performance.now();
    const draw = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000); last = now;
      const st = stateRef.current, len = st.L / 100;
      for (let k = 0; k < 8; k++) { const h = dt / 8; st.w += -(G / len) * Math.sin(st.th) * h; st.th += st.w * h; }
      const W = cv.width, H = cv.height, px = 3.1 * st.L, ox = W / 2, oy = 26;
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(255,255,255,.06)"; ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 20) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
      for (let gy = 0; gy < H; gy += 20) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }
      ctx.fillStyle = "#8FA3B8"; ctx.fillRect(ox - 70, oy - 10, 140, 8);
      ctx.setLineDash([4, 5]); ctx.strokeStyle = "rgba(255,255,255,.25)";
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox, oy + px + 30); ctx.stroke(); ctx.setLineDash([]);
      const bx = ox + px * Math.sin(st.th), by = oy + px * Math.cos(st.th);
      ctx.strokeStyle = "#E8EEF5"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(bx, by); ctx.stroke();
      const g = ctx.createRadialGradient(bx - 5, by - 5, 2, bx, by, 16); g.addColorStop(0, "#FFE38A"); g.addColorStop(1, "#E0A21B");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#9FB3C8"; ctx.font = "600 13px monospace"; ctx.fillText(`L = ${st.L} cm`, 14, H - 14);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  function measure() {
    setMeasuring(true); setResult(null);
    const T = period(L), dur = T * 3, t0 = performance.now();
    const tick = () => {
      const e = (performance.now() - t0) / 1000;
      setWatch(Math.min(e, dur));
      if (e < dur) requestAnimationFrame(tick);
      else { setMeasuring(false); setResult(+(T * (1 + (Math.random() - 0.5) * 0.03)).toFixed(2)); }
    };
    requestAnimationFrame(tick);
  }

  const pts = useMemo(() => [...CLASS.map((p) => ({ ...p, me: false })), ...mine.map((p) => ({ ...p, me: true }))], [mine]);
  const X = (Lc: number) => sqrtAxis ? 40 + (Math.sqrt(Lc) / 10) * 300 : 40 + (Lc / 100) * 300;
  const Y = (T: number) => 200 - (T / 2.2) * 180;
  const coach = mine.length === 0 ? "줄 길이를 정하고 주기를 재 보세요. 길이가 길어지면 주기는 어떻게 될까요?"
    : mine.length === 1 ? "좋아요! 길이를 바꿔서 하나 더 재 보세요. 이번엔 길이를 4배로 해 볼까요?"
      : sqrtAxis ? "√L 축에서 점들이 거의 직선이에요. 그렇다면 주기 T와 √L은 어떤 관계일까요?"
        : "점들이 곡선을 그리네요. 아래 ‘√L 축으로 보기’를 눌러 보면 어떤 모양이 될까요?";

  return (
    <div className={s.lab}>
      <header className={s.labTop}>
        <div><small>물리학Ⅰ · 디지털 교실</small><h1>진자의 주기는 무엇으로 정해질까?</h1></div>
        <span className={s.badge}>2학년 3반 실험실</span>
      </header>
      <div className={s.labGrid}>
        <div className={s.rig}>
          <canvas ref={canvasRef} width={420} height={380} className={s.canvas} />
          <div className={s.controls}>
            <label>줄 길이 <b>{L} cm</b>
              <input type="range" min={20} max={100} step={5} value={L} onChange={(e) => changeL(+e.target.value)} disabled={measuring} />
            </label>
            <div className={s.watch}>
              <span>⏱ {watch.toFixed(2)}초</span>
              <button onClick={measure} disabled={measuring}>{measuring ? "3번 왕복 재는 중…" : "주기 재기 (3번 왕복)"}</button>
            </div>
            {result !== null && (
              <div className={s.res}>
                <span>주기 T ≈ <b>{result}초</b></span>
                <button onClick={() => { setMine([...mine, { L, T: result }]); setResult(null); }}>반 그래프에 제출 →</button>
              </div>
            )}
          </div>
        </div>
        <div className={s.chartCard}>
          <div className={s.chartHead}>
            <b>반 전체 측정값</b><small>{pts.length}개 · 내 값 {mine.length}개</small>
          </div>
          <svg viewBox="0 0 360 230" className={s.plot}>
            <line x1="40" y1="200" x2="350" y2="200" className={s.axis} />
            <line x1="40" y1="14" x2="40" y2="200" className={s.axis} />
            {[0.5, 1, 1.5, 2].map((t) => <g key={t}><line x1="40" x2="350" y1={Y(t)} y2={Y(t)} className={s.gridl} /><text x="32" y={Y(t) + 4} textAnchor="end">{t}</text></g>)}
            {(sqrtAxis ? [2, 4, 6, 8, 10] : [20, 40, 60, 80, 100]).map((v) => {
              const x = sqrtAxis ? 40 + (v / 10) * 300 : 40 + (v / 100) * 300;
              return <text key={v} x={x} y="216" textAnchor="middle">{v}</text>;
            })}
            <text x="350" y="228" textAnchor="end" className={s.axTitle}>{sqrtAxis ? "√L (√cm)" : "줄 길이 L (cm)"}</text>
            <text x="44" y="12" className={s.axTitle}>주기 T (초)</text>
            {pts.map((p, i) => <circle key={i} cx={X(p.L)} cy={Y(p.T)} r={p.me ? 6 : 4} className={p.me ? s.me : s.dot} />)}
          </svg>
          <button className={s.toggle} aria-pressed={sqrtAxis} onClick={() => setSqrtAxis(!sqrtAxis)}>{sqrtAxis ? "L 축으로 보기" : "√L 축으로 보기"}</button>
          <div className={s.coach}><span>💡</span><div><small>생각해 볼 질문</small><p>{coach}</p></div></div>
        </div>
      </div>
    </div>
  );
}

/* ================= 휴대폰 화면 ================= */
function PhoneList() {
  return (
    <div className={s.pm}>
      <header className={s.pmHead}><small>2학년 확률과 통계</small><b>김쌤의 수학 노트</b></header>
      <div className={s.pmSearch}><Search size={15} />단원, 개념 검색</div>
      <div className={s.pmChips}>{TAGS.map((t, i) => <span key={t} data-on={i === 0}>{t}</span>)}</div>
      <div className={s.pmNew}><Sparkles size={14} />새 글 · 정규분포, 종 모양의 분포</div>
      <div className={s.pmList}>
        {POSTS.slice(0, 3).map((p) => (
          <div key={p.id}><span className={s.meta}><span>#{p.tag}</span>{p.date}</span><b>{p.title}</b><p>{p.lead}</p></div>
        ))}
      </div>
      <nav className={s.pmTab}><span data-on="true"><Home size={18} />홈</span><span><BookOpen size={18} />단원</span><span><Search size={18} />검색</span></nav>
    </div>
  );
}

function PhonePost() {
  const [open, setOpen] = useState(false);
  const p = POSTS[0];
  return (
    <div className={s.pm}>
      <div className={s.pmBar}><ArrowLeft size={18} /><span>김쌤의 수학 노트</span></div>
      <article className={s.pmPost}>
        <span className={s.meta}><span>#{p.tag}</span>{p.date}</span>
        <h4>{p.title}</h4>
        <p className={s.pmLead}>{p.lead}</p>
        <div className={s.formula + " " + s.pmFormula}>P(X = k) = ₙCₖ pᵏ(1−p)ⁿ⁻ᵏ</div>
        <p className={s.pmSmall}>평균 E(X) = np · 분산 V(X) = np(1 − p)</p>
        <div className={s.check + " " + s.pmCheck}>
          <b>✏️ 확인 문제</b>
          <p>{p.check!.q}</p>
          {open ? <p className={s.ans}>{p.check!.a}</p> : <button onClick={() => setOpen(true)}>정답 보기</button>}
        </div>
      </article>
      <div className={s.pmNext}><span>다음 글</span><b>조건부확률</b><ChevronRight size={16} /></div>
    </div>
  );
}

function PhoneWrite() {
  return (
    <div className={s.pm}>
      <div className={s.pmBar}><ArrowLeft size={18} /><span>새 글 · 교사</span></div>
      <small className={s.pmLbl}>수업 메모</small>
      <pre className={s.pmMemo}>{MEMO.split("\n").slice(1, 5).join("\n")}</pre>
      <button className={s.ai}><Sparkles size={15} /> AI로 복습용 글 만들기</button>
      <small className={s.pmLbl}>미리 보기</small>
      <div className={s.pmGen}>
        <b>{AI_POST.title}</b>
        <p>{AI_POST.lead}</p>
        <div className={s.formula + " " + s.pmFormula}>Z = (X − m) / σ</div>
        <span className={s.cursor} />
      </div>
      <button className={s.publish + " " + s.pmPublish}>게시하기</button>
    </div>
  );
}

function PhoneLab() {
  const [sent, setSent] = useState(false);
  return (
    <div className={s.pmLab}>
      <header><small>물리학Ⅰ · 실험실</small><b>진자의 주기</b></header>
      <div className={s.swingBox}>
        <svg viewBox="0 0 200 170" className={s.swingSvg}>
          <rect x="60" y="8" width="80" height="6" rx="3" fill="#8FA3B8" />
          <g className={s.swing}><line x1="100" y1="14" x2="100" y2="128" stroke="#E8EEF5" strokeWidth="2" /><circle cx="100" cy="134" r="13" fill="#F5C04A" /></g>
        </svg>
        <span>L = 60 cm</span>
      </div>
      <div className={s.pmSlider}><small>줄 길이</small><i><em style={{ width: "50%" }} /></i></div>
      <div className={s.pmWatch}><Timer size={18} /><b>4.66</b><small>초 · 3번 왕복</small></div>
      <div className={s.pmRes}><span>주기 T ≈ <b>1.55초</b></span></div>
      <button className={s.pmSend} data-sent={sent} onClick={() => setSent(true)}>{sent ? "제출 완료 · 반 그래프에 추가됨" : <><Upload size={16} />반 그래프에 제출</>}</button>
      <small className={s.pmFoot}>7번 · 별 · 입장 코드 4821</small>
    </div>
  );
}

const LIB_USE = [
  { n: "Matter.js", t: "진자·충돌 같은 물리 움직임" },
  { n: "Motion", t: "그래프 점과 카드가 부드럽게 나타나기" },
  { n: "Mafs", t: "√L 축처럼 조작하는 수학 그래프" },
];

export default function ArchiveDemo() {
  return (
    <div className={s.page}>
      <DemoBanner title="수업 아카이브" />
      <AppHero icon={<BookOpen size={32} />} name="수업 아카이브" color="#C8553D"
        tagline="내 수업을 한곳에 쌓는 웹앱. 글로 쌓는 노트형, 움직이는 화면으로 쌓는 디지털 교실형"
        chips={["🔑 AI 정리 (노트형)", "🎞 애니메이션 라이브러리 (교실형)", "👥 실험 데이터 모으기"]} />

      <Section title="① 수업 노트형 · 김쌤의 수학 노트" sub="교사가 수업 메모를 붙여 넣으면 AI가 복습용 글로 정리하고, 학생은 휴대폰으로 언제든 다시 봅니다. 위 화면에서 ‘새 글’을 눌러 보세요.">
        <Browser url="kim-math-note.vercel.app"><Notes /></Browser>
        <div className="dv-phones">
          <Phone label="학생 · 글 목록"><PhoneList /></Phone>
          <Phone label="학생 · 복습 글 읽기"><PhonePost /></Phone>
          <Phone label="교사 · 휴대폰에서 새 글"><PhoneWrite /></Phone>
        </div>
      </Section>

      <Section title="② 디지털 교실형 · 2학년 3반 실험실" sub="움직이고 조작하는 수업 화면. 학생이 휴대폰으로 측정값을 내면 교실 화면의 반 그래프에 모입니다. 줄 길이를 바꿔 재 보세요.">
        <div className={s.labRow}>
          <Browser url="class23-lab.vercel.app/pendulum"><Lab /></Browser>
          <Phone label="학생 휴대폰 · 측정값 제출" dark><PhoneLab /></Phone>
        </div>
        <div className={s.libs}>
          <b>이 화면에 쓰는 라이브러리</b>
          {LIB_USE.map((l) => <div key={l.n}><FlaskConical size={15} /><code>{l.n}</code><span>{l.t}</span></div>)}
        </div>
      </Section>
    </div>
  );
}

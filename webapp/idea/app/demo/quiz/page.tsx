"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart3, Check, ChevronRight, CircleAlert, Clock, Flame, Home, LayoutDashboard, MoreHorizontal, PenLine,
  Play, Plus, RefreshCw, Settings, Sparkles, Trophy, User, Users, Wand2, Zap,
} from "lucide-react";
import { DemoBanner } from "@/components/DemoBanner";
import { AppHero, Browser, Phone, Section } from "@/components/Devices";
import s from "./quiz.module.css";

const COLORS = ["#F0544F", "#3D7EF0", "#F5B12E", "#2FAE6E"];
const SHAPES = ["▲", "◆", "●", "■"];

/* ---------------- 공통: 교사용 사이드바 ---------------- */
function Sidebar({ active }: { active: string }) {
  const items = [
    { k: "home", icon: <Home size={17} />, t: "홈" },
    { k: "quiz", icon: <LayoutDashboard size={17} />, t: "내 퀴즈" },
    { k: "report", icon: <BarChart3 size={17} />, t: "리포트" },
    { k: "class", icon: <Users size={17} />, t: "우리 반" },
    { k: "set", icon: <Settings size={17} />, t: "설정" },
  ];
  return (
    <aside className={s.side}>
      <div className={s.logo}><span><Zap size={16} fill="#fff" /></span>퀴즈룸</div>
      <button className={s.newBtn}><Plus size={16} />새 퀴즈</button>
      <nav>{items.map((i) => <a key={i.k} data-on={active === i.k}>{i.icon}{i.t}</a>)}</nav>
      <div className={s.me}><span>김</span><div><b>김민지 선생님</b><small>2학년 수학</small></div></div>
    </aside>
  );
}

/* ---------------- ① 퀴즈 만들기 (정적) ---------------- */
const GEN = [
  { q: "주사위 2개를 던질 때, 두 눈의 합이 7일 확률은?", o: ["1/12", "1/6", "1/4", "1/3"], a: 1 },
  { q: "동전 3개를 던질 때, 앞면이 정확히 2개 나올 확률은?", o: ["1/8", "1/4", "3/8", "1/2"], a: 2 },
  { q: "이항분포 B(10, 0.3)의 평균은?", o: ["0.3", "3", "7", "2.1"], a: 1 },
];
function Builder() {
  return (
    <div className={s.app}>
      <Sidebar active="quiz" />
      <main className={s.main}>
        <div className={s.crumb}>내 퀴즈 <ChevronRight size={14} /> <b>새 퀴즈</b></div>
        <div className={s.titleRow}>
          <h3>이항분포 개념 확인</h3>
          <span className={s.draft}>초안 · 자동 저장됨</span>
        </div>
        <div className={s.aiCard}>
          <div className={s.aiHead}><span><Sparkles size={15} /></span><b>AI로 문항 만들기</b></div>
          <div className={s.prompt}>2학년 확률과 통계, 이항분포 단원. 수업 시작 전에 개념을 확인하는 문제로 만들어줘.</div>
          <div className={s.aiOpts}>
            <span>문항 수 <b>5</b></span><span>난이도 <b>보통</b></span><span>유형 <b>4지선다</b></span>
            <button><Wand2 size={15} />다시 만들기</button>
          </div>
        </div>
        <div className={s.qList}>
          {GEN.map((g, i) => (
            <div key={i} className={s.qCard}>
              <div className={s.qTop}><span className={s.qNo}>{i + 1}</span><p>{g.q}</p><PenLine size={15} className={s.qIcon} /><MoreHorizontal size={15} className={s.qIcon} /></div>
              <div className={s.qOpts}>
                {g.o.map((o, k) => (
                  <span key={k} data-ok={k === g.a}><i style={{ background: COLORS[k] }}>{SHAPES[k]}</i>{o}{k === g.a && <Check size={14} strokeWidth={3} />}</span>
                ))}
              </div>
            </div>
          ))}
          <div className={s.more}>+ 2문항 더 · 아래로 스크롤</div>
        </div>
      </main>
      <aside className={s.panel}>
        <b className={s.panelTitle}>진행 설정</b>
        <div className={s.setRow}><Clock size={15} />제한 시간<span>30초</span></div>
        <div className={s.setRow}><Trophy size={15} />빠를수록 점수 ↑<i className={s.toggle} data-on="true" /></div>
        <div className={s.setRow}><RefreshCw size={15} />보기 순서 섞기<i className={s.toggle} data-on="true" /></div>
        <div className={s.setRow}><User size={15} />번호·닉네임으로 입장<i className={s.toggle} data-on="true" /></div>
        <div className={s.preview}>
          <small>학생 화면 미리 보기</small>
          <div className={s.miniPhone}>{[0, 1, 2, 3].map((k) => <i key={k} style={{ background: COLORS[k] }} />)}</div>
        </div>
        <button className={s.start}><Play size={16} fill="#fff" />실시간으로 시작</button>
        <button className={s.ghost}>숙제로 내기 (게임·랭킹형)</button>
      </aside>
    </div>
  );
}

/* ---------------- ② 수업 중: 교실 TV + 학생 휴대폰 (움직임) ---------------- */
const LIVE_Q = GEN.map((g, i) => ({ ...g, weights: [[3, 14, 6, 3], [2, 7, 13, 4], [3, 17, 2, 4]][i] }));
const CLASS_SIZE = 28;

function FakeQR({ seed }: { seed: number }) {
  const cells = useMemo(() => {
    const n = 21, out: [number, number][] = [];
    const rnd = (r: number, c: number) => { const v = Math.sin(r * 12.9898 + c * 78.233 + seed * 3.7) * 43758.5453; return v - Math.floor(v); };
    const fin = (r: number, c: number) => [[0, 0], [0, n - 7], [n - 7, 0]].find(([fr, fc]) => r >= fr && r < fr + 7 && c >= fc && c < fc + 7);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const f = fin(r, c);
      if (f) { const dr = r - f[0], dc = c - f[1]; if (Math.min(dr, dc, 6 - dr, 6 - dc) !== 1) out.push([r, c]); }
      else if (rnd(r, c) > 0.52) out.push([r, c]);
    }
    return out;
  }, [seed]);
  return (
    <svg viewBox="-2 -2 25 25" className={s.qr} aria-label="입장 QR(시안)">
      <rect x="-2" y="-2" width="25" height="25" fill="#fff" />
      {cells.map(([r, c]) => <rect key={r + "-" + c} x={c} y={r} width="1.02" height="1.02" fill="#111" />)}
    </svg>
  );
}

function Live() {
  const [qi, setQi] = useState(0);
  const [counts, setCounts] = useState([0, 0, 0, 0]);
  const [mine, setMine] = useState<number | null>(null);
  const [revealed, setReveal] = useState(false);
  const [left, setLeft] = useState(30);
  const reveal = revealed || left === 0;
  const Q = LIVE_Q[qi];
  const total = counts.reduce((a, b) => a + b, 0);

  useEffect(() => {
    if (reveal) return;
    const t = setInterval(() => {
      setLeft((l) => Math.max(0, l - 1));
      setCounts((c) => {
        const sum = c.reduce((a, b) => a + b, 0);
        if (sum >= CLASS_SIZE - 1) return c;
        const add = Math.random() < 0.75 ? 1 + Math.floor(Math.random() * 2) : 0;
        const next = [...c];
        for (let k = 0; k < add; k++) {
          const w = Q.weights, tw = w.reduce((a, b) => a + b, 0);
          let r = Math.random() * tw, i = 0;
          while (r > w[i]) { r -= w[i]; i++; }
          next[i]++;
        }
        return next;
      });
    }, 700);
    return () => clearInterval(t);
  }, [qi, reveal, Q.weights]);

  function answer(i: number) {
    if (mine !== null || reveal) return;
    setMine(i);
    setCounts((c) => c.map((v, k) => (k === i ? v + 1 : v)));
  }
  function next() { setQi((qi + 1) % LIVE_Q.length); setCounts([0, 0, 0, 0]); setMine(null); setReveal(false); setLeft(30); }
  const max = Math.max(1, ...counts);
  const wrong = counts.map((c, i) => (i === Q.a ? -1 : c));
  const confuse = Q.o[wrong.indexOf(Math.max(...wrong))];

  return (
    <div className={s.liveWrap}>
      <Browser url="quizroom.vercel.app/live/4821">
        <section className={s.screen}>
          <header className={s.screenTop}>
            <span className={s.brandSm}><Zap size={13} fill="#fff" />퀴즈룸</span>
            <span className={s.pill}>2학년 3반 · 이항분포 개념 확인</span>
            <span className={s.qno}>{qi + 1} / {LIVE_Q.length}</span>
            <span className={s.timer} data-low={left <= 5 && !reveal}>{reveal ? "마감" : left}</span>
          </header>
          <h2 className={s.bigQ}>{Q.q}</h2>
          <div className={s.chart}>
            {Q.o.map((o, i) => {
              const ok = reveal && i === Q.a;
              return (
                <div key={i} className={s.barCol} data-dim={reveal && !ok}>
                  <span className={s.barNum}>{counts[i]}</span>
                  <div className={s.barTrack}><i style={{ height: (counts[i] / max) * 100 + "%", background: COLORS[i] }} /></div>
                  <span className={s.barLbl} style={{ background: COLORS[i] }}>{SHAPES[i]} {o}{ok && <Check size={16} strokeWidth={3} />}</span>
                </div>
              );
            })}
          </div>
          <footer className={s.screenFoot}>
            <div className={s.joinBox}><FakeQR seed={qi + 3} /><div><small>quizroom.vercel.app</small><b>4821</b></div></div>
            <div className={s.resp}><b>{total}</b><small>/ {CLASS_SIZE} 응답</small></div>
            <div className={s.ctrl}>
              {!reveal ? <button onClick={() => setReveal(true)}>정답 공개</button> : <button onClick={next}>다음 문제 <ChevronRight size={17} /></button>}
              {reveal && <p>정답률 <b>{total ? Math.round((counts[Q.a] / total) * 100) : 0}%</b> · 많이 헷갈린 답 {confuse}</p>}
            </div>
          </footer>
        </section>
      </Browser>
      <Phone label="학생 휴대폰 · 직접 눌러 보세요">
        <div className={s.stu}>
          <div className={s.stuTop}><span>7번 · 별</span><b>{qi + 1}/{LIVE_Q.length}</b><span className={s.stuTime}>{reveal ? "–" : left}</span></div>
          <p className={s.stuHint}>{reveal ? (mine === null ? "시간이 끝났어요" : mine === Q.a ? "정답이에요!" : "아쉬워요") : mine === null ? "TV 화면의 문제를 보고 답을 고르세요" : "제출 완료 · 잠시 기다려요"}</p>
          <div className={s.stuOpts}>
            {Q.o.map((o, i) => (
              <button key={i} onClick={() => answer(i)} style={{ background: COLORS[i] }} data-picked={mine === i} data-faded={mine !== null && mine !== i}>
                <span>{SHAPES[i]}</span>{o}
              </button>
            ))}
          </div>
          {reveal && mine !== null && (
            <div className={s.stuResult} data-ok={mine === Q.a}>
              {mine === Q.a ? <><Check size={20} strokeWidth={3} />+ 940점 · 3위</> : <><CircleAlert size={20} />정답은 {Q.o[Q.a]}</>}
            </div>
          )}
        </div>
      </Phone>
    </div>
  );
}

/* ---------------- ③ 학생 모바일: 게임·랭킹형 ---------------- */
const WORDS = [
  { w: "photosynthesis", o: ["광합성", "호흡", "증산", "발효"], a: 0 },
  { w: "evaporation", o: ["응결", "증발", "승화", "융해"], a: 1 },
  { w: "gravity", o: ["마찰력", "부력", "중력", "탄성력"], a: 2 },
  { w: "ecosystem", o: ["생태계", "먹이 사슬", "서식지", "개체군"], a: 0 },
  { w: "molecule", o: ["원자", "이온", "전자", "분자"], a: 3 },
];
const RANK = [["3번 민트", 1180], ["12번 고래", 1090], ["7번 별", 1020], ["21번 하늘", 940], ["5번 콩", 880], ["17번 별빛", 810]] as const;
const TIME = 8;

function GameHome() {
  return (
    <div className={s.gHome}>
      <div className={s.gHello}><small>안녕, 7번 별!</small><b>오늘의 단어 챌린지</b></div>
      <div className={s.gStreak}><Flame size={22} fill="#FF8A3D" color="#FF8A3D" /><div><b>5일 연속</b><small>내일도 하면 6일!</small></div></div>
      <div className={s.gHeroCard}>
        <small>통합과학 · 3단원</small>
        <b>과학 영단어 스피드</b>
        <p>5문제 · 문제당 8초</p>
        <span className={s.gPlay}><Play size={16} fill="#fff" />도전하기</span>
      </div>
      <div className={s.gList}>
        <div><span style={{ background: "#E8F1FF" }}>🧪</span><b>원소 기호 맞히기</b><small>완료 · 820점</small></div>
        <div><span style={{ background: "#FFF1E5" }}>🌍</span><b>지구계와 순환</b><small>새 문제 10개</small></div>
      </div>
      <nav className={s.tab}><span data-on="true"><Home size={19} />홈</span><span><Trophy size={19} />랭킹</span><span><User size={19} />내 기록</span></nav>
    </div>
  );
}

function GamePlay() {
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [left, setLeft] = useState(TIME);
  const [done, setDone] = useState(false);
  const startRef = useRef(0);
  const leftRef = useRef(TIME);

  useEffect(() => {
    if (done || picked !== null) return;
    startRef.current = Date.now();
    const t = setInterval(() => {
      const l = Math.max(0, TIME - (Date.now() - startRef.current) / 1000);
      leftRef.current = l; setLeft(l);
      if (l <= 0) { clearInterval(t); setPicked(-1); setCombo(0); }
    }, 100);
    return () => clearInterval(t);
  }, [i, picked, done]);

  useEffect(() => {
    if (picked === null) return;
    const t = setTimeout(() => {
      if (i + 1 >= WORDS.length) setDone(true);
      else { setI(i + 1); setPicked(null); setLeft(TIME); }
    }, 900);
    return () => clearTimeout(t);
  }, [picked, i]);

  function choose(k: number) {
    if (picked !== null) return;
    setPicked(k);
    if (k === WORDS[i].a) { setScore((sc) => sc + 100 + Math.round(leftRef.current * 12) + combo * 20); setCombo((c) => c + 1); }
    else setCombo(0);
  }
  if (done) {
    return (
      <div className={s.gPlayWrap}>
        <div className={s.gDone}>
          <Trophy size={44} color="#F5B12E" fill="#FFE29A" />
          <small>내 점수</small><b>{score}</b>
          <button onClick={() => { setI(0); setScore(0); setCombo(0); setPicked(null); setLeft(TIME); setDone(false); }}>다시 도전</button>
        </div>
      </div>
    );
  }
  const W = WORDS[i];
  return (
    <div className={s.gPlayWrap}>
      <div className={s.gPlayTop}><span>{i + 1}/{WORDS.length}</span>{combo >= 2 && <em><Flame size={13} fill="#fff" />{combo}연속</em>}<b>{score}</b></div>
      <div className={s.gTime}><i style={{ width: (left / TIME) * 100 + "%" }} data-low={left < 3} /></div>
      <div className={s.gWord}><small>이 단어의 뜻은?</small><b>{W.w}</b></div>
      <div className={s.gOpts}>
        {W.o.map((o, k) => (
          <button key={k} onClick={() => choose(k)} data-state={picked === null ? "" : k === W.a ? "right" : k === picked ? "wrong" : "dim"}>{o}</button>
        ))}
      </div>
    </div>
  );
}

function GameRank() {
  return (
    <div className={s.gRank}>
      <b className={s.gRankTitle}>이번 주 2학년 3반</b>
      <div className={s.podium}>
        {[1, 0, 2].map((k) => (
          <div key={k} data-place={k + 1}>
            <span className={s.avatar}>{RANK[k][0].split(" ")[1][0]}</span>
            <small>{RANK[k][0]}</small>
            <div className={s.block}><b>{k + 1}</b><small>{RANK[k][1]}</small></div>
          </div>
        ))}
      </div>
      <ol className={s.rankList}>
        {RANK.slice(3).map(([n, p], k) => <li key={n}><span>{k + 4}</span>{n}<b>{p}</b></li>)}
      </ol>
      <div className={s.meBar}><span>3</span>7번 별 (나)<b>1020</b></div>
      <nav className={s.tab}><span><Home size={19} />홈</span><span data-on="true"><Trophy size={19} />랭킹</span><span><User size={19} />내 기록</span></nav>
    </div>
  );
}

/* ---------------- ④ 결과 리포트 (정적) ---------------- */
function Report() {
  const acc = [86, 71, 39, 92, 64];
  return (
    <div className={s.app}>
      <Sidebar active="report" />
      <main className={s.main + " " + s.wide}>
        <div className={s.crumb}>리포트 <ChevronRight size={14} /> <b>이항분포 개념 확인 · 12월 9일</b></div>
        <div className={s.kpis}>
          <div><small>참여</small><b>26<span>/28명</span></b></div>
          <div><small>평균 정답률</small><b>70<span>%</span></b></div>
          <div><small>평균 응답 시간</small><b>11.4<span>초</span></b></div>
          <div data-warn="true"><small>가장 어려운 문항</small><b>3번<span> · 39%</span></b></div>
        </div>
        <div className={s.repGrid}>
          <div className={s.repCard}>
            <b>문항별 정답률</b>
            <div className={s.hbars}>
              {acc.map((a, i) => (
                <div key={i}><span>{i + 1}번</span><i><em style={{ width: a + "%" }} data-low={a < 50} /></i><b>{a}%</b></div>
              ))}
            </div>
          </div>
          <div className={s.repCard + " " + s.insight}>
            <span className={s.aiTag}><Sparkles size={13} />AI 오답 분석</span>
            <b>3번에서 ‘7’을 고른 학생이 많아요</b>
            <p>평균 np와 분산 np(1−p)를 헷갈린 것으로 보여요. 다음 수업 도입에서 두 공식을 나란히 비교해 보면 좋겠어요.</p>
            <button>비슷한 문항 3개 만들기</button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function QuizDemo() {
  return (
    <div className={s.page}>
      <DemoBanner title="수업 퀴즈" />
      <AppHero icon={<Zap size={34} fill="#fff" />} name="퀴즈룸" color="#6D4AFF"
        tagline="AI가 문항을 만들고, 학생은 QR로 들어와 푸는 수업 퀴즈"
        chips={["🔑 AI 문항 생성", "👥 응답 모으기", "🧭 교사 웹 · 학생 모바일"]} />

      <Section title="① 교사 · 퀴즈 만들기" sub="단원과 목적만 적으면 AI가 문항 초안을 만들고, 교사는 고치기만 합니다.">
        <Browser url="quizroom.vercel.app/quiz/new"><Builder /></Browser>
      </Section>

      <Section title="② 수업 중 · 교실 TV와 학생 휴대폰" sub="실시간형. 휴대폰에서 답을 눌러 보세요. 다른 학생 응답은 자동으로 들어옵니다.">
        <Live />
      </Section>

      <Section title="③ 학생 · 게임·랭킹형 (모바일)" sub="숙제나 쉬는 시간에 혼자 푸는 방식. 가운데 화면은 직접 플레이할 수 있어요.">
        <div className="dv-phones">
          <Phone label="홈"><GameHome /></Phone>
          <Phone label="플레이 · 직접 해 보세요"><GamePlay /></Phone>
          <Phone label="반 랭킹"><GameRank /></Phone>
        </div>
      </Section>

      <Section title="④ 교사 · 결과 리포트" sub="응답은 구글 시트에 모이고, 리포트와 AI 오답 분석으로 다음 수업을 준비합니다.">
        <Browser url="quizroom.vercel.app/report/4821"><Report /></Browser>
      </Section>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ALL_CHOICES, type CardId } from "@/lib/cards";
import { Mockup } from "@/components/Mockups";

export default function PickPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [choice, setChoice] = useState<CardId | "">("");
  const [appName, setAppName] = useState("");
  const [sentence, setSentence] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim()) return setError("이름을 적어 주세요.");
    if (!choice) return setError("카드를 하나 골라 주세요.");
    if (choice === "free" && !appName.trim()) return setError("자율을 골랐다면 앱 이름을 적어 주세요.");
    if (!sentence.trim()) return setError("한 문장을 적어 주세요.");
    setBusy(true);
    try {
      const res = await fetch("/api/picks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, choice, appName, sentence }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "저장하지 못했습니다.");
      router.push("/board?me=" + encodeURIComponent(name.trim()));
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form className="pick" onSubmit={submit}>
      <section className="hero small">
        <h1>내 웹앱 고르기</h1>
        <p className="goal">세 가지만 적으면 끝입니다. 같은 이름으로 다시 제출하면 내 선택이 바뀝니다.</p>
      </section>

      <section className="step">
        <h2><span className="n">1</span>이름</h2>
        <input className="field" value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder="예: 김민지" autoComplete="name" />
      </section>

      <section className="step">
        <h2><span className="n">2</span>만들고 싶은 웹앱</h2>
        <div className="choices" role="radiogroup" aria-label="만들고 싶은 웹앱">
          {ALL_CHOICES.map((c) => (
            <button
              type="button"
              key={c.id}
              role="radio"
              aria-checked={choice === c.id}
              className={"choice" + (choice === c.id ? " on" : "")}
              onClick={() => setChoice(c.id)}
            >
              <Mockup id={c.id} />
              <span className="ct"><span className="no">{c.no}</span>{c.title}</span>
              <small>{c.summary}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="step">
        <h2><span className="n">3</span>한 문장으로</h2>
        {choice === "free" && (
          <label className="lbl">
            앱 이름
            <input className="field" value={appName} onChange={(e) => setAppName(e.target.value)} maxLength={40} placeholder="예: 공문 할 일 보드" />
          </label>
        )}
        <label className="lbl">
          {choice === "free" ? "누가 언제 쓰는, 무엇을 해 주는 웹앱인가요?" : "내 교과·학년에 맞게 어떻게 바꿀지 적어 주세요."}
          <textarea
            className="field"
            rows={3}
            value={sentence}
            onChange={(e) => setSentence(e.target.value)}
            maxLength={200}
            placeholder={choice === "free"
              ? "예: 업무 담당 교사가 공문 PDF를 올리면, AI가 할 일과 마감일을 뽑아 표로 모아 주는 웹앱"
              : "예: 2학년 확률 단원에서 수업 시작 5분 동안 QR로 푸는 개념 확인 퀴즈"}
          />
        </label>
        <p className="count">{sentence.length} / 200</p>
      </section>

      {error && <p className="error" role="alert">{error}</p>}
      <div className="cta">
        <button className="btn" type="submit" disabled={busy}>{busy ? "저장하는 중…" : "제출하고 결과판 보기 →"}</button>
      </div>
    </form>
  );
}

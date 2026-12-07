"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ALL_CHOICES, type CardId } from "@/lib/cards";
import { Mockup } from "@/components/Mockups";

export default function PickPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [choice, setChoice] = useState<CardId>("free");
  const [appName, setAppName] = useState("");
  const [sentence, setSentence] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim()) return setError("이름을 적어 주세요.");
    if (!appName.trim()) return setError("만들고 싶은 웹 페이지 이름을 적어 주세요.");
    if (!sentence.trim()) return setError("한 문장 설명을 적어 주세요.");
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
        <h1>만들고 싶은 것 제출하기</h1>
        <p className="goal">만들고 싶은 나만의 웹 페이지를 적어 주세요. 같은 이름으로 다시 제출하면 고쳐집니다.</p>
      </section>

      <section className="step">
        <h2><span className="n">1</span>이름</h2>
        <input className="field" value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder="예: 김민지" autoComplete="name" />
      </section>

      <section className="step">
        <h2><span className="n">2</span>만들고 싶은 웹 페이지</h2>
        <label className="lbl">
          웹 페이지 이름
          <input className="field" value={appName} onChange={(e) => setAppName(e.target.value)} maxLength={40} placeholder="예: 우리 가족 제주 여행 플래너" />
        </label>
        <label className="lbl">
          누가 언제 쓰는, 무엇을 해 주는 페이지인가요?
          <textarea
            className="field"
            rows={3}
            value={sentence}
            onChange={(e) => setSentence(e.target.value)}
            maxLength={200}
            placeholder="예: 가족이 함께 일정·맛집·준비물을 적고 휴대폰으로 같이 보는 여행 계획 페이지"
          />
        </label>
        <p className="count">{sentence.length} / 200</p>
      </section>

      <section className="step">
        <h2><span className="n">3</span>참고한 예시 <small className="opt">(선택)</small></h2>
        <p className="lead">예시에서 아이디어를 얻었다면 골라 주세요. 아니면 그대로 두면 됩니다.</p>
        <div className="choices" role="radiogroup" aria-label="참고한 예시">
          {[...ALL_CHOICES.filter((c) => c.id === "free"), ...ALL_CHOICES.filter((c) => c.id !== "free")].map((c) => (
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

      {error && <p className="error" role="alert">{error}</p>}
      <div className="cta">
        <button className="btn" type="submit" disabled={busy}>{busy ? "저장하는 중…" : "제출하고 결과판 보기 →"}</button>
      </div>
    </form>
  );
}

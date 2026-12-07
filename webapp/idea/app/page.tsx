import Link from "next/link";
import { CARDS, LIBRARIES } from "@/lib/cards";
import { Mockup } from "@/components/Mockups";

export default function Home() {
  return (
    <>
      <section className="hero">
        <p className="meta"><b>개인 프로젝트</b> · 정하는 데 약 10분</p>
        <h1>내 웹 페이지 프로젝트 정하기</h1>
        <p className="goal"><span className="mark">나만의 웹 페이지</span>를 하나 만들어 봅니다. 이왕 만드는 거, <b>평소에 실제로 쓸 만한 것</b>으로 정해 보세요. 만들고 싶은 것을 적어 제출하면, 다른 선생님들의 아이디어도 결과판에서 함께 볼 수 있어요.</p>
        <div className="cta">
          <Link className="btn" href="/pick">만들고 싶은 것 제출하기 →</Link>
          <Link className="btn ghost" href="/board">결과판 보기</Link>
        </div>
      </section>

      <section className="step">
        <h2><span className="n">1</span>무엇을 만들어도 좋아요</h2>
        <p className="lead">꼭 교과와 연결하지 않아도 됩니다. <b>내가 자주 쓰거나, 있으면 좋겠다고 생각했던 것</b>이면 충분해요.</p>
        <div className="topics">
          <div><b>🏫 수업</b><p>수업 퀴즈, 단원 복습 페이지, 수업 자료 모음</p></div>
          <div><b>📋 학급·업무</b><p>출결 체크, 특별실 예약, 제출물 현황판, 회의록 정리</p></div>
          <div><b>🔮 재미</b><p>심리 테스트, 성격 유형 테스트, 우리 반 밸런스 게임</p></div>
          <div><b>✈️ 여행·취미</b><p>여행 일정 플래너, 맛집·여행 지도, 독서·운동 기록장</p></div>
          <div><b>🏠 나와 가족</b><p>가족 일정 보드, 가계부, 우리 집 레시피 모음</p></div>
          <div><b>💡 그 밖에</b><p>“이런 게 있으면 좋겠다” 싶던 무엇이든</p></div>
        </div>
      </section>

      <section className="step">
        <h2><span className="n">2</span>만들고 싶은 것을 적어 제출해요</h2>
        <p className="lead">이름과 함께 <b>웹 페이지 이름</b>과 <b>한 문장 설명</b>만 적으면 됩니다. 같은 이름으로 다시 내면 고쳐져요.</p>
        <div className="prompt"><small>한 문장 틀</small><p>[누가] [언제] 쓰는, [무엇을] 해 주는 웹 페이지</p></div>
        <p className="small">예: <b>우리 가족 제주 여행 플래너</b> · 가족이 함께 일정·맛집·준비물을 적고 휴대폰으로 같이 보는 여행 계획 페이지</p>
        <p className="small">예: <b>교사 번아웃 유형 테스트</b> · 동료 선생님들이 쉬는 시간에 12문항에 답하면 내 유형과 회복 팁을 알려 주는 심리 테스트</p>
        <div className="cta"><Link className="btn" href="/pick">제출하러 가기 →</Link></div>
      </section>

      <section className="step" id="cards">
        <h2><span className="n">3</span>막막하다면, 예시에서 아이디어 얻기</h2>
        <p className="lead">그대로 따라 하지 않아도 돼요. <b>마음에 드는 부분만 가져가서</b> 내 상황에 맞게 바꾸면 됩니다. 그림이나 <b>시안 열어 보기</b>를 누르면 실제처럼 움직이는 시안을 써 볼 수 있어요.</p>
        <p className="tip"><b>AI는 꼭 넣지 않아도 돼요.</b> 먼저 기본 기능으로 완성하고, 여유가 생기면 카드마다 적힌 <b>✨ AI 기능</b>을 추가 프로젝트로 더해 보세요. 시안에는 AI 기능까지 넣은 모습이 들어 있어요.</p>
        <div className="cards">
          {CARDS.map((c) => (
            <article key={c.id} className={"card" + (c.wide ? " wide" : "")}>
              {c.demo ? (c.demo.startsWith("http")
                ? <a href={c.demo} target="_blank" rel="noopener noreferrer" className="mk-link" aria-label={c.title + " 예시 열기 (새 탭)"}><Mockup id={c.id} /></a>
                : <Link href={c.demo} className="mk-link" aria-label={c.title + " 시안 열기"}><Mockup id={c.id} /></Link>) : <Mockup id={c.id} />}
              <header><span className="no">{c.no}</span><h3>{c.title}</h3><span className="lv">{c.level}</span></header>
              <p>{c.summary}</p>
              <p className="feat">{c.features.join(" · ")}</p>
              <p className="ex">예: {c.example}</p>
              {c.aside && <p className="aside">※ {c.aside}</p>}
              {c.plusAI && (
                <div className="plus-ai">
                  <b>✨ 더 해 보기: AI 기능 넣기</b>
                  <ul>{c.plusAI.map((t) => <li key={t}>{t}</li>)}</ul>
                </div>
              )}
              {c.demo ? (c.demo.startsWith("http")
                ? <a href={c.demo} target="_blank" rel="noopener noreferrer" className="demo-btn">실제 예시 열어 보기 ↗</a>
                : <Link href={c.demo} className="demo-btn">시안 열어 보기 →</Link>) : <span className="demo-btn off">시안 준비 중</span>}
              {c.ways && (
                <div className="twoways">
                  {c.ways.map((w) => <div key={w.title}><b>{w.title}</b><p>{w.text}</p></div>)}
                </div>
              )}
              {c.id === "archive" && (
                <details>
                  <summary>디지털 교실에 쓸 만한 애니메이션 라이브러리</summary>
                  <p className="small">03에서 파이썬에 라이브러리를 설치했던 것처럼, 웹앱도 라이브러리로 기능을 더합니다. <code>pip install</code> 대신 <code>npm install</code>. 이름만 알려 주면 설치와 코드는 에이전트가 합니다.</p>
                  <div className="table-scroll">
                    <table className="keys">
                      <thead><tr><th>라이브러리</th><th>잘하는 것</th><th>수업 예시</th></tr></thead>
                      <tbody>
                        {LIBRARIES.map((l) => (
                          <tr key={l.name}><td><b>{l.name}</b>{l.note && <><br /><small>({l.note})</small></>}</td><td>{l.good}</td><td>{l.ex}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="step">
        <h2><span className="n">4</span>그래도 떠오르지 않는다면</h2>
        <p>평소 쓰는 AI에게 이렇게 물어보세요.</p>
        <div className="prompt"><small>아이디어 묻기</small><p>나는 ○○ 교사이고, 평소에 ______ 에 관심이 많아. 나만의 웹 페이지 아이디어 5개 추천해줘. 휴대폰에서도 쓸 수 있고, 실제로 자주 쓸 만한 것으로.</p></div>
        <div className="cta"><Link className="btn" href="/pick">정했어요, 제출하러 가기 →</Link></div>
      </section>
    </>
  );
}

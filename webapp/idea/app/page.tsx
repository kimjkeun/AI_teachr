import Link from "next/link";
import { CARDS, LIBRARIES } from "@/lib/cards";
import { Mockup } from "@/components/Mockups";

export default function Home() {
  return (
    <>
      <section className="hero">
        <p className="meta"><b>05 준비</b> · 수업 전날까지 · 약 10분</p>
        <h1>내 웹앱 정하기</h1>
        <p className="goal">05·06 두 번 동안 <span className="mark">Next.js로 나만의 웹앱</span>을 하나 만듭니다. 아래 예시 카드 중 하나를 고르거나 자율로 정해서 제출해 주세요. 다른 선생님들의 선택은 결과판에서 함께 볼 수 있어요.</p>
        <div className="cta">
          <Link className="btn" href="/pick">고르러 가기 →</Link>
          <Link className="btn ghost" href="/board">결과판 보기</Link>
        </div>
      </section>

      <section className="step">
        <h2><span className="n">1</span>html 파일과 웹앱은 무엇이 다를까</h2>
        <p className="lead">강의자료 사이트는 <b>.html 파일</b>로 만들어서 보여 주기만 합니다. 이번에는 뒤에서 일하는 <b>서버</b>가 있는 웹앱을 만듭니다.</p>
        <div className="table-scroll">
          <table className="keys">
            <thead><tr><th>할 수 있는 일</th><th>.html 파일</th><th>Next.js 웹앱</th></tr></thead>
            <tbody>
              <tr><td>🔑 <b>비밀 키 쓰기</b><br /><small>AI, 나이스 급식·학사일정 같은 바깥 서비스</small></td><td>키가 누구에게나 보임</td><td>서버에 숨겨 두고 씀</td></tr>
              <tr><td>👥 <b>여러 사람이 같은 데이터 쓰기</b><br /><small>학생이 제출하면 교사가 모아 보기</small></td><td>내 브라우저에만 저장</td><td>구글 시트에 모임</td></tr>
              <tr><td>📄 <b>파일 올려서 처리하기</b><br /><small>PDF·엑셀을 올리면 정리해 주기</small></td><td>어려움</td><td>서버가 읽고 처리</td></tr>
              <tr><td>🧭 <b>역할별 화면</b><br /><small>학생용 /join, 교사용 /teacher</small></td><td>파일을 여러 개 따로 관리</td><td>한 앱에서 주소로 나눔</td></tr>
            </tbody>
          </table>
        </div>
        <p className="tip"><b>그래서 이번 웹앱은</b> 위 네 가지 중 <b>두 가지 이상</b>을 쓰는 앱으로 정합니다. 코드는 에이전트가 씁니다. 선생님은 <b>무엇을 원하는지</b>만 정하면 됩니다.</p>
      </section>

      <section className="step">
        <h2><span className="n">2</span>이런 앱이면 두 번 안에 완성할 수 있어요</h2>
        <ul className="checks">
          <li><b>화면은 1~3개</b>. 기능을 욕심내기보다 하나를 제대로.</li>
          <li><b>로그인 없이</b>. 학생은 번호나 닉네임 + 입장 코드로, 교사 화면만 비밀번호로 잠급니다.</li>
          <li><b>데이터는 구글 시트에</b>. 여러 사람의 응답·기록은 내 구글 시트에 모입니다.</li>
          <li><b>학생 실명·성적·연락처는 넣지 않기</b>.</li>
          <li><b>스마트폰에서도 열리게</b>. 06에서 내 주소를 받아 휴대폰으로 열어 봅니다.</li>
        </ul>
      </section>

      <section className="step" id="cards">
        <h2><span className="n">3</span>예시 카드 4장</h2>
        <p className="lead">마음에 드는 카드를 골라 <b>내 교과와 학년에 맞게</b> 바꾸면 됩니다. 그림이나 <b>시안 열어 보기</b>를 누르면 실제처럼 움직이는 시안을 써 볼 수 있어요.</p>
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
        <h2><span className="n">4</span>자율로 정하고 싶다면</h2>
        <div className="prompt"><small>빈칸 채우기</small><p>나는 ______ 할 때 ______ 가 번거롭다. 그래서 ______ 해 주는 웹앱을 만들고 싶다.</p></div>
        <p>떠오르지 않으면 평소 쓰는 AI에게 이렇게 물어보세요.</p>
        <div className="prompt"><small>아이디어 묻기</small><p>나는 고등학교 ○○ 교사야. 수업이나 업무에서 쓸 웹앱 아이디어 5개 추천해줘. 화면 3개 이하, 로그인 없이, 학생 개인정보 없이 쓸 수 있는 것으로. AI 기능이나 여러 사람이 데이터를 함께 쓰는 기능이 들어가면 좋겠어.</p></div>
        <p className="tip"><b>체크</b>: 1번 표의 네 가지 중 <b>두 가지 이상</b>이 들어가나요? 하나뿐이라면 기능을 하나 더 붙여 보세요. 예: 할 일 메모장 → 공문 PDF를 올리면 AI가 할 일을 뽑아 주는 할 일 보드.</p>
        <div className="cta"><Link className="btn" href="/pick">정했어요, 제출하러 가기 →</Link></div>
      </section>
    </>
  );
}

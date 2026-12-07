// 예시 카드 4장의 화면 시안. 그림 파일 없이 HTML·CSS로 그립니다(globals.css 의 .mk- 스타일).
import type { CardId } from "@/lib/cards";

function Frame({ url, children }: { url: string; children: React.ReactNode }) {
  return (
    <div className="mk-frame" aria-hidden="true">
      <div className="mk-bar">
        <i /><i /><i />
        <span>{url}</span>
      </div>
      <div className="mk-body">{children}</div>
    </div>
  );
}

function Quiz() {
  return (
    <Frame url="quiz.vercel.app/teacher">
      <div className="mk-split">
        <div className="mk-phone">
          <small>Q3 · 확률</small>
          <b>주사위 2개의 합이 7일 확률은?</b>
          <span className="mk-opt">1/12</span>
          <span className="mk-opt on">1/6</span>
          <span className="mk-opt">1/4</span>
        </div>
        <div className="mk-col">
          <div className="mk-qr">
            {Array.from({ length: 25 }).map((_, i) => (
              <i key={i} className={[0, 1, 3, 4, 5, 9, 12, 15, 19, 20, 21, 23, 24, 7, 17].includes(i) ? "on" : ""} />
            ))}
          </div>
          <div className="mk-bars">
            <i style={{ height: "30%" }} />
            <i className="hi" style={{ height: "85%" }} />
            <i style={{ height: "45%" }} />
          </div>
          <small>응답 24명</small>
        </div>
      </div>
    </Frame>
  );
}

function Test() {
  return (
    <Frame url="test.vercel.app/result/explorer">
      <div className="mk-split">
        <div className="mk-col left">
          <div className="mk-prog"><i style={{ width: "70%" }} /></div>
          <b>실험이 예상과 다르게 나오면?</b>
          <span className="mk-opt on">이유가 궁금해 다시 해 본다</span>
          <span className="mk-opt">결과를 친구와 이야기한다</span>
        </div>
        <div className="mk-result">
          <span className="mk-emoji">🔭</span>
          <b>탐구형 과학자</b>
          <small>끝까지 이유를 파고드는 당신!</small>
          <span className="mk-share">카톡 공유</span>
        </div>
      </div>
    </Frame>
  );
}

function Admin() {
  const ab = [7], late = [15], tap = 22;
  return (
    <Frame url="our-class.vercel.app/today">
      <div className="mk-split">
        <div className="mk-col left">
          <div className="mk-row"><b>12월 9일 (수) 2-3반</b><small>출석 27 / 29</small></div>
          <div className="mk-att">
            {Array.from({ length: 24 }).map((_, i) => {
              const n = i + 1;
              return <span key={n} className={ab.includes(n) ? "ab" : late.includes(n) ? "late" : n === tap ? "tap" : ""}>{n}</span>;
            })}
          </div>
          <small>번호를 누르면 결석 → 지각 → 출석</small>
        </div>
        <div className="mk-col left">
          <small className="mk-tag">12월 통계</small>
          <div className="mk-stat">
            <div><span>결석</span><i style={{ width: "40%" }} /><b>4</b></div>
            <div><span>지각</span><i style={{ width: "70%", background: "#E2B93B" }} /><b>7</b></div>
            <div><span>조퇴</span><i style={{ width: "20%", background: "#56665C" }} /><b>2</b></div>
          </div>
          <span className="mk-btn">엑셀로 내려받기</span>
        </div>
      </div>
    </Frame>
  );
}

function Archive() {
  return (
    <Frame url="kim-math.vercel.app">
      <div className="mk-split">
        <div className="mk-col left">
          <small className="mk-tag">수업 노트형</small>
          <div className="mk-post"><b>이항분포의 뜻</b><small>#확률 · 11월 3주</small></div>
          <div className="mk-post"><b>조건부확률 정리</b><small>#확률 · 11월 2주</small></div>
          <div className="mk-post faint"><b>순열과 조합</b><small>#경우의 수</small></div>
        </div>
        <div className="mk-col">
          <small className="mk-tag">디지털 교실형</small>
          <div className="mk-lab">
            <div className="mk-pend">
              <span className="mk-pivot" />
              <span className="mk-arm"><i /></span>
            </div>
            <div className="mk-orbit">
              <span className="mk-sun" />
              <span className="mk-ring"><i /></span>
            </div>
          </div>
          <small>진자 실험 · 태양계</small>
        </div>
      </div>
    </Frame>
  );
}

const MAP: Record<Exclude<CardId, "free">, () => React.JSX.Element> = {
  quiz: Quiz,
  test: Test,
  admin: Admin,
  archive: Archive,
};

export function Mockup({ id }: { id: CardId }) {
  if (id === "free") {
    return (
      <div className="mk-frame mk-free" aria-hidden="true">
        <div className="mk-bar"><i /><i /><i /><span>my-idea.vercel.app</span></div>
        <div className="mk-body"><b>?</b><small>나만의 아이디어</small></div>
      </div>
    );
  }
  const C = MAP[id];
  return <C />;
}

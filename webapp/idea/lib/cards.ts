// 예시 카드 4장 + 내 아이디어(예시 없음). 고르기 화면·결과판·안내 화면이 모두 이 목록을 씁니다.
export type CardId = "quiz" | "test" | "admin" | "archive" | "free";

export type Way = { title: string; text: string };

export type Card = {
  id: CardId;
  no: string;
  title: string;
  level: string;
  summary: string;
  features: string[];
  example: string;
  aside?: string;
  ways?: Way[];
  wide?: boolean;
  demo?: string;
  plusAI?: string[];
};

export const CARDS: Card[] = [
  {
    id: "quiz",
    no: "1",
    title: "수업 퀴즈",
    demo: "/demo/quiz",
    level: "★★ ~ ★★★",
    summary: "교사가 문항을 올리면 학생은 QR로 들어와 풉니다. 진행 방식을 둘 중에서 골라요.",
    features: ["👥 응답·점수 모으기", "🧭 학생/교사 화면", "📊 문항별 그래프·랭킹"],
    plusAI: ["단원과 목적만 적으면 AI가 문항 초안 만들기", "많이 틀린 문항을 AI가 분석해 다음 수업 팁 주기"],
    example: "수업 시작 5분 개념 확인, 영어 단어 스피드 퀴즈",
    wide: true,
    ways: [
      { title: "수업 실시간형 ★★★", text: "교사가 문제를 띄우면 학생이 동시에 응답하고, 교사 화면에 문항별 응답 그래프가 바로 나타납니다. 예: 수업 시작 5분 개념 확인, 단원 마무리 퀴즈." },
      { title: "게임·랭킹형 ★★", text: "학생이 아무 때나 들어와 게임처럼 풀고, 점수와 반 랭킹이 쌓입니다. 예: 영어 단어 스피드 퀴즈, 원소 기호 맞히기." },
    ],
  },
  {
    id: "test",
    demo: "https://ink-saju.vercel.app/",
    no: "2",
    title: "심리·성격 테스트",
    level: "★★",
    summary: "질문에 답하면 점수에 따라 결과가 나오고, 결과마다 카톡 공유용 미리보기 카드가 만들어집니다.",
    features: ["🧭 결과별 주소와 공유 카드", "👥 결과 통계 모으기(선택)"],
    plusAI: ["답한 내용을 보고 AI가 나만의 결과 설명 써 주기", "결과 이미지를 AI로 그리기(대부분 유료)"],
    example: "진로 유형 테스트, \"나는 어떤 과학자 유형?\"",
  },
  {
    id: "admin",
    no: "3",
    title: "학급·업무 도우미",
    demo: "/demo/attendance",
    level: "★★",
    summary: "종이나 단톡으로 하던 학급·행정 일을 웹앱으로. 대표 예시는 담임이 쓰는 학급 출결 체크입니다.",
    features: ["👥 PC·휴대폰 어디서나 같은 기록", "🧭 오늘 체크/월 통계 화면", "📄 엑셀로 내려받기"],
    example: "학급 출결 체크, 특별실·기자재 예약, 제출물 수합 현황판",
    aside: "학생은 번호로만 표시하고 이름은 넣지 않습니다. 출결의 공식 기록은 나이스이고, 이 앱은 체크를 돕는 연습용입니다.",
    plusAI: ["월말에 출결 메모를 AI가 요약해 상담 준비 돕기", "공문 PDF를 올리면 AI가 할 일·마감일 뽑아 주기"],
  },
  {
    id: "archive",
    no: "4",
    title: "수업 아카이브",
    demo: "/demo/archive",
    level: "★★ ~ ★★★",
    summary: "내 수업 내용을 모아 두는 나만의 수업 홈. 학생은 주소 하나로 언제든 복습합니다. 수업 노트형과 디지털 교실형(과학 실험 포함) 중 골라요.",
    features: ["🧭 단원별 화면·검색", "🎞 애니메이션·물리 엔진 라이브러리(교실형)", "👥 실험 데이터 모으기(선택)"],
    plusAI: ["수업 메모·PPT를 붙여 넣으면 AI가 복습용 글로 정리", "그 단원 내용 안에서만 학생 질문에 답하는 AI 질문창"],
    example: "\"○○쌤의 수학 수업 노트\", \"○○쌤의 움직이는 과학 실험실\"",
    wide: true,
    ways: [
      { title: "수업 노트형 ★★", text: "수업 블로그처럼 차시별 내용이 쌓입니다. 단원별 목록, 검색, 교사만 쓰는 글쓰기 화면." },
      { title: "디지털 교실형 ★★★", text: "움직이고 직접 조작하는 수업 화면 모음. 아래 애니메이션 라이브러리에서 골라 씁니다. 과학 실험도 여기에: 화면에서 실험하고(물리 엔진 Matter.js) 측정값을 제출하면 반 전체 데이터가 한 그래프에 모입니다. 예: 줄 길이를 바꾸며 진자 주기 재기 → 반 전체 그래프에서 규칙 찾기." },
    ],
  },
];

export const FREE: Card = {
  id: "free",
  no: "+",
  title: "예시 없이 내 아이디어",
  level: "",
  summary: "예시와 상관없이 내가 만들고 싶은 것",
  features: [],
  example: "",
};

export const ALL_CHOICES: Card[] = [...CARDS, FREE];
export const CHOICE_IDS = ALL_CHOICES.map((c) => c.id) as string[];

export const LIBRARIES = [
  { name: "Motion", note: "예전 이름 Framer Motion", good: "화면 요소가 부드럽게 나타나고 움직이는 효과", ex: "카드 뒤집기 퀴즈, 단계별로 펼쳐지는 개념 설명" },
  { name: "GSAP", note: "", good: "시간 순서대로 움직이는 애니메이션, 스크롤하면 진행되는 장면", ex: "스크롤로 넘기는 역사 연표, 세포 분열 과정" },
  { name: "Matter.js", note: "", good: "물리 엔진(중력, 충돌, 튕김)", ex: "낙하·충돌 실험, 진자, 운동량 보존" },
  { name: "React Three Fiber", note: "Three.js", good: "3D 모델을 돌려 보기", ex: "태양계, 분자 구조, 입체도형 단면" },
  { name: "Mafs", note: "", good: "수학 그래프를 드래그하며 조작", ex: "이차함수 계수 바꾸기, 벡터, 확률분포" },
  { name: "Lottie", note: "", good: "디자이너가 만든 애니메이션 파일 재생", ex: "캐릭터 안내, 정답·오답 효과" },
];

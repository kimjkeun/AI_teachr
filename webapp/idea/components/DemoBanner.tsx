import Link from "next/link";

export function DemoBanner({ title }: { title: string }) {
  return (
    <div className="demo-banner">
      <Link href="/#cards">← 카드로 돌아가기</Link>
      <span><b>시안</b> · {title} · 가짜 데이터로 움직이는 예시예요. 저장되지 않습니다.</span>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Hahmlet, IBM_Plex_Sans_KR, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const display = Hahmlet({ subsets: ["latin"], weight: ["700", "900"], variable: "--font-display" });
const body = IBM_Plex_Sans_KR({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-body" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "내 웹 페이지 프로젝트 정하기 | 수요 AI 에이전트 빌더스",
  description: "만들고 싶은 나만의 웹 페이지를 정해 제출하고, 다른 선생님들의 아이디어를 함께 봅니다.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <header className="top">
          <div className="wrap">
            <Link href="/" className="brand">수요 AI 에이전트 빌더스 · <b>내 웹 페이지 프로젝트</b></Link>
            <nav>
              <Link href="/">안내</Link>
              <Link href="/pick">제출하기</Link>
              <Link href="/board">결과판</Link>
            </nav>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <footer className="wrap foot">이 페이지도 Next.js + 구글 시트로 만든 웹앱입니다. 선생님의 웹 페이지도 이런 구조로 만들 수 있어요.</footer>
      </body>
    </html>
  );
}

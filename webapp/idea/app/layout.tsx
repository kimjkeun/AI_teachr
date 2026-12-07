import type { Metadata } from "next";
import Link from "next/link";
import { Hahmlet, IBM_Plex_Sans_KR, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const display = Hahmlet({ subsets: ["latin"], weight: ["700", "900"], variable: "--font-display" });
const body = IBM_Plex_Sans_KR({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-body" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "내 웹앱 정하기 | 수요 AI 에이전트 빌더스",
  description: "05·06에서 Next.js로 만들 나만의 웹앱을 고르고, 다른 선생님들의 선택을 함께 봅니다.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <header className="top">
          <div className="wrap">
            <Link href="/" className="brand">수요 AI 에이전트 빌더스 · <b>내 웹앱 정하기</b></Link>
            <nav>
              <Link href="/">안내</Link>
              <Link href="/pick">고르기</Link>
              <Link href="/board">결과판</Link>
            </nav>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <footer className="wrap foot">이 페이지도 Next.js + 구글 시트로 만든 웹앱입니다. 05·06에서 선생님이 만들 앱과 같은 구조예요.</footer>
      </body>
    </html>
  );
}

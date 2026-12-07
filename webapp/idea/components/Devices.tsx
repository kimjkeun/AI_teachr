// 시안을 실제 앱처럼 보여 주는 틀: 데스크톱 브라우저 창과 휴대폰.
import { BatteryFull, Lock, Signal, Wifi } from "lucide-react";

export function Browser({ url, children, className = "" }: { url: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={"dv-browser " + className}>
      <div className="dv-chrome">
        <span className="dv-lights"><i /><i /><i /></span>
        <span className="dv-url"><Lock size={11} strokeWidth={2.5} />{url}</span>
        <span className="dv-spacer" />
      </div>
      <div className="dv-viewport">{children}</div>
    </div>
  );
}

export function Phone({ children, dark = false, label }: { children: React.ReactNode; dark?: boolean; label?: string }) {
  return (
    <figure className="dv-phone-wrap">
      <div className={"dv-phone" + (dark ? " dark" : "")}>
        <div className="dv-status">
          <b>9:41</b>
          <span className="dv-island" />
          <span className="dv-icons"><Signal size={13} strokeWidth={2.6} /><Wifi size={13} strokeWidth={2.6} /><BatteryFull size={17} strokeWidth={2} /></span>
        </div>
        <div className="dv-screen">{children}</div>
        <span className="dv-home" />
      </div>
      {label && <figcaption>{label}</figcaption>}
    </figure>
  );
}

export function AppHero({ icon, name, color, tagline, chips }: { icon: React.ReactNode; name: string; color: string; tagline: string; chips: string[] }) {
  return (
    <header className="dv-hero" style={{ ["--app" as string]: color }}>
      <span className="dv-appicon">{icon}</span>
      <div>
        <h1>{name}</h1>
        <p>{tagline}</p>
        <div className="dv-chips">{chips.map((c) => <span key={c}>{c}</span>)}</div>
      </div>
    </header>
  );
}

export function Section({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="dv-section">
      <div className="dv-sechead"><h2>{title}</h2>{sub && <p>{sub}</p>}</div>
      {children}
    </section>
  );
}

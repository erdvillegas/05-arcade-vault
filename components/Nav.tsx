"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

export default function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const cls = (active: boolean) => (active ? "active" : "");
  const home = cls(pathname === "/");
  const library = cls(pathname === "/games" || pathname.startsWith("/games/"));
  const salon = cls(pathname === "/salon");
  const about = cls(pathname === "/acerca");
  const auth = cls(pathname === "/auth");
  const close = () => setOpen(false);

  return (
    <>
      <nav className="av-nav">
        <Link href="/" className="logo" onClick={close}>
          <div className="logo-mark"></div>
          <div className="logo-text neon-cyan">
            ARCADE <span className="neon-magenta">VAULT</span>
          </div>
        </Link>
        <div className="links">
          <Link href="/" className={home}>Inicio</Link>
          <Link href="/games" className={library}>Biblioteca</Link>
          <Link href="/salon" className={salon}>Salón de la Fama</Link>
          <Link href="/acerca" className={about}>Acerca de</Link>
        </div>
        <div className="spacer"></div>
        <div className="coin-counter">
          <span className="coin"></span>
          <span>CRÉDITOS · 03</span>
        </div>
        <button className="btn auth-btn" onClick={() => router.push("/auth")}>
          Iniciar Sesión
        </button>
        <button className="btn ghost hamburger" onClick={() => setOpen(true)} aria-label="Menú">
          ≡
        </button>
      </nav>

      <div className={"av-mobile-backdrop" + (open ? " open" : "")} onClick={close}></div>
      <aside className={"av-mobile-panel" + (open ? " open" : "")}>
        <div className="pixel neon-cyan" style={{ fontSize: 11, marginBottom: 16 }}>MENÚ</div>
        <Link href="/" className={home} onClick={close}>Inicio</Link>
        <Link href="/games" className={library} onClick={close}>Biblioteca</Link>
        <Link href="/salon" className={salon} onClick={close}>Salón de la Fama</Link>
        <Link href="/acerca" className={about} onClick={close}>Acerca de</Link>
        <Link href="/auth" className={auth} onClick={close}>Iniciar Sesión</Link>
        <div style={{ flex: 1 }}></div>
        <div className="pixel" style={{ fontSize: 9, color: "var(--ink-faint)", letterSpacing: "0.16em" }}>
          CRÉDITOS · 03
        </div>
      </aside>
    </>
  );
}

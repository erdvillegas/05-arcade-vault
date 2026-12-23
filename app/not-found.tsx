import Link from "next/link";

export default function NotFound() {
  return (
    <section className="fade-in mx-auto flex max-w-[680px] flex-col items-center px-6 pt-16 pb-24 text-center">
      {/* La tele del reproductor, sin cartucho */}
      <div className="crt w-full max-w-[420px]">
        <div className="crt-screen">
          <div className="crt-content neon-magenta text-magenta!">
            SIN SEÑAL <span className="motion-safe:animate-[blink_1.2s_steps(1,end)_infinite]">_</span>
          </div>
        </div>
        <div className="crt-bottom">
          <span className="led before:bg-magenta! before:shadow-[0_0_6px_var(--magenta)]!">ERROR 404</span>
          <span>CANAL --</span>
        </div>
      </div>

      <h1 className="mt-12 font-pixel text-[clamp(16px,3.2vw,26px)] leading-snug tracking-[0.08em] neon-magenta">
        JUEGO NO ENCONTRADO
      </h1>
      <p className="mt-5 max-w-[46ch] font-mono text-sm leading-relaxed text-ink-dim">
        Ese juego no está en el vault. Revisa la dirección o elige otro desde la biblioteca.
      </p>
      <Link href="/games" className="btn lg mt-9">
        VOLVER AL VAULT
      </Link>
    </section>
  );
}

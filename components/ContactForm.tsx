"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { sendContact, type ContactField, type ContactState } from "@/app/acerca/actions";

const INITIAL: ContactState = { status: "idle" };

// ENVIAR OTRO MENSAJE remonta el formulario con un key nuevo: estado y campos vuelven a cero.
export default function ContactForm() {
  const [round, setRound] = useState(0);
  return <Form key={round} onReset={() => setRound((r) => r + 1)} />;
}

function Form({ onReset }: { onReset: () => void }) {
  const [state, formAction, pending] = useActionState(sendContact, INITIAL);
  const formRef = useRef<HTMLFormElement>(null);

  // Cada respuesta con error reinicia la animación shake (0.4s en CSS).
  useEffect(() => {
    const f = formRef.current;
    if (state.status !== "error" || !f) return;
    f.classList.remove("shake");
    void f.offsetWidth; // fuerza reflow para que la animación vuelva a empezar
    f.classList.add("shake");
  }, [state]);

  const errors = state.status === "error" ? state.errors : {};
  const values = state.status === "error" ? state.values : undefined;

  const fieldProps = (f: ContactField) => ({
    id: "contact-" + f,
    name: f,
    defaultValue: values?.[f],
    "aria-invalid": errors[f] ? true : undefined,
    "aria-describedby": errors[f] ? "contact-" + f + "-error" : undefined,
  });

  const error = (f: ContactField) =>
    errors[f] && (
      <p id={"contact-" + f + "-error"} className="field-error">
        {errors[f]}
      </p>
    );

  return (
    <form
      ref={formRef}
      className="contact-form"
      action={formAction}
      noValidate
      onAnimationEnd={(e) => e.currentTarget.classList.remove("shake")}
    >
      {state.status !== "sent" ? (
        <>
          <div className="field">
            <label htmlFor="contact-name">NOMBRE</label>
            <input {...fieldProps("name")} placeholder="px_kai" />
            {error("name")}
          </div>
          <div className="field">
            <label htmlFor="contact-email">CORREO ELECTRÓNICO</label>
            <input {...fieldProps("email")} type="email" placeholder="jugador@vault.gg" />
            {error("email")}
          </div>
          <div className="field">
            <label htmlFor="contact-msg">MENSAJE</label>
            <textarea {...fieldProps("msg")} rows={5} placeholder="Cuéntanos qué tienes en mente…"></textarea>
            {error("msg")}
          </div>
          {/* Honeypot: invisible y fuera del orden de tabulación; solo un bot lo rellena. */}
          <div className="hp-field" aria-hidden="true">
            <label htmlFor="contact-website">WEBSITE</label>
            <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <button className="btn xl press" type="submit" style={{ width: "100%" }} disabled={pending}>
            {pending ? "▶  ENVIANDO…" : "▶  ENVIAR MENSAJE"}
          </button>
        </>
      ) : (
        <div className="terminal-success">
          <div className="term-bar">
            <span className="dot r"></span><span className="dot y"></span><span className="dot g"></span>
            <span className="term-title">VAULT-OS // TERMINAL</span>
          </div>
          <div className="term-body">
            <div className="line"><span className="prompt">vault@arcade:~$</span> ./send_message --to=team</div>
            <div className="line dim">[OK] Conectando con servidor…</div>
            <div className="line dim">[OK] Validando contenido…</div>
            <div className="line dim">[OK] Transmitiendo paquete…</div>
            <div className="line success" role="status">
              &gt; MENSAJE RECIBIDO. TE RESPONDEREMOS PRONTO. GRACIAS, {state.name.toUpperCase()}.<span className="caret">_</span>
            </div>
            <div style={{ marginTop: 18 }}>
              <button className="btn ghost" type="button" onClick={onReset}>ENVIAR OTRO MENSAJE</button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}

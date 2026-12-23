"use server";

export type ContactField = "name" | "email" | "msg";

export type ContactState =
  | { status: "idle" }
  | {
      status: "error";
      errors: Partial<Record<ContactField, string>>;
      values: Record<ContactField, string>; // para repoblar el formulario
    }
  | { status: "sent"; name: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const str = (v: FormDataEntryValue | null) => (typeof v === "string" ? v.trim() : "");

export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const values = { name: str(formData.get("name")), email: str(formData.get("email")), msg: str(formData.get("msg")) };

  // Honeypot: un bot rellenó el campo oculto. Éxito falso para que no aprenda a evitarlo.
  if (str(formData.get("website"))) return { status: "sent", name: values.name };

  const errors: Partial<Record<ContactField, string>> = {};
  if (values.name.length < 1 || values.name.length > 60) errors.name = "Escribe tu nombre (máx. 60 caracteres).";
  if (values.email.length > 254 || !EMAIL_RE.test(values.email)) errors.email = "Escribe un correo válido.";
  if (values.msg.length < 10 || values.msg.length > 2000) errors.msg = "El mensaje debe tener entre 10 y 2000 caracteres.";
  if (Object.keys(errors).length) return { status: "error", errors, values };

  // mock: SPEC 03 — no se envía correo real; un proveedor llegará en otra spec.
  console.log("[contacto]", values);
  return { status: "sent", name: values.name };
}

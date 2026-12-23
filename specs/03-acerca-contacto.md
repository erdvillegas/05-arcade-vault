# SPEC 03 — Página "Acerca de" con formulario de contacto (envío mock)

> **Estado:** Implementado
> **Depende de:** SPEC 01, SPEC 02
> **Fecha:** 2026-12-23
> **Objetivo:** Portar a `/acerca` la página de `references/resources/templates/home-about/about.jsx`, con un formulario de contacto que se envía por Server Action, se valida en servidor y simula el envío del correo con un `console.log`.

## Por qué existe esta spec

La SPEC 02 dejó fuera la página "Acerca de" y su enlace en la nav. El template la combina con un formulario de contacto que en el prototipo solo valida en el cliente. Aquí el formulario pasa por el servidor para dejar listo el punto donde, en otra spec, se conectará un proveedor de correo real. Por ahora el envío es un mock.

## Alcance

**Entra:**

- Página en `/acerca` con las secciones de `about.jsx` en su orden: hero ("ACERCA DE ARCADE VAULT", misión y 3 highlights), divider de píxeles y sección de contacto (intro, tips y formulario).
- Animación `reveal` en el divider y la sección de contacto, reutilizando `components/Reveal.tsx` y el mismo fallback `<noscript>` de `app/page.tsx`.
- Formulario con campos NOMBRE, CORREO ELECTRÓNICO y MENSAJE, enviado con una Server Action y `useActionState`.
- Validación en servidor con mensaje de error bajo cada campo inválido y animación `shake` del template.
- Campo honeypot oculto para bots.
- Mock de envío: la acción registra el mensaje con `console.log` en el servidor y responde éxito.
- Estado de éxito con la terminal del template ("VAULT-OS // TERMINAL") y el botón ENVIAR OTRO MENSAJE.
- Estado intermedio: mientras se envía, el botón se deshabilita y muestra `▶  ENVIANDO…`.
- Nav: enlace `Acerca de` al final (después de `Salón de la Fama`), en escritorio y panel móvil, activo en `/acerca`.
- Copiar a `app/globals.css` el bloque `ABOUT PAGE` (líneas 1071–1150) de `references/resources/templates/home-about/styles.css`, más una regla nueva `.field-error`.

**Fuera de alcance (para specs futuras):**

- Envío real de correo (Resend, SMTP u otro proveedor) y sus variables de entorno.
- Persistencia de los mensajes (archivo, base de datos).
- Rate limiting por IP, CAPTCHA o cualquier protección más allá del honeypot.
- Correo de confirmación al usuario que escribe.
- Enlace a `/acerca` desde el footer o la landing.
- Rediseño visual o mejoras sobre el template.

## Modelo de datos

No hay persistencia. La única estructura nueva es el estado que devuelve la Server Action, definido en `app/acerca/actions.ts`:

```ts
type ContactField = "name" | "email" | "msg";

type ContactState =
  | { status: "idle" }
  | {
      status: "error";
      errors: Partial<Record<ContactField, string>>;
      values: Record<ContactField, string>; // para repoblar el formulario
    }
  | { status: "sent"; name: string };
```

Campos del `FormData`: `name`, `email`, `msg` y el honeypot `website`.

Reglas de validación (todas tras `trim()`):

| Campo | Regla | Mensaje de error |
| --- | --- | --- |
| `name` | Obligatorio, 1–60 caracteres | `"Escribe tu nombre (máx. 60 caracteres)."` |
| `email` | Obligatorio, máx. 254, formato `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` | `"Escribe un correo válido."` |
| `msg` | Obligatorio, 10–2000 caracteres | `"El mensaje debe tener entre 10 y 2000 caracteres."` |

Honeypot: si `website` llega con contenido, la acción devuelve `{ status: "sent", name }` sin hacer `console.log`. El bot cree que funcionó.

Mock de envío: con datos válidos, la acción ejecuta `console.log("[contacto]", { name, email, msg })` y devuelve `{ status: "sent", name }`.

Los textos de la página (misión, highlights, tips, líneas de la terminal) son constantes copiadas tal cual de `about.jsx`.

## Plan de implementación

Antes de escribir código de Next, releer en `node_modules/next/dist/docs/` lo relativo a Server Actions, `useActionState` y formularios.

1. Copiar a `app/globals.css` el bloque CSS `ABOUT PAGE` (líneas 1071–1150 del `styles.css` del template). Agregar `.field-error` (color `var(--magenta)`, `font-family: var(--mono)`, `font-size: 10px`) y una regla que oculte visualmente el honeypot. Verificar con `npm run build`.
2. Crear `app/acerca/page.tsx` (Server Component) con hero, highlights, divider y la sección de contacto sin formulario (un hueco donde irá). Incluir `HighlightIcon` como función local con los 3 SVG del template. Incluir `<Reveal />` y el `<noscript>` de `app/page.tsx`. Metadata: `title: "Acerca de · Arcade Vault"`.
3. Nav (`components/Nav.tsx`): agregar `Acerca de` → `/acerca` después de `Salón de la Fama`, en escritorio y en el panel móvil, activo solo en `/acerca`. Comprobar a 360px que la nav no genera scroll horizontal (la lista de escritorio se oculta bajo 840px).
4. Crear `app/acerca/actions.ts` (`"use server"`) con el tipo `ContactState` y la acción `sendContact(prev, formData)`: honeypot, validación según la tabla, mock con `console.log` y retorno del estado.
5. Crear `components/ContactForm.tsx` (`"use client"`) con `useActionState(sendContact, { status: "idle" })`:
   - Inputs con `name` y `defaultValue` desde `state.values` cuando hay error.
   - Honeypot `<input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true">` dentro de un contenedor oculto.
   - Mensaje `.field-error` bajo cada campo con error, enlazado con `aria-describedby` y `aria-invalid`.
   - Clase `shake` en el `<form>` durante 400ms cada vez que llega un estado `error`.
   - Botón deshabilitado con `▶  ENVIANDO…` mientras `isPending`.
   - Con `status: "sent"`, la terminal del template con `GRACIAS, {NAME}.`. ENVIAR OTRO MENSAJE vuelve al formulario vacío (remontando el componente con un `key`).
6. Insertar `<ContactForm />` en el hueco de `app/acerca/page.tsx`.

## Criterios de aceptación

- [ ] `npm run build` y `npm run lint` terminan sin errores.
- [ ] `/acerca` no muestra errores ni warnings de hidratación en la consola del navegador.
- [ ] `/acerca` muestra hero, 3 highlights, divider y sección de contacto en el orden del template.
- [ ] La nav muestra `Inicio`, `Biblioteca`, `Salón de la Fama` y `Acerca de`, en escritorio y en el panel móvil.
- [ ] `Acerca de` es el enlace activo en `/acerca` y no lo es en ninguna otra ruta.
- [ ] Enviar el formulario vacío muestra un error bajo cada uno de los 3 campos y el formulario hace `shake`.
- [ ] Enviar `email` = `jugador@vault` muestra solo el error de correo y conserva lo escrito en los otros campos.
- [ ] Enviar un mensaje de 9 caracteres muestra el error de mensaje. Con 10 caracteres no lo muestra.
- [ ] Enviar un nombre de 61 caracteres muestra el error de nombre.
- [ ] Con datos válidos, la terminal de `next dev` muestra una línea `[contacto]` con `name`, `email` y `msg`.
- [ ] Con datos válidos, el formulario se reemplaza por la terminal con `GRACIAS, <NOMBRE EN MAYÚSCULAS>.`.
- [ ] ENVIAR OTRO MENSAJE vuelve a mostrar el formulario con los 3 campos vacíos.
- [ ] Mientras se envía, el botón está deshabilitado y dice `ENVIANDO…`.
- [ ] Rellenar el campo `website` (vía DevTools) y enviar datos válidos muestra la terminal de éxito y no escribe `[contacto]` en el servidor.
- [ ] El campo honeypot no es visible ni alcanzable con Tab.
- [ ] Los campos inválidos tienen `aria-invalid="true"` y su error enlazado con `aria-describedby`.
- [ ] Con JS deshabilitado, todas las secciones de `/acerca` son visibles.
- [ ] Al hacer scroll, el divider y la sección de contacto aparecen con fade + subida.
- [ ] Comparado lado a lado con `arcade-vault-standalone.html` (vista Acerca de), `/acerca` no tiene diferencias visibles de layout, color ni tipografía, salvo los mensajes de error y el estado `ENVIANDO…`.
- [ ] A 360, 390, 600, 800 y 1440px, `/acerca` no tiene scroll horizontal.

## Decisiones

- **Sí:** mock con `console.log` en servidor. El usuario decidió no enviar correos reales todavía; el log permite verificar que los datos llegan.
- **No:** Resend, Nodemailer o fetch a una API de correo. Van en su propia spec, junto con las variables de entorno.
- **No:** delay simulado ni guardar en archivo. El delay no aporta funcionalidad y el archivo no sirve en serverless.
- **Sí:** Server Action con `useActionState`. Sin endpoint público extra, valida en servidor y deja el punto exacto donde se conectará el proveedor real.
- **No:** Route Handler en `app/api/contact`. Agrega un endpoint y un `fetch` manual sin beneficio.
- **Sí:** ruta `/acerca`, en español como `/salon` y `/auth`. Decisión del usuario.
- **No:** `/about`. Aunque `/games` está en inglés, el usuario prefirió español para esta ruta.
- **Sí:** validación en servidor + honeypot. Cero dependencias y frena el spam básico.
- **No:** rate limit en memoria. Se pierde entre instancias serverless y añade código; va en otra spec si hace falta.
- **Sí:** error bajo cada campo además del `shake`. El template solo hace `shake` y el usuario no sabe qué campo falló.
- **Sí:** el honeypot responde éxito falso en vez de error. Así el bot no aprende a evitarlo.
- **Sí:** la acción devuelve `values` en el error. React resetea el formulario tras la acción y sin esto se perdería lo escrito.
- **Sí:** `Acerca de` al final de la nav, como en el template.
- **Sí:** `HighlightIcon` local en `app/acerca/page.tsx`. Solo se usa ahí; no amerita archivo propio.
- **Sí:** reutilizar `components/Reveal.tsx` de la SPEC 02 en vez de duplicar el `IntersectionObserver` del template.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| El CSS `ABOUT PAGE` choca con `.field` o `@keyframes shake` ya existentes en `globals.css` | El bloque usa selectores `.contact-form ...` y `.about-*`. Si `@keyframes shake` ya existe con otra definición, se conserva una sola y se verifica en `/auth` y `/acerca`. |
| El formulario pierde lo escrito tras un error | La acción devuelve `values` y los inputs usan `defaultValue`. Hay un criterio que lo comprueba. |
| La nav con 4 enlaces desborda en anchos intermedios | El paso 3 incluye comprobación a 360px y el último criterio cubre 800px. |
| Se olvida que el envío es mock y se asume que llegan correos | El `console.log` lleva el prefijo `[contacto]` y la acción tiene un comentario `// mock: SPEC 03`. |

## Lo que **no** entra en esta spec

- Envío real de correo y su configuración.
- Persistencia de mensajes.
- Rate limiting o CAPTCHA.
- Correo de confirmación al remitente.
- Enlaces a `/acerca` fuera de la nav.
- Rediseño visual.

Cada uno de estos, si llega, va en su propia spec.

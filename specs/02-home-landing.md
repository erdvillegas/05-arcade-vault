# SPEC 02 — Landing page (home) de Arcade Vault

> **Estado:** Implementado
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-22
> **Objetivo:** Portar a `/` la landing de `references/resources/templates/home-about/home.jsx`, moviendo la Biblioteca y las páginas de juego bajo `/games`.

## Por qué existe esta spec

La SPEC 01 dejó la Biblioteca en `/`. El nuevo template agrega una landing (hero, features, preview de juegos, stats, actividad, precios y CTA final) que pasa a ser la puerta de entrada. Para liberar `/`, la Biblioteca pasa a `/games` y, para que el prefijo sea consistente, el detalle y el reproductor también se mueven.

## Alcance

**Entra:**

- Landing en `/` con las 7 secciones de `home.jsx`: hero con siluetas flotantes, "¿POR QUÉ ARCADE VAULT?", "JUEGOS DISPONIBLES AHORA" (6 mini cards), stats, "ACTIVIDAD EN VIVO", "PRECIOS" con FAQ y CTA final.
- Animación `reveal` al hacer scroll. Las secciones se ven sin JS y con `prefers-reduced-motion: reduce`.
- Mover rutas: Biblioteca `/` → `/games`, detalle `/juegos/[id]` → `/games/[id]` y reproductor `/juegos/[id]/jugar` → `/games/[id]/jugar`.
- Nav: nuevo enlace `Inicio` (escritorio y panel móvil). El logo lleva a `/`. `Biblioteca` lleva a `/games`.
- Actualizar todos los enlaces internos que apuntaban a la Biblioteca o a `/juegos/...`.
- Copiar a `app/globals.css` solo los bloques `HOME PAGE` (líneas 930–1070), `ACTIVITY` (1621–1671) y `PRICING` (1672–1730) de `references/resources/templates/home-about/styles.css`.
- Cambiar el texto de la tarjeta "JUEGOS CLÁSICOS" para que use nombres del catálogo en lugar de "Arkanoid, Tetris, Snake".

**Fuera de alcance (para specs futuras):**

- Página "Acerca de" / contacto (`about.jsx`) y su enlace `Acerca de` en la nav.
- CSS del GAMEPAD, temas, floaters y spinner del nuevo `styles.css`.
- Datos reales en stats, ticker o top jugadores.
- Redirecciones de las URLs viejas `/juegos/...`.
- Abrir `/auth` directo en la pestaña "CREAR CUENTA".
- Rediseño visual o mejoras sobre el template.

## Modelo de datos

Esta feature no agrega estructuras nuevas ni persistencia. Reutiliza `GAMES` de `lib/games.ts` (SPEC 01) para las mini cards (`GAMES.slice(0, 6)`).

El resto son constantes copiadas tal cual de `home.jsx`, locales a `app/page.tsx`:

- Features: 4 items `{ i, t, d, c }`.
- Stats: 3 items `{ n, u, s }` (incluye `"12+"` aunque el catálogo tiene 8; es copy del template).
- Últimas puntuaciones: 7 filas `{ p, g, s, t, c }`.
- Top jugadores: 5 filas `{ r, p, s }`.

Convenciones:

- Los números se formatean con `toLocaleString("es-ES")`, igual que en la SPEC 01.
- Nuevo texto de la tarjeta "JUEGOS CLÁSICOS": `"Bloque Buster, Caída, Serpentina y muchos más. Los mejores arcades de todos los tiempos en un solo lugar."`

## Plan de implementación

Antes de escribir código de Next, releer en `node_modules/next/dist/docs/` lo relativo a rutas dinámicas y `PageProps`.

1. Mover `app/juegos/` a `app/games/` (con `[id]/page.tsx` y `[id]/jugar/page.tsx`). Actualizar los tipos `PageProps<"/games/[id]">` y `PageProps<"/games/[id]/jugar">`. Actualizar los enlaces en `components/GameCard.tsx`, `app/games/[id]/page.tsx` y `components/GamePlayer.tsx` (SALIR) a `/games/...`. Verificar con `npm run build`.
2. Crear `app/games/page.tsx` que renderiza `<Library />`. Dejar `app/page.tsx` como placeholder temporal. Cambiar a `/games` los enlaces "volver a la Biblioteca": VOLVER AL VAULT en detalle y reproductor, `app/not-found.tsx`, VOLVER A LA BIBLIOTECA en `components/HallOfFame.tsx` y los dos `router.push("/")` de `components/AuthForm.tsx`.
3. Nav (`components/Nav.tsx`): agregar `Inicio` (activo solo en `/`) antes de `Biblioteca`, en escritorio y en el panel móvil. `Biblioteca` lleva a `/games` y está activo en `/games` y `/games/*`. El logo lleva a `/`.
4. Copiar a `app/globals.css` los bloques CSS `HOME PAGE`, `ACTIVITY` y `PRICING`. Agregar `@media (prefers-reduced-motion: reduce) { .reveal { opacity: 1; transform: none; transition: none; } }`.
5. Crear `components/HomeArt.tsx` (Server Component) con `FloatingSilhouettes` y `FeatureIcon`, que son los SVG pixel de `home.jsx`.
6. Crear `components/Reveal.tsx` (`"use client"`): un `useEffect` con `IntersectionObserver` (threshold 0.12) que añade `in` a cada `.reveal` y deja de observarlo. No renderiza nada visible.
7. Reemplazar `app/page.tsx` por la landing (Server Component) con las 7 secciones, `<Reveal />` y `<noscript><style>{".reveal{opacity:1;transform:none}"}</style></noscript>`. Las mini cards son `<Link href="/games/[id]">`. Destinos de los CTAs:
   - EXPLORAR JUEGOS, VER TODOS LOS JUEGOS e INSERTAR MONEDA → `/games`.
   - CREAR CUENTA y EMPEZAR GRATIS → `/auth`.
   - VER SALÓN → `/salon`.

## Criterios de aceptación

- [ ] `npm run build` y `npm run lint` terminan sin errores.
- [ ] Ninguna ruta muestra errores ni warnings de hidratación en la consola del navegador.
- [ ] `/` muestra las 7 secciones del home en el orden del template.
- [ ] `/` muestra exactamente 6 mini cards, y clic en una navega a `/games/<id>`.
- [ ] EXPLORAR JUEGOS, VER TODOS LOS JUEGOS e INSERTAR MONEDA navegan a `/games`.
- [ ] CREAR CUENTA y EMPEZAR GRATIS navegan a `/auth`. VER SALÓN navega a `/salon`.
- [ ] `/games` muestra la Biblioteca con las 8 tarjetas, buscador y chips.
- [ ] `/games/<id>` y `/games/<id>/jugar` funcionan como en la SPEC 01.
- [ ] `/juegos/<id>` y `/games/no-existe` muestran la página 404 del vault.
- [ ] No queda ningún enlace a `/juegos` en `app/` ni en `components/` (`grep -rn "/juegos" app components` no devuelve nada).
- [ ] VOLVER AL VAULT, el botón del 404, VOLVER A LA BIBLIOTECA, enviar el formulario de auth y JUGAR COMO INVITADO llevan a `/games`.
- [ ] La nav muestra `Inicio`, `Biblioteca` y `Salón de la Fama`, en escritorio y en el panel móvil. No muestra `Acerca de`.
- [ ] El enlace activo es `Inicio` en `/`, `Biblioteca` en `/games` y `/games/*`, y `Salón de la Fama` en `/salon`. El logo lleva a `/`.
- [ ] Al hacer scroll, cada sección `.reveal` aparece con fade + subida.
- [ ] Con JS deshabilitado, todas las secciones de `/` son visibles.
- [ ] Con `prefers-reduced-motion: reduce` emulado, todas las secciones son visibles sin animación de reveal.
- [ ] La tarjeta "JUEGOS CLÁSICOS" no menciona Arkanoid, Tetris ni Snake.
- [ ] Comparado lado a lado con `arcade-vault-standalone.html` (vista Home), `/` no tiene diferencias visibles de layout, color ni tipografía, salvo el texto de esa tarjeta.
- [ ] Con un ancho menor a 840px, la landing no tiene scroll horizontal. Se comprueba a 360, 390, 600 y 800px (ver "Correcciones durante la implementación").

## Decisiones

- **Sí:** el home es la landing en `/`. Coincide con el template: logo e `Inicio` llevan ahí.
- **Sí:** prefijo `/games` para Biblioteca, detalle y reproductor. Es consistente aunque mezcle inglés en las URLs. Reemplaza la decisión de la SPEC 01 de rutas en español solo para estas tres rutas.
- **No:** mantener `/juegos/[id]` junto a `/games`. La mezcla de prefijos confunde.
- **No:** redirecciones de `/juegos/...`. La app no está publicada y no hay enlaces externos que preservar.
- **Sí:** los enlaces que antes volvían a la Biblioteca (`/`) ahora van a `/games`. Así conservan su intención original.
- **Sí:** datos fijos copiados del template en stats, ticker y top. Es port fiel, sin backend, igual que la SPEC 01.
- **No:** derivar esos datos de `lib/games.ts`. Se aleja del template sin aportar funcionalidad real.
- **Sí:** nombres del catálogo en la tarjeta "JUEGOS CLÁSICOS". Es coherente con `GAMES` y evita marcas de terceros.
- **Sí:** reveal con `IntersectionObserver` en un componente cliente mínimo, con fallback `<noscript>` y `prefers-reduced-motion`. Si falla JS o hay reduced-motion, nada queda invisible.
- **No:** reveal idéntico al prototipo, que sin JS deja las secciones con `opacity: 0`.
- **Sí:** la landing es Server Component. Solo `Reveal` es cliente.
- **Sí:** mini cards como `<Link>` en lugar de `div` con `onClick`. Son navegables con teclado y prefetch.
- **Sí:** copiar solo el CSS de HOME, ACTIVITY y PRICING. El gamepad no se usa y sería código muerto.
- **No:** página "Acerca de" ni su enlace en la nav. Van en su propia spec.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Enlaces olvidados a `/juegos` o a `/` como Biblioteca tras mover rutas | Criterio con `grep -rn "/juegos"` y revisión de cada `href="/"` listado en los pasos 1 y 2. |
| El CSS copiado choca con selectores existentes de `globals.css` | Solo se copian bloques con clases nuevas (`home-*`, `feature-*`, `mini-*`, `activity-*`, `price-*`, `reveal`). Revisión visual en el último criterio. |
| `.reveal` deja secciones invisibles si el observer no corre | Fallback `<noscript>` y regla `prefers-reduced-motion`. |

## Correcciones durante la implementación

La validación con Playwright del último criterio encontró dos desbordes horizontales en móvil. Se corrigieron en `app/globals.css`, con un comentario `SPEC 02` junto a cada regla.

| Problema | Causa | Corrección |
| --- | --- | --- |
| A 390px la hamburguesa terminaba en 396px. Pasaba en todas las rutas y también en el template original, así que venía de la nav de la SPEC 01. | Dentro de `@media (max-width: 840px)`, `.av-nav` mantenía `gap: 24px` y `.auth-btn` mantenía `margin-left: 16px`. | En esa media query: `.av-nav { gap: 12px; }` y `.av-nav .auth-btn { margin-left: 0; }`. |
| A 360px la landing medía 371px. | En `@media (max-width: 900px)`, `.activity-grid` usaba `grid-template-columns: 1fr`, y el contenido del ticker ensanchaba la columna. | Cambiar a `grid-template-columns: minmax(0, 1fr)`. |

Resultado verificado: `/`, `/games`, `/auth` y `/games/<id>/jugar` no tienen scroll horizontal a 360, 390, 600, 800 ni 1440px. `/salon` y `/games/<id>` no lo tienen desde 390px.

Desbordes que quedan, fuera del alcance de esta spec:

- A 320px, la nav sigue midiendo 344px en todas las rutas. Logo, botón de sesión y hamburguesa no caben sin rediseñar la nav.
- A 360px, `/salon` mide 386px y `/games/<id>` mide 369px. Son pantallas de la SPEC 01.

Si se quieren resolver, van en su propia spec.

## Lo que **no** entra en esta spec

- Página "Acerca de" / contacto y su enlace en la nav.
- CSS del gamepad, temas y floaters.
- Datos reales o dinámicos en la landing.
- Redirecciones desde `/juegos/...`.
- Rediseño visual.

Cada uno de estos, si llega, va en su propia spec.

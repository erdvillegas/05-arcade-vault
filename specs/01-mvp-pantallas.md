# SPEC 01 — MVP visual de Arcade Vault

> **Estado:** Implementado
> **Depende de:** —
> **Fecha:** 2026-12-16
> **Objetivo:** Portar a Next.js App Router las seis pantallas del prototipo `references/resources/templates/` (nav, biblioteca, detalle, reproductor, salón y auth) como una interfaz puramente visual, fiel al diseño y sin juegos reales.

## Por qué existe esta spec

El prototipo vive en un HTML con React en el navegador, rutas codificadas en el hash y globals compartidos. Esta spec lo convierte en la base real de la app con rutas de Next. Los estilos (`app/globals.css`) y las fuentes (`next/font` en `app/layout.tsx`) ya se portaron en el PR #2, así que aquí solo se construyen componentes y páginas.

## Alcance

**Entra:**

- Datos mock tipados en `lib/games.ts` (`GAMES`, `CATS`, `seededScores`), copiados de `data.jsx`.
- Nav con logo, enlaces activos según la ruta, contador fijo `CRÉDITOS · 03`, botón `Iniciar Sesión` y panel móvil (hamburguesa).
- Footer del prototipo dentro de `app/layout.tsx`.
- Biblioteca en `/`: hero, buscador por nombre, chips de categoría, grid de tarjetas con efecto tilt y estado "NO HAY RESULTADOS".
- Detalle en `/juegos/[id]`: portada, tags, descripción, stat strip, acciones y leaderboard de 10 filas.
- Reproductor en `/juegos/[id]/jugar`: HUD, arena CRT animada con CSS, puntuación simulada que sube sola, PAUSA/REANUDAR, FIN con modal "FIN DEL JUEGO", JUGAR DE NUEVO y VOLVER AL VAULT.
- Salón de la Fama en `/salon`: tabs por juego, podio top 3 y tabla de 12 filas.
- Auth en `/auth`: tabs INICIAR SESIÓN / CREAR CUENTA, campos, botón invitado y botones sociales.
- Página 404 con el estilo del vault para un `id` de juego inexistente.
- Usar `/frontend-design` solo para lo que el prototipo no define (la página 404).

**Fuera de alcance (para specs futuras):**

- Cualquier juego real o lógica de juego.
- Autenticación real o simulada: no hay usuario en sesión ni `localStorage` (`av_user`, `av_scores`).
- Persistencia de puntuaciones.
- Backend, API o base de datos.
- Login social funcional (Google, GitHub).
- Rediseño visual o mejoras sobre el prototipo.
- Reescribir el CSS a Tailwind.

## Modelo de datos

No hay persistencia. El único dato nuevo es el mock en `lib/games.ts`, con los mismos valores que `data.jsx`:

```ts
export type Category = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";

export type Game = {
  id: string;        // slug, p. ej. "bloque-buster"; se usa en /juegos/[id]
  title: string;
  short: string;
  long: string;
  cat: Category;
  cover: string;     // clase CSS, p. ej. "cover-bricks"
  color: "cyan" | "magenta" | "yellow" | "green";
  best: number;
  plays: string;     // ya formateado, p. ej. "12.4K"
};

export type ScoreRow = { rank: number; name: string; score: number; date: string };

export const GAMES: Game[];
export const CATS: readonly ["TODOS", ...Category[]];
export function seededScores(seed: number, count?: number): ScoreRow[];
```

Convenciones:

- `seededScores` es determinista: el mismo `seed` da las mismas filas en el servidor y en el cliente, así no hay error de hidratación.
- Semillas iguales al prototipo: detalle `id.length * 17 + 3` (10 filas) y salón `id.length * 23 + 7` (12 filas).
- Los números se formatean con `toLocaleString("es-ES")`.

Estado local solo en componentes cliente, que se pierde al navegar:

- Biblioteca: `q` y `cat`.
- Reproductor: `score`, `lives`, `level`, `paused`, `over`, `name` (inicial `"INVITADO"`) y `saved`.
- Salón: el `tab` activo (inicial `GAMES[0].id`).
- Auth: `tab` (`"in"` | `"up"`) y los valores de los campos.

## Plan de implementación

Antes de escribir código de Next, leer `node_modules/next/dist/docs/` (rutas dinámicas, `params` como Promise, `generateStaticParams`, `notFound` y su interacción con `cacheComponents`).

1. Crear `lib/games.ts` con los tipos, `GAMES`, `CATS` y `seededScores`. Verificar con `npm run lint` y `npx tsc --noEmit`.
2. Crear `components/Nav.tsx` (`"use client"`). Usa `usePathname` para el enlace activo: `Biblioteca` está activo en `/` y en `/juegos/*`, y `Salón de la Fama` en `/salon`. Los enlaces son `<Link>`. El botón `Iniciar Sesión` lleva a `/auth`. Agregar el panel móvil con su backdrop. En `app/layout.tsx`, montar `<Nav />`, envolver `children` en `<main className="av-main">` y añadir el footer `© 2026 ARCADE VAULT · HECHO CON PIXELES Y NEÓN · v2.6.0`.
3. Crear `components/GameCard.tsx` y `components/Library.tsx` (cliente: tilt, búsqueda y chips). Reemplazar el scaffold de `app/page.tsx` por `<Library />`. Cada tarjeta y su botón JUGAR enlazan a `/juegos/[id]`.
4. Crear `app/juegos/[id]/page.tsx` (Server Component) con el detalle y el leaderboard. Añadir `generateStaticParams` desde `GAMES`. Llamar a `notFound()` si el `id` no existe. JUGAR AHORA lleva a `/juegos/[id]/jugar` y VOLVER AL VAULT lleva a `/`.
5. Crear `app/not-found.tsx` con el estilo del vault: mensaje "JUEGO NO ENCONTRADO" y botón a `/`.
6. Crear `components/GamePlayer.tsx` (cliente) con el HUD, la arena CRT, el intervalo de puntuación, la subida de nivel, la pausa y el modal de fin. GUARDAR PUNTUACIÓN solo pone `saved = true` y muestra `▸ PUNTUACIÓN GUARDADA_`. Crear `app/juegos/[id]/jugar/page.tsx`: resuelve el juego (o `notFound()`), genera sus params estáticos y renderiza `<GamePlayer game={game} />`. SALIR lleva a `/juegos/[id]`.
7. Crear `components/HallOfFame.tsx` (cliente: tabs, podio y tabla, sin la fila "TU MEJOR MARCA") y `app/salon/page.tsx`.
8. Crear `components/AuthForm.tsx` (cliente: tabs y campos). Enviar el formulario o pulsar JUGAR COMO INVITADO hace `router.push("/")`. Los botones sociales no hacen nada. Crear `app/auth/page.tsx`.

## Criterios de aceptación

- [ ] `npm run build` y `npm run lint` terminan sin errores.
- [ ] Ninguna ruta muestra errores ni warnings de hidratación en la consola del navegador.
- [ ] `/` muestra las 8 tarjetas de `GAMES` con hero, buscador y 5 chips.
- [ ] Escribir "ca" en el buscador deja solo la tarjeta CAÍDA.
- [ ] El chip SHOOTER deja exactamente INVASORES y ROCAS.
- [ ] Una búsqueda sin coincidencias muestra "NO HAY RESULTADOS".
- [ ] Clic en una tarjeta navega a `/juegos/<id>` y muestra título, descripción larga y 10 filas de leaderboard.
- [ ] `/juegos/no-existe` y `/juegos/no-existe/jugar` muestran la página 404 del vault.
- [ ] En `/juegos/<id>/jugar` la puntuación sube sola, PAUSA la congela y muestra "EN PAUSA", y REANUDAR la continúa.
- [ ] FIN abre el modal con la puntuación final. GUARDAR PUNTUACIÓN muestra el toast. JUGAR DE NUEVO reinicia la puntuación a 0, las vidas a 3 y el nivel a 01.
- [ ] El jugador del HUD es `INVITADO`.
- [ ] `/salon` muestra el podio y 12 filas. Cambiar de tab cambia las filas. No aparece la fila "TU MEJOR MARCA".
- [ ] `/auth` alterna entre pestañas. "CREAR CUENTA" añade el campo de correo. Enviar el formulario o pulsar invitado navega a `/`.
- [ ] El enlace activo de la nav coincide con la ruta: Biblioteca en `/`, `/juegos/*` y `/juegos/*/jugar`, y Salón en `/salon`.
- [ ] Con un ancho menor a 840px aparece la hamburguesa. El panel móvil abre, navega y se cierra.
- [ ] Comparadas lado a lado con `Arcade Vault.html`, las 6 pantallas no tienen diferencias visibles de layout, color ni tipografía.
- [ ] No queda contenido del scaffold de create-next-app en `app/page.tsx`.

## Decisiones

- **Sí:** reutilizar el `app/globals.css` portado tal cual (PR #2). Da la máxima fidelidad y el CSS ya está hecho.
- **No:** reescribir en Tailwind o en CSS Modules. Es mucho trabajo y arriesga diferencias visuales. Tailwind sigue disponible para piezas nuevas.
- **Sí:** port fiel del prototipo. `/frontend-design` se usa solo para huecos como la 404.
- **No:** port con pulido visual. Queda para otra spec si se quiere.
- **Sí:** solo visual, sin estado de usuario. La nav siempre muestra `Iniciar Sesión`, el jugador es `INVITADO` y no hay fila "TU MEJOR MARCA".
- **No:** mock de login con `localStorage`. La autenticación tendrá su propia spec.
- **Sí:** GUARDAR PUNTUACIÓN muestra el toast sin persistir. Conserva el diseño del modal sin fingir un backend.
- **Sí:** reproductor con la simulación del prototipo (puntuación automática, pausa y modal de fin). Permite ver todos sus estados visuales.
- **Sí:** rutas en español: `/`, `/juegos/[id]`, `/juegos/[id]/jugar`, `/salon`, `/auth`. Son consistentes con la UI.
- **No:** el route object en el hash ni los globals con alias de hooks del prototipo. Next routing los reemplaza.
- **Sí:** fuentes con `next/font/google` (ya en `layout.tsx`) y datos en `lib/games.ts`.
- **No:** el `<link>` a Google Fonts del prototipo.
- **Sí:** páginas de juego como Server Components con `generateStaticParams`. Solo son cliente los componentes con interacción.
- **Sí:** el enlace "Cuenta / Iniciar Sesión" del panel móvil siempre dice "Iniciar Sesión", porque no hay usuario.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| `cacheComponents` en Next 16 cambia cómo se resuelven `params` dinámicos y puede exigir `Suspense` o `generateStaticParams` | Leer `node_modules/next/dist/docs/` antes del paso 4 y prerenderizar los 8 ids con `generateStaticParams`. |
| Desajuste de hidratación por `toLocaleString` o datos aleatorios | `seededScores` es determinista. `Math.random` solo corre dentro de `useEffect` en el reproductor. |
| El tilt de las tarjetas manipula `style` directamente | Se mantiene con `useRef` en un componente cliente, igual que el prototipo. |

## Lo que **no** entra en esta spec

- Juegos reales.
- Autenticación (real o mock) y estado de usuario.
- Persistencia de puntuaciones o leaderboard real.
- Backend o API.
- Rediseño visual.

Cada uno de estos, si llega, va en su propia spec.

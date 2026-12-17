# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Arcade Vault: online arcade platform where users play games and compete for high scores. The README says it follows spec-driven development (`/spec` and `/spec-impl` skills, installed via `npx skills@latest add Klerith/fernando-skills`). UI copy is in Spanish.

## Commands

- `npm run dev` — dev server (Turbopack)
- `npm run build` / `npm start` — production build / serve
- `npm run lint` — ESLint (flat config, `eslint.config.mjs`)
- No test runner is configured.

## Skills
Usa siempre /frontend-design para para diseñar la interface de usuario

## Next.js version warning

Next 16.5.1 / React 19.3 with breaking changes versus common training data. Before writing Next code, read the relevant guide in `node_modules/next/dist/docs/` (start at `index.md`). `next.config.ts` enables `cacheComponents`, `partialPrefetching` and `experimental.agentFeedback`, so caching/rendering semantics differ from classic App Router. `AGENTS.md` (auto-maintained by `next dev`) holds the agent-feedback reporting procedure; commit it rather than removing it.

## Architecture

- App Router in `app/` (`layout.tsx`, `page.tsx`, `globals.css`) — still the create-next-app scaffold; the real app is not yet built.
- Tailwind v4 via `@tailwindcss/turbopack`, wired in `next.config.ts` as a Turbopack CSS rule (not PostCSS). Styling is `@import "tailwindcss"` in `globals.css`.
- Path alias `@/*` maps to the repo root.
- `resources/templates/` is the design reference to port into Next (untracked, also shipped as `resources.zip`): a standalone prototype (`Arcade Vault.html` + `*.jsx` + 950-line `styles.css`) using in-browser React. Screens: `biblioteca` (game library), `detalle` (game detail), `reproductor` (player), `salon` (leaderboard), `auth`, `nav`. `data.jsx` holds the mock `GAMES` data. The prototype's state is a hash-encoded route object plus `localStorage` (`av_user`, `av_scores`); real implementation should use Next routing instead. Its files share globals and alias hooks (e.g. `useStateApp`) to avoid collisions — don't copy that pattern.

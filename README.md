# Drone Surveillance MVP

Stateless MVP for AI-assisted defect inspection from drone-captured images of
buildings and concrete structures. One of a suite of NDT (Non-Destructive
Testing) inspection tools.

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS + Zod. No auth, no database,
nothing persisted between sessions — every upload/analysis is stateless.

## Status

The upload flow is fully wired end-to-end (drag-and-drop or file picker,
validation, rate limiting, loading state, results, error states), but the
actual AI analysis is currently a **mock** — see [`app/CLAUDE.md`](app/CLAUDE.md)
for the exact swap-in points and contract to wire in the real Claude Vision
call.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

- `app/page.tsx` — the upload/inspection page
- `app/actions.ts` — Server Action: validation, rate limiting, orchestration
- `app/CLAUDE.md` — placeholder API contract for wiring in the real AI call
- `components/drone/` — UI components
- `lib/schemas.ts` — shared defect-detection contract (Zod)
- `lib/drone/` — mock detection/report generation, rate limiter

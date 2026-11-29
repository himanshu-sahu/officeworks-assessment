# CLAUDE.md

Agent instructions for this repo. Read this before changing anything.

## What this is
A product catalogue PoC (browse, category, search, product page, enquiry form) built to
grow into a real product. Not a throwaway prototype. See `docs/PLAN.md` for scope and
`docs/DECISIONS.md` for why things are the way they are.

## Stack
- `apps/api`: Node.js + TypeScript, Fastify, Zod for validation, Nodemailer for SMTP
- `apps/web`: React + TypeScript, Vite, React Router
- Tests: Vitest (both apps), React Testing Library (web)
- Local run: `docker compose up` (api, web, Mailpit as a fake inbox)

## Architecture rules (do not break these)
1. The web app only talks to `apps/api`. It must never call the Fake Store API.
2. Routes and services depend on the `ProductSource` interface, never on Fake Store
   directly. Fake Store lives only in `apps/api/src/products/sources/fakeStore.ts`.
3. Routes and services depend on the `EmailSender` interface, never on Nodemailer
   directly. SMTP lives only in `apps/api/src/email/smtpSender.ts`.
4. The API returns its own `Product` type (`apps/api/src/products/types.ts`). Map from
   the source's shape inside the source adapter, so a new data source changes one file.
5. Web components are presentational. Colours, spacing and fonts come from CSS variables
   in `apps/web/src/styles/tokens.css` so the designer's look and feel can replace them.
6. Validate all input at the API boundary with Zod. Return consistent error JSON:
   `{ "error": { "code": string, "message": string } }`.

## Conventions
- TypeScript strict mode. No `any` without a comment explaining why.
- Small files, one responsibility each. Named exports.
- No new dependency without a one-line justification in the PR.
- Config comes from env vars, documented in `.env.example`. Never commit secrets.
- Tests sit next to the code (`*.test.ts` / `*.test.tsx`). Cover the acceptance criteria
  first, edge cases second.

## Commands (update if they change)
- Run everything: `docker compose up --build`
- API dev: `npm run dev -w apps/api`
- Web dev: `npm run dev -w apps/web`
- Tests: `npm test` (runs all workspaces)
- Type check / lint: `npm run typecheck`, `npm run lint`

## Working agreement
- Make small, reviewable changes. Explain non-obvious decisions in the PR or `docs/DECISIONS.md`.
- If a requirement is unclear, pick a reasonable assumption, record it in `docs/DECISIONS.md`,
  and keep going. Do not block on questions.
- The owner reviews every line. Prefer simple, readable code over clever code.
- When something the AI generated turns out wrong, note it in `docs/AI_USAGE.md`.

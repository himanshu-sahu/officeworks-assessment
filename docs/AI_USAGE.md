# AI usage notes

> Fill this in as you go, in your own words. It is graded and you will be asked about it.
> Do not reconstruct it at the end. Anything marked TODO below needs your real input.

## Tools and models
- Copilot SDK in VS Code for planning, scaffolding, implementation and validation. The
  model name is not exposed to this session; add the exact name from the UI if required.
- npm, Vitest, TypeScript, Vite and Docker Compose commands for setup and validation.

## Agent instruction files
- `CLAUDE.md` at the repo root: architecture rules, conventions, commands.

## Plan / spec
- `docs/PLAN.md`: scope, architecture, API, build order. Created at the start.

## Key prompts and moments (3-5)
Record the prompt (or a close summary), what the AI produced, and what you changed.

1. Asked to start the product catalogue project from the supplied docs and remote link.
   The initial implementation followed the planned API/web architecture; I preserved
   the docs and added the workspaces, services, routes, pages and styles.
2. Built API product browsing/search/category and email enquiry paths plus the React
   catalogue, product details and enquiry form. Adjusted wiring to honor configured
   featured IDs and limit rate limiting to enquiry submissions.
3. Added focused route and component tests and validated types/builds. Updated Docker
   routing and API error formatting based on integration checks.

## Where the AI got something wrong
Be specific: what it produced, how you caught it, how you fixed it.

1. The first web test used a jest-dom matcher without registering its Vitest matchers.
   The test and typecheck exposed this; I changed it to assert the link's `href` directly.
2. The initial web container port mapping targeted Vite's port although the image serves
   with nginx. I corrected Compose to map host 5173 to container 80 and added SPA routing.
3. Initial dependency versions included packages with published advisories. `npm audit`
   identified affected Nodemailer, Zod and Vitest releases; I upgraded them to patched
   versions and revalidated compatibility.
4. The first API build emitted test files to `dist`, and Vitest ran both the source and
   emitted copies. A verbose test run exposed the duplicate discovery; I separated the
   build config and scoped tests to `src`.

## How I reviewed AI output
- Read the generated implementation against the architecture rules in `CLAUDE.md`.
- Ran workspace typechecks, tests, web production build and Compose config validation.
- Docker image build was attempted but could not run because Docker Desktop's daemon was
  unavailable. Manual browser/Mailpit acceptance testing remains to be done.

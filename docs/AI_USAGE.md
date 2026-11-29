# AI usage notes

These notes describe the AI-assisted work and the review performed before submission.

## Tools and models
- Copilot SDK in VS Code for planning, scaffolding, implementation and validation. The
  model name was not exposed in the session UI, so it is not claimed here.
- npm, Vitest, TypeScript, Vite and Docker Compose commands for setup and validation.

## Agent instruction files
- `CLAUDE.md` at the repo root: architecture rules, conventions, commands.

## Plan / spec
- `docs/PLAN.md`: scope, architecture, API, build order. Created at the start.

## Key prompts and moments (3-5)
1. Asked to start the product catalogue project from the supplied docs and remote link.
   The initial implementation followed the planned API/web architecture; I preserved
   the docs and added the workspaces, services, routes, pages and styles.
2. Built API product browsing/search/category and email enquiry paths plus the React
   catalogue, product details and enquiry form. Adjusted wiring to honor configured
   featured IDs and limit rate limiting to enquiry submissions.
3. Added focused route and component tests and validated types/builds. Updated Docker
   routing and API error formatting based on integration checks.
4. Performed a final acceptance-criteria review. It identified an always-visible enquiry
   form and unconfigured curated products; the form was changed to open from an Enquire
   button, five product IDs were configured, and critical-path tests were added.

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
- Ran the documented `docker compose up --build` path. Confirmed the web app, API and
  Mailpit containers started on their documented ports, then submitted a real enquiry
  through the API and confirmed its delivery in Mailpit.

# Product Catalogue PoC

A product catalogue where customers browse, search and send an enquiry for a product.
Built as a foundation that can grow: the product data source, email provider and look
and feel are all swappable.

## Stack and why
- **Client: React + TypeScript (Vite).** It provides a fast, typed web foundation with
  component boundaries that make the designer's eventual look and feel straightforward
  to apply.
- **Backend: Node.js + TypeScript (Fastify).** It keeps one language across the
  repository while providing small, typed HTTP routes and schema validation at the API
  boundary.
- **Email (local):** Mailpit, a free local SMTP inbox
- **Run:** Docker Compose, so a reviewer can start the complete local stack with two
  commands and no paid account.

Further design trade-offs are documented in [docs/DECISIONS.md](./docs/DECISIONS.md).

## Run it (under 10 minutes)
Requirements: Docker with Compose.

```bash
cp .env.example .env
docker compose up --build
```

| Service | URL |
|---|---|
| Web app | http://localhost:5173 |
| API | http://localhost:3000 |
| Mailpit inbox (see enquiry emails) | http://localhost:8025 |

## Try the acceptance criteria
1. Home page shows 5 featured products.
2. Click a category: top rated products first, then the rest.
3. Search for a term and click the search button.
4. Click a product tile to open the details page.
5. Click Enquire, submit the form, see the thank-you message, then open Mailpit to see the email.

## Configuration
All settings are in `.env.example`. No secrets are committed.

## Run without Docker
```bash
npm install
npm run dev -w apps/api
npm run dev -w apps/web
```
The API uses the defaults in [apps/api/src/config.ts](./apps/api/src/config.ts). Set
`SMTP_HOST`, `SMTP_PORT` and `SALES_INBOX` in the shell if using a local SMTP server
other than `localhost:1025`.

## Tests
```bash
npm test
```

## Project docs
- [PLAN.md](./docs/PLAN.md): scope, architecture, API
- [DECISIONS.md](./docs/DECISIONS.md): assumptions, cuts, growth path
- [AI_USAGE.md](./docs/AI_USAGE.md): how AI was used and reviewed
- [TIME_LOG.md](./docs/TIME_LOG.md): time spent

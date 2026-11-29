# Plan and spec

Scope comes from the Code Challenge: AI-Native Engineer brief. Time-box: 2-3 hours.

## Goal
A working catalogue PoC on a foundation that survives three expected changes:
product data source, look and feel, email provider.

## Architecture
```
Browser (React)  -->  API (Fastify)  -->  ProductSource  -->  Fake Store API
                          |
                          +-->  EmailSender  -->  SMTP (Mailpit locally, SES later)
```

## Planned layout
```
apps/api/src/
  products/   types.ts, source.ts (interface), sources/fakeStore.ts, service.ts, routes.ts
  enquiries/  schema.ts, service.ts, routes.ts
  email/      sender.ts (interface), smtpSender.ts
  config.ts, server.ts
apps/web/src/
  api/        client.ts (only place that calls the backend)
  pages/      Home, Category, Search, Product
  components/ ProductTile, ProductGrid, SearchBar, EnquiryForm, ...
  styles/     tokens.css
```

## API
| Method | Path | Purpose |
|---|---|---|
| GET | `/api/products/featured` | The 5 featured products |
| GET | `/api/categories` | Category list for navigation |
| GET | `/api/categories/:name/products` | `{ topRated, others }` for a category |
| GET | `/api/products?search=term` | Products whose text matches the term |
| GET | `/api/products/:id` | Product details |
| POST | `/api/enquiries` | Validate, email the sales inbox, return 201 |
| GET | `/health` | Liveness check |

## Acceptance criteria checklist
- [x] Home shows the 5 configured featured products
- [x] Category page shows top rated products, then additional products
- [x] Search (on button click) shows only products matching the term
- [x] Product tile opens the product details page
- [x] Enquire button opens the form; submit emails the sales inbox and shows "Thank you"

## Build order
1. Scaffold: workspaces, tsconfig, docker compose, `.env.example`
2. API products: interface, Fake Store adapter, service, routes, tests
3. API enquiries: schema, EmailSender, SMTP, routes, tests
4. Web: tokens, api client, pages, enquiry form, tests
5. Wire up docker compose, verify the 10-minute run path from a clean clone
6. Docs, PR description, final review pass

## Out of scope (see [DECISIONS.md](./DECISIONS.md) for reasoning)
Auth, database, admin UI, pagination, type-ahead search, enquiry storage.

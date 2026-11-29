# Decisions and assumptions

> Draft written at project start. Update it as you build. Anything you change your mind
> about should be edited here, because you will be asked to defend it.

## Stack choices
| Layer | Choice | Why |
|---|---|---|
| Client | React + TypeScript (Vite) | Strongest area for me, so I can review and defend every line. |
| Backend | Node.js + TypeScript (Fastify) | One language across the repo, fast to set up, good schema and validation support. |
| Email (local) | Nodemailer over SMTP to Mailpit | Free, no account needed, reviewer can see the email in a browser. |
| Run | docker compose | One command, satisfies the 10-minute requirement. |
| Tests | Vitest + React Testing Library | Same runner across both apps, fast. |

## Assumptions (where the acceptance criteria were unclear)
1. **Featured products:** "I have chosen 5" means a curated list of 5 product IDs held in
   backend config (`FEATURED_PRODUCT_IDS`). If unset or invalid, fall back to the top 5
   by rating so the home page is never empty.
2. **Category "top rated":** the top 3 products by rating in that category (ties broken by
   rating count), then all remaining products in that category as "additional".
3. **Search:** case-insensitive match on title, description and category, done on the
   server. Submitted on button click, as the criteria describe. Empty search returns
   nothing special (the UI asks for a term).
4. **Enquiry fields:** name and email required, phone and message optional, plus the
   product ID. The email to the sales inbox includes the product title and link.
5. **Enquiry storage:** enquiries are emailed only, not stored. A database is a next step.
6. **Spam and abuse:** basic rate limiting plus a hidden honeypot field. No CAPTCHA.
7. **Product data availability:** the reviewer has internet access, because Fake Store is
   called from the backend at runtime. Responses are cached in memory for a short time.
8. **Currency and locale:** prices shown as given by Fake Store, in USD.

## Requirements dropped or simplified
| Item | Decision | Why |
|---|---|---|
| Type-ahead search | Dropped | Criteria specify typing then clicking search. Type-ahead adds debounce, extra calls and tests. |
| Authentication | Dropped | Not in the acceptance criteria. |
| Database | Dropped | Product data comes from the source, enquiries are emailed. |
| Pagination | Dropped | Fake Store has about 20 products. |
| Real styling | Simplified | Look and feel is being designed separately, so I use neutral tokens. |

## How the design supports growth
- **Data source swap:** implement `ProductSource` for the new provider, change one line in
  the composition root. Routes, services, tests and the web app are untouched.
- **Email provider swap:** implement `EmailSender` (for example SES), change one line.
- **Look and feel swap:** presentational components plus CSS variable tokens.
- **Client independence:** the web app only knows the API contract, so a mobile client
  could be added later against the same API.
- **AWS compatibility:** the API is a stateless container, so it runs on ECS/Fargate or
  App Runner. The web app builds to static files for S3 + CloudFront. SES for email.

## What I would do next with another day
- Add a real database and store enquiries, with an admin view
- Pagination, filtering and sorting
- Cache layer (Redis) and request timeouts/retries for the product source
- Contract tests between web and API (shared schema or OpenAPI)
- End-to-end tests (Playwright) for the main journeys
- CI pipeline, structured logging and basic metrics
- Accessibility audit and the designer's final look and feel

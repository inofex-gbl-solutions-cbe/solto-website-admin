# solto-website-admin

This is a copy of `../ecom` with only the **company website** modules. The store and all ecom modules
(products, orders, customers, coupons, delivery, invoices, reports and the storefront) are removed.
`../ecom` itself was not changed.

- `backend/`: NestJS + TypeORM + PostgreSQL. REST API under `/api`, port **4100**.
- `frontend/`: Next.js admin panel at `/admin`, port **3100** (`/` redirects to `/admin`).

Both ports differ from ecom (4000 / 3000), so the two projects can run side by side.

## Modules

| Menu | Pages | Permission module |
| --- | --- | --- |
| Dashboard | Enquiries and applications by month, open jobs, live banners | `dashboard` |
| Company website | Website branding, website banners + default hero video | `settings`, `banners` |
| Careers | Jobs, departments, applications (resume / portfolio download) | `careers` |
| Communication | Enquiries, notifications (bell, email, WhatsApp, push) + message log | `enquiries`, `notifications` |
| Settings | Admin branding, users, roles & access, activity log | `settings`, `users`, `roles` |

The public API that eng-website uses is unchanged:
`/api/public/website-settings`, `/site-hero`, `/site-banners`, `/enquiries`, `/jobs`, `/jobs/:id`, `/jobs/:id/apply`.

## Database

`backend/.env` keeps ecom's `DATABASE_URL`, but uses its own schema, **`DB_SCHEMA=solto`**. Tables are created there on
first start and seeded with roles, one admin, two departments and a sample job. The `ecom` schema is not used.
To manage the existing ecom website data (jobs, banners, enquiries) instead, set `DB_SCHEMA=ecom`; TypeORM will then
synchronize the shared tables from this project's entities.

## Run

```
cd backend && npm install && npm run dev      # http://localhost:4100/api
cd frontend && npm install && npm run dev     # http://localhost:3100/admin
```

First-run login: `admin@company.com` / `Admin@123`. Change it before going live.

To point eng-website at this API, set `VITE_API_BASE_URL=http://localhost:4100/api` (or `VITE_PROXY_TARGET=http://localhost:4100`)
and add the website's origin to `CORS_ORIGINS` in `backend/.env`.

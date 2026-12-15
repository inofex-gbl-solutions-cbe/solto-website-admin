# Construction products & equipment website

Second website run from the Solto admin (workspace key `construction`). Products, categories, brochures, enquiries,
jobs, banners and branding are managed in the admin after switching to the **Construction Website** workspace.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/
```

Environment (`.env`, see `.env.example`): `VITE_API_BASE_URL`, `VITE_SITE_KEY=construction`, `VITE_SITE_URL`.

Deploy on Vercel: root directory `construction-solto-website`, framework Vite, the env vars above.

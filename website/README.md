# Solto Innovations and Aviation: defence corporate website

Second website run from the Solto admin (workspace key `defence`). Content, jobs, applications, enquiries, banners
and branding are managed in the admin after switching to the **Defence Website** workspace.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/
```

Environment (`.env`, see `.env.example`): `VITE_API_BASE_URL`, `VITE_SITE_KEY=defence`, `VITE_SITE_URL`.

Deploy on Vercel: root directory `website`, framework Vite, the env vars above.

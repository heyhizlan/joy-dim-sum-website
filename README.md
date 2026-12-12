# JOY Dim Sum Website

The official website for JOY Dim Sum, serving dim sum, pau and more at Kiara Bay, Kepong, Kuala Lumpur.

## Local development

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173/` in a browser.

## Production checks

```bash
npm run lint
npm run build
npm run preview
```

## Staging previews

```bash
npm run build:preview
```

Builds each staging page (`/staging/menu/`, `/staging/reservations/`) into `dist-preview/<page>/` with relative paths and no analytics, ready to host as a private preview.

## Deployment

Every push to `main` automatically builds and deploys the website to GitHub Pages through the workflow in `.github/workflows/deploy-pages.yml`.

The deployment currently uses `/joy-dim-sum-website/` as its Vite base path. When a custom domain is connected, change `VITE_BASE_PATH` in the workflow to `/`.

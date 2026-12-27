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

## Page previews

```bash
npm run build:preview
```

Builds the menu and reservations pages (`/menu/`, `/reservations/`) into `dist-preview/<page>/` with relative paths and no analytics, ready to host as a private preview.

## Dish photos

Square menu photos live in `src/assets/dishes/` as `joy-dim-sum-<item-slug>.webp`, where the slug is the item's name in `src/lib/menuData.ts`, lowercased, `&` as `and`, everything else non-alphanumeric as `-` (e.g. "Nasi Kaw-Kaw with BBQ Chicken" → `joy-dim-sum-nasi-kaw-kaw-with-bbq-chicken.webp`). Drop a new 500x500 webp in with the right name and it shows up on the menu page automatically; items without one get a grey square (drinks have no picture slot).

## Large photos

The hero basket and the Kiara Bay gallery photos are served as resized copies in `src/assets/responsive/`, named `<original-name>-<width>w.webp`, and picked per screen through `src/lib/responsivePhotos.ts`. The originals (`src/assets/seo/`, `assets/kiarabay-gallery/`) are masters and are not shipped. When an original changes, export its copies again at the same widths: 400, 600, 800 and 1140 for the hero basket, 480, 720, 1120 and 1440 for the gallery (WebP quality 85, sharp YUV, keep the sRGB profile and any transparency).

## Deployment

Every push to `main` automatically builds and deploys the website to GitHub Pages through the workflow in `.github/workflows/deploy-pages.yml`.

The deployment currently uses `/joy-dim-sum-website/` as its Vite base path. When a custom domain is connected, change `VITE_BASE_PATH` in the workflow to `/`.

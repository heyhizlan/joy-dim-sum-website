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

## Homepage hero carousel

Pictures in `src/assets/cny-hero/` show as slides in the homepage hero, in file name order. Export them at 1200x628 in sRGB, as WebP or JPG under about 300 KB each. Name them `01-what-is-in-it.webp`, `02-...`: the words after the number become the alt text. If a picture has text in it, add its full alt text to `altTexts` in `src/components/HeroCarousel.tsx`. With no pictures the box stays empty.

## Visit counting and privacy

Google Analytics and Tag Manager (which holds the TikTok pixel) load from `src/lib/consent.ts`, and only after a visitor says yes. Do not add tracking tags to `index.html`. When a new tool is added, or something new is collected, update the privacy notice in `src/lib/privacyContent.ts` in both languages, and the prompt in `src/components/ConsentPrompt.tsx`.

## Large photos

The Kiara Bay gallery photos are served as resized copies in `src/assets/responsive/`, named `<original-name>-<width>w.webp`, and picked per screen through `src/lib/responsivePhotos.ts`. The originals in `assets/kiarabay-gallery/` are masters and are not shipped. When an original changes, export its copies again at the same widths: 480, 720, 1120 and 1440 (WebP quality 85, sharp YUV, keep the sRGB profile).

## Deployment

Every push to `main` automatically builds and deploys the website to GitHub Pages through the workflow in `.github/workflows/deploy-pages.yml`.

The deployment currently uses `/joy-dim-sum-website/` as its Vite base path. When a custom domain is connected, change `VITE_BASE_PATH` in the workflow to `/`.

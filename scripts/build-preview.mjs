// Builds each staging page as its own self-contained folder (relative asset
// paths, no analytics) so it can be hosted as a private preview link.
//
//   npm run build:preview
//   VITE_PREVIEW_LINKS='{"/staging/menu/":"https://…"}' npm run build:preview
//
// VITE_PREVIEW_LINKS maps site paths to preview URLs so the two previews link
// to each other; any other site link opens the live joydimsum.com page.
import { rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));

const pages = [
  {
    name: 'menu',
    route: '/staging/menu/',
    title: 'JOY Dim Sum menu, order on WhatsApp (staging)',
    search:
      'Staging preview of the JOY Dim Sum menu page with an order cart. Visitors add dim sum, pau, mains and drinks to an order chit, choose takeaway or dine-in and a time, then send the list to the restaurant on WhatsApp. Green, yellow and cream brand colours with chunky outlined cards.',
  },
  {
    name: 'reservations',
    route: '/staging/reservations/',
    title: 'JOY Dim Sum book a table (staging)',
    search:
      'Staging preview of the JOY Dim Sum table booking page. Visitors pick a day, a time slot and the number of guests, add a name and notes, see the message, then send the booking to the restaurant on WhatsApp. Green, yellow and cream brand colours with a ticket-style booking card.',
  },
];

const escape = (value) =>
  value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

function previewHtml(page) {
  return {
    name: 'joy-preview-html',
    // 'pre' so the entry swap happens before Vite bundles the page's scripts.
    transformIndexHtml: {
      order: 'pre',
      handler: (html) =>
        html
          .replace(/<!-- Google Tag Manager -->[\s\S]*?<!-- End Google Tag Manager -->/, '')
          .replace(/<!-- Google tag \(gtag\.js\)[\s\S]*?<\/script>\s*<script>[\s\S]*?<\/script>/, '')
          .replace(/<!-- Google Tag Manager \(noscript\) -->[\s\S]*?<!-- End Google Tag Manager \(noscript\) -->/, '')
          .replace(/<script id="structured-data"[\s\S]*?<\/script>/, '')
          .replace(/<link rel="(?:manifest|icon|apple-touch-icon|canonical)"[^>]*>\s*/g, '')
          // A preview is not the live page: no share cards, verification or geo tags.
          .replace(/<meta (?:property="og:|name="twitter:|name="geo\.|name="keywords"|name="facebook-domain-verification")[^>]*>\s*/g, '')
          .replace(/\n(\s*\n){2,}/g, '\n\n')
          .replace('__ROBOTS_DIRECTIVE__', 'noindex, nofollow')
          .replace(
            /<title>[\s\S]*?<\/title>/,
            `<title>${escape(page.title)}</title>\n    <meta name="claude:search" content="${escape(page.search)}" />`,
          )
          .replace('/src/main.tsx', '/src/preview.tsx'),
    },
  };
}

await rm(new URL('../dist-preview/', import.meta.url), { recursive: true, force: true });

for (const page of pages) {
  process.env.VITE_PREVIEW_ROUTE = page.route;
  await build({
    root: projectRoot,
    base: './',
    publicDir: false,
    logLevel: 'warn',
    plugins: [previewHtml(page)],
    build: {
      outDir: `dist-preview/${page.name}`,
      emptyOutDir: true,
    },
  });
  console.log(`[preview] dist-preview/${page.name}/ (${page.route})`);
}

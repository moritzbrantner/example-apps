// Adds what the exported apps need on the public site and not in the native apps:
// a bar with the way back to the catalog, page metadata, and direct links to app screens.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { apps, type ExampleApp } from '../pages/src/catalog';

const siteUrl = 'https://moritzbrantner.github.io/example-apps/';
const sourceUrl = 'https://github.com/moritzbrantner/example-apps/tree/main/expo/';
const distRoot = resolve(process.argv[2] ?? 'dist');

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}

function replaceOnce(html: string, target: string | RegExp, replacement: string, slug: string): string {
  if (html.search(target) === -1) throw new Error(`Cannot frame ${slug}: exported page has no ${target}`);
  return html.replace(target, () => replacement);
}

function headContent(app: ExampleApp): string {
  const name = escapeHtml(app.name);
  const description = escapeHtml(app.description);
  const url = `${siteUrl}apps/${app.slug}/`;
  return `<title>${name} · Example apps</title>
    <meta name="description" content="${description}" />
    <link rel="icon" href="/example-apps/icon.svg" type="image/svg+xml" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${name}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${siteUrl}previews/${app.slug}.jpg" />
    <meta name="twitter:card" content="summary_large_image" />
    <script>
      // 404.html sends direct links to a screen of this app here.
      (() => {
        const screen = new URLSearchParams(location.search).get('screen');
        if (screen) history.replaceState(null, '', '/example-apps/apps/${app.slug}/' + screen);
      })();
    </script>`;
}

const barStyle = `<style>
      body { display: flex; flex-direction: column; }
      #root { height: auto !important; min-height: 0; }
      .example-apps-bar { flex: none; display: flex; justify-content: space-between; gap: 16px; padding: 0 20px; background: #243c2b; font: 600 14px/1.3 system-ui, -apple-system, "Segoe UI", sans-serif; }
      .example-apps-bar a { display: inline-flex; align-items: center; min-height: 44px; color: #f5f3ed; text-decoration: none; }
      .example-apps-bar a:hover { text-decoration: underline; }
      .example-apps-bar a:focus-visible { outline: 2px solid #f5f3ed; outline-offset: -4px; }
    </style>
  </head>`;

for (const app of apps) {
  const path = join(distRoot, 'apps', app.slug, 'index.html');
  let html = readFileSync(path, 'utf8');
  html = replaceOnce(html, /<title>[^<]*<\/title>/, headContent(app), app.slug);
  html = replaceOnce(html, '</head>', barStyle, app.slug);
  html = replaceOnce(
    html,
    '<div id="root"></div>',
    `<nav class="example-apps-bar" aria-label="Example apps">
      <a href="/example-apps/">← All example apps</a>
      <a href="${sourceUrl}${app.slug}">Source</a>
    </nav>
    <div id="root"></div>`,
    app.slug,
  );
  writeFileSync(path, html);
}

console.log(`Framed ${apps.length} apps for the public site.`);

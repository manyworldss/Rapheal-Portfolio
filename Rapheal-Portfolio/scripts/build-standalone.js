/* ============================================================
   build-standalone.js
   Builds the whole site from ui_kits/portfolio and tokens:
   1) index.html: the home page. JSX is compiled here, so visitors
      don't download a compiler or depend on a third party script host.
   2) export/portfolio/index.html: the same page with its shelf images inlined.
   3) The six case study pages (see build-project-pages.js).
   4) Rapheal-Portfolio/: a copy of everything the pages use.

   First time:  npm install --prefix scripts
   Build:       node scripts/build-standalone.js
   ============================================================ */
const fs = require('fs');
const path = require('path');
const Babel = require('@babel/standalone');
const { loadWork, buildPages, asset, SITE } = require('./build-project-pages.js');
const root = path.resolve(__dirname, '..');
const R = f => fs.readFileSync(path.join(root, f), 'utf8');

const TITLE = 'Rapheal Suber: UX Engineer and Product Designer';
const DESCRIPTION = 'Rapheal Suber designs and builds products around how people actually work. UX engineering, product design and human factors.';

// ---- CSS: combine tokens + base, with one font import at the top ----
const css = `@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Hanken+Grotesk:wght@300;400;500;600&family=Geist+Mono:wght@400;500&display=swap');\n\n`
  + ['colors', 'typography', 'spacing', 'motion', 'base', 'console'].map(n => R(`tokens/${n}.css`)).join('\n\n')
      .replace(/@import\s+url\([^)]+\);/g, '');

// ---- The home page only needs the shelf fields, not the full case studies ----
const work = loadWork();
const shelf = mapThumb => work.map(({ id, code, title, status, disciplines, short, blurb, thumb, caseStudyUrl }) =>
  ({ id, code, title, status, disciplines, short, blurb, thumb: mapThumb(asset(thumb)), caseStudyUrl }));

// ---- JSX: compile every source file together, in one scope ----
const sources = ['helpers', 'sections', 'currently', 'app'].map(n => R(`ui_kits/portfolio/${n}.jsx`));
const compile = records => Babel.transform(
  `(() => {\nconst WORK = ${JSON.stringify(records)};\nwindow.WORK = WORK;\n${sources.join('\n')}\n})();`,
  { presets: ['react'], compact: true, comments: false }).code;

function makeHtml(records, up) {
  const code = compile(records);
  for (const [n, s] of [['script', code], ['css', css]]) {
    if (/<\/(script|style)/i.test(s)) throw new Error('closing tag found in ' + n);
  }
  return `<!-- @dsCard group="Portfolio" viewport="1440x900" name="Portfolio: Home" subtitle="UX engineering · Product design · Human factors" -->
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${TITLE}</title>
<meta name="description" content="${DESCRIPTION}">
<meta name="theme-color" content="#141814">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">

<!-- Social sharing -->
<meta property="og:type" content="website">
<meta property="og:site_name" content="Rapheal Suber">
<meta property="og:title" content="${TITLE}">
<meta property="og:description" content="${DESCRIPTION}">
<meta property="og:url" content="${SITE}">
<meta property="og:image" content="${SITE}assets/og/home.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${TITLE}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${TITLE}">
<meta name="twitter:description" content="${DESCRIPTION}">
<meta name="twitter:image" content="${SITE}assets/og/home.jpg">

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>

<script>
  (function(){ var t; try { t = localStorage.getItem('rs-theme'); } catch(e){}
    document.documentElement.dataset.theme = (t === 'light') ? 'light' : 'dark'; })();
</script>
<style>
${css}
html, body { background: var(--bg); }
#root { position: relative; }
</style>
</head>
<body>
<div id="root"></div>
<noscript><main style="max-width:60ch;margin:60px auto;padding:0 24px"><h1>Rapheal Suber</h1><p>UX engineer and product designer.</p><ul>${records.map(w => `<li><a href="${w.caseStudyUrl}">${w.title}</a>: ${w.short}</li>`).join('')}</ul></main></noscript>
<script src="${up}js/vendor/react.production.min.js"></script>
<script src="${up}js/vendor/react-dom.production.min.js"></script>
<script>
${code}
</script>
</body>
</html>
`;
}

const inline = rel => `data:image/${path.extname(rel).slice(1)};base64,${fs.readFileSync(path.join(root, rel)).toString('base64')}`;
const home = makeHtml(shelf(rel => rel), '');
const standalone = makeHtml(shelf(inline).map(w => ({ ...w, caseStudyUrl: '../../' + w.caseStudyUrl })), '../../');
fs.mkdirSync(path.join(root, 'export/portfolio'), { recursive: true });
fs.writeFileSync(path.join(root, 'index.html'), home);
fs.writeFileSync(path.join(root, 'export/portfolio/index.html'), standalone);
const pages = buildPages();
console.log(`wrote index.html (${(home.length / 1024).toFixed(0)} KB), export/portfolio/index.html, ${pages.join(', ')}`);

// ---- Keep the nested copy complete: pages, sources, and every file the pages point to ----
const used = new Set(['index.html', ...pages, 'export/portfolio/index.html', 'favicon.svg', 'styles.css', 'css/global.css', 'css/project-console.css',
  'js/project-console.js', 'js/vendor/react.production.min.js', 'js/vendor/react-dom.production.min.js',
  'scripts/build-standalone.js', 'scripts/build-project-pages.js', 'scripts/package.json',
  ...['colors', 'typography', 'spacing', 'motion', 'base', 'console'].map(n => `tokens/${n}.css`),
  ...['app', 'helpers', 'sections', 'currently', 'work'].map(n => `ui_kits/portfolio/${n}.jsx`), 'ui_kits/portfolio/index.html']);
const missing = [];
for (const file of ['index.html', ...pages]) {
  for (const [, ref] of R(file).matchAll(/["'(](?:https:\/\/rapheals\.up\.railway\.app\/)?(assets\/[\w./-]+\.\w+)["')]/g)) used.add(ref);
}
for (const file of used) {
  const from = path.join(root, file), to = path.join(root, 'Rapheal-Portfolio', file);
  if (!fs.existsSync(from)) { missing.push(file); continue; }
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}
if (missing.length) { console.error('MISSING FILES:\n  ' + missing.join('\n  ')); process.exitCode = 1; }

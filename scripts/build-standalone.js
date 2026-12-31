/* ============================================================
   build-standalone.js
   Builds the whole site from ui_kits/portfolio and tokens:
   1) index.html: the home page. JSX is compiled here, so visitors
      don't download a compiler or depend on a third party script host.
   2) The case study pages (see build-project-pages.js).
   3) Small redirects, so old links keep working.
   The cursors come first (see build-cursors.js), because the styles need them.

   First time:  npm install --prefix scripts
   Build:       node scripts/build-standalone.js
   ============================================================ */
const fs = require('fs');
const path = require('path');
const Babel = require('@babel/standalone');
const { loadWork, buildPages, asset, SITE, PAGE_COLOR } = require('./build-project-pages.js');
const { buildCursors } = require('./build-cursors.js');
const root = path.resolve(__dirname, '..');
const R = f => fs.readFileSync(path.join(root, f), 'utf8');

const TITLE = 'Rapheal Suber: UX Engineer and Product Designer';
const DESCRIPTION = 'I’m a UX engineer and product designer. I learn how people work, then I design and build around that.';

// ---- CSS: combine tokens + base, with one font import at the top ----
buildCursors();
const css = `@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Geist+Mono:wght@400;500&display=swap');\n\n`
  + ['colors', 'typography', 'spacing', 'motion', 'base', 'cursor', 'console', 'phone'].map(n => R(`tokens/${n}.css`)).join('\n\n')
      .replace(/@import\s+url\([^)]+\);/g, '');

// ---- The home page only needs the shelf fields, not the full case studies ----
const work = loadWork();
const shelf = work.map(({ id, code, title, status, disciplines, short, blurb, thumb, caseStudyUrl }) =>
  ({ id, code, title, status, disciplines, short, blurb, thumb: asset(thumb), caseStudyUrl }));

// ---- JSX: compile every source file together, in one scope ----
const sources = ['site', 'helpers', 'phone', 'sections', 'covers', 'currently', 'app'].map(n => R(`ui_kits/portfolio/${n}.jsx`));
const compile = records => Babel.transform(
  `(() => {\nconst WORK = ${JSON.stringify(records)};\nwindow.WORK = WORK;\n${sources.join('\n')}\n})();`,
  { presets: ['react'], compact: true, comments: false }).code;

function makeHtml(records) {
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
<meta name="theme-color" content="${PAGE_COLOR}">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/home-screen.png">
<meta name="apple-mobile-web-app-title" content="Rapheal Suber">
<link rel="expect" href="#ready" blocking="render">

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
  (function(){ var t; try { t = localStorage.getItem('rs-mode'); } catch(e){}
    document.documentElement.dataset.theme = (t === 'light') ? 'light' : 'dark'; })();
</script>
<script src="js/light.js"></script>
<style>
${css}
html, body { background: var(--bg); }
#root { position: relative; }
</style>
</head>
<body>
<div id="root"></div>
<noscript><main style="max-width:60ch;margin:60px auto;padding:0 24px"><h1>Rapheal Suber</h1><p>UX engineer and product designer.</p><ul>${records.map(w => `<li><a href="${w.caseStudyUrl}">${w.title}</a>: ${w.short}</li>`).join('')}</ul></main></noscript>
<script src="js/vendor/react.production.min.js"></script>
<script src="js/vendor/react-dom.production.min.js"></script>
<script src="js/top-bar.js"></script>
<script>
${code}
</script>
<i id="ready" hidden></i>
</body>
</html>
`;
}

const home = makeHtml(shelf);
fs.writeFileSync(path.join(root, 'index.html'), home);
const pages = buildPages();
console.log(`wrote index.html (${(home.length / 1024).toFixed(0)} KB), ${pages.join(', ')}`);

// ---- Old addresses still work ----
const redirect = (file, to, page, words, when = '') => fs.writeFileSync(path.join(root, file), `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Rapheal Suber</title><meta name="robots" content="noindex"><link rel="canonical" href="${SITE}${page}">
<script>${when}location.replace('${to}'${to.includes('#') ? '' : ' + location.hash'});</script>
<p>${words}</p></html>
`);
// Rapheal-Portfolio/ used to hold a second copy of the site.
const inOldFolder = "if (location.pathname.includes('/Rapheal-Portfolio/')) ";
fs.mkdirSync(path.join(root, 'Rapheal-Portfolio'), { recursive: true });
for (const page of ['index.html', ...pages]) {
  const to = page === 'index.html' ? '../' : `../${page}`;
  redirect(`Rapheal-Portfolio/${page}`, to, page === 'index.html' ? '' : page, `This page moved. <a href="${to}">Go to the new one</a>.`, inOldFolder);
}
// Projects that came off the shelf lead to the ones that are on it.
for (const page of ['north-star.html']) for (const [folder, when] of [['', ''], ['Rapheal-Portfolio/', inOldFolder]]) {
  const to = (folder && '../') + 'index.html#work';
  redirect(folder + page, to, '', `This project isn’t on the site anymore. <a href="${to}">See the case studies</a>.`, when);
}

// ---- Stop if a page points to a file that isn't there ----
const missing = new Set();
for (const file of ['index.html', ...pages]) {
  for (const [, ref] of R(file).matchAll(/["'( ](?:https:\/\/rapheals\.up\.railway\.app\/)?((?:assets|css|js|demo)\/[\w./-]+\.\w+)(?=["')? ])/g)) {
    if (!fs.existsSync(path.join(root, ref))) missing.add(`${file}: ${ref}`);
  }
}
if (missing.size) { console.error('MISSING FILES:\n  ' + [...missing].join('\n  ')); process.exitCode = 1; }

// ---- Say which titles on the Currently shelf have no picture yet ----
// They work without one: the screen shows a drawing for a film, a series, a book or a record instead.
const currently = R('ui_kits/portfolio/currently.jsx'), titles = [...currently.matchAll(/\{ t: (['"])(.+?)\1/g)].map((m) => m[2]);
const coverOf = new Function(R('ui_kits/portfolio/covers.jsx').match(/^const coverOf = .*$/m)[0] + ' return coverOf;')();
const bare = titles.map((t) => coverOf({ t })).filter((file) => !fs.existsSync(path.join(root, file)));
if (bare.length) console.log('No picture yet for the shelf:\n  ' + bare.join('\n  '));
const lost = [...currently.matchAll(/^  (['"])(.+?)\1: \[/gm)].map((m) => m[2]).filter((t) => !titles.includes(t));
if (lost.length) console.log('A clip for something that isn’t on the shelf: ' + lost.join(', '));

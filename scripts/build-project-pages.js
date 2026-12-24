/* ============================================================
   build-project-pages.js
   Turns the records in ui_kits/portfolio/work.jsx into the six
   case study pages. One template, so the pages can't drift apart.

   Runs as part of: node scripts/build-standalone.js
   ============================================================ */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.resolve(__dirname, '..');
const SITE = 'https://rapheals.up.railway.app/';

function loadWork() {
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(root, 'ui_kits/portfolio/work.jsx'), 'utf8'), context);
  return context.window.WORK;
}
const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const asset = src => src.replace(/^\.\.\/\.\.\//, '');

/* Width and height from the file itself, so images hold their space while they load. */
function size(rel) {
  const b = fs.readFileSync(path.join(root, rel));
  if (b.toString('latin1', 0, 4) === 'RIFF') {
    const kind = b.toString('latin1', 12, 16);
    if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (kind === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i < b.length;) {
      const m = b[i + 1], len = b.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + len;
    }
  }
  if (b.toString('latin1', 1, 4) === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20)];
  throw new Error('unknown image type: ' + rel);
}
const img = (src, alt, eager) => {
  const s = asset(src), [w, h] = size(s);
  return `<img src="${s}" width="${w}" height="${h}" alt="${esc(alt)}"${eager ? '' : ' loading="lazy"'}>`;
};
/* A plain link to the image, so it still works without JavaScript. */
const zoom = (g, cls = '', eager = false) =>
  `<a class="zoom${cls}" href="${asset(g.src)}" data-caption="${esc(g.caption || g.alt)}" aria-label="Enlarge: ${esc(g.label || g.alt)}">${img(g.src, g.alt, eager)}</a>`;

const phoneClass = g => ' phone' + (g.island ? ' has-island' : '');
/* A short silent loop. It plays when it's on screen and motion is allowed. */
const clip = g => `<div class="phone"><video data-clip muted loop playsinline preload="none" width="804" height="1748" poster="${asset(g.poster)}" aria-label="${esc(g.alt)}"><source src="${asset(g.video)}" type="video/mp4"></video></div>`;
const phoneFigure = g => `<figure class="phone-figure">${g.video ? clip(g) : zoom(g, phoneClass(g))}<figcaption>${g.label ? `<strong>${esc(g.label)}</strong>` : ''}${esc(g.caption)}</figcaption>${g.video ? '<button type="button" class="clip-toggle" hidden>Pause</button>' : ''}</figure>`;
const screenFigure = g => `<figure class="screen-figure${g.narrow ? ' is-narrow' : ''}">${zoom(g)}<figcaption>${esc(g.caption)}</figcaption></figure>`;

function chapter(c, i) {
  const body = (c.body || []).map(b => Array.isArray(b)
    ? `<ul>${b.map(v => `<li>${esc(v)}</li>`).join('')}</ul>`
    : `<p>${esc(b)}</p>`).join('');
  // One phone sits beside the text instead of leaving half the page empty.
  const side = c.phones && c.phones.length === 1;
  return `<section${side ? ' class="has-side-phone"' : ''}><div class="chapter-text"><span class="console-label">CHAPTER ${String(i + 1).padStart(2, '0')}</span><h2>${esc(c.title)}</h2>${body}</div>
${c.decisions ? `<div class="decisions">${c.decisions.map(d => `<div><h3>${esc(d.title)}</h3><p>${esc(d.desc)}</p></div>`).join('')}</div>` : ''}
${c.phones ? `<div class="phones stage">${c.phones.map(phoneFigure).join('')}</div>` : ''}
${c.screens ? `<div class="article-gallery">${c.screens.map(screenFigure).join('')}</div>` : ''}
${c.note ? `<p class="chapter-note">${esc(c.note)}</p>` : ''}</section>`;
}

function hero(item) {
  if (item.heroPhones) return `<figure class="phone-lineup"><div class="stage">${item.heroPhones.map(g => zoom(g, phoneClass(g), true)).join('')}</div><figcaption>${esc(item.heroCaption)}</figcaption></figure>`;
  if (item.heroVideo) return `<figure class="article-hero"><video controls playsinline muted preload="metadata" poster="${asset(item.heroPoster)}" aria-label="${esc(item.title)} demo video"><source src="${asset(item.heroVideo)}" type="video/mp4"></video><figcaption>${esc(item.heroCaption)}</figcaption></figure>`;
  if (item.hero) return `<figure class="article-hero">${zoom({ src: item.hero, alt: item.heroAlt, caption: item.heroCaption }, '', true)}${item.heroCaption ? `<figcaption>${esc(item.heroCaption)}</figcaption>` : ''}</figure>`;
  return '';
}

function page(item, next) {
  const title = `${item.title}: a case study by Rapheal Suber`;
  const link = (href, label) => `<a class="console-button is-primary" href="${esc(href)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`;
  const actions = [item.liveUrl && link(item.liveUrl, item.liveLabel || 'Website'), item.repoUrl && link(item.repoUrl, 'Repository')].filter(Boolean).join('');
  const social = `assets/og/${item.id}.jpg`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(item.blurb)}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Rapheal Suber"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(item.blurb)}"><meta property="og:url" content="${SITE}${item.caseStudyUrl}"><meta property="og:image" content="${SITE}${social}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(item.title + ': ' + item.short)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(item.blurb)}"><meta name="twitter:image" content="${SITE}${social}">
<script>try{document.documentElement.dataset.theme=localStorage.getItem('rs-mode')==='dark'?'dark':'light'}catch{document.documentElement.dataset.theme='light'}</script><link rel="icon" href="favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="styles.css"><link rel="stylesheet" href="css/project-console.css"></head><body>
<a class="skip-link" href="#article">Skip to the case study</a>
<header class="article-nav"><a href="index.html#work">← All projects</a><span>${esc(item.code)} / ${esc(item.title)}</span><button id="theme-toggle" aria-label="Switch color theme">Light / dark</button></header>
<main class="project-article" id="article" data-project="${esc(item.id)}"><div class="article-heading"><p class="console-label">${esc(item.disciplines.join(' / '))}</p><h1>${esc(item.title)}</h1><p class="article-lede">${esc(item.blurb)}</p>${actions ? `<div class="article-actions">${actions}</div>` : ''}</div>
${hero(item)}
<dl class="article-meta">${item.meta.map(m => `<div><dt>${esc(m.k)}</dt><dd>${esc(m.v)}</dd></div>`).join('')}</dl>
<div class="article-chapters">${item.chapters.map(chapter).join('\n')}</div>
<p class="article-stack"><span class="console-label">Made with</span> ${esc(item.stack.join(' · '))}</p>
<footer><a class="console-button" href="index.html#work">← All projects</a><a class="console-button is-primary" href="${next.caseStudyUrl}">Next: ${esc(next.title)} →</a></footer></main>
<script src="js/project-console.js"></script></body></html>
`;
}

function buildPages() {
  const work = loadWork();
  work.forEach((item, i) => fs.writeFileSync(path.join(root, item.caseStudyUrl), page(item, work[(i + 1) % work.length])));
  return work.map(w => w.caseStudyUrl);
}

module.exports = { loadWork, buildPages, asset, SITE };
if (require.main === module) console.log('wrote ' + buildPages().join(', '));

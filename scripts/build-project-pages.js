/* ============================================================
   build-project-pages.js
   Turns the records in ui_kits/portfolio/work.jsx into the
   case study pages. One template, so the pages can't drift apart.

   Runs as part of: node scripts/build-standalone.js
   ============================================================ */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.resolve(__dirname, '..');
const SITE = 'https://rapheals.up.railway.app/';

function load(name) {
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(root, 'ui_kits/portfolio', name), 'utf8'), context);
  return context.window;
}
const loadWork = () => load('work.jsx').WORK;
/* The menu and the footer links, shared with the home page. */
const { SITE_MENU, SITE_LINKS, SITE_SIGNATURE, menuItem, DAY_NIGHT, tagLine } = load('site.jsx');
const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* Words on the page. "to-do" never breaks at its hyphen. */
const words = v => esc(v).replace(/\bto-dos?\b/gi, '<span class="one-word">$&</span>');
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
const img = (src, alt, eager, cls) => {
  const s = asset(src), [w, h] = size(s);
  return `<img${cls ? ` class="${cls}"` : ''} src="${s}" width="${w}" height="${h}" alt="${esc(alt)}"${eager ? '' : ' loading="lazy"'}>`;
};
/* A picture with a second version for small screens, where the full one would be too small to read. When a small
   screen doesn't show it at all, that's an empty pixel, so nothing is downloaded. */
const nothing = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const picture = (g, eager, cls) => {
  if (!g.small) return img(g.src, g.alt, eager, cls);
  const s = g.small === nothing ? nothing : asset(g.small), [w, h] = s === nothing ? [1, 1] : size(s);
  return `<picture${cls ? ` class="${cls}"` : ''}><source media="(max-width:600px)" srcset="${s}" width="${w}" height="${h}">${img(g.src, g.alt, eager)}</picture>`;
};
/* And one that also has a version for dark mode. Only the one on screen is downloaded. */
const dayAndNight = (g, eager) => g.night
  ? picture(g, false, 'if-light') + picture({ ...g, ...g.night }, eager, 'if-dark')
  : picture(g, eager);
/* A plain link to the image, so it still works without JavaScript. With it, the picture opens on the page with
   these words next to it. The alt text is for people who can't see the picture, so it's never shown as words. */
const zoom = (g, cls = '', eager = false, over = '') =>
  `<a class="zoom${cls}" href="${asset((g.night || g).src)}"${g.night ? ` data-day="${asset(g.src)}"` : ''} ${g.tag ? `data-tag="${esc(g.tag)}" ` : ''}${g.off ? 'data-off ' : ''}${g.label ? `data-label="${esc(g.label)}" ` : ''}${g.caption ? `data-caption="${esc(g.caption)}" ` : ''}${g.part ? 'data-part ' : ''}aria-label="Enlarge: ${esc(g.alt)}">${dayAndNight(g, eager)}${over}</a>`;

const phoneClass = g => ' phone' + (g.island ? ' has-island' : '');
/* A short silent loop. It plays when it's on screen and motion is allowed. When there's one for dark mode too, the
   line after it picks one before anything is downloaded. Without JavaScript you get its picture. */
const clip = g => {
  const now = g.night || g, files = v => [v.video, v.poster, v.still || v.poster].map(asset).join(' ');
  const poster = asset(now.poster), [w, h] = size(poster), box = `width="${w}" height="${h}"`;
  const own = g.night ? `data-day="${files(g)}" data-night="${files(g.night)}"` : `src="${asset(now.video)}" poster="${poster}"${now.still ? ` data-still="${asset(now.still)}"` : ''}`;
  const pick = `<script>{const v=document.currentScript.previousElementSibling;[v.src,v.poster,v.dataset.still]=v.dataset[document.documentElement.dataset.theme==='light'?'day':'night'].split(' ')}</script><noscript><img src="${poster}" ${box} alt="${esc(g.alt)}"></noscript>`;
  return `<div class="phone"><video data-clip muted loop playsinline preload="none" ${box} ${own} aria-label="${esc(g.alt)}"></video>${g.night ? pick : ''}</div>`;
};
const clipToggle = '<button type="button" class="clip-toggle" hidden>Pause</button>';
/* When there's more than one version of a screen, a light and a word over it say which one it is. */
const tag = g => g.tag ? `<p class="tag"><i aria-hidden="true"></i>${esc(g.tag)}</p>` : '';
const phoneFigure = (g, below = true) => `<figure class="phone-figure${g.off ? ' is-off' : ''}">${tag(g)}${g.video ? clip(g) : zoom(g, phoneClass(g))}${below ? `<figcaption>${g.label ? `<strong>${esc(g.label)}</strong>` : ''}${words(g.caption)}</figcaption>${g.video ? clipToggle : ''}` : ''}</figure>`;
/* A screenshot can carry numbered notes. The number sits on the picture and again next to its words.
   `at` is where it sits and `lit` is the part it's about (left, top, right, bottom), in percent of the
   picture. Phones get a different picture of the same screen, so they have their own places. */
const pin = (n, i) => `<b class="pin" style="--x:${n.at[0]}%;--y:${n.at[1]}%;--small-x:${n.small.at[0]}%;--small-y:${n.small.at[1]}%">${i + 1}</b>`;
const shot = g => g.notes ? zoom(g, ' has-pins', false, g.notes.map(pin).join('')) : g.narrow ? `<div class="stage">${zoom(g)}</div>` : zoom(g);
const notes = list => `<ol class="notes" role="list">${list.map(n => `<li data-lit="${n.lit.join(' ')}" data-lit-small="${n.small.lit.join(' ')}"><p>${words(n.text)}</p></li>`).join('')}</ol>`;
/* A `live` screenshot is only what shows first. js/project-console.js lays the real page over it and plays it. */
const screenFigure = g => `<figure class="screen-figure">${g.live ? `<div class="live" data-live="${esc(g.live)}">${shot(g)}</div>${clipToggle}` : shot(g)}<figcaption>${words(g.caption)}${g.notes ? notes(g.notes) : ''}</figcaption></figure>`;

/* How many each one got right, out of the same set. One block is one try. Every row also says its
   number, so the blocks are only there to be looked at. */
const results = r => `<figure class="results"><figcaption>${esc(r.title)}</figcaption><dl style="--of:${r.of}">${r.rows.map(row => `<div${row.best ? ' class="is-best"' : ''}><dt>${esc(row.k)}</dt><dd><span class="blocks" style="--v:${row.v}" aria-hidden="true"></span><span class="count">${row.v} of ${r.of}</span></dd></div>`).join('')}</dl><p>${words(r.note)}</p></figure>`;

/* Hear Celio's card. The words, the recordings, and when each line starts all come from the demo on this site, so they
   always match it. js/project-console.js plays it, and opens the demo over the picture so its words light up. */
const voice = v => {
  const app = asset(v.app), folder = path.dirname(app);
  const { COPY, TIMES } = vm.runInNewContext(fs.readFileSync(path.join(root, folder, 'content.js'), 'utf8') + ';({ COPY, TIMES })');
  const file = lang => `${folder}/audio/${lang}-card.mp3`, clock = s => `0:${String(Math.round(s)).padStart(2, '0')}`;
  const { intro, care, thanks } = COPY.en;
  return `<div class="voice stage" data-app="${app}"><div class="voice-pick"><h3>${words(v.title)}</h3><div class="voice-keys" role="group" aria-label="${esc(v.title)}" hidden>${v.languages.map(lang => `<button type="button" aria-pressed="false" data-lang="${lang}" data-src="${file(lang)}" data-starts="${TIMES[lang].card.w.map(line => line[0]).join(' ')}"><i aria-hidden="true"></i><span lang="${lang}">${esc(COPY[lang].name)}</span><small aria-hidden="true">${clock(TIMES[lang].card.d)}</small></button>`).join('')}</div><audio controls preload="none" src="${file(v.languages[0])}"></audio></div>
<div class="phone has-island">${dayAndNight(v)}</div>
<div class="voice-words"><h3>In English</h3><ol role="list">${[...intro, ...care, thanks].map(line => `<li>${esc(line)}</li>`).join('')}</ol><p>${words(v.note)}</p></div></div>`;
};

/* Celio's plate. The words on it are two pictures of lettering, so the rings can turn past each other. */
const plate = v => `<div class="plate" role="img" aria-label="${esc(v.alt)}"><span>${v.rings.map(r => `<i style="-webkit-mask-image:url(${asset(r)});mask-image:url(${asset(r)})"></i>`).join('')}</span>${fs.readFileSync(path.join(root, asset(v.logo)), 'utf8').trim()}</div>`;

/* On a phone, two screens or more become a row you flip through (js/reader.js). These are its keys. */
const rowKeys = v => v.length < 2 ? '' : `<div class="row-keys"><button type="button" aria-label="The screen before">${ARROW}</button><span aria-hidden="true">${v.map(() => '<i></i>').join('')}</span><button type="button" aria-label="The next screen">${ARROW}</button></div>`;
const ARROW = '<svg viewBox="0 0 12 12" width="14" height="14" aria-hidden="true"><path d="M3 1l7 5-7 5z" fill="currentColor"/></svg>';

/* What a chapter can hold besides its text. They're drawn in the order the record lists them. */
const parts = {
  decisions: v => `<div class="decisions">${v.map(d => `<div><h3>${words(d.title)}</h3><p>${words(d.desc)}</p></div>`).join('')}</div>`,
  results,
  voice,
  phones: v => `${rowKeys(v)}<div class="phones stage">${v.map(g => phoneFigure(g)).join('')}</div>`,
  // The old design, why it changed, and the new one.
  changes: v => `<div class="changes stage">${v.map(c => `<div class="change"><h3>${words(c.title)}</h3>${phoneFigure({ ...c.old, tag: 'Old design', off: true }, false)}<i class="change-arrow" aria-hidden="true"></i>${phoneFigure({ ...c.now, tag: 'New design' }, false)}<p>${words(c.desc)}</p></div>`).join('')}</div>`,
  // The same screen in a few different looks. They play together, so one button is enough.
  looks: v => `<figure class="looks">${rowKeys(v.phones)}<div class="phones stage">${v.phones.map(g => `<figure class="phone-figure">${clip(g)}<figcaption><strong>${esc(g.label)}</strong></figcaption></figure>`).join('')}</div>${clipToggle}<figcaption>${words(v.caption)}</figcaption></figure>`,
  screensIntro: v => `<p class="gallery-intro">${words(v)}</p>`,
  screens: v => `${rowKeys(v)}<div class="article-gallery">${v.map(screenFigure).join('')}</div>`,
};
/* A chapter's address, so it can be linked to: birk.html#three-big-decisions */
const slug = v => v.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function chapter(c) {
  const body = (c.body || []).map(b => Array.isArray(b)
    ? `<ul>${b.map(v => `<li>${words(v)}</li>`).join('')}</ul>`
    : `<p>${words(b)}</p>`).join('');
  // One phone sits beside the text instead of leaving half the page empty.
  const side = c.phones && c.phones.length === 1;
  return `<section id="${slug(c.title)}"${side ? ' class="has-side-phone"' : ''}><div class="chapter-text"><h2>${esc(c.title)}</h2>${body ? `<div class="chapter-body">${body}</div>` : ''}</div>
${Object.keys(c).filter(k => parts[k]).map(k => parts[k](c[k])).join('\n')}</section>`;
}

/* The demo film. Its own buttons sit under the picture, so nothing covers it, and each part has a name
   you can jump to. Without JavaScript the browser's controls are used instead. Nothing is downloaded until
   the line after it has picked day or night, and that happens before anything is drawn, so nobody reading
   at night gets a white flash. */
const film = item => {
  const [w, h] = size(asset(item.heroPoster)), night = item.heroNight;
  if (night && String(size(asset(night.poster))) !== `${w},${h}`) throw new Error(`${item.id}: the day and night films aren't the same size`);
  const icon = d => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${d}"/></svg>`;
  return `<figure class="article-hero film"><div class="film-frame"><video data-demo controls playsinline muted preload="${night ? 'none' : 'metadata'}" width="${w}" height="${h}" src="${asset((night || { video: item.heroVideo }).video)}" poster="${asset((night || { poster: item.heroPoster }).poster)}"${night ? ` data-day="${asset(item.heroVideo)} ${asset(item.heroPoster)}" data-night="${asset(night.video)} ${asset(night.poster)}"` : ''} aria-label="${esc(item.title)} demo film"></video>${night ? `<script>{const v=document.currentScript.previousElementSibling;if(document.documentElement.dataset.theme==='light')[v.src,v.poster]=v.dataset.day.split(' ');v.preload='metadata'}</script>` : ''}</div>
<div class="film-bar" role="group" aria-label="Film controls" hidden><button type="button" class="film-play" aria-label="Play the film">${icon('M8 5v14l11-7z').replace('<svg', '<svg class="on-pause"')}${icon('M7 5h4v14H7zM13 5h4v14h-4z').replace('<svg', '<svg class="on-play"')}</button><ol class="film-parts" role="list">${item.heroParts.map(([at, name]) => `<li><button type="button" data-at="${at}"><i></i><span>${esc(name)}</span></button></li>`).join('')}</ol><button type="button" class="film-full" aria-label="Watch it full screen">${icon('M4 4h6v2H6v4H4zM14 4h6v6h-2V6h-4zM4 14h2v4h4v2H4zM18 14h2v6h-6v-2h4z')}</button><p class="film-now" aria-hidden="true"></p></div>
<figcaption>${words(item.heroCaption)}</figcaption></figure>`;
};

function hero(item) {
  // The phones at the top are screens from further down the page, and that's where their words are.
  const again = g => ({ ...item.chapters.flatMap(c => c.phones || []).find(one => one.src && one.src === g.src), ...g });
  if (item.heroPhones) {
    // A small screen has room for one of them: the first next to a plate, or the middle one of three.
    const gone = i => item.heroPlate ? i > 0 : item.heroPhones.length > 2 && i !== 1;
    const phones = item.heroPhones.map(again).map((g, i) => g.video ? clip(g) : zoom(gone(i) ? { ...g, small: nothing } : g, phoneClass(g), true));
    if (item.heroPlate) phones.splice(1, 0, plate(item.heroPlate));
    return `<figure class="phone-lineup${item.heroPlate ? ' has-plate' : ''}"><div class="stage">${phones.join('')}</div>${item.heroPhones.some(g => g.video) ? clipToggle : ''}<figcaption>${esc(item.heroCaption)}</figcaption></figure>`;
  }
  if (item.heroScene) return `<figure class="article-hero">${item.heroScene.map(g => zoom({ alt: item.heroAlt, caption: item.heroCaption, part: !!g.small, ...g }, ` if-${g.mode}`, g.mode === 'dark')).join('')}<figcaption>${esc(item.heroCaption)}</figcaption></figure>`;
  if (item.heroVideo) return film(item);
  if (item.hero) return `<figure class="article-hero">${zoom({ src: item.hero, alt: item.heroAlt, caption: item.heroCaption }, '', true)}${item.heroCaption ? `<figcaption>${esc(item.heroCaption)}</figcaption>` : ''}</figure>`;
  return '';
}

/* The strip a phone's browser draws above the page is the page's own color. */
const PAGE_COLOR = /--bg:(#\w+)/.exec(fs.readFileSync(path.join(root, 'tokens/console.css'), 'utf8'))[1];

/* The same menu and footer as Nav and SiteFooter in sections.jsx. */
const siteHeader = `<header class="site-header"><div class="menu-bar"><nav aria-label="Main">${SITE_MENU.map(item => `<a class="menu-${item[0]}" href="index.html${item[0] === 'home' ? '' : '#' + item[0]}"${item[0] === 'work' ? ' aria-current="true"' : ''}>${menuItem(item)}</a>`).join('')}<i class="menu-light" aria-hidden="true"></i></nav><span class="menu-title" aria-hidden="true"></span><button type="button" class="day-night" role="switch" aria-checked="true" aria-label="Dark mode" title="Dark mode">${DAY_NIGHT}</button><button type="button" class="menu-key" aria-haspopup="dialog">Menu</button></div></header>`;
const siteFooter = `<footer class="site-footer"><p>${esc(SITE_SIGNATURE)}</p><nav aria-label="Elsewhere">${SITE_LINKS.map(([label, href]) => `<a href="${esc(href)}"${href.startsWith('mailto:') ? '' : ' target="_blank" rel="noopener"'}>${esc(label)}</a>`).join('')}</nav></footer>`;

/* Something to try is the main button. Links that lead away from the page stay plain.
   (&#xFE0E; keeps iPhones from drawing the arrows as emoji.) */
const action = (href, label, primary) => {
  const away = /^https?:/.test(href);
  return `<a class="start-button${primary ? '' : ' ghost'}" href="${esc(href)}"${away ? ' target="_blank" rel="noopener"' : ''}>${primary ? '<span class="press" aria-hidden="true">▶&#xFE0E;</span> ' : ''}${esc(label)}${away ? ' ↗&#xFE0E;' : ''}</a>`;
};

/* Next to the page where there's room: a light for every chapter, and its name when you point at them. */
const chapterLights = item => `<nav class="chapter-lights" aria-label="Chapters"><ol role="list">${item.chapters.map(c => `<li><a href="#${slug(c.title)}"><i></i><span>${esc(c.title)}</span></a></li>`).join('')}</ol></nav>`;

/* When a case study is played on the console, one chapter at a time. */
const READER = '(max-width:600px) and (orientation:portrait)';
const readerKeys = item => `<div class="reader-glass" aria-hidden="true"><canvas class="pixels"></canvas></div>
<div class="reader-keys" role="group" aria-label="Chapters" data-when="${READER}"><div class="reader-at"><p aria-hidden="true"><span></span><i></i></p><div class="reader-lights" role="slider" tabindex="0" aria-label="Chapter" aria-valuemin="1" aria-valuemax="${item.chapters.length + 1}">${'<i></i>'.repeat(item.chapters.length + 1)}</div></div><div class="round-keys"><button type="button">B</button><button type="button">A</button></div></div>`;

function page(item, next) {
  const title = `${item.title}: a case study by Rapheal Suber`;
  const actions = [
    item.tryUrl && action(item.tryUrl, item.tryLabel || 'Try the prototype', true),
    item.siteUrl && action(item.siteUrl, 'Project website'),
    item.repoUrl && action(item.repoUrl, 'Code on GitHub'),
  ].filter(Boolean).join('');
  const social = `assets/og/${item.id}.jpg`;
  // `turn` is also in tokens/console.css, but the browser asks for it before it has read that far.
  const turn = '@view-transition{navigation:auto}@media(prefers-reduced-motion:reduce){@view-transition{navigation:none}}';
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="${PAGE_COLOR}"><title>${esc(title)}</title><meta name="description" content="${esc(item.blurb)}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Rapheal Suber"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(item.blurb)}"><meta property="og:url" content="${SITE}${item.caseStudyUrl}"><meta property="og:image" content="${SITE}${social}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(item.title + ': ' + item.short)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(item.blurb)}"><meta name="twitter:image" content="${SITE}${social}">
<style>${turn}</style><script>{const d=document.documentElement;d.dataset.theme='dark';try{if(localStorage.getItem('rs-mode')==='light')d.dataset.theme='light'}catch{}d.classList.toggle('is-reader',matchMedia('${READER}').matches)}</script><script src="js/light.js"></script><link rel="expect" href="#ready" blocking="render"><link rel="icon" href="favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="assets/home-screen.png"><meta name="apple-mobile-web-app-title" content="Rapheal Suber"><link rel="stylesheet" href="styles.css"><link rel="stylesheet" href="css/project-console.css"></head><body>
<a class="skip-link" href="#article">Skip to the case study</a>
${siteHeader}
<main class="project-article" id="article" data-project="${esc(item.id)}"><div class="screen-shell article-top"><div class="lcd-screen lcd-live article-heading"><canvas class="pixels" aria-hidden="true"></canvas><p class="lcd-status">${esc(tagLine(item.disciplines))}</p><h1>${esc(item.title)}</h1><p class="article-lede">${esc(item.blurb)}</p>${actions ? `<div class="article-actions">${actions}</div>` : ''}</div></div>
${hero(item)}
<dl class="article-meta">${item.meta.map(m => `<div><dt>${esc(m.k)}</dt><dd>${esc(m.v)}</dd></div>`).join('')}</dl>
<div class="article-chapters">${item.chapters.map(chapter).join('\n')}</div>
<p class="article-stack"><strong>Made with</strong> ${esc(item.stack.join(', '))}</p>
<nav class="article-next" aria-label="More case studies"><a class="next-project" data-project="${esc(next.id)}" href="${next.caseStudyUrl}"><span class="next-text"><span>Next case study</span><strong>${esc(next.title)}</strong><span>${esc(next.short)}</span></span>${img(next.thumb, '')}</a><a class="console-button" href="index.html#work">← All case studies</a></nav>
${siteFooter}</main>
${chapterLights(item)}
${readerKeys(item)}
<script src="js/top-bar.js"></script><script src="js/project-console.js"></script><script src="js/reader.js"></script><script>if(!document.documentElement.dataset.chapter)document.documentElement.classList.remove('is-reader')</script><i id="ready" hidden></i></body></html>
`;
}

function buildPages() {
  const work = loadWork();
  work.forEach((item, i) => fs.writeFileSync(path.join(root, item.caseStudyUrl), page(item, work[(i + 1) % work.length])));
  return work.map(w => w.caseStudyUrl);
}

module.exports = { loadWork, buildPages, asset, SITE, PAGE_COLOR };
if (require.main === module) console.log('wrote ' + buildPages().join(', '));

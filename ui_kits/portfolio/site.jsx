/* The menu at the top and the links at the bottom. The home page and the
   case study pages both read from here, so they always match. */
const SITE_NAV = [['work', 'Case studies'], ['about', 'About'], ['currently', 'Currently'], ['contact', 'Contact']];
const CONTACT_EMAIL = 'raphealsuberusca@gmail.com';
const SITE_LINKS = [
  ['Email', 'mailto:' + CONTACT_EMAIL],
  ['LinkedIn', 'https://www.linkedin.com/in/raphealsuber/'],
  ['GitHub', 'https://github.com/manyworldss'],
  ['Resume', 'assets/Rapheal-Suber-Resume.pdf'],
];

/* ---- The menu is a small piece of the console ----
   Every page has a light under its name, and the one you're on is lit. A phone
   gets a Menu key instead, and that opens a pause screen (js/top-bar.js).

   The pictures are drawn here as text. One letter is one pixel, and the letter
   is its color: `.px-B` and the others are in tokens/console.css. */
const PIXELS = {
  console: `
.BBBBBBBBBBBBBB.
BBBBBBBBBBBBBBBB
BBKKKKKKKKKKKKBB
BBKSSSSSSSSSSKBB
BBKSSSSSSSSSSKBB
BBKSSSSSSSSSSKBB
BBKSSSSSSSSSSKBB
BBKKKKKKKKKKKKBB
BBBBBBBBBBBBBBBB
BBBPBBBBBBBYBBBB
BBPPPBBBBYBBBBBB
BBBPBBBBBBBBBBB.
BBBBBBBBBBBBBB..
.BBBBBBBBBBB....`,
  sun: `
....Y....
.Y.....Y.
...YYY...
..YYYYY..
Y.YYYYY.Y
..YYYYY..
...YYY...
.Y.....Y.
....Y....`,
  moon: `
...BB...Y.
..BB...YYY
.BBB....Y.
.BBB......
.BBBB.....
.BBBBB..BB
..BBBBBBB.
...BBBBB..`,
};
/* Each run of the same letter becomes one rectangle, so a picture stays small. */
const pixels = (name, more = '') => {
  const rows = PIXELS[name].trim().split('\n'), paths = {};
  rows.forEach((row, y) => row.replace(/([A-Z])\1*/g, (run, letter, x) => {
    paths[letter] = (paths[letter] || '') + `M${x} ${y}h${run.length}v1h-${run.length}z`;
  }));
  const w = Math.max(...rows.map(row => row.length)), h = rows.length;
  return `<svg class="px px-${name}" viewBox="0 0 ${w} ${h}" style="--w:${w};--h:${h}" shape-rendering="crispEdges" aria-hidden="true">${Object.entries(paths).map(([letter, d]) => `<path class="px-${letter}" d="${d}"/>`).join('')}${more}</svg>`;
};
const SITE_MENU = [['home', 'Home'], ...SITE_NAV];
const EYES = '<path class="px-E menu-eyes" d="M5 4h1v2h-1zM10 4h1v2h-1z"/>';
const menuItem = ([id, label]) => `${id === 'home' ? pixels('console', EYES) : ''}<span class="menu-word" data-word="${label}">${label}</span>`;
const DAY_NIGHT = pixels('sun') + pixels('moon');
// UX Engineering / Product Design. A line only breaks between two of them.
const tagLine = (tags) => tags.map((tag) => tag.replace(/ /g, '\u00a0')).join('\u00a0/ ');
const SITE_SIGNATURE = '© 2026 Rapheal Suber. Designed and built by me.';
Object.assign(window, { SITE_NAV, SITE_MENU, SITE_LINKS, SITE_SIGNATURE, CONTACT_EMAIL, menuItem, DAY_NIGHT, tagLine });

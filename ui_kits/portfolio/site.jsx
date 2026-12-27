/* The menu at the top and the links at the bottom. The home page and the
   case study pages both read from here, so they always match. */
const SITE_NAV = [['work', 'Case studies', 'Work'], ['about', 'About'], ['currently', 'Currently'], ['contact', 'Contact']]; // the third one is a shorter label for phones
const CONTACT_EMAIL = 'raphealsuberusca@gmail.com';
const SITE_LINKS = [
  ['Email', 'mailto:' + CONTACT_EMAIL],
  ['LinkedIn', 'https://www.linkedin.com/in/raphealsuber/'],
  ['GitHub', 'https://github.com/manyworldss'],
  ['Resume', 'assets/Rapheal-Suber-Resume.pdf'],
];

/* ---- The menu is a strip of a platform level ----
   Each page is a ledge with something on it. The little console stands on the
   page you're on and hops to whatever you point at (js/top-bar.js moves it).

   The pictures are drawn here as text. One letter is one pixel, and the letter
   is its color: `.px-B` and the others are in tokens/console.css. A new page in
   the menu needs a drawing here with the same id. */
const PIXELS = {
  home: `
.....O.....
....OYO....
...OYYYO...
..OYYYYYO..
.OYYYYYYYO.
OOOOOOOOOOO
.OWWWWWWWO.
.OWWOOWWWO.
.OWWOOWWWO.
.OOOOOOOOO.`,
  work: `
.OOOOOOOOO.
OBBBBBBBBBO
OBOBOBOBOBO
OBBBBBBBBBO
OBWWWWWWWBO
OBWWWWWWWBO
OBWWWWWWWBO
OBBBBBBBBBO
OOYOYOYOYOO
.OOOOOOOOO.`,
  about: `
....OOO....
OOOOOOOOOOO
OWWWWWWWWWO
OWYYYWOOOWO
OWYYYWWWWWO
OWYYYWOOOWO
OWWWWWWWWWO
OOOOOOOOOOO`,
  currently: `
..O.....O..
...O...O...
OOOOOOOOOOO
OWWWWWWWOYO
OWWOWWWWOOO
OWWOOWWWOYO
OWWOWWWWOOO
OWWWWWWWOYO
OOOOOOOOOOO
.OO.....OO.`,
  contact: `
OOOOOOOOOOOOO
OOWWWWWWWWWOO
OWOWWWWWWWOWO
OWWOWWWWWOWWO
OWWWOWWWOWWWO
OWWWWOOOWWWWO
OWWWWWWWWWWWO
OOOOOOOOOOOOO`,
  body: `
.BBBBBBBBBBBBBBBBB.
BBBBBKKKKKKKKKBBBBB
BBBBBKSSSSSSSKBBBBB
BBPBBKSSSSSSSKBBBYB
BPPPBKSSSSSSSKBBBBB
BBPBBKSSSSSSSKBYBBB
BBBBBKKKKKKKKKBBBBB
.BBBBBBBBBBBBBBBBB.`,
  feet: `
....FF.......FF....
...FFF.......FFF...`,
  jump: `
..FFF.........FFF..
..FF...........FF..`,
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
..SSS...
.SSS....
SSS.....
SSS.....
SSSS...S
SSSSSSSS
.SSSSSS.
..SSSS..`,
  star: `
.P.
PPP
.P.`,
  cloud: `
.......CCCC...........
.....CCCCCCCC..CCC....
..CCCCCCCCCCCCCCCCCC..
CCCCCCCCCCCCCCCCCCCCCC`,
  puff: `
...CCCC........
.CCCCCCCC.CCC..
CCCCCCCCCCCCCCC`,
};
/* Each run of the same letter becomes one rectangle, so a picture stays small. */
const pixelPaths = (name, down = 0) => {
  const paths = {};
  PIXELS[name].trim().split('\n').forEach((row, y) => row.replace(/([A-Z])\1*/g, (run, letter, x) => {
    paths[letter] = (paths[letter] || '') + `M${x} ${y + down}h${run.length}v1h-${run.length}z`;
  }));
  return Object.entries(paths).map(([letter, d]) => `<path class="px-${letter}" d="${d}"/>`).join('');
};
const pixelSvg = (cls, w, h, inside) => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" style="--w:${w};--h:${h}" shape-rendering="crispEdges" aria-hidden="true">${inside}</svg>`;
const pixels = (name, cls = '') => {
  const rows = PIXELS[name].trim().split('\n');
  return pixelSvg(`px px-${name}${cls && ' ' + cls}`, Math.max(...rows.map(r => r.length)), rows.length, pixelPaths(name));
};
const SITE_MENU = [['home', 'Home'], ...SITE_NAV];
const menuItem = ([id, label, short]) => pixels(id, 'menu-pick')
  + (short ? `<span class="menu-word nav-long" data-word="${label}">${label}</span><span class="menu-word nav-short" data-word="${short}">${short}</span>` : `<span class="menu-word" data-word="${label}">${label}</span>`);
const MENU_HERO = `<span class="menu-hero" aria-hidden="true" hidden>${pixelSvg('px', 19, 10,
  `<g class="hero-body">${pixelPaths('body')}<path class="px-E hero-eyes" d="M7 3h1v2h-1zM11 3h1v2h-1z"/></g><g class="hero-feet">${pixelPaths('feet', 8)}</g><g class="hero-jump">${pixelPaths('jump', 7)}</g>`)}</span>`;
const MENU_SKY = `<span class="menu-sky" aria-hidden="true"><i class="menu-stars">${pixels('star')}${pixels('star')}</i>${pixels('puff')}${pixels('cloud')}${pixels('puff')}</span>`;
const DAY_NIGHT = `<span class="day-night-track">${pixels('sun')}${pixels('moon')}<span class="day-night-knob">${pixels('sun')}${pixels('moon')}</span></span>`;
const SITE_SIGNATURE = '© 2026 Rapheal Suber. Designed and built by me.';
Object.assign(window, { SITE_NAV, SITE_MENU, SITE_LINKS, SITE_SIGNATURE, CONTACT_EMAIL, menuItem, MENU_HERO, MENU_SKY, DAY_NIGHT });

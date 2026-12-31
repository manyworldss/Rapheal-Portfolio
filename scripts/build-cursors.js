/* ============================================================
   build-cursors.js
   Draws the site's cursors and writes them into tokens/cursor.css.
   Each letter below is one pixel. To change a cursor, change its
   letters. A dot is empty.

   Runs as part of: node scripts/build-standalone.js
   ============================================================ */
const fs = require('fs'), path = require('path'), zlib = require('zlib');

const INK = {
  x: '#0d0f0a', // the outline, so it shows up on any background
  v: '#ccff33', h: '#efffb0', s: '#94c40f', // volt, with light on the left and shade on the right
  w: '#fbfcf4', g: '#c9cfbb', // the glove
  o: '#ff5a1f', d: '#b93808', // orange, which means press this
};

/* `tip` is the pixel that does the pointing. */
const CURSORS = {
  arrow: { tip: [0, 0], or: 'default', art: `
xx..........
xhx.........
xhvx........
xhvvx.......
xhvvvx......
xhvvvvx.....
xhvvvvvx....
xhvvvvvvx...
xhvvvvvvsx..
xhvvvvvvssx.
xhvvvvsxxxxx
xhvxvvsx....
xhx.xvvsx...
xx..xvvsx...
.....xvvsx..
.....xxxxx..` },
  hand: { tip: [5, 0], or: 'pointer', art: `
.....xx.........
....xwwx........
....xwwx........
....xwwx........
....xwwxxx......
....xwwxwgxxx...
....xwwxwgxwgxx.
.xx.xwwxwgxwgxgx
xwwxxwwwwwwwwxgx
xwwwxwwwwwwwwwgx
.xwwwwwwwwwwwwgx
..xwwwwwwwwwwwgx
...xwwwwwwwwggx.
...xoooooooodx..
...xoooooooodx..
...xxxxxxxxxxx..` },
  press: { tip: [5, 1], or: 'pointer', art: `
................
.....xx.........
....xwwx........
....xwwx........
....xwwxxx......
....xwwxwgxxx...
....xwwxwgxwgxx.
.xx.xwwxwgxwgxgx
xwwxxwwwwwwwwxgx
xwwwxwwwwwwwwwgx
.xwwwwwwwwwwwwgx
..xwwwwwwwwwwwgx
...xwwwwwwwwggx.
...xoooooooodx..
...xoooooooodx..
...xxxxxxxxxxx..` },
  look: { tip: [5, 5], or: 'zoom-in', art: `
...xxxxx........
.xxhhhvvxx......
.xhwwwwwvx......
xhwwwxwwwvx.....
xhwwwxwwwvx.....
xhwxxxxxwvx.....
xvwwwxwwwsx.....
xvwwwxwwwsx.....
.xvwwwwwsx......
.xxvvsssxxx.....
...xxxxxxoxx....
........xoodx...
.........xoodx..
..........xoodx.
...........xodx.
............xx..` },
};

/* A small PNG, each letter `size` pixels wide. */
const crcs = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const v of b) c = crcs[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(crc(body), body.length + 4);
  return out;
};
function png(rows, size) {
  const inks = Object.keys(INK), side = 16 * size, line = Buffer.alloc(side + 1), lines = [];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) line.fill(1 + inks.indexOf((rows[y] || '')[x]), 1 + x * size, 1 + (x + 1) * size);
    for (let n = 0; n < size; n++) lines.push(Buffer.from(line));
  }
  const head = Buffer.alloc(13); head.writeUInt32BE(side, 0); head.writeUInt32BE(side, 4); head.set([8, 3, 0, 0, 0], 8);
  const colors = Buffer.concat([Buffer.alloc(3), ...inks.map((k) => Buffer.from(INK[k].slice(1), 'hex'))]);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('PLTE', colors), chunk('tRNS', Buffer.from([0])), chunk('IDAT', zlib.deflateSync(Buffer.concat(lines), { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const drawn = Object.entries(CURSORS).map(([name, { tip, or, art }]) => {
  const rows = art.trim().split('\n'), bad = rows.find((r) => r.length > 16 || /[^.xvhswgod]/.test(r));
  if (bad || rows.length > 16) throw new Error(`${name}: 16 by 16 at most, and only the letters above. Look at "${bad || rows.length + ' rows'}"`);
  const url = (size) => `url(data:image/png;base64,${png(rows, size).toString('base64')})`;
  return { name, one: url(2), two: url(4), at: tip.map((n) => n * 2 + 1).join(' '), or };
});

function buildCursors() {
  const list = (value) => drawn.map((c) => `  --${c.name}:${value(c)};`).join('\n');
  fs.writeFileSync(path.join(__dirname, '../tokens/cursor.css'), `/* Written by scripts/build-cursors.js. Change the drawings there, not here.
   Without a mouse, or for someone who asked for more contrast, these are the computer's own cursors. */
:root{${drawn.map((c) => `--${c.name}:${c.or}`).join(';')}}
@media(hover:hover) and (pointer:fine) and (forced-colors:none) and (not (prefers-contrast:more)){
:root{
${list((c) => `${c.one} ${c.at},${c.or}`)}
}
/* Twice the pixels for a sharp screen. */
@supports(cursor:image-set(url(a.png) 1x) 1 1,default){:root{
${list((c) => `image-set(${c.one} 1x,${c.two} 2x) ${c.at},${c.or}`)}
}}
}
html{cursor:var(--arrow)}
/* :where() keeps these weak, so a picture that opens larger can still ask for the magnifier. */
:where(a[href],button,[role="slider"]){cursor:var(--hand)}
:where(a[href],button):active{cursor:var(--press)}
`);
}

module.exports = { buildCursors, CURSORS, png };
if (require.main === module) buildCursors();

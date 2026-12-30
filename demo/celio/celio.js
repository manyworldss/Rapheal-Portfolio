// Celio demo. One green card moves between every screen; whatever is on it is
// what the other person sees or hears. COPY and TIMES come from content.js.
{
const world = document.querySelector('#world'), $ = (s, r = world) => r.querySelector(s), $$ = (s, r = world) => [...r.querySelectorAll(s)];
const app = $('#app'), LANGS = Object.keys(COPY);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const embed = /[?&]embed\b/.test(location.search); // only the screen, inside the case study. See embed.js.
const EN = COPY.en, KEYS = ['yes', 'no', 'unsure'], SAID_EN = ['Yes', 'No', 'Not sure'];
const ASK = [
  { yes: 'It contains wheat, barley, rye, or oats.', no: 'It does not contain wheat, barley, rye, or oats.' },
  { yes: 'It can be prepared with clean utensils and a clean surface.', no: 'It cannot be prepared with clean utensils and a clean surface.' },
  { yes: 'It is fried in a shared fryer.', no: 'It is not fried in a shared fryer.' }
];
const WHO = ['Reservation', 'Dinner host', 'Delivery'];
const INFO = ['This doesn’t confirm your meal. Wait for the restaurant to reply.',
  'It’s still a good idea to talk to your host about the menu.',
  'This doesn’t confirm your order. Wait for the kitchen to reply.'];
const S = { at: 'open', lang: 'es', i: 0, said: [null, null, null], who: 0, name: false, peek: false, bright: false };
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };

// ---------- one clock ----------
// The card, the plate and its rings are moved here, together, once per frame.
// They are springs, so a tap halfway through a move bends it to the new place instead of starting over.
const parts = (root) => ({ root, app: $('#app', root), card: $('#card', root), plate: $('#plate', root), core: $('#core', root), ctx: $('.rings', root).getContext('2d'), dark: false });
const live = { ...parts(world), next: $('.rings.away').getContext('2d') }, NAMES = ['x', 'y', 'w', 'h', 'r', 'px', 'py', 'pr'], pos = {}, vel = {}, aim = {};
let wipe = null, hold = false, raf = 0, last = 0, settled = false;
function wake() { if (!raf) { clearTimeout(resting); last = performance.now(); raf = requestAnimationFrame(tick); } }
function tick(now) {
  const dt = Math.min(.12, Math.max(0, now - last) / 1000); last = now; raf = 0;
  const still = move(dt), quiet = spin(dt); if (wipe && wipe.wait && wipe.ctx.canvas.ok) start(); else if (wipe && !wipe.wait) sweep(dt);
  if (!wipe && live.ctx.canvas.width !== coarse) ready(coarse) && trade();
  paint(live); if (wipe) paint(wipe);
  if (still && !settled) { settled = true; app.classList.remove('moving'); clearTimeout(finer); finer = setTimeout(sharpen, 60); }
  if (!still || !quiet || wipe) raf = requestAnimationFrame(tick); else { clearTimeout(resting); resting = setTimeout(rest, 140); }
}
function move(dt) {
  if (hold) return false;
  let still = true; const steps = Math.max(1, Math.ceil(dt / .006)), d = dt / steps;
  for (const k of NAMES) {
    const plate = k[0] === 'p', w = plate ? 13 : 15.5, z = plate ? .84 : 1; // the plate lands a breath after the card
    for (let n = 0; n < steps; n++) { vel[k] += (w * w * (aim[k] - pos[k]) - 2 * z * w * vel[k]) * d; pos[k] += vel[k] * d; }
    if (Math.abs(aim[k] - pos[k]) > .08 || Math.abs(vel[k]) > 2) still = false;
  }
  if (still) for (const k of NAMES) { pos[k] = aim[k]; vel[k] = 0; }
  return still;
}
function send(to, now) { // card: x, y, width, height, corner. plate: x, y, radius
  now ||= calm.matches || pos.x === undefined;
  NAMES.forEach((k, n) => { aim[k] = to[n]; if (now) { pos[k] = to[n]; vel[k] = 0; } });
  if (now) sharpen(); else { settled = false; app.classList.add('moving'); }
  wake();
}
function paint(b) {
  const p = pos, c = b.card.style;
  c.translate = `${p.x}px ${p.y}px`; c.width = p.w + 'px'; c.height = p.h + 'px'; c.borderRadius = Math.max(0, p.r) + 'px';
  b.plate.style.transform = `translate(${p.px}px, ${p.py}px) scale(${Math.max(1, p.pr) / 480})`; b.core.style.transform = `translate(${p.px}px, ${p.py}px)`;
  lay(b);
}

// ---------- the plate: five rings, one per language, each reading yes, no, I don't know ----------
const INK = { day: '#12352F', night: '#F5F0E4', lamp: '#F0C284' };
// lit: this is the chosen language. all: every ring is being read, as on the first screen. up: whether it has been laid yet.
const rings = LANGS.map((l, n) => ({ r: 446 - n * 52, a: 0, v: 0, lit: 0, all: 1, up: 0, from: 0 }));
let coarse = 600, finer = 0, resting = 0; const cut = new Map();
// The letters are drawn once, at the size they will be seen, so a small plate stays crisp on any screen.
function letters(n, ink, size) {
  const key = n + ink + size; if (cut.has(key)) return cut.get(key);
  const { r } = rings[n], k = size / 960, c = el('canvas'), x = c.getContext('2d'), words = [...COPY[LANGS[n]].say.join('  ·  ') + '  ·  '];
  c.width = c.height = Math.ceil((r + 30) * 2 * k); x.setTransform(k, 0, 0, k, c.width / 2, c.height / 2);
  x.font = '50px "Celio Serif", Georgia, serif'; x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle';
  const w = words.map((ch) => x.measureText(ch).width), one = w.reduce((a, b) => a + b, 0);
  const times = Math.max(1, Math.round((2 * Math.PI * r) / one)), stretch = (2 * Math.PI) / (one * times);
  x.rotate(n * 1.9);
  for (let t = 0; t < times; t++) words.forEach((ch, i) => { x.rotate((w[i] * stretch) / 2); x.fillText(ch, 0, -r); x.rotate((w[i] * stretch) / 2); });
  c.size = size; cut.set(key, c); return c;
}
function sharpen() {
  if (wipe) { clearTimeout(finer); finer = setTimeout(sharpen, 160); return; }
  const want = Math.round(Math.min(1440, Math.max(200, aim.pr * 2 * scale * devicePixelRatio)));
  coarse = want; if (!live.ctx.canvas.seen) size(live.ctx, coarse);
  paint(live); wake(); clearTimeout(finer);
  const warm = (i) => { if (i < 15) { letters(i % 5, Object.values(INK)[(i / 5) | 0], coarse); finer = setTimeout(warm, 16, i + 1); } }; // the other theme, ready before it is asked for
  finer = setTimeout(warm, 200, 0);
}
// Safari shows a canvas empty for a moment after its size changes, so the one on screen is never resized.
// A second one is made ready out of sight, given time to be shown, and then the two trade places.
function size(ctx, to, frames = 8, ms = 250) {
  const c = ctx.canvas, t = performance.now(); c.width = c.height = to; c.seen = ''; c.ok = false; let n = 0;
  const count = () => { if (c.width !== to) return; if (++n > frames && performance.now() - t > ms) c.ok = true; else requestAnimationFrame(count); }; requestAnimationFrame(count); // shown often enough to be trusted
  const used = [live.ctx.canvas.width, live.next.canvas.width, to, coarse]; for (const [k, s] of cut) if (!used.includes(s.size)) cut.delete(k);
}
function ready(to) {
  const c = live.next.canvas; if (c.height !== to) size(live.next, to); // a new canvas is already 300 wide, but only 150 tall
  lay({ ctx: live.next, dark: live.dark }); return c.ok;
}
function trade() { [live.ctx, live.next] = [live.next, live.ctx]; live.ctx.canvas.classList.remove('away'); live.next.canvas.classList.add('away'); }
function rest() { // nothing is moving: show the plate at its sharpest, and keep the lighter one ready for the next move
  if (raf || wipe) return; const best = Math.min(1600, Math.round(coarse * 1.5));
  if (live.ctx.canvas.width !== best) { if (ready(best)) trade(); resting = setTimeout(rest, 100); } else ready(coarse);
}
function lay({ ctx, dark }) {
  const c = ctx.canvas, grain = c.width, now = dark + rings.map((r) => [r.a, r.lit, r.all, r.up].map((v) => v.toFixed(3))).join();
  if (c.seen === now) return; c.seen = now; // nothing to draw again
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, grain, grain);
  const faint = dark ? .3 : .26, full = dark ? .86 : .82;
  rings.forEach((r, n) => {
    const base = faint + (full - faint) * r.all, seen = r.up * (base + (1 - base) * r.lit);
    const one = (ink, a) => { if (a < .004) return; const s = letters(n, ink, grain); ctx.globalAlpha = a; ctx.setTransform(1, 0, 0, 1, grain / 2, grain / 2); ctx.rotate((r.a * Math.PI) / 180); ctx.drawImage(s, -s.width / 2, -s.height / 2); };
    if (!dark) one(INK.day, seen); else { one(INK.night, seen * (1 - r.lit)); one(INK.lamp, seen * r.lit); }
  });
}
// Rings only turn when something happens: a push from a tap, or the voice.
function push(v) { if (calm.matches) return; rings.forEach((r, n) => { r.v += v * (n % 2 ? -1 : 1) * (1 - n * .1); }); wake(); }
function spin(dt) {
  const loud = speaking ? follow() : 0, big = S.at === 'open' || S.at === 'welcome', now = performance.now(), near = calm.matches ? 1 : 1 - Math.exp(-dt * 9); let quiet = !speaking;
  rings.forEach((r, n) => {
    const mine = LANGS[n] === S.lang;
    if (!calm.matches) { if (speaking) r.v += ((mine ? 8 + loud * 52 : -3) - r.v) * Math.min(1, dt * 9); else r.v *= Math.exp(-dt * 2.6); r.a += r.v * dt; }
    for (const [k, to] of [['lit', mine && !big ? 1 : 0], ['all', big ? 1 : 0], ['up', now >= r.from ? 1 : 0]]) { r[k] += (to - r[k]) * near; if (Math.abs(to - r[k]) < .004) r[k] = to; else quiet = false; }
    if (Math.abs(r.v) > .4 || now < r.from) quiet = false;
  });
  return quiet;
}

// ---------- the voice ----------
// Inside the case study the page plays the sound, and the words here follow its clock (embed.js).
const audio = embed ? { from: 0, since: 0, get currentTime() { return this.from + (performance.now() - this.since) / 1000; }, play: async () => {}, pause() {}, addEventListener() {} } : new Audio(); audio.preload = 'auto';
let speaking = null;
const clip = () => (S.at === 'show' ? 'card' : 'q' + (S.i + 1));
function speak() {
  if (speaking) return hush();
  const t = TIMES[S.lang][clip()]; audio.src = `audio/${S.lang}-${clip()}.mp3`;
  speaking = { t, spans: $$('.w', S.at === 'show' ? $('#words') : $('#q')), at: S.at };
  app.classList.add('talk'); $('#play').setAttribute('aria-label', 'Stop'); wake(); tell('voice', true);
  audio.play().catch(() => { hush(); toast('Sound can’t play here'); });
}
function hush() {
  const was = speaking; audio.pause(); speaking = null; app.classList.remove('talk'); $('#play').style.setProperty('--loud', 0); $('#play').style.setProperty('--done', 0);
  $('#play').setAttribute('aria-label', 'Listen'); $$('.w.on').forEach((w) => w.classList.remove('on')); $$('.heard').forEach((a) => a.classList.remove('heard')); if (was) tell('voice', false);
}
audio.addEventListener('ended', () => { const s = speaking; if (s) hush(); });
function follow() {
  const { t, spans, at } = speaking, now = audio.currentTime, loud = (t.e[Math.floor(now * 20)] || 0) / 99;
  spans.forEach((w) => { if (now >= +w.dataset.t) w.classList.add('on'); });
  if (at === 'ask') { const a = t.w[2], n = now >= a[2] ? 2 : now >= a[1] ? 1 : now >= a[0] ? 0 : -1; $$('.ans').forEach((b, k) => b.classList.toggle('heard', k === n && now < t.d - .1)); }
  $('#play').style.setProperty('--loud', calm.matches ? 0 : loud.toFixed(2)); $('#play').style.setProperty('--done', Math.min(100, (now / t.d) * 100).toFixed(1));
  return loud;
}
const timed = (host, text, times) => { text.split(' ').forEach((w, n) => { const s = el('span', w, 'w'); s.dataset.t = times[n]; host.append(s, ' '); }); return host; };

// ---------- where the card and the plate sit on each screen ----------
// Points on an iPhone 17: 402 by 874, 62 kept clear at the top, 34 at the bottom.
let W = 402, H = 874, T = 62, B = 34, scale = 1;
const heard = {}; // whoever wants to know when the app changes: the guide around the phone
const tell = (what, v) => heard[what]?.(v);
function fit() {
  const framed = embed || innerWidth > 520, solo = document.body.classList.contains('solo'); document.body.classList.toggle('framed', framed);
  const wideAt = 424 * Math.min(1, (innerHeight - 32) / 896), room = innerWidth - wideAt;
  const guide = solo ? '' : room >= 2 * 296 ? 'wide' : room >= 344 ? 'mid' : 'slim', strip = guide === 'slim' ? (innerHeight < 700 ? 64 : 72) : 0, foot = framed && !embed && guide !== 'wide' && guide !== 'mid' && room < 660 ? 44 : 0; world.dataset.guide = guide; world.classList.toggle('low', !!foot);
  const snug = framed ? 1 : Math.min(1, (innerHeight - strip) / 604, innerWidth / 360); // on a smaller phone than this the words run into each other, so the whole app gets smaller instead
  W = framed ? 402 : innerWidth / snug; H = framed ? 874 : (innerHeight - strip) / snug; T = framed ? 62 : 8; B = framed ? 34 : 16;
  scale = embed ? innerWidth / 402 : framed ? Math.min(1, (innerHeight - strip - (strip || foot ? 16 : 32) - foot) / 896) : snug;
  const col = guide === 'wide' ? Math.min(296, room / 2 - 80) : Math.min(340, room - 48 - 48), left = guide === 'mid' ? (innerWidth - 424 * scale - 48 - col) / 2 : (innerWidth - 424 * scale) / 2;
  for (const [k, v] of [['--strip', strip], ['--colW', col], ['--storyX', guide === 'mid' ? left + 424 * scale + 48 : left - 56 - col], ['--boxX', left + 424 * scale + 56]]) world.style.setProperty(k, v + 'px');
  $('#shell').style.left = guide === 'mid' ? left + 212 * scale + 'px' : '50%'; $('#shell').style.top = `calc(50% + ${(strip - foot) / 2}px)`;
  const compact = H - T - B < 740, set = (k, v) => app.style.setProperty(k, v);
  app.style.height = H + 'px'; $('#shell').style.transform = `translate(-50%, -50%) scale(${scale})`;
  app.classList.toggle('compact', compact);
  set('--w', W + 'px'); set('--t', T + 'px'); set('--b', B + 'px'); set('--gapTop', compact ? '8px' : '16px');
  if (W < 402) set('--title', Math.min(compact ? 44 : 52, Math.floor((52 * (W - 64)) / 338)) + 'px'); else app.style.removeProperty('--title');
  if (wipe) letGo(); place(true); tell('fit');
}
const drop = (q) => { const e = $(q); return e.offsetTop + e.offsetHeight; };
let R = {};
function place(now) {
  const small = app.classList.contains('compact'), nav = T + 44, gap = small ? 8 : 16, w = W - 32, px = (v) => v + 'px';
  const home = drop('#hi') + 16, hh = H - B - $('#homeUnder').offsetHeight - 16 - home;
  // a long question on a short phone steps down in size until the plate has its room
  const ask = nav + gap, ah = H - B - $('#askUnder').offsetHeight - 16 - ask, q = $('#q'), need = Math.max(118, $('#sub').offsetHeight + 32);
  q.style.removeProperty('--ask'); for (const s of [32, 28, 25]) { if (ah - 20 - q.offsetHeight - 8 >= need) break; q.style.setProperty('--ask', s + 'px'); }
  const ar = Math.min(small ? 92 : 108, Math.max(64, (ah - 20 - $('#q').offsetHeight - 12) / 1.74));
  const note = drop('.ground[data-on=note] .row') + 8, nh = H - B - $('.ground[data-on=note] .under').offsetHeight - 16 - note;
  const slip = drop('.scene[data-on=sum] h1') + 32, ur = small ? 68 : 80, wr = Math.min(W / 2 - 16, small ? 142 : 185), top = H - B - $('.scene[data-on=welcome] h1').offsetHeight - $('.lede').offsetHeight - $('.scene[data-on=welcome] .pill').offsetHeight - 36, big = Math.min(wr, (top - T) / 2 - 10);
  const hr = Math.min(164, (hh - 150) * .58), words = $('#words'), fits = () => sy - words.offsetTop - words.offsetHeight - 12;
  let sy = H - B - (small ? 56 : 60);
  words.classList.remove('snug', 'tiny'); if (fits() < 84) words.classList.add('snug'); if (fits() < 72) { sy = H - B - 40; if (fits() < 60) words.classList.add('tiny'); }
  const sr = Math.min(small ? 116 : 148, Math.max(56, fits()));
  const n = $('#note'); n.classList.remove('tight'); n.classList.remove('tighter'); n.classList.toggle('tight', n.offsetHeight + 68 > nh); n.classList.toggle('tighter', n.offsetHeight + 60 > nh);
  const said = 48 + n.offsetHeight, room = (nh - said - 12) / 1.56, nr = Math.min(132, Math.max(72, room)), ny = room < 72 ? said + 12 + nr : nh - nr * .56;
  app.classList.toggle('nocode', room < 72);
  const full = document.body.classList.contains('framed') ? 58 : 0; // a full-screen card keeps the phone's own corners
  R = { // card: x, y, width, height, corner. plate: x, y, radius
    open: [0, 0, W, H, full, W / 2, H / 2, big],
    welcome: [0, 0, W, H, full, W / 2, T + (top - T) / 2, big],
    home: [16, home, w, hh, 36, w - hr * .72, hh - hr * .56, hr],
    show: [0, 0, W, H, full, W - 16 - 128 - 16 - sr, sy, sr],
    ask: [16, ask, w, ah, 36, w - ar * .74, ah - ar * .74, ar],
    sum: [0, -40, W, slip + 40 + 48, 40, W - 16 - ur, T + (small ? 8 : 16) + ur + 40, ur],
    note: [16, note, w, nh, 36, w - nr * .72, ny, nr]
  };
  app.style.setProperty('--logo', Math.max(.62, Math.min(1, big / 140))); // on a small plate the name stays off the words
  app.style.setProperty('--code', px(Math.min(small ? 44 : 52, R[S.at][7] * .42)));
  $$('.scene').forEach((s) => { const b = R[s.dataset.on]; s.style.setProperty('--sw', px(b[2])); s.style.setProperty('--sh', px(b[3])); if (s.dataset.on === 'sum') s.style.top = '40px'; });
  app.style.setProperty('--slip', px(slip)); app.style.setProperty('--subW', px(w - ar * 1.74 - 16 - 8));
  send(R[S.at], now);
}

// ---------- what each screen says ----------
const noteIn = (c) => (c.note[S.who] + (S.name ? ' ' + c.me : '')).replace(/ ([?!:;])/g, '\u00a0$1'); // French puts a space before these, and it must not break there
function draw() {
  const c = COPY[S.lang], t = TIMES[S.lang];
  $('#code').textContent = S.lang.toUpperCase(); $('#langName').textContent = c.name; $('#tongueName').textContent = c.name; $('#tongueName').lang = S.lang; $('#tongue').setAttribute('aria-label', 'Card language, ' + c.name);
  if (wipe) letGo(); wake();
  if ($('#hi').textContent.trim() !== c.hi) { $('#hi').replaceChildren(...c.hi.split(' ').flatMap((w) => [el('span', w), ' '])); rise($$('#hi span')); }
  $$('#sheetRows button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.l === S.lang)); $$('#menu button').forEach((b) => b.setAttribute('aria-checked', b.dataset.l === S.lang));

  const words = $('#words'), tag = el('p', null, 'tag'); words.lang = S.lang; tag.append(el('span', c.staff), el('span', c.ai));
  const intro = el('p', null, 'intro'), care = el('p', null, 'care'), all = [...c.intro, ...c.care];
  all.forEach((s, n) => { if (n < 3) return timed(intro, s, t.card.w[n]); const line = el('span'); care.append(line); timed(line, s, t.card.w[n]); });
  words.replaceChildren(tag, el('h1', c.title), intro, care, timed(el('p', null, 'thanks'), c.thanks, t.card.w[5]));

  const q = $('#q'), top = el('p', null, 'tag'), a = S.said[S.i]; q.lang = S.lang; top.append(el('span', c.count.replace('#', S.i + 1)), el('span', c.aloud));
  q.replaceChildren(top, timed(el('h2'), c.ask[S.i], t['q' + (S.i + 1)].w[0]));
  $('#sub').textContent = ASK[S.i][a] || (S.lang === 'en' ? '' : EN.ask[S.i]);
  $('#answers').lang = S.lang;
  $$('.ans').forEach((b, k) => { b.classList.toggle('on', a === KEYS[k]); b.setAttribute('aria-pressed', a === KEYS[k]); $('b', b).textContent = c.say[k]; $('span', b).textContent = S.lang === 'en' ? '' : SAID_EN[k]; });
  $('#askUnder').classList.toggle('picked', a !== null); $('#next').textContent = S.said.every(Boolean) || S.i === 2 ? 'See what they told you' : 'Next question';

  if (S.at === 'sum') $('#slip').replaceChildren(...S.said.map((v, n) => {
    const b = el('button', null, v === 'unsure' ? 'unsure' : ''), s = el('span'); b.style.setProperty('--n', n);
    b.append(el('b', ASK[n][v] || EN.ask[n]), s);
    if (v === 'unsure') s.append('They weren’t sure', el('u', 'Ask again')); else s.append('They said ', Object.assign(el('span', `“${c.say[KEYS.indexOf(v)] || ''}”`), { lang: S.lang }));
    b.onclick = () => { S.i = n; if (v === 'unsure') S.said[n] = null; go('ask'); }; return b;
  }));

  const n = S.peek ? EN : c; $('#note').textContent = noteIn(n); $('#note').lang = S.peek ? 'en' : S.lang; $('#noteLang').textContent = S.peek ? 'In English' : c.name; $('#gets').textContent = S.peek ? 'Just for you' : 'What they’ll get';
  $('#peek').textContent = S.peek ? 'Back to ' + c.name : 'Read in English'; $('#peek').disabled = S.lang === 'en';
  $('#nameLine').textContent = S.name ? 'Sam' : 'Off by default'; $('#noteInfo').textContent = INFO[S.who];
  $$('#who button').forEach((b, n) => b.setAttribute('aria-pressed', n === S.who));
  app.classList.toggle('bright', S.bright); $('#bright').setAttribute('aria-pressed', S.bright);
  $$('.ground, .scene').forEach((s) => { s.inert = s.dataset.on !== S.at; });
  $('#play').inert = S.at !== 'show' && S.at !== 'ask'; tell('change');
}
const ease = 'cubic-bezier(.32,.72,0,1)';
const ARRIVE = {
  home: '[data-on=home] .title, .scene[data-on=home] h2, .scene[data-on=home] p, #homeUnder > .pill, #homeUnder .tile',
  show: '#words > *, .side > *', ask: '#q, #sub, .ans, .foot', sum: '.scene[data-on=sum] h1',
  note: '[data-on=note] .title, .seg, .opt, .row, #noteLang, #note, .ground[data-on=note] .under'
};
const leave = (list, x) => { if (!calm.matches) list.forEach((e) => { const g = e.cloneNode(true); g.removeAttribute('id'); g.classList.add('ghost'); g.setAttribute('aria-hidden', true); e.after(g); g.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-x * .6}px)` }], { duration: 170, easing: 'ease-out', fill: 'forwards' }).onfinish = () => g.remove(); }); };
const rise = (list, x = 0, gap = 32) => { if (!calm.matches) list.forEach((e, n) => e.animate([{ transform: `translate(${x}px,${x ? 0 : 14}px)`, opacity: 0 }, { opacity: 1, offset: .55 }, { transform: 'none', opacity: 1 }], { duration: 520, delay: (x ? 40 : 80) + Math.min(n, 6) * gap, easing: ease, fill: 'backwards' })); };

// ---------- moves ----------
let went = 0; // when the last move began
function go(at) {
  hush(); if (at === 'home' && S.at === 'sum') Object.assign(S, { i: 0, said: [null, null, null] });
  if (at !== 'show') S.bright = false; if (at === 'note') S.peek = false;
  went = performance.now(); S.at = at; app.dataset.at = at; app.classList.remove('pick'); if (app.classList.contains('menu')) menu(false); draw(); place(); push(at === 'home' ? -120 : 150); if (ARRIVE[at]) rise($$(ARRIVE[at]), 0, at === 'show' ? 52 : 32);
}
// The first frame is the plate alone, the same picture an iPhone launch screen would hold.
let opening = 0;
function open() {
  clearTimeout(opening); go('open');
  rings.forEach((r, n) => { r.up = calm.matches ? 1 : 0; r.from = calm.matches ? 0 : performance.now() + (rings.length - n) * 110; }); // from the middle out
  if (calm.matches) return go('welcome');
  opening = setTimeout(land, 1250);
}
function land() { // a tap skips the wait
  clearTimeout(opening); if (S.at !== 'open') return;
  go('welcome'); rise([...$('.scene[data-on=welcome] h1').children, $('.lede'), $('.scene[data-on=welcome] .pill'), $('.scene[data-on=welcome] .small')]);
}
function speakIn(l) { hush(); S.lang = l; draw(); place(); push(190); rise($$({ show: '#words > *', ask: '#q, #sub', note: '#noteLang, #note' }[S.at] || '.none')); }
function answer(k, e) {
  hush(); const b = $$('.ans')[k], box = b.getBoundingClientRect(), before = $('#sub').textContent;
  b.style.setProperty('--fx', (e.clientX ? (e.clientX - box.left) / scale : 180) + 'px'); b.style.setProperty('--fy', (e.clientY ? (e.clientY - box.top) / scale : 34) + 'px');
  S.said[S.i] = KEYS[k]; draw(); push(90); if ($('#sub').textContent !== before) rise([$('#sub')]); // the question becomes the answer
}
function turn(i) { hush(); const x = i > S.i ? 48 : -48; leave([$('#q'), $('#sub')], x); S.i = i; draw(); place(); push(x * 3.4); rise([$('#q'), $('#sub')], x); }
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 1900); }
// The menu opens out of the button and closes back into it. Arrow keys and Escape work the way they do in any menu.
function menu(up, byKey) {
  if (wipe) letGo();
  app.classList.toggle('menu', up); $('#tongue').setAttribute('aria-expanded', up);
  if (up) { $('#menu').inert = false; if (byKey) $('#menu [aria-checked=true]').focus({ preventScroll: true }); }
  else { const back = $('#menu').contains(document.activeElement); $('#menu').inert = true; if (back) $('#tongue').focus({ preventScroll: true }); }
  tell('change');
}
const sheet = (up) => { if (wipe) letGo(); app.classList.toggle('pick', up); tell('change'); };
const copyNote = async (m) => { try { await navigator.clipboard.writeText(noteIn(COPY[S.lang])); toast(m); } catch { S.peek = false; draw(); getSelection().selectAllChildren($('#note')); toast('Press and hold to copy'); } };

const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.6 4.700 4.700L19 7.600"/></svg>';
LANGS.forEach((l) => {
  const item = el('button'); item.innerHTML = TICK; item.append(el('span', COPY[l].name)); item.dataset.l = l; item.lang = l; item.setAttribute('role', 'menuitemradio'); item.onclick = () => { menu(false); if (l !== S.lang) speakIn(l); }; $('#menu').append(item);
  const row = el('button'); row.dataset.l = l; row.append(Object.assign(el('b', COPY[l].name), { lang: l }), el('span', { en: '', es: 'Spanish', pt: 'Portuguese', fr: 'French', de: 'German' }[l]));
  row.onclick = () => { speakIn(l); setTimeout(sheet, 200, false); }; row.insertAdjacentHTML('beforeend', TICK); $('#sheetRows').append(row);
});
KEYS.forEach((k, n) => { const b = el('button', null, 'ans ' + k); b.append(el('i'), el('b'), el('span')); b.onclick = (e) => answer(n, e); $('#answers').append(b); });
WHO.forEach((w, n) => { const b = el('button', w); b.onclick = () => { S.who = n; draw(); place(); rise([$('#note')]); }; $('#who').append(b); });
$$('[data-go]').forEach((b) => { b.onclick = () => go(b.dataset.go); });
$('#play').onclick = speak;
$('#tongue').onclick = (e) => menu(true, !e.detail); $('#shade').onclick = () => menu(false);
addEventListener('keydown', (e) => {
  if (app.classList.contains('pick') && e.key === 'Escape') return sheet(false);
  if (!app.classList.contains('menu')) return;
  const all = $$('#menu button'), n = all.indexOf(document.activeElement), to = { ArrowDown: (n + 1) % 5, ArrowUp: (Math.max(n, 0) + 4) % 5, Home: 0, End: 4 }[e.key];
  if (to !== undefined) { e.preventDefault(); all[to].focus(); } else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); menu(false); }
});
$('#openLang').onclick = () => sheet(true); $('#scrim').onclick = () => sheet(false);
$('#bright').onclick = () => { S.bright = !S.bright; draw(); };
$('#toAsk').onclick = () => go('ask');
$('#askBack').onclick = () => (S.i ? turn(S.i - 1) : go('show'));
$('#next').onclick = () => (S.said.every(Boolean) ? go('sum') : turn(S.i < 2 ? S.i + 1 : S.said.indexOf(null)));
$('#done').onclick = () => go('home');
$('#withName').onchange = (e) => { S.name = e.target.checked; draw(); place(); };
$('#peek').onclick = () => { S.peek = !S.peek; draw(); place(); rise([$('#note')]); };
$('#copy').onclick = () => copyNote('Copied');
$('#share').onclick = async () => { if (!navigator.share) return copyNote('Copied'); try { await navigator.share({ text: noteIn(COPY[S.lang]) }); } catch (e) { if (e.name !== 'AbortError') copyNote('Copied'); } };
addEventListener('keydown', (e) => { if (e.key === 'Escape') sheet(false); });

// ---------- light and dark ----------
// The old theme stays on top as a full working picture and is cleared away from the tap outwards.
// Nothing waits for it: the app underneath already has the new colours and answers every tap.
let forced = null; const sys = matchMedia('(prefers-color-scheme: dark)');
function dress(b, d) {
  b.root.classList.add('swap'); b.dark = d; b.root.classList.toggle('dark', d); b.app.classList.toggle('dark', d);
  if (b === live) document.documentElement.classList.toggle('night', d); void b.app.offsetWidth; b.root.classList.remove('swap');
}
function theme(e) {
  const v = forced ?? (document.documentElement.dataset.theme || (sys.matches ? 'dark' : 'light')), d = v === 'dark';
  const shown = wipe ? wipe.dark === !!wipe.back : live.dark, changes = d !== shown;
  if (changes && !wipe && !calm.matches && !document.hidden && S.at !== 'open' && pos.x !== undefined) begin(e);
  for (const [b, on] of [['#dark', d], ['#light', !d]]) { $(b).classList.toggle('on', on); $(b).setAttribute('aria-pressed', on); }
  if (!changes) return;
  if (wipe && wipe.wait) { if (wipe.dark === d) { wipe.root.remove(); wipe = null; } }
  else if (wipe && wipe.dark === d) wipe.back = true; else if (wipe && wipe.back) wipe.back = false; else dress(live, d);
  wake(); if (!wipe) paint(live);
}
// The copy is drawn out of sight first, so its plate is never seen without its lettering.
function start() { wipe.wait = false; wipe.root.style.opacity = ''; dress(live, !wipe.dark); }
function begin(e) {
  const root = world.cloneNode(true), running = world.getAnimations({ subtree: true }), mine = [world, ...$$('*')], theirs = [root, ...root.querySelectorAll('*')];
  root.inert = true; root.setAttribute('aria-hidden', true); root.classList.add('old');
  root.querySelector('.rings.away').remove(); root.style.opacity = .01; world.after(root);
  running.forEach((a) => { const to = theirs[mine.indexOf(a.effect.target)]; if (!to) return; const { pseudoElement } = a.effect; const twin = to.animate(a.effect.getKeyframes(), { ...a.effect.getTiming(), pseudoElement }); if (a.startTime !== null) twin.startTime = a.startTime; else twin.currentTime = performance.now() - went; });
  const p = $('#core').getBoundingClientRect(), x = e?.clientX || p.x, y = e?.clientY || p.y; // no tap to start from: start from the plate
  wipe = { ...parts(root), wait: true, dark: live.dark, x, y, r: 0, v: 0, far: Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)), back: false };
  hole(); size(wipe.ctx, live.ctx.canvas.width, 3, 50); paint(wipe);
}
const hole = () => { const { x, y, r } = wipe; wipe.root.style.clipPath = `path(evenodd, "M0 0H${innerWidth}V${innerHeight}H0Z M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z")`; };
function sweep(dt) {
  const w = 8.5, to = wipe.back ? -wipe.far * .15 : wipe.far * 1.15;
  const steps = Math.max(1, Math.ceil(dt / .006)), d = dt / steps;
  for (let n = 0; n < steps; n++) { wipe.v += (w * w * (to - wipe.r) - 2 * w * wipe.v) * d; wipe.r += wipe.v * d; }
  if (wipe.back && wipe.r <= 0) { dress(live, wipe.dark); wipe.root.remove(); wipe = null; }
  else if (!wipe.back && wipe.r >= wipe.far) { wipe.root.remove(); wipe = null; }
  else hole();
}
// Something was tapped while the old theme was still clearing: let it fade out of the way.
function letGo() {
  const { root, back, dark, wait } = wipe; wipe = null; if (back) dress(live, dark);
  if (wait) { root.remove(); return dress(live, !dark); }
  root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: 'forwards' }).onfinish = () => root.remove();
}
for (const m of ['light', 'dark']) $('#' + m).onclick = (e) => { forced = m; theme(e); try { localStorage.setItem('rs-mode', m); } catch {} }; // the rest of the site follows
$('#restart').onclick = () => { Object.assign(S, { i: 0, said: [null, null, null], lang: 'es', who: 0, name: false, peek: false }); $('#withName').checked = false; open(); tell('restart'); };
const system = () => { forced = null; theme(); };
sys.addEventListener('change', system); new MutationObserver(system).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
addEventListener('resize', fit);

// ---------- the two swipes every iPhone app has: back from the left edge, down to close ----------
app.addEventListener('click', () => { if (S.at === 'open') land(); });
let pulled = -999; app.addEventListener('click', (e) => { if (performance.now() - pulled < 120) { e.stopPropagation(); e.preventDefault(); } }, true);
let from = null; const at = (e) => { const b = app.getBoundingClientRect(); return [(e.clientX - b.left) / scale, (e.clientY - b.top) / scale]; };
app.addEventListener('pointerdown', (e) => { const [x, y] = at(e); from = { x, y, t: e.timeStamp, sheet: !!e.target.closest('#sheet'), bar: app.classList.contains('menu') }; });
app.addEventListener('pointermove', (e) => { if (!from) return; if (!from.sheet) return pull(e); const d = Math.max(0, at(e)[1] - from.y); if (d > 4) { $('#sheet').classList.add('drag'); app.style.setProperty('--pull', d + 'px'); } });
// the card comes down with the finger, with home already waiting behind it
function pull(e) {
  const [x, y] = at(e), dy = y - from.y;
  if (!hold) { if (S.at !== 'show' || from.bar || dy < 10 || dy < Math.abs(x - from.x)) return; hold = true; from.y += 10; app.classList.add('pulling'); if (e.pointerId) app.setPointerCapture?.(e.pointerId); }
  const d = Math.max(0, y - from.y), t = Math.min(1, d / 460), was = pos.y, dt = Math.max(8, e.timeStamp - from.t) / 1000; from.t = e.timeStamp;
  NAMES.forEach((k, n) => { pos[k] = R.show[n] + (R.home[n] - R.show[n]) * t; vel[k] = 0; }); pos.y = d * .62; pos.r = R.show[4] + (44 - R.show[4]) * Math.min(1, d / 60); vel.y = (pos.y - was) / dt;
  app.style.setProperty('--gone', Math.min(1, t * 1.6).toFixed(3)); wake();
}
function letDrop(d) {
  hold = false; pulled = performance.now(); const speed = vel.y; app.classList.remove('pulling'); app.style.removeProperty('--gone');
  if (d > 110 || speed > 500) go('home'); else { place(); vel.y = Math.min(0, speed); }
}
const lift = (e) => { if (!from) return; const [x, y] = at(e), dx = x - from.x, dy = y - from.y, f = from; from = null;
  if (hold) return letDrop(dy);
  if (f.sheet) { if (Math.hypot(dx, dy) > 10) pulled = performance.now(); $('#sheet').classList.remove('drag'); app.style.removeProperty('--pull'); if (dy > 90) sheet(false); return; }
  if (f.x < 28 && dx > 70 && Math.abs(dy) < 60) { if (S.at === 'ask') $('#askBack').click(); else if (S.at === 'show' || S.at === 'note') go('home'); } };
addEventListener('pointerup', lift); addEventListener('pointercancel', () => { from = null; if (hold) letDrop(0); $('#sheet').classList.remove('drag'); app.style.removeProperty('--pull'); });

window.Celio = { S, app, world, $, $$, go, scale: () => scale, still: () => NAMES.every((k) => Math.abs(aim[k] - pos[k]) < .6), name: () => ({ en: 'English', es: 'Spanish', pt: 'Portuguese', fr: 'French', de: 'German' })[S.lang], talking: () => !!speaking, listen: (w) => Object.assign(heard, w), embed, audio, speak, hush, speakIn, rise: (l, n) => calm.matches || l.forEach((e) => e.animate([{ transform: 'translateX(-10px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: n * 60, easing: ease, fill: 'backwards' })) };
if (embed || /[?&]solo\b/.test(location.search)) document.body.classList.add('solo');
if (embed) { document.body.classList.add('embed'); S.at = app.dataset.at = 'show'; rings.forEach((r) => { r.up = 1; r.all = 0; }); } // it starts on the card

// the first picture is simply there: nothing may travel into place on launch
world.classList.add('swap'); theme(); draw(); fit(); void app.offsetWidth; world.classList.remove('swap'); if (!embed) open();
Promise.all([...document.fonts].map((f) => f.load().catch(() => {}))).then(() => { cut.clear(); place(S.at === 'open'); });
}

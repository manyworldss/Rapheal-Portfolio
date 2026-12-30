// The page around the phone. Left: why Celio exists. Right: what each part does.
// Both follow the screen that is open, so using the app tells the story.
if (!Celio.embed) {
const { S, app, world, $, $$, go, name, talking } = Celio;
const make = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };

const STORY = [
  { at: 'welcome', nav: 'Why I built it', t: 'I built Celio for myself', p: ['I have celiac disease. On a trip to Mexico, I had a hard time explaining that to the staff at my resort. Ordering food at the airport was even harder.', 'That’s why I made Celio, and I’ve used it on my own trips.'] },
  { at: 'home', nav: 'Who I talked to', t: 'I talked to people first', p: ['I spent two months talking to people before I wrote any code. I found them on Reddit, Facebook, and Discord, and I asked friends, family, and classmates too.'], n: [['10+', 'interviewed'], ['100+', 'surveyed']] },
  { at: 'show', nav: 'Adding audio', t: 'People needed audio', p: ['Staff were used to translation apps with audio, so showing them a screen only worked about half the time.', 'I added audio. The people using Celio felt safer, and so did the staff.'] },
  { at: 'ask', nav: 'Getting an answer', t: 'Then they say something back', p: ['A card can explain what you can’t eat. Then someone answers, and you’re stuck again.', 'So Celio asks out loud, and you tap the answer you hear. You can also tap “Not sure,” because a guess can make someone sick.'] },
  { at: 'note', nav: 'Weddings and events', t: 'People used it for weddings', p: ['A few people used Celio for weddings and catered events that asked about allergies. They sent in a PDF of their card.', 'So I designed a note you can send before you get there.'] },
  { at: 'sum', nav: 'Why I didn’t release it', t: 'Why I didn’t release it', p: ['I ran a beta in TestFlight, then I stopped. One wrong word could make someone sick, and that’s a serious liability.', 'It’s still on my phone, and I still use it.'] }
];

// What each part does. The first one marked "now" is the next step.
const PLAY = '#play', did = { card: false, ask: false, round: false, read: false };
function how() {
  const lang = name(), said = S.said[S.i];
  if (app.classList.contains('pick') || app.classList.contains('menu')) return [{ q: (app.classList.contains('menu') ? '#menu' : '#sheetRows') + ' button:nth-child(3)', now: true, t: 'Pick a language', s: 'The card, the voice, and the plate all change.', still: true }];
  return {
    open: [],
    welcome: [
      { q: '.dish', t: 'The plate', s: 'It says yes, no, and I don’t know in five languages.' },
      { q: '.scene[data-on=welcome] .pill', now: true, t: 'Start here', s: 'Tap Get started. Orange is always the next step.' }],
    home: [
      { q: '#homeUnder > .pill', now: !did.round, t: 'Present card', s: 'Tap this when your server comes over.' },
      { q: '#openLang', via: 'top', t: 'Card language', s: `The card is in ${lang}. You can change it here.` },
      { q: '#homeUnder [data-go=note]', now: did.round, t: 'Share a note', s: 'For a reservation, a dinner, or a delivery.' }],
    show: [
      { q: '#tongue', t: 'Card language', s: 'You can change it here too.' },
      S.lang !== 'en' && { q: '#words .tag', off: 8, t: 'AI label', s: `It tells staff, in ${lang}, that AI translated this.` },
      { q: '#bright', t: 'Brighten', s: S.bright ? 'Tap again to turn it off.' : 'Makes the card easier to read in a dark restaurant.' },
      { q: PLAY, to: '.dish', via: 'gap', now: !did.card || talking(), t: talking() ? 'Listen' : 'Press play', s: talking() ? 'Each word lights up as you hear it.' : 'Celio reads it out loud, so you keep your phone.' },
      { q: '#toAsk', now: did.card && !talking(), t: 'Questions', s: 'Now ask about the food.' }],
    ask: [
      { q: PLAY, to: '.dish', now: said === null && (!did.ask || talking()), t: talking() ? 'Listen' : 'Ask out loud', s: talking() ? 'It reads the question, then the answers.' : `Press play and Celio asks in ${lang}.` },
      { q: '.ans.no', area: '#answers', now: said === null && did.ask && !talking(), t: 'Tap what you hear', s: S.lang === 'en' ? 'They answer out loud. Tap the one they say.' : 'They answer out loud. Tap that answer to see it in English.', still: true },
      { q: '.ans.unsure', t: 'Not sure', s: 'Tap this if they don’t know. You can ask again later.' },
      said !== null && { q: '#next', now: true, t: S.said.every(Boolean) || S.i === 2 ? 'See the answers' : 'Next question', s: S.said.every(Boolean) || S.i === 2 ? (S.lang === 'en' ? 'All three, in one place.' : 'All three, in English.') : 'There are three questions.' }],
    sum: [
      { q: '#slip button', t: 'Their answers', s: S.lang === 'en' ? 'All three, in one place.' : 'In English, with the word they said under it.' },
      $('#slip .unsure') && { q: '#slip .unsure', t: 'Ask again', s: 'Takes you back to that question.' },
      { q: '[data-on=sum] .fine', t: 'Safety', s: 'Celio never says a meal is safe.' },
      { q: '#done', now: true, t: 'Done', s: 'Takes you back. Try Share a note next.' }],
    note: [
      { q: '#who', t: 'Who it’s for', s: 'The note changes for a restaurant, a host, or a delivery.' },
      { q: '.opt', t: 'Your name', s: 'It’s left out unless you turn it on.' },
      S.lang !== 'en' && { q: '#peek', now: !did.read, t: S.peek ? 'In English' : 'Check it first', s: S.peek ? `Only you see this. They get it in ${lang}.` : 'Read it in English before you send it.' },
      { q: '#copy', act: '#share', now: did.read || S.lang === 'en', t: 'Send it', s: 'Share it, or copy it into a message.' }]
  }[S.at].filter(Boolean);
}

// ---------- building the page ----------
const tale = $('#tale'), boxes = $('#boxes'), lines = $('#lines'), halo = $('#halo'), coach = $('#coach');
STORY.forEach((c, n) => {
  const s = make('section'), h = make('h2', c.t); s.dataset.on = c.at; s.append(h, ...c.p.map((p) => make('p', p)));
  if (c.n) { const d = make('dl'); c.n.forEach(([a, b]) => { const r = make('div'); r.append(make('dt', a), make('dd', b)); d.append(r); }); s.append(d); }
  $('#chapters').append(s);
  const b = make('button', c.nav); b.dataset.on = c.at; b.onclick = () => visit(c.at); $('#toc').append(b);
});
function visit(at) {
  tale.classList.remove('open'); app.classList.remove('pick');
  if (at === 'sum' && !S.said.every(Boolean)) S.said = ['no', 'unsure', 'no'];
  if (at === 'ask') Object.assign(S, { i: 0, said: [null, null, null] });
  if (S.at !== at) go(at);
}

const choosing = () => app.classList.contains('pick') || app.classList.contains('menu');
let shown = '', list = [], timer = 0, chapter = '';
function change() {
  const at = S.at === 'open' ? 'welcome' : S.at;
  if (at !== chapter) { chapter = at; $$('#chapters section, #toc button').forEach((e) => { const on = e.dataset.on === at; e.classList.toggle('on', on); if (e.tagName === 'BUTTON') e.setAttribute('aria-current', on); }); }
  if (S.at === 'sum') did.round = true; if (S.peek) did.read = true;
  const next = how(), key = S.at + choosing() + next.map((n) => n.t + n.s + !!n.now + (n.to || '')).join();
  if (key === shown) return; const same = shown.startsWith(S.at + 'false') && !choosing(); shown = key; list = next;
  const step = list.find((n) => n.now); coach.classList.toggle('wait', !step); if (step) { $('#coach b').textContent = step.t; $('#coach span span').textContent = step.s; }
  if (!same) boxes.classList.add('wait'); lines.classList.add('wait'); halo.classList.add('wait');
  clearTimeout(timer); timer = setTimeout(lay, same ? 440 : S.at === 'welcome' ? 900 : 560);
}
const press = (n) => { const e = $(n.act || n.q); if (n.still || e.tagName !== 'BUTTON') return wink(n); e.click(); };
function wink(n) { ring(n); halo.classList.remove('wait'); halo.animate([{ transform: 'scale(1.06)', opacity: 1 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.32,.72,0,1)' }); if (!n.now) { clearTimeout(wink.t); wink.t = setTimeout(() => { const s = list.find((x) => x.now); if (s) ring(s); }, 1200); } }
coach.querySelector('#step').onclick = () => { const n = list.find((x) => x.now); if (n) press(n); };
$('#read').onclick = () => { tale.classList.add('open'); tale.scrollTop = 0; $('#shut').focus({ preventScroll: true }); };
const shut = () => { if (tale.classList.contains('open')) { tale.classList.remove('open'); $('#read').focus({ preventScroll: true }); } };
$('#shut').onclick = shut; $('#start').onclick = shut;
addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(); });

const box = (q) => $(q).getBoundingClientRect();
function ring(n) {
  const e = $(n.area || n.q), r = e.getBoundingClientRect(), k = Celio.scale(), o = 5 * k, st = halo.style;
  st.left = r.x - o + 'px'; st.top = r.y - o + 'px'; st.width = r.width + 2 * o + 'px'; st.height = r.height + 2 * o + 'px';
  const round = parseFloat(getComputedStyle(e).borderRadius) || 24; st.borderRadius = Math.min(round * k, Math.min(r.width, r.height) / 2) + o + 'px';
}
function lay() {
  if (!Celio.still() || [$('#sheet'), $('#menu')].some((e) => e.getAnimations().length)) { timer = setTimeout(lay, 50); return; } // point only at things that have stopped moving
  const wide = world.dataset.guide === 'wide', step = list.find((n) => n.now);
  boxes.replaceChildren(...(world.dataset.guide === 'mid' ? list.filter((n) => n.now) : list).map((n) => { const b = make('button', null, n.now ? 'now' : ''); b.append(make('b', n.t), make('span', n.s)); b.onclick = () => press(n); n.el = b; return b; }));
  lines.replaceChildren(); boxes.classList.remove('wait');
  if (step) { ring(step); halo.classList.remove('wait'); }
  if (!wide || !list.length) return;
  // each box sits level with the thing it explains, then they make room for each other
  const phone = box('#shell'), left = boxes.offsetLeft, top = Math.max(16, phone.y + 8), end = $('#desk').offsetTop - 16, gap = 8;
  const L = list.map((n) => { const r = box(n.to || n.area || n.q), edge = n.to ? Math.min(r.right - 3, box('#card').right) : r.right + (n.off || 0) * Celio.scale(), h = n.el.offsetHeight; const y = n.via === 'top' ? r.top - 4 * Celio.scale() : r.top + r.height / 2; return { n, r, h, y, edge, at: y - h / 2 }; }).sort((a, b) => a.y - b.y);
  L.forEach((o, i) => { o.at = Math.max(o.at, i ? L[i - 1].at + L[i - 1].h + gap : top); });
  for (let i = L.length - 1, max = end; i >= 0; i--) { L[i].at = Math.min(L[i].at, max - L[i].h); max = L[i].at - gap; }
  L.forEach((o, i) => {
    o.n.el.style.top = o.at + 'px'; const from = o.at + o.h / 2, turn = phone.right + 16 + ((L.length - 1 - i) % 4) * 6, x = o.n.via === 'top' ? o.r.right - 28 * Celio.scale() : o.edge;
    const dy = o.y - from, c = Math.min(8, Math.abs(dy) / 2), s = Math.sign(dy) || 1;
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    p.setAttribute('d', `M${left} ${from}H${turn + c}Q${turn} ${from} ${turn} ${from + c * s}V${o.y - c * s}Q${turn} ${o.y} ${turn - c} ${o.y}H${x}` + (o.n.via === 'top' ? `V${o.r.top}` : ''));
    p.setAttribute('pathLength', 1); dot.setAttribute('cx', x); dot.setAttribute('cy', o.n.via === 'top' ? o.r.top + 2 : o.y); dot.setAttribute('r', 4); lines.append(p, dot);
    if (o.n.now) { p.classList.add('now'); dot.classList.add('now'); }
    Celio.rise([o.n.el], i);
  });
  lines.classList.remove('wait');
}
const relay = () => { shown = ''; change(); };
Celio.listen({ change, voice(on) { if (!on) { if (S.at === 'show') did.card = true; if (S.at === 'ask') did.ask = true; } change(); }, fit() { shown = ''; change(); }, restart() { Object.assign(did, { card: false, ask: false, round: false, read: false }); relay(); } });
$('#guide').onclick = () => { const off = document.body.classList.toggle('solo'); $('#guide').classList.toggle('on', !off); $('#guide').setAttribute('aria-pressed', !off); dispatchEvent(new Event('resize')); };
change();
}

/* Prox onboarding prototype: pick stores, say what you buy, wait, get deals.
   All of the names, prices, and counts are sample data.

   Handy addresses:
     #stores #food #wait #line #deals   jump to a screen
     ?bare                              only the phone, no page around it
     ?at=74                             hold the wait at 74 percent */

const STORES = [
  ['walmart', 'Walmart', 'W', '#0071dc'],
  ['target', 'Target', 'T', '#cc0000'],
  ['costco', 'Costco', 'C', '#e32a36'],
  ['sams', 'Sam’s Club', 'S', '#0067a0'],
  ['ralphs', 'Ralphs', 'R', '#234386'],
  ['vons', 'Vons', 'V', '#d3174a'],
  ['safeway', 'Safeway', 'Sw', '#d32027'],
  ['albertsons', 'Albertsons', 'A', '#003b73'],
  ['wholefoods', 'Whole Foods', 'WF', '#006b3f'],
  ['sprouts', 'Sprouts', 'Sp', '#4f7f0a'],
  ['traderjoes', 'Trader Joe’s', 'TJ', '#b91c1c'],
  ['aldi', 'Aldi', 'Al', '#0b7fb8'],
  ['foodmaxx', 'FoodMaxx', 'Fm', '#c9480a'],
  ['smartfinal', 'Smart & Final', 'SF', '#1d4ed8'],
  ['foodsco', 'Foods Co', 'Fc', '#7c3aed'],
  ['grocery', 'Grocery Outlet', 'GO', '#11813b'],
].map(([id, name, letters, color]) => ({ id, name, letters, color }));

const DIETS = ['Gluten-Free', 'Dairy-Free', 'Vegan', 'Vegetarian', 'Keto', 'Low-Sodium', 'Nut-Free', 'Kosher', 'Halal'];
const DIETS_SHOWN = 3; // the rest open with the +6 chip, so the row never runs off the screen

const FOODS = [
  ['Fruits & Veggies', 'leafy'], ['Meat & Poultry', 'poultry'], ['Seafood', 'fish'],
  ['Dairy & Eggs', 'cheese'], ['Bread & Bakery', 'bread'], ['Pantry Staples', 'can'],
  ['Frozen', 'icecream'], ['Snacks', 'popcorn'], ['Drinks', 'cup'],
  ['Baby & Kids', 'bottle'], ['Household', 'lotion'], ['Pet', 'paw'],
];

const PRICES = 587;   // sample totals at 100 percent
const ITEMS = 1284;
const WAIT_MS = 9000; // the real wait is three to five minutes

const icon = {
  back: '<path d="M168.49,199.51a12,12,0,0,1-17,17l-80-80a12,12,0,0,1,0-17l80-80a12,12,0,0,1,17,17L97,128Z"/>',
  next: '<path d="M184.49,136.49l-80,80a12,12,0,0,1-17-17L159,128,87.51,56.49a12,12,0,1,1,17-17l80,80A12,12,0,0,1,184.49,136.49Z"/>',
  arrow: '<path d="M224.49,136.49l-72,72a12,12,0,0,1-17-17L187,140H40a12,12,0,0,1,0-24H187L135.51,64.48a12,12,0,0,1,17-17l72,72A12,12,0,0,1,224.49,136.49Z"/>',
  check: '<path d="M62 134l44 44 92-98" fill="none" stroke="currentColor" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>',
  search: '<path d="M232.49,215.51,185,168a92.12,92.12,0,1,0-17,17l47.53,47.54a12,12,0,0,0,17-17ZM44,112a68,68,0,1,1,68,68A68.07,68.07,0,0,1,44,112Z"/>',
  star: '<path d="M234.29,114.85l-45,38.83L203,211.75a16.4,16.4,0,0,1-24.5,17.82L128,198.49,77.47,229.57A16.4,16.4,0,0,1,53,211.75l13.76-58.07-45-38.83A16.46,16.46,0,0,1,31.08,86l59-4.76,22.76-55.08a16.36,16.36,0,0,1,30.27,0l22.75,55.08,59,4.76a16.46,16.46,0,0,1,9.37,28.86Z"/>',
  invite: '<path d="M256,136a12,12,0,0,1-12,12h-8v8a12,12,0,0,1-24,0v-8h-8a12,12,0,0,1,0-24h8v-8a12,12,0,0,1,24,0v8h8A12,12,0,0,1,256,136Zm-54.81,56.28a12,12,0,1,1-18.38,15.44C169.12,191.42,145,172,108,172c-28.89,0-55.46,12.68-74.81,35.72a12,12,0,0,1-18.38-15.44A124.08,124.08,0,0,1,63.5,156.53a72,72,0,1,1,89,0A124,124,0,0,1,201.19,192.28ZM108,148a48,48,0,1,0-48-48A48.05,48.05,0,0,0,108,148Z"/>',
};
const svg = (name) => `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${icon[name]}</svg>`;

const params = new URLSearchParams(location.search);
const device = document.getElementById('device');
const stack = document.getElementById('stack');
if (params.has('bare')) document.documentElement.classList.add('is-bare', 'use-inter');

const fresh = () => ({
  picks: ['ralphs', 'walmart', 'costco', 'wholefoods'],
  diets: new Set(),
  allDiets: false,
  foods: new Set(['Fruits & Veggies', 'Meat & Poultry', 'Dairy & Eggs', 'Bread & Bakery']),
  notify: false,
  wait: 'truth',
  query: '',
});
let state = fresh();
let frame = 0;

const store = (id) => STORES.find((s) => s.id === id);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const markIcon = (s, tick) => `<span class="mark-icon ${s.letters.length > 1 ? 'two' : ''}" style="--c:${s.color}" aria-hidden="true">${s.letters}${tick ? `<span class="tick">${svg('check')}</span>` : ''}</span>`;
const bar = (step) => `<div class="bar"><button type="button" class="round" data-go="back" aria-label="Back">${svg('back')}</button><div class="steps" role="img" aria-label="Step ${step} of 4">${[1, 2, 3, 4].map((n) => `<i class="${n <= step ? 'on' : ''}"></i>`).join('')}</div><span></span></div>`;

/* ---------- screens ---------- */
const screens = {
  stores: {
    tone: 'light',
    html: () => `
      ${bar(2)}
      <div class="scroll">
        <h1 class="title" tabindex="-1">Where do you usually shop?</h1>
        <p class="sub">Pick all that apply. We’ll compare carts across each one.</p>
        <label class="search">${svg('search')}<input type="search" placeholder="Search stores" aria-label="Search stores" autocomplete="off"></label>
        <section class="picks" aria-live="polite"></section>
        <section class="more"></section>
      </div>
      <div class="dock"><button type="button" class="cta" data-go="food"></button></div>`,
    ready(root) {
      const draw = (justPicked) => {
        const q = state.query.trim().toLowerCase();
        const rest = STORES.filter((s) => !state.picks.includes(s.id) && s.name.toLowerCase().replace('’', "'").includes(q.replace('’', "'")));
        const button = (s, on) => `<button type="button" class="mark ${s.id === justPicked ? 'is-new' : ''}" data-store="${s.id}" aria-pressed="${on}">${markIcon(s, on)}<span>${s.name.replace('&', '&amp;')}</span></button>`;
        root.querySelector('.picks').innerHTML = `
          <div class="head"><h2>Your stores</h2><span>${state.picks.length} picked</span></div>
          <div class="marks">${state.picks.map((id) => button(store(id), true)).join('') || '<p class="none">Tap a store below to add it here.</p>'}</div>`;
        root.querySelector('.more').innerHTML = `
          <div class="head"><h2>More options</h2></div>
          <div class="marks">${rest.map((s) => button(s, false)).join('') || `<p class="none">${q ? 'No other stores match that.' : 'That’s all of them.'}</p>`}</div>`;
        const go = root.querySelector('.cta');
        go.disabled = !state.picks.length;
        go.textContent = state.picks.length ? `Continue with ${plural(state.picks.length, 'store', 'stores')}` : 'Pick at least one store';
      };
      root.querySelector('input').addEventListener('input', (e) => { state.query = e.target.value; draw(); });
      root.addEventListener('click', (e) => {
        const hit = e.target.closest('[data-store]');
        if (!hit) return;
        const id = hit.dataset.store;
        state.picks = state.picks.includes(id) ? state.picks.filter((x) => x !== id) : [...state.picks, id];
        draw(id);
        root.querySelector(`[data-store="${id}"]`)?.focus({ preventScroll: true });
      });
      state.query = '';
      draw();
    },
  },

  food: {
    tone: 'light',
    html: () => `
      ${bar(3)}
      <div class="scroll">
        <h1 class="title" tabindex="-1">What’s on your list?</h1>
        <p class="sub">We’ll prioritize deals on the things you actually buy.</p>
        <section class="block">
          <div class="head"><h2>Dietary needs</h2><span>Optional</span></div>
          <div class="chips">${DIETS.map((d, i) => `<button type="button" class="chip" data-diet="${d}" aria-pressed="${state.diets.has(d)}"${i < DIETS_SHOWN || state.allDiets ? '' : ' hidden'}>${d}</button>`).join('')}${state.allDiets ? '' : `<button type="button" class="chip chip-more" data-more-diets aria-label="Show ${DIETS.length - DIETS_SHOWN} more dietary needs">+${DIETS.length - DIETS_SHOWN}</button>`}</div>
        </section>
        <section class="block">
          <div class="head"><h2>What you usually buy</h2></div>
          <div class="tiles">${FOODS.map(([name, art]) => `<button type="button" class="tile" data-food="${name.replace('&', '&amp;')}" aria-pressed="${state.foods.has(name)}"><img src="art/${art}.webp" alt=""><span>${name.replace('&', '&amp;')}</span></button>`).join('')}</div>
        </section>
        <p class="fine">You can change these anytime in Settings.</p>
      </div>
      <div class="dock"><button type="button" class="cta" data-go="wait"></button></div>`,
    ready(root) {
      const sync = () => {
        root.querySelectorAll('[data-food]').forEach((b) => {
          const on = state.foods.has(b.dataset.food);
          b.setAttribute('aria-pressed', on);
          b.querySelector('.tick')?.remove();
          if (on) b.insertAdjacentHTML('beforeend', `<span class="tick">${svg('check')}</span>`);
        });
        root.querySelectorAll('[data-diet]').forEach((b) => b.setAttribute('aria-pressed', state.diets.has(b.dataset.diet)));
        const go = root.querySelector('.cta');
        go.disabled = !state.foods.size;
        go.textContent = state.foods.size ? `Continue with ${plural(state.foods.size, 'category', 'categories')}` : 'Pick at least one category';
      };
      root.addEventListener('click', (e) => {
        const food = e.target.closest('[data-food]');
        const diet = e.target.closest('[data-diet]');
        const flip = (set, v) => (set.has(v) ? set.delete(v) : set.add(v));
        const more = e.target.closest('[data-more-diets]');
        if (more) {
          state.allDiets = true;
          const rest = root.querySelectorAll('.chip[hidden]');
          rest.forEach((b) => { b.hidden = false; });
          more.remove();
          rest[0].focus({ preventScroll: true });
        }
        if (food) flip(state.foods, food.dataset.food);
        if (diet) flip(state.diets, diet.dataset.diet);
        if (food || diet) sync();
      });
      sync();
    },
  },

  wait: {
    tone: 'dark',
    panel: 'dark',
    className: 'wait',
    html: () => `
      <div class="wait-body">
        <h1 class="title" tabindex="-1">Hi Jamie,<br>building your Prox.</h1>
        <p class="sub">A one-time setup, tailored to you. We’re scanning real prices at the stores you picked. Future visits load instantly.</p>
        <div class="pct" role="progressbar" aria-label="Setup" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
          <div class="pct-num"><span data-pct>0</span><small>%</small></div>
        </div>
        <div class="parts" aria-hidden="true">${state.picks.map(() => '<i></i>').join('')}</div>
        <p class="counts"><span><b data-prices>0</b> prices scanned</span><span><b data-items>0</b> items tagged</span></p>
        <ul class="rows" aria-label="Your ${plural(state.picks.length, 'store', 'stores')}">${state.picks.map((id) => {
          const s = store(id);
          return `<li class="row" data-state="next">${markIcon(s)}<span class="row-name">${s.name.replace('&', '&amp;')}</span><span class="row-state"></span><span class="dot" aria-hidden="true"></span></li>`;
        }).join('')}</ul>
      </div>
      <div class="sheet"></div>`,
    ready(root) {
      const rows = [...root.querySelectorAll('.row')];
      const parts = [...root.querySelectorAll('.parts i')];
      root.querySelector('.parts').style.gridTemplateColumns = `repeat(${rows.length}, 1fr)`;
      const label = { done: 'Done', now: 'Checking', next: 'Next' };
      const paint = (p) => {
        const share = 1 / rows.length;
        const pct = Math.floor(p * 100 + 1e-9); // 100 only when every store is done
        root.querySelector('[data-pct]').textContent = pct;
        root.querySelector('[data-prices]').textContent = Math.round(p * PRICES).toLocaleString('en-US');
        root.querySelector('[data-items]').textContent = Math.round(p * ITEMS).toLocaleString('en-US');
        root.querySelector('.pct').setAttribute('aria-valuenow', pct);
        rows.forEach((row, i) => {
          const part = Math.max(0, Math.min(1, (p - i * share) / share));
          const s = part >= .999 ? 'done' : part > 0 ? 'now' : 'next';
          parts[i].style.setProperty('--p', part);
          row.style.setProperty('--p', part);
          if (row.dataset.state !== s || !row.querySelector('.row-state').textContent) {
            row.dataset.state = s;
            row.querySelector('.row-state').textContent = label[s];
            row.querySelector('.dot').innerHTML = s === 'done' ? svg('check') : '';
          }
        });
        if (p >= 1) finish();
      };
      const sheet = root.querySelector('.sheet');
      const finish = () => {
        if (sheet.dataset.done) return;
        sheet.dataset.done = '1';
        sheet.innerHTML = '<button type="button" class="cta on-dark" data-go="deals">See your first deals</button>';
      };
      askToNotify(sheet);
      const held = params.get('at');
      if (held !== null) { paint(Math.min(100, Number(held) || 0) / 100); return; }
      paint(0);
      const start = performance.now();
      const step = (now) => {
        // The first frame can carry a time from just before start.
        const t = Math.min(1, Math.max(0, now - start) / WAIT_MS);
        paint(t);
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    },
  },

  line: {
    tone: 'light',
    panel: 'dark',
    className: 'line',
    html: () => `
      <div class="wait-body">
        <span class="early">${svg('star')}Early access</span>
        <h1 class="title" tabindex="-1">You’re in line, Jamie.</h1>
        <p class="sub">We’re rolling out live pricing area by area. You’re early for ZIP 90012, so hold tight while we open your spot.</p>
        <div class="ticket">
          <div class="ticket-top">
            <p class="ticket-label">Your place in line</p>
            <p class="ticket-num" data-place>107</p>
            <p class="ticket-sub">shoppers ahead of you in ZIP 90012</p>
          </div>
          <div class="ticket-stub">
            <div class="track"><i></i></div>
            <p class="track-row"><span>Moving you up…</span><span>~2 min</span></p>
          </div>
        </div>
        <button type="button" class="invite">${svg('invite')}<span><b>Skip ahead 50 spots</b><span>Invite a friend and you both move up</span></span>${svg('next')}</button>
      </div>
      <div class="sheet"></div>`,
    ready(root) {
      askToNotify(root.querySelector('.sheet'));
      const invite = root.querySelector('.invite');
      invite.addEventListener('click', () => {
        if (invite.dataset.used) return;
        invite.dataset.used = '1';
        root.querySelector('[data-place]').textContent = '57';
        root.querySelector('.track i').style.setProperty('--w', '78%');
        invite.querySelector('b').textContent = 'You moved up 50 spots';
        invite.querySelector('span span').textContent = 'In the real app, this opens your invite link';
      });
    },
  },

  deals: {
    tone: 'light',
    className: 'deals',
    html: () => {
      const basket = (b) => `<button type="button" class="basket ${b.size}" style="--c:${b.color}" data-soon="${b.name}">
        <span class="save">Save ${b.save}</span>
        <span class="food" aria-hidden="true">${b.food.map(([art, w, x, y, r]) => `<img src="art/${art}.webp" alt="" style="width:${w}px;height:${w}px;${b.size === 'big' ? `right:${x}px` : `left:calc(50% + ${x}px)`};top:${y}px;transform:rotate(${r}deg)">`).join('')}</span>
        <b>${b.name}</b><small>${b.what}</small><small>${b.items} items</small></button>`;
      return `
      <div class="scroll">
        <div class="brand"><span><img src="../prox-logo.png" alt="">Prox</span><span class="live">12 live</span></div>
        <h1 class="title" tabindex="-1">Jamie, your deals are ready.</h1>
        <p class="sub">Start with a pre-loaded basket, or jump in and build your own.</p>
        <div class="baskets">
          ${basket({ size: 'big', color: '#d5eede', name: 'Weekly essentials', what: 'Milk, bread, eggs, produce', items: 14, save: '$12.40', food: [['broccoli', 98, 14, 14, 8], ['bread', 92, 138, 26, -8], ['milk', 100, 74, 18, 4], ['tomato', 64, 62, 80, 0], ['egg', 48, 14, 88, 10]] })}
          ${basket({ size: 'half', color: '#ffe3ac', name: 'BBQ weekend', what: 'Burgers, buns, sides, drinks', items: 18, save: '$21.80', food: [['corn', 66, 8, 32, 14], ['burger', 78, -56, 45, -4]] })}
          ${basket({ size: 'half', color: '#e2dcfb', name: 'Healthy reset', what: 'Greens, lean protein, grains', items: 12, save: '$9.25', food: [['avocado', 62, 12, 30, 12], ['salad', 76, -52, 47, -3]] })}
        </div>
        <button type="button" class="browse" data-soon="All 12 deals"><span>Or browse all 12 deals near you</span>${svg('next')}</button>
      </div>
      <div class="dock"><button type="button" class="cta" data-soon="Shopping">Start shopping</button></div>`;
    },
    ready(root) {
      let timer = 0;
      root.addEventListener('click', (e) => {
        if (!e.target.closest('[data-soon]')) return;
        clearTimeout(timer);
        root.querySelector('.toast')?.remove();
        root.insertAdjacentHTML('beforeend', '<p class="toast" role="status">This is where the prototype ends. <a href="../../prox.html">Back to the case study</a></p>');
        timer = setTimeout(() => root.querySelector('.toast')?.remove(), 6000);
      });
    },
  },
};

/* The same question sits at the bottom of both waits. */
function askToNotify(sheet) {
  const draw = () => {
    sheet.classList.toggle('is-set', state.notify);
    sheet.innerHTML = state.notify
      ? `<div class="ask" role="status"><img src="art/bell.webp" alt=""><div><h2>You can close Prox now</h2><p>We’ll push the moment your first deals are ready.</p></div></div>`
      : `<div class="ask"><img src="art/bell.webp" alt=""><div><h2>Get pinged when your deals are ready?</h2><p>So you don’t have to stick around. One push, no spam.</p></div></div><button type="button" class="cta on-dark" data-allow>Allow</button>`;
  };
  sheet.addEventListener('click', (e) => {
    if (!e.target.closest('[data-allow]')) return;
    state.notify = true;
    draw();
  });
  draw();
}

/* ---------- moving between screens ---------- */
const order = ['stores', 'food', 'wait', 'deals'];
let current = '';

function show(name, move) {
  if (name === 'wait' && state.wait === 'line') name = 'line';
  const s = screens[name];
  if (!s) return;
  cancelAnimationFrame(frame);
  const old = [...stack.children];
  const el = document.createElement('section');
  el.className = `screen ${s.className || ''} ${move || ''}`;
  el.innerHTML = s.html();
  stack.append(el);
  s.ready(el);
  device.dataset.tone = s.tone;
  device.dataset.panel = s.panel || 'light';
  current = name;
  document.title = `${el.querySelector('h1').textContent} · Prox prototype`;
  const clear = () => old.forEach((o) => o.remove());
  if (move === 'is-in') old.forEach((o) => { o.className = o.className.replace(/ is-(in|back|up)/, '') + ' is-out'; });
  if (move) { el.addEventListener('animationend', (e) => { if (e.target === el) clear(); }); setTimeout(clear, 700); el.querySelector('h1').focus({ preventScroll: true }); } else clear();
  if (location.hash.slice(1) !== name) history.replaceState(null, '', `${location.pathname}${location.search}#${name}`);
}

stack.addEventListener('click', (e) => {
  const go = e.target.closest('[data-go]');
  if (!go || go.disabled) return;
  const to = go.dataset.go;
  if (to === 'back') {
    const i = order.indexOf(current);
    if (i < 1) location.href = '../../prox.html';
    else show(order[i - 1], 'is-back');
    return;
  }
  show(to, to === 'deals' ? 'is-up' : 'is-in');
});

document.querySelector('.bench-restart').addEventListener('click', () => {
  const wait = state.wait;
  state = { ...fresh(), wait };
  show('stores', 'is-back');
});
document.querySelector('.bench-switch').addEventListener('click', (e) => {
  const b = e.target.closest('[data-wait]');
  if (!b) return;
  state.wait = b.dataset.wait;
  document.querySelectorAll('.bench-switch [data-wait]').forEach((x) => x.setAttribute('aria-pressed', x === b));
  if (current === 'wait' || current === 'line') show('wait', '');
});

/* Shrink the phone on short windows so its buttons are always in view. */
function fit() {
  const framed = innerWidth > 480 && !params.has('bare');
  device.style.zoom = framed ? Math.max(.6, Math.min(1, (innerHeight - 142) / 874)) : '';
}
addEventListener('resize', fit);
fit();

const first = location.hash.slice(1);
if (first === 'line') { state.wait = 'line'; document.querySelectorAll('.bench-switch [data-wait]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.wait === 'line')); }
show(screens[first] ? first : 'stores', '');

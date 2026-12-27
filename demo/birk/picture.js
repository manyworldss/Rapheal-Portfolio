/* The moving pictures on the case study.

   birk.html lays this prototype over each screenshot, in a frame that opens
   ?picture=outliers and so on. This file opens that screen and plays a short
   story on it by pressing the real buttons. Every story ends where it started,
   which is also what the screenshot shows, so one can stand in for the other.

   The page says when to play and when it's night. The frame says where the
   numbered parts are, because they move when the screen changes. */
(() => {
  const name = new URLSearchParams(location.search).get('picture');
  const phone = narrow(); // the frame is as wide as the screenshot it covers: 1200, or 390 for a phone
  const EDGE = 14, PAD = 7; // space around a phone picture, and around a part that lights up

  /* For each picture:
       crop    on a phone, the first and last panel in it
       parts   what each number is about: the part that lights up (lit), what the
               number is level with (at), and the side of the panel it sits on
       story   what happens, and what a finger does instead on a phone */
  const PICTURES = {
    outliers: {
      crop: ['.case', '.case'],
      parts: [
        { lit: '.case .log', on: '.case', side: 'left' },
        { lit: '.suggest', at: '.suggest h3', on: '.case', side: 'left' },
        { lit: '.effect', at: '.fx.on dl > div', on: '.case', side: 'right' },
        { lit: '.case .acts, .case .settled', on: '.case', side: 'left' },
      ],
      async story() {
        await point('[data-fix="new"]'); await wait(1900);
        await point('.case .go'); await wait(1000); await press('.case .go'); await wait(3000);
        await press('.queue [data-open="name"]'); await wait(1300);
        await press('.settled .btn'); await wait(700);
      },
      async tap() {
        await press('.case .go'); await wait(2800);
        await press('.case .go'); await wait(2400);
        await startOver();
      },
    },
    close: {
      crop: ['.measures', '.closer'],
      parts: [
        { lit: '.measures li', on: '.measures', side: 'left', nudge: phone ? -1 : -9 },
        { lit: '.ready li.is-warn', on: '.closer', side: 'left' },
        { lit: '.stamps', at: '.stamps li', on: '.closer', side: 'right' },
      ],
      async story() {
        await press('.closer .go'); await wait(1700);
        await press('#review [data-act="close"]'); await wait(2600); quiet(); await wait(500);
        await press('[data-act="reopen"]'); await wait(700);
      },
      async tap() {
        await press('.closer .go'); await wait(900); await swipe('.review ol'); await wait(500);
        await press('#review [data-act="close"]'); await wait(2400); quiet(); await wait(500);
        await press('[data-act="reopen"]'); await wait(700);
      },
    },
    review: {
      crop: ['#review', '#review'],
      parts: [
        { lit: '.review li:nth-child(2) > div', at: '.review li:nth-child(2) b', on: '#review', side: 'left' },
        { lit: '.review li:nth-child(2) .moved', on: phone ? '#review' : '.review li:nth-child(2) .moved', side: 'left', nudge: phone ? 0 : -24 },
        { lit: '.review li:nth-child(2) .btn', on: '#review', side: 'right' },
      ],
      async story() {
        await press('.review [data-undo="date"]'); await wait(3000);
        await startOver();
      },
    },
    audit: {
      crop: ['.final', '.paper'],
      parts: [
        { lit: '.final', at: '.final h2', on: '.final', side: 'right' },
        { lit: '.paper .seal', on: '.paper', side: 'right' },
        { lit: '.paper table', at: '.paper tbody tr', on: '.paper', side: 'left', nudge: phone ? 3 : 0 },
      ],
      async story() {
        await choose('[data-audit="who"]', 'Northstar Aviation'); await wait(2400);
        await press('[data-paper="1"]'); await wait(2000); await press('[data-paper="0"]'); await wait(900);
        await choose('[data-audit="who"]', 'all'); await wait(700);
      },
      async tap() {
        await press('[data-paper="1"]'); await wait(2600);
        await press('[data-paper="0"]'); await wait(700);
      },
    },
  };
  const picture = PICTURES[name];
  if (!picture) return;

  // A picture never takes the keyboard, or the scroll, away from the page it's on.
  HTMLElement.prototype.focus = () => {};
  window.scrollTo = () => {};
  dialog.showModal = () => { dialog.open = true; };

  const root = document.documentElement, find = q => document.querySelector(q), box = q => find(q)?.getBoundingClientRect();
  root.classList.add('picture');
  const hand = document.createElement('div');
  hand.className = 'hand';
  hand.innerHTML = '<svg viewBox="0 0 20 28" width="24" height="34" aria-hidden="true"><path d="M2 1.6v19.2l4.6-4.3 3.2 7.6 3.5-1.5-3.2-7.4h6.3z"/></svg>';
  document.body.append(hand);

  /* ---- Opening the screen ---- */
  function openScreen() {
    sites = { CA: fresh(), FL: fresh() };
    Object.assign(S, { site: 'CA', page: 'month', big: false });
    Object.assign(S.audit, { period: 'year', who: 'all', chart: true, each: true, months: true, page: 0 });
    const m = me();
    Object.assign(m, { files: 'read', step: 2, at: 'name', peek: true });
    if (name !== 'outliers') {
      // The suggested fix every time but once: 480 pieces really was right.
      for (const c of cases()) m.fixes.set(c.key, c.key === 'qty' ? 'keep' : c.best);
      m.step = 3;
    }
    if (name === 'audit') { m.closed = true; S.page = 'audit'; }
    dialog.open = false;
    quiet();
    hand.className = 'hand';
    draw();
    root.classList.toggle('alone', name === 'review' && phone);
    if (name === 'review') ACTIONS.review();
    settle();
  }
  const quiet = () => toast.classList.remove('on');

  // On a phone the picture is the part of the page between two panels, so nothing in it is cut.
  const size = () => phone ? [390, Math.round(box(picture.crop[1]).bottom - box(picture.crop[0]).top) + 2 * EDGE] : [1200, 900];
  function settle() {
    if (phone && !dialog.open) root.scrollTop += Math.round(box(picture.crop[0]).top - EDGE);
    tell();
    setTimeout(tell, 320); // and again once anything that slid in has stopped
  }

  /* ---- Where the numbered parts are, in percent of the picture ---- */
  const percentOf = (v, all) => +(v / all * 100).toFixed(1);
  const parts = () => picture.parts.map(({ lit, at = lit, on, side, nudge = 0 }) => {
    const l = box(lit), a = box(at), panel = box(on), w = innerWidth, h = innerHeight;
    if (!l || !a || !panel || (dialog.open && !find(lit).closest('dialog'))) return null;
    return [percentOf(panel[side] + nudge, w), percentOf(a.top + a.height / 2, h), percentOf(l.left - PAD, w), percentOf(l.top - PAD, h), percentOf(l.right + PAD, w), percentOf(l.bottom + PAD, h)];
  });
  const tell = more => parent.postMessage({ picture: name, parts: parts(), ...more }, '*');

  /* ---- Time only passes while it's playing ---- */
  const STOP = Symbol('stop');
  let playing = false, wake = () => {}, run = 0;
  async function wait(ms, frame) {
    const mine = run;
    for (let t = 0, last; t < ms;) {
      if (!playing) { await new Promise(go => { wake = go; }); last = undefined; }
      const now = await new Promise(requestAnimationFrame);
      if (run !== mine) throw STOP;
      t += Math.min(50, now - (last ?? now)); last = now;
      frame?.(Math.min(1, t / ms));
    }
  }
  async function start() {
    run++; // stops the story that was playing
    wake();
    try {
      for (let rest = 1100; ; rest = 3400) {
        await wait(rest);
        await (phone && picture.tap || picture.story)();
        hand.classList.remove('on');
      }
    } catch (why) { if (why !== STOP) throw why; }
  }
  function reset() { openScreen(); tell({ show: true }); start(); }
  // For a story that can't walk back to the start: the page fades to the screenshot, which is the start.
  async function startOver() {
    hand.classList.remove('on');
    tell({ show: false }); await wait(420);
    openScreen(); await wait(120);
    tell({ show: true }); await wait(420);
  }

  /* ---- The hand: an arrow on a computer, a fingertip on a phone ---- */
  let x = 0, y = 0;
  const put = (nx, ny) => { x = nx; y = ny; hand.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; };
  const ease = u => u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2;
  async function point(q) {
    const r = box(q), tx = r.left + r.width / 2, ty = r.top + r.height * .55;
    if (!hand.classList.contains('on')) { if (phone) put(tx, ty); else put(Math.max(260, tx - 150), Math.min(860, ty + 130)); hand.classList.add('on'); await wait(300); }
    const fx = x, fy = y, far = Math.hypot(tx - fx, ty - fy), bend = Math.min(26, far * .06) / (far || 1);
    if (far > 1) await wait(phone ? 260 : Math.min(950, 460 + far * .5), u => { const e = ease(u), k = Math.sin(Math.PI * e) * bend; put(fx + (tx - fx) * e - (ty - fy) * k, fy + (ty - fy) * e + (tx - fx) * k); });
    document.querySelector('.hover')?.classList.remove('hover');
    find(q).classList.add('hover');
    find(q).dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));
    settle();
  }
  async function press(q, act = el => el.click()) {
    await point(q); await wait(180);
    hand.classList.add('down'); await wait(130);
    act(find(q)); settle();
    await wait(130); hand.classList.remove('down');
  }
  const choose = (q, value) => press(q, el => { el.value = value; el.dispatchEvent(new Event('change', { bubbles: true })); });
  async function swipe(q) {
    const el = find(q), r = box(q), end = el.scrollHeight - el.clientHeight, ty = r.bottom - 70;
    put(r.left + r.width / 2, ty);
    await wait(1100, u => { el.scrollTop = end * ease(u); put(x, ty - (r.height - 140) * ease(u)); });
  }

  /* ---- Talking with the page ---- */
  addEventListener('message', ({ source, data }) => {
    if (source !== parent || !data) return;
    if ('dark' in data) setDark(data.dark);
    if (data.reset) reset();
    if ('play' in data) { playing = data.play; if (playing) wake(); }
  });

  // The fonts come first, because the numbers have to land where the text will be.
  Promise.all([document.fonts.load('400 14px "Hanken Grotesk"'), document.fonts.load('400 12px "B612 Mono"')]).catch(() => {}).then(() => {
    openScreen();
    tell({ ready: true, size: size() });
    start();
  });
})();

/* The menu at the top of every page. The little console stands on the page
   you're on and hops along the ledges to whatever you point at. The switch on
   the right turns day into night, and the whole page with it. */
function startTopBar(bar) {
  const root = document.documentElement;
  const nav = bar.querySelector('nav');
  const links = [...nav.querySelectorAll('a')];
  const hero = nav.querySelector('.menu-hero');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const PIXEL = 2, HEIGHT = 10; // one pixel of the drawing on screen, and how high a hop goes

  const home = () => Math.max(0, links.findIndex(a => a.hasAttribute('aria-current')));
  const middle = i => links[i].offsetLeft + (links[i].offsetWidth - hero.offsetWidth) / 2;
  const snap = n => Math.round(n / PIXEL) * PIXEL;
  const place = (x, y) => { hero.style.transform = `translate(${Math.round(x)}px, ${y}px)`; };
  const look = way => { hero.dataset.look = way; };
  const remember = i => { try { sessionStorage.setItem('rs-ledge', i); } catch {} };
  const remembered = () => { try { return sessionStorage.getItem('rs-ledge'); } catch { return null; } };

  let at = home(), goal = at, moving = false, timer;

  // Standing on a ledge hides the thing that was on it.
  const stand = i => {
    at = i;
    links.forEach((a, n) => a.classList.toggle('is-under', n === i));
    place(middle(i), 0);
  };
  const land = () => {
    hero.classList.remove('is-up');
    hero.classList.add('is-down');
    setTimeout(() => hero.classList.remove('is-down'), 90);
  };
  const fly = (time, draw, done) => {
    moving = true;
    hero.classList.add('is-up');
    const start = performance.now();
    const step = now => {
      const t = Math.min(1, Math.max(0, (now - start) / time));
      draw(t);
      if (t < 1) return requestAnimationFrame(step);
      moving = false;
      land();
      done();
    };
    requestAnimationFrame(step);
  };
  // One ledge at a time, so it can change its mind on the way.
  const hop = () => {
    if (moving) return;
    if (at === goal) return look('');
    const next = at + Math.sign(goal - at), from = middle(at), to = middle(next);
    look(to > from ? 'right' : 'left');
    links[at].classList.remove('is-under');
    fly(Math.abs(goal - at) > 1 ? 130 : 190, t => {
      if (t > .5) links[next].classList.add('is-under');
      place(snap(from + (to - from) * t), -snap(HEIGHT * 4 * t * (1 - t)));
    }, () => { stand(next); hop(); });
  };
  const go = i => {
    goal = i;
    if (still.matches) { goal = home(); stand(goal); } else hop();
  };
  const jump = () => {
    if (moving || still.matches) return;
    fly(260, t => place(middle(at), -snap(HEIGHT * 4 * t * (1 - t))), hop);
  };

  // Any link to one of these pages calls it over, so the keys on the big console work too.
  const calls = el => { const a = el.closest && el.closest('a[href]'); return a ? links.findIndex(l => l.href === a.href) : -1; };
  const aim = i => {
    clearTimeout(timer);
    if (i >= 0) go(i);
    else timer = setTimeout(() => go(home()), 300);
  };
  document.addEventListener('pointerover', e => { if (e.pointerType !== 'touch') aim(calls(e.target)); });
  document.addEventListener('focusin', e => aim(calls(e.target)));
  root.addEventListener('pointerleave', () => aim(-1));

  // A new page: go and stand on it, and remember where, for the next one.
  const arrive = () => { remember(home()); go(home()); };
  new MutationObserver(arrive).observe(nav, { subtree: true, attributes: true, attributeFilter: ['aria-current'] });
  new ResizeObserver(() => { if (!moving) stand(at); }).observe(nav);

  // Day and night
  const light = bar.querySelector('.day-night');
  const show = () => {
    light.setAttribute('aria-checked', root.dataset.theme === 'dark');
    const tint = document.querySelector('meta[name="theme-color"]');
    if (tint) tint.content = getComputedStyle(root).getPropertyValue('--sky').trim();
  };
  light.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('rs-mode', root.dataset.theme); } catch {}
    show();
    jump();
  });
  show();
  light.hidden = false;

  // The Back button can bring this page back just as it was left, and the switch may have been pressed since.
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    arrive();
    try { root.dataset.theme = localStorage.getItem('rs-mode') === 'dark' ? 'dark' : 'light'; } catch {}
    show();
  });

  // The first page drops it in from above. After that it hops over from the last page.
  hero.hidden = false;
  const last = remembered();
  stand(last !== null && links[last] && !still.matches ? +last : at);
  if (last === null && !still.matches) {
    const start = -snap(bar.offsetHeight);
    place(middle(at), start);
    setTimeout(() => fly(320, t => place(middle(at), snap(start * (1 - t * t))), hop), 250);
    remember(home());
  } else setTimeout(arrive, 200);
}

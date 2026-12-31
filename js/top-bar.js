/* The menu at the top of every page. On a phone the Menu key pauses the page and
   opens a screen with every page on it. The moon is the switch for dark mode, which is
   how the site opens. */
function startTopBar(bar) {
  const root = document.documentElement;
  const pages = [...bar.querySelectorAll('nav a')];

  // The pause screen
  const pause = document.createElement('dialog');
  pause.className = 'pause';
  pause.setAttribute('aria-label', 'Menu');
  pause.innerHTML = `<div class="menu-bar"><span class="menu-title">Paused</span><button type="button" class="menu-key">Close</button></div>
<div class="lcd-screen"><canvas class="pixels" aria-hidden="true"></canvas><nav aria-label="Pages"></nav><button type="button" class="pause-mode" role="switch">Dark mode<i></i></button></div>
<nav class="pause-keys" aria-label="Elsewhere"></nav>`;
  const [list, keys] = pause.querySelectorAll('nav'), screen = light.pixels(pause.querySelector('.pixels'));
  // Its links press the ones in the bar. On the home page that only changes the view.
  // On a case study the next page has to load, and this screen stays up until it's there.
  const copy = (page) => {
    const a = page.cloneNode(true);
    a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const stays = !page.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      if (!stays) return;
      pause.close();
      document.querySelector('main h1')?.focus({ preventScroll: true }); // closing gives it to the Menu key, but you're on a new page
    });
    return a;
  };
  const open = () => {
    list.replaceChildren(...pages.map(copy));
    list.querySelector('[aria-current]')?.setAttribute('autofocus', '');
    keys.replaceChildren(...[...document.querySelectorAll('.site-footer nav a')].map((a) => a.cloneNode(true)));
    keys.lastChild.textContent = 'My resume'; // on a pause screen, "Resume" alone would mean "carry on"
    pause.showModal();
    hold(true);
    screen.wave(screen.width(), 0, [...pause.querySelector('.lcd-screen').children].slice(1)); // from the key that opened it
  };
  // It really pauses. Films stop here, and the game and the Birk pictures listen for `pausechange`.
  let films = [];
  const hold = (on) => {
    root.toggleAttribute('data-paused', on);
    if (on) films = [...document.querySelectorAll('video')].filter((film) => !film.paused);
    films.forEach((film) => { if (on) film.pause(); else film.play().catch(() => {}); });
    document.dispatchEvent(new Event('pausechange'));
    tint();
  };
  if (pause.showModal) {
    pause.firstChild.prepend(copy(pages[0]));
    document.body.append(pause);
    bar.querySelector('.menu-key').addEventListener('click', open);
    pause.querySelector('.menu-key').addEventListener('click', () => pause.close());
    pause.addEventListener('close', () => hold(false));
    addEventListener('popstate', () => pause.close());
    matchMedia('(max-width:700px)').addEventListener('change', () => pause.close()); // the Menu key is only on phones
  } else bar.classList.add('has-no-pause');

  // Day and night. There's a switch in the bar and one on the pause screen.
  const switches = [bar, pause].map((place) => place.querySelector('[role="switch"]'));
  // The strip a phone's browser draws above the page matches what's under it.
  const tint = () => {
    const strip = document.querySelector('meta[name="theme-color"]');
    if (strip) strip.content = getComputedStyle(root).getPropertyValue('--strip').trim();
  };
  const show = () => {
    switches.forEach((one) => one.setAttribute('aria-checked', root.dataset.theme === 'dark'));
    tint();
  };
  switches.forEach((one) => one.addEventListener('click', () => light.flip(one)));
  new MutationObserver(show).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  show();

  // One light for the whole menu. It slides to the page you're on, also when that page is another file,
  // and the end that leads gets there first.
  const lamp = bar.querySelector('.menu-light');
  let lit = null;
  const shine = (page, slide) => {
    const word = page?.querySelector('.menu-word');
    if (!word?.offsetWidth) return;
    const from = word.offsetLeft + word.offsetWidth / 2 - 11, right = lit !== null && from > lit;
    if (from === lit) return;
    lamp.style.transition = slide ? `--from .${right ? 52 : 3}s var(--ease-out),--to .${right ? 3 : 52}s var(--ease-out)` : 'none';
    lamp.style.setProperty('--from', `${from}px`);
    lamp.style.setProperty('--to', `${from + 22}px`);
    lamp.style.top = `${word.offsetTop + word.offsetHeight}px`;
    bar.classList.add('has-light');
    lit = from;
  };
  const current = () => pages.find((page) => page.hasAttribute('aria-current'));
  // When the page before this one was another file, the light starts out there, and slides once this page shows.
  const LAST = 'rs-light';
  let waits = false;
  const slide = () => { waits = false; shine(current(), true); };
  try {
    shine(pages[sessionStorage.getItem(LAST)]);
    sessionStorage.removeItem(LAST);
    addEventListener('pagehide', () => { try { sessionStorage.setItem(LAST, pages.indexOf(current())); } catch {} });
  } catch {}
  if (lit !== null) {
    waits = true;
    if ('onpagereveal' in window) addEventListener('pagereveal', (e) => { if (e.viewTransition) e.viewTransition.ready.then(slide, slide); else requestAnimationFrame(slide); }, { once: true });
    else requestAnimationFrame(() => requestAnimationFrame(slide));
  }
  new ResizeObserver(() => { if (!waits) shine(current()); }).observe(bar.querySelector('nav'));

  // On a phone, the page's name moves up into the bar once its heading has scrolled away.
  const title = bar.querySelector('.menu-title');
  const gone = new IntersectionObserver(([entry]) => {
    bar.classList.toggle('is-past', !entry.isIntersecting && entry.boundingClientRect.top < 72);
  }, { rootMargin: '-72px 0px 0px' });
  const arrive = () => {
    const here = current(), heading = document.querySelector('main h1');
    if (!waits) shine(here, lit !== null);
    gone.disconnect();
    bar.classList.remove('is-past');
    title.textContent = '';
    if (!heading || !here || here === pages[0]) return;
    title.textContent = here.getAttribute('aria-current') === 'page' ? here.textContent : heading.textContent;
    gone.observe(heading);
  };
  new MutationObserver(arrive).observe(bar, { subtree: true, attributes: true, attributeFilter: ['aria-current'] });
  arrive();

  // The Back button can bring this page back just as it was left, and the switch may have been pressed since.
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    if (pause.open) pause.close();
    try { root.dataset.theme = localStorage.getItem('rs-mode') === 'light' ? 'light' : 'dark'; } catch {}
  });
}

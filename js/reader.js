/* On a phone, a case study is played on the console: one chapter is on the screen at a time. A goes
   on, B goes back, and the lights next to them are the chapters. Nothing is taken off the page. On a
   wider screen, or without this file, the chapters just follow each other. */
(() => {
  const root = document.documentElement, bar = document.querySelector('.site-header');
  const keys = document.querySelector('.reader-keys'), phone = matchMedia(keys.dataset.when);
  const article = document.querySelector('.project-article'), nextProject = article.querySelector('.next-project');
  const all = (names) => [...article.querySelectorAll(names)];
  const glide = () => (light.calm.matches ? 'instant' : 'smooth');

  /* ---- Screens in a row, one at a time ---- */
  const rows = all('.row-keys').map((buttons) => {
    const row = buttons.nextElementSibling, [before, after] = buttons.querySelectorAll('button'), marks = [...buttons.querySelectorAll('i')];
    const here = () => Math.round(row.scrollLeft / (row.clientWidth || 1));
    const go = (to) => { if (row.children[to]) row.scrollTo({ left: to * row.clientWidth, behavior: glide() }); };
    const draw = () => {
      marks.forEach((mark, i) => mark.classList.toggle('is-on', i === here()));
      before.setAttribute('aria-disabled', here() === 0);
      after.setAttribute('aria-disabled', here() === marks.length - 1);
    };
    before.addEventListener('click', () => go(here() - 1));
    after.addEventListener('click', () => go(here() + 1));
    row.addEventListener('scroll', () => { draw(); redraw(); }, { passive: true });
    draw();
    return { buttons, row, here, go, last: marks.length - 1 };
  });

  /* ---- Chapters ----
     The title, its picture and the facts come first. The way to the next case study is under the last chapter. */
  const chapters = [all('.project-article>:is(.article-top,.article-hero,.phone-lineup,.article-meta)'), ...all('.article-chapters>section').map((chapter) => [chapter])];
  chapters[chapters.length - 1].push(...all('.project-article>:is(.article-stack,.article-next)'));
  const headings = chapters.map(([first]) => first.querySelector('h1,h2'));
  headings.forEach((heading) => { heading.tabIndex = -1; });
  const nameOf = (n) => (n ? headings[n].textContent : 'The start');

  const [backKey, onKey] = keys.querySelectorAll('.round-keys button'), lights = keys.querySelector('.reader-lights'), words = keys.querySelector('.reader-at span');
  const glass = light.pixels(document.querySelector('.reader-glass .pixels'));
  let at = 0, held = null; // held: the light under someone's finger

  /* What A does now. It shows whatever isn't all on the screen yet: the rest of this part, the next screen in a
     row, then what's under it. When there's nothing left, it goes to the next chapter. */
  const parts = '.article-top,.article-hero,.phone-lineup,.article-meta,.chapter-text,.voice,.row-keys,.phones,.change,.decisions>div,.results,.gallery-intro,.screen-figure,.article-stack,.next-project';
  const step = () => {
    const top = bar.getBoundingClientRect().bottom + 4, bottom = keys.getBoundingClientRect().top - 4;
    const found = chapters[at].flatMap((part) => (part.matches(parts) ? [part] : [...part.querySelectorAll(parts)]));
    for (const part of found) {
      const row = rows.find((one) => one.buttons === part);
      if (!row && rows.some((one) => one.row.contains(part))) continue; // it goes with its row
      const box = part.getBoundingClientRect();
      const end = row ? Math.max(...[...row.row.children[row.here()].children].map((one) => one.getBoundingClientRect().bottom)) : box.bottom;
      // From the top of it, or a page further when it's taller than the screen
      if (end > bottom + 2) return { by: box.top > top + 40 ? box.top - top - (row ? 0 : 14) : bottom - top - 40 };
      if (row && row.here() < row.last && end > top + 80) return { by: Math.min(0, box.top - top), row };
    }
    return null;
  };

  const say = (n, next) => { words.textContent = next ? `Next: ${next}` : n ? nameOf(n) : 'Press A to read on'; };
  const draw = () => {
    if (!root.classList.contains('is-reader')) { // only keep up with where someone is, in case the phone is turned upright
      at = Math.max(0, headings.filter((heading) => heading.getBoundingClientRect().top < innerHeight / 2).length - 1);
      return;
    }
    const now = held ?? at, more = step(), room = root.scrollHeight - innerHeight;
    const next = at < chapters.length - 1 ? nameOf(at + 1) : nextProject.querySelector('strong').textContent;
    if (held === null) say(at, !more && next); else say(held);
    keys.classList.toggle('has-more', !!more && held === null);
    [...lights.children].forEach((one, i) => one.style.setProperty('--done', i < now ? 1 : i > now ? 0 : held !== null || room < 4 ? 1 : Math.max(0.12, Math.min(1, scrollY / room))));
    lights.setAttribute('aria-valuenow', now + 1);
    lights.setAttribute('aria-valuetext', nameOf(now));
    backKey.setAttribute('aria-label', at ? `Back to ${nameOf(at - 1)}` : 'Back to the case studies');
    onKey.setAttribute('aria-label', more ? 'Read on' : at < chapters.length - 1 ? `Next chapter: ${next}` : `Next case study: ${next}`);
  };
  let waiting = false;
  function redraw() {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => { waiting = false; draw(); });
  }

  /* `from` is where the light comes from: [across, down] as a part of the screen. */
  const show = (to, from, focus = true) => {
    if (!chapters[to]) return;
    at = to;
    root.dataset.chapter = to;
    chapters.forEach((chapter, i) => chapter.forEach((part) => part.classList.toggle('is-here', i === to)));
    all('video').forEach((film) => { if (!film.offsetParent) film.pause(); });
    if (!from) { draw(); return; }
    history.replaceState({ ...history.state, chapter: to }, '');
    scrollTo({ top: 0, behavior: 'instant' });
    rows.forEach(({ row }) => { row.scrollLeft = 0; });
    draw();
    if (focus) headings[to].focus({ preventScroll: true });
    glass.wave(glass.width() * from[0], glass.height() * from[1], chapters[to]);
  };

  const goOn = () => {
    const more = step();
    if (more) {
      more.row?.go(more.row.here() + 1);
      if (more.by) scrollBy({ top: more.by, behavior: glide() });
    } else if (at < chapters.length - 1) show(at + 1, [1, 1]);
    else nextProject.click();
  };
  const goBack = () => {
    if (at) { show(at - 1, [0, 1]); return; }
    // To the page it was opened from, just as it was left
    const from = document.referrer && new URL(document.referrer);
    if (from && from.origin === location.origin && /\/(index\.html)?$/.test(from.pathname) && history.length > 1) history.back();
    else location.href = 'index.html#work';
  };
  onKey.addEventListener('click', goOn);
  backKey.addEventListener('click', goBack);

  // Run a finger along the lights to go to any chapter.
  const under = (e) => {
    const box = lights.getBoundingClientRect();
    return Math.max(0, Math.min(chapters.length - 1, Math.floor((e.clientX - box.left) / box.width * chapters.length)));
  };
  lights.addEventListener('pointerdown', (e) => { lights.setPointerCapture(e.pointerId); held = under(e); draw(); });
  lights.addEventListener('pointermove', (e) => { if (held !== null && held !== under(e)) { held = under(e); draw(); } });
  lights.addEventListener('pointerup', () => {
    if (held === null) return;
    const to = held;
    held = null;
    if (to === at) draw(); else show(to, [(to + 0.5) / chapters.length * 0.6, 1]);
  });
  lights.addEventListener('pointercancel', () => { held = null; draw(); });
  lights.addEventListener('keydown', (e) => {
    const to = { ArrowRight: at + 1, ArrowUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1, Home: 0, End: chapters.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    show(to, [0.3, 1], false);
  });

  // A swipe turns to the chapter after this one or before it, except where a row is what moves.
  let down = null;
  article.addEventListener('pointerdown', (e) => { down = e.pointerType === 'mouse' || e.target.closest('.row-keys+*,.film-bar') ? null : e; });
  article.addEventListener('pointerup', (e) => {
    if (!down || !root.classList.contains('is-reader')) return;
    const x = e.clientX - down.clientX, y = e.clientY - down.clientY;
    if (Math.abs(x) < 50 || Math.abs(x) < Math.abs(y) * 2 || e.timeStamp - down.timeStamp > 800) return;
    show(at + (x < 0 ? 1 : -1), [x < 0 ? 1 : 0, 0.5]);
  });

  addEventListener('scroll', redraw, { passive: true });
  addEventListener('resize', redraw);
  new ResizeObserver(redraw).observe(article);

  // Turned on its side, the phone shows the whole page, at the same chapter.
  phone.addEventListener('change', () => {
    if (!phone.matches) {
      root.classList.remove('is-reader');
      if (at) headings[at].scrollIntoView({ behavior: 'instant' });
      return;
    }
    root.classList.add('is-reader');
    show(at, [0, 0], false);
  });
  // The chapter it was left at, or the one in the address
  const linked = chapters.findIndex(([part]) => part.id && `#${part.id}` === location.hash);
  if (phone.matches) show(chapters[history.state?.chapter] ? history.state.chapter : Math.max(0, linked));
})();

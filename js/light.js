/* The console's light. Volt is the only thing on the site that glows, so when something moves,
   it's this light moving:
   1. The pixels of a screen light up under the pointer, and in a wave when something loads.
   2. From page to page, the console goes to its new place, and a case study takes its picture along.
   3. The edge of the console catches the light near the pointer.
   All of it is extra. With motion turned down, or in a browser that can't do one of these, the page
   just changes. */
const light = (() => {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion:reduce)');

  /* ---- 1. Pixels ----
     The canvas has one dot for every pixel of the screen, and CSS makes it as large as the screen
     (`.pixels` in tokens/console.css). It only draws while something is lit. `around` is what the
     pointer moves over, when that's more than the screen. */
  const CELL = 8;
  function pixels(canvas, around = canvas.parentElement) {
    const screen = canvas.parentElement, ctx = canvas.getContext('2d');
    let cols = 0, rows = 0, heat, picture, waves = [], frame = 0, last = 0, was = null;

    const ink = () => {
      if (!picture) return;
      const [r, g, b] = getComputedStyle(canvas).color.match(/\d+/g);
      for (let i = 0; i < picture.data.length; i += 4) { picture.data[i] = r; picture.data[i + 1] = g; picture.data[i + 2] = b; }
    };
    const fit = () => {
      const w = Math.ceil(screen.clientWidth / CELL), h = Math.ceil(screen.clientHeight / CELL);
      if (!w || !h || (w === cols && h === rows)) return;
      canvas.width = cols = w; canvas.height = rows = h;
      canvas.style.width = `${w * CELL}px`; canvas.style.height = `${h * CELL}px`;
      heat = new Float32Array(w * h);
      picture = ctx.createImageData(w, h);
      ink();
    };
    const draw = (now) => {
      const fade = Math.exp(-Math.min(60, now - last) / 190);
      last = now;
      waves = waves.filter((wave) => now - wave.at < wave.lasts + 120);
      let lit = waves.length > 0;
      for (let y = 0, i = 0; y < rows; y++) for (let x = 0; x < cols; x++, i++) {
        let h = heat[i] * fade;
        for (const wave of waves) {
          const behind = wave.far * (now - wave.at) / wave.lasts - Math.hypot(x - wave.x, y - wave.y);
          if (behind > 0 && behind < wave.deep) h = Math.max(h, wave.power * (1 - behind / wave.deep) * (0.3 + 0.7 * Math.random()));
        }
        heat[i] = h;
        picture.data[i * 4 + 3] = h * 255;
        if (h > 0.015) lit = true;
      }
      ctx.putImageData(picture, 0, 0);
      frame = lit ? requestAnimationFrame(draw) : 0;
    };
    const wake = () => { if (!frame && cols) { last = performance.now(); frame = requestAnimationFrame(draw); } };

    /* From a point on the screen, in pixels of the page. What's in `shown` appears as the wave gets to it. */
    const wave = (x, y, shown = [], after = 0) => {
      if (calm.matches) return;
      fit();
      const far = Math.hypot(screen.clientWidth, screen.clientHeight), lasts = Math.min(620, 340 + far * 0.22);
      const go = () => { waves.push({ x: x / CELL, y: y / CELL, far: far / CELL, lasts, deep: Math.min(16, 5 + rows / 6), power: 0.95, at: performance.now() }); wake(); };
      if (after) setTimeout(go, after); else go();
      const at = screen.getBoundingClientRect();
      shown.forEach((part) => {
        const box = part.getBoundingClientRect();
        // The size of the circle is what moves (`--shown` in tokens/console.css). A clip-path that moves by itself
        // blinks when the change from one page to the next ends.
        part.getAnimations().forEach((one) => { if (one.id === 'shown') { one.onfinish = null; one.cancel(); } });
        part.style.clipPath = `circle(var(--shown) at ${x + at.left + screen.clientLeft - box.left}px ${y + at.top + screen.clientTop - box.top}px)`;
        const shows = part.animate({ '--shown': ['0px', `${far}px`] }, { id: 'shown', duration: lasts, delay: after, fill: 'backwards' });
        shows.onfinish = () => { part.style.clipPath = ''; };
      });
    };

    // A trail under the pointer, and a small ring where a finger comes down. It never runs under something you
    // can press, because light that's still fading there looks like a second choice.
    const trail = (e) => {
      if (calm.matches || e.pointerType === 'touch') return;
      if (e.target.closest?.('a,button')) { was = null; return; }
      const at = screen.getBoundingClientRect(), x = (e.clientX - at.left - screen.clientLeft) / CELL, y = (e.clientY - at.top - screen.clientTop) / CELL;
      if (x < -3 || y < -3 || x > cols + 3 || y > rows + 3) { was = null; return; }
      const steps = was ? Math.min(40, Math.ceil(Math.hypot(x - was[0], y - was[1]))) || 1 : 1;
      for (let s = 1; s <= steps; s++) {
        const cx = was ? was[0] + (x - was[0]) * s / steps : x, cy = was ? was[1] + (y - was[1]) * s / steps : y;
        for (let j = Math.floor(cy - 3); j <= cy + 3; j++) for (let i = Math.floor(cx - 3); i <= cx + 3; i++) {
          const near = 1 - Math.hypot(i + 0.5 - cx, j + 0.5 - cy) / 3;
          if (near > 0 && i >= 0 && j >= 0 && i < cols && j < rows) heat[j * cols + i] = Math.max(heat[j * cols + i], near * 0.5);
        }
      }
      was = [x, y];
      wake();
    };
    const ring = (e) => {
      if (calm.matches || e.pointerType !== 'touch') return;
      const at = screen.getBoundingClientRect();
      waves.push({ x: (e.clientX - at.left - screen.clientLeft) / CELL, y: (e.clientY - at.top - screen.clientTop) / CELL, far: 22, lasts: 620, deep: 5, power: 0.45, at: performance.now() });
      wake();
    };
    const leave = () => { was = null; };
    const listen = [['pointermove', trail], ['pointerdown', ring], ['pointerleave', leave]];
    listen.forEach(([name, does]) => around.addEventListener(name, does, { passive: true }));

    fit();
    const sizes = new ResizeObserver(fit), theme = new MutationObserver(ink);
    sizes.observe(screen);
    theme.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return {
      wave,
      width: () => screen.clientWidth,
      height: () => screen.clientHeight,
      stop() {
        cancelAnimationFrame(frame); sizes.disconnect(); theme.disconnect();
        listen.forEach(([name, does]) => around.removeEventListener(name, does));
      },
    };
  }

  /* ---- 2. From page to page ----
     `change` is what changes the page. `kind` says what sort of change it is, and how each one looks
     is in tokens/console.css. `moves` is what goes from one place to another on the way: a name for
     it, what it is now, and how to find what it becomes. */
  let turning = null;
  const during = (kind, moving) => {
    turning = moving;
    root.dataset.turn = kind;
    moving.ready.catch(() => {}); // skipped, because another one started or nobody is looking
    const over = () => { if (turning === moving) { turning = null; delete root.dataset.turn; } };
    moving.finished.then(over, over);
    return moving;
  };
  let given = [];
  const name = (el, as) => { if (el) { el.style.viewTransitionName = as; given.push(el); } };
  const unname = () => { given.forEach((el) => { el.style.viewTransitionName = ''; }); given = []; };
  const turn = (kind, change, moves = {}) => {
    if (!document.startViewTransition || calm.matches || document.hidden) { change(); return null; }
    root.dataset.turn = kind; // before the page is looked at
    unname();
    for (const as in moves) name(moves[as][0], as);
    const moving = during(kind, document.startViewTransition(() => {
      unname();
      change();
      for (const as in moves) name(moves[as][1](), as);
    }));
    const over = () => { if (!turning) unname(); };
    moving.finished.then(over, over);
    return moving;
  };

  // Day and night. The new color spreads over the page from the switch that was pressed.
  const flip = (from) => {
    const box = from.getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height / 2;
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    turn('day', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('rs-mode', root.dataset.theme); } catch {}
    })?.ready.then(() => root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
      { duration: 620, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
    ), () => {});
  };

  // Between two files. A project's picture and name go along, wherever they stand on the two pages, and
  // so does the console. (On a phone that's the whole screen, and tokens/phone.css has its parts.)
  const projectOf = (url) => url && /([\w-]+)\.html$/.exec(new URL(url).pathname)?.[1];
  const inView = (el) => { const box = el?.getBoundingClientRect(); return box && box.width && box.bottom > 60 && box.top < innerHeight - 20; };
  const partsOf = (id) => {
    const links = [...document.querySelectorAll(`a[href="${id}.html"]:not(.cart)`)].filter((a) => a.querySelector('img') && inView(a));
    const link = links.find((a) => a === pressed) || links[0];
    if (link) return link.matches('.dock-art') ? [link, document.querySelector('.dock-copy h2')] : [link.querySelector('img'), link.querySelector('strong,h2')];
    return [[...document.querySelectorAll('.phone-lineup .stage,.film-frame,.article-hero img')].find(inView), document.querySelector('.project-article h1')];
  };
  let pressed = null;
  addEventListener('click', (e) => { pressed = e.target.closest?.('a'); }, true);
  const carry = (e, other) => {
    unname();
    if (!e.viewTransition) return;
    // Not for someone who asked for less motion, and not on the way to a demo, which doesn't take part.
    if (calm.matches || /\/demo\//.test(other)) { e.viewTransition.skipTransition(); return; }
    during('open', e.viewTransition);
    const shell = !root.matches('.is-reader,:has(.is-console)') && [...document.querySelectorAll('.handheld,.screen-shell')].find(inView);
    const [picture, title] = partsOf(projectOf(other));
    const parts = { picture, name: title, console: shell, screen: shell && shell.querySelector('.lcd-screen'), carts: shell && document.querySelector('.port'), facts: shell && matchMedia('(min-width:900px)').matches && document.querySelector('.article-meta') };
    for (const part in parts) if (parts[part] && inView(parts[part])) name(parts[part], part);
  };
  addEventListener('pageswap', (e) => carry(e, e.activation?.entry.url));
  addEventListener('pagereveal', (e) => {
    carry(e, window.navigation?.activation?.from?.url);
    e.viewTransition?.finished.then(unname, unname);
  });

  /* ---- 3. The edge ---- */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let at = null;
    addEventListener('pointermove', (e) => {
      if (!at) requestAnimationFrame(() => {
        document.querySelectorAll('.handheld,.screen-shell').forEach((shell) => {
          const box = shell.getBoundingClientRect();
          shell.style.setProperty('--px', `${at[0] - box.left}px`);
          shell.style.setProperty('--py', `${at[1] - box.top}px`);
        });
        root.classList.add('has-pointer');
        at = null;
      });
      at = [e.clientX, e.clientY];
    }, { passive: true });
    root.addEventListener('pointerleave', () => root.classList.remove('has-pointer'));
  }

  return { calm, pixels, turn, flip };
})();

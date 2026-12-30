/* ============================================================
   Covers and clips for the shelf.
   Every title has a small gray picture in assets/shelf, named after
   it. The screen draws it like an old Game Boy camera did: in four
   shades, with dots for the ones between them. A new picture comes
   in as letters, then as large pixels, then as small ones.
   ============================================================ */
const coverOf = ({ t }) => 'assets/shelf/' + t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.webp';

/* How dark each shade is, and which pixel of four by four turns first between two of them. */
const SHADES = [0, 0.3, 0.62, 1];
const DOTS = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);
/* Nothing . : - = + * # % @, eight by eight pixels each */
const LETTERS = ['0', '181800', '18180000181800', '7e00000000', '7e007e000000', '18187e18180000', '5a3c7e3c5a0000', '247e2424247e2400', '62640810264600', '3c425a5e5c403c00']
  .map((rows) => rows.padStart(16, '0').match(/../g).map((row) => parseInt(row, 16)));

const pictures = new Map();
const picture = (src) => {
  if (!pictures.has(src)) {
    const img = new Image();
    img.src = src;
    pictures.set(src, img.decode().then(() => img));
    pictures.get(src).catch(() => {}); // whoever asked says what to do about it
  }
  return pictures.get(src);
};

/* Draws covers on a canvas that's as large as its parent. `cell` is about how large a pixel is,
   `align` is where a cover goes that doesn't fill all of it, `fill` shows the part that does, and
   `lively` lets a light pass over it now and then. */
function drawCovers(canvas, { cell: size, align, fill, lively }) {
  const box = canvas.parentElement, around = canvas.closest('.lcd-screen,.shelf-case') || box, ctx = canvas.getContext('2d');
  const STEP = 90, SWEEP = 1500; // ms
  let cols = 0, rows = 0, cell = 1, data = null, night = true;
  let img = null, now = null, before = null; // the cover, and the one it takes over from
  let start = null, from = [0, 0], waits = false, waited = false, inView = false;
  let lamp = [0, 0], glow = 0, near = false, swept = -SWEEP;
  let frame = 0, last = 0, next = 0;

  const ink = () => {
    night = document.documentElement.dataset.theme !== 'light';
    if (!data) return;
    const [r, g, b] = getComputedStyle(canvas).color.match(/\d+/g);
    for (let i = 0; i < data.data.length; i += 4) { data.data[i] = r; data.data[i + 1] = g; data.data[i + 2] = b; }
  };
  const fit = () => {
    const dots = window.devicePixelRatio || 1;
    cell = Math.max(1, Math.round(size * dots)) / dots;
    const whole = fill ? Math.ceil : Math.floor, w = whole(box.clientWidth / cell), h = whole(box.clientHeight / cell);
    if (!w || !h || (w === cols && h === rows)) return false;
    canvas.width = cols = w; canvas.height = rows = h;
    canvas.style.width = w * cell + 'px'; canvas.style.height = h * cell + 'px';
    data = ctx.createImageData(w, h);
    now = before = null;
    ink();
    return true;
  };
  /* How bright every pixel is, four times: one by one, and in blocks of two, four and eight.
     -1 is next to the cover. */
  const read = () => {
    const fits = Math[fill ? 'max' : 'min'](cols / img.width, rows / img.height), w = Math.round(img.width * fits), h = Math.round(img.height * fits);
    const left = Math.round((cols - w) * align[0]), top = Math.round((rows - h) * align[1]);
    const small = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true });
    small.imageSmoothingQuality = 'high';
    small.drawImage(img, 0, 0, w, h);
    const seen = small.getImageData(0, 0, w, h).data;
    const sizes = [0, 1, 2, 3].map(() => new Float32Array(cols * rows).fill(-1));
    for (let y = Math.max(0, top); y < Math.min(rows, top + h); y++) for (let x = Math.max(0, left); x < Math.min(cols, left + w); x++) sizes[0][y * cols + x] = seen[((y - top) * w + x - left) * 4 + 1] / 255;
    for (let k = 1; k < 4; k++) for (let y = 0; y < rows; y += 1 << k) for (let x = 0; x < cols; x += 1 << k) {
      let sum = 0, many = 0;
      for (let j = y; j < Math.min(rows, y + (1 << k)); j++) for (let i = x; i < Math.min(cols, x + (1 << k)); i++) if (sizes[0][j * cols + i] >= 0) { sum += sizes[0][j * cols + i]; many++; }
      if (many) sizes[k][y * cols + x] = sum / many;
    }
    return sizes;
  };

  /* One pixel, 0 to 1. `k` is how large the blocks are, and `more` is light that falls on it. */
  const dot = (sizes, x, y, k, letters, more) => {
    if (sizes[0][y * cols + x] < 0) return 0;
    const bright = sizes[k][(y >> k << k) * cols + (x >> k << k)] + more, lit = Math.max(0, Math.min(0.999, night ? bright : 1 - bright));
    if (letters) return LETTERS[Math.floor(lit * 10)][y & 7] >> (7 - (x & 7)) & 1 ? 0.9 : 0;
    const shade = Math.floor(lit * 3);
    return SHADES[shade + (lit * 3 - shade > DOTS[(y >> k & 3) * 4 + (x >> k & 3)] ? 1 : 0)];
  };
  const draw = (time) => {
    const beam = (time - swept) / SWEEP * (rows + 60) - 30;
    let busy = false;
    for (let y = 0, i = 3; y < rows; y++) {
      const passing = Math.max(0, 1 - Math.abs(y - beam) / 14) * 0.16;
      for (let x = 0; x < cols; x++, i += 4) {
        const more = passing + (glow > 0.01 ? Math.max(0, 1 - Math.hypot(x - lamp[0], y - lamp[1]) * cell / 90) * glow * 0.36 : 0);
        // How many steps this pixel has had. The ones near `from` go first.
        const steps = waits ? 1 : start === null ? 9 : Math.max(waited ? 1 : -1, (time - start - Math.hypot(x - from[0], y - from[1]) * cell) / STEP);
        if (steps < 5) busy = busy || !waits;
        let lit;
        if (steps < 0) lit = before ? dot(before, x, y, 0, false, 0) : 0;
        else if (steps < 2) lit = Math.max(dot(now, x, y, 3, true, 0), steps < 0.6 && now[0][y * cols + x] >= 0 ? (0.6 - steps) * Math.random() * 1.6 : 0);
        else lit = dot(now, x, y, Math.max(0, 4 - Math.floor(steps)), false, more);
        data.data[i] = Math.min(1, lit) * 255;
      }
    }
    ctx.putImageData(data, 0, 0);
    return busy;
  };
  const run = (time) => {
    const wanted = near ? 1 : 0, pass = Math.min(60, time - last);
    last = time;
    glow += (wanted - glow) * (1 - Math.exp(-pass / 140));
    const busy = draw(time);
    if (!busy) start = before = null;
    frame = busy || Math.abs(wanted - glow) > 0.01 || time - swept < SWEEP ? requestAnimationFrame(run) : 0;
    if (!frame) rest();
  };
  const wake = () => { if (!frame && now) { last = performance.now(); frame = requestAnimationFrame(run); } };
  const rest = () => {
    clearTimeout(next);
    if (lively && inView && !light.calm.matches) next = setTimeout(() => { if (!document.hidden && !isPaused()) { swept = performance.now(); wake(); } rest(); }, 5200);
  };
  const still = () => { start = before = null; cancelAnimationFrame(frame); frame = 0; if (now) draw(-1e6); rest(); };

  // Where the pointer is, a cover gets brighter.
  const move = (e) => {
    if (light.calm.matches) return;
    const at = canvas.getBoundingClientRect();
    lamp = [(e.clientX - at.left) / cell, (e.clientY - at.top) / cell];
    near = e.type !== 'pointerleave' && e.type !== 'pointercancel' && !(e.type === 'pointerup' && e.pointerType === 'touch') && lamp[0] > -90 / cell && lamp[1] > -90 / cell && lamp[0] < cols + 90 / cell && lamp[1] < rows + 90 / cell;
    if (near || glow > 0.01) wake();
  };
  const listen = ['pointermove', 'pointerdown', 'pointerup', 'pointercancel', 'pointerleave'];
  listen.forEach((name) => around.addEventListener(name, move, { passive: true }));
  const sizes = new ResizeObserver(() => { if (fit() && img) { now = read(); if (waits) draw(0); else still(); } });
  const theme = new MutationObserver(() => { ink(); if (now && !frame) draw(-1e6); });
  // What's further down the page waits there in letters, and gets sharp when you come to it.
  const views = new IntersectionObserver((seen) => {
    inView = seen[seen.length - 1].isIntersecting;
    if (inView && waits) { waits = false; waited = true; start = performance.now(); from = [0, 0]; wake(); } else rest();
  }, { threshold: 0.3 });
  sizes.observe(box); views.observe(box);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  let latest = 0;
  return {
    /* `point` is where on the page the change comes from. `ready` shows it as it is. */
    async show(src, point, ready) {
      const mine = ++latest, loaded = await picture(src);
      if (mine !== latest) return;
      img = loaded;
      fit();
      if (!cols) return;
      const old = now, at = canvas.getBoundingClientRect(), far = at.top > innerHeight || at.bottom < 0;
      now = read();
      waits = waited = false;
      if (ready || light.calm.matches) { still(); return; }
      before = old;
      from = point ? [(point[0] - at.left) / cell, (point[1] - at.top) / cell] : [cols / 2, rows / 2];
      // A change from further away starts when it gets here.
      const away = Math.hypot(from[0] - Math.max(0, Math.min(cols, from[0])), from[1] - Math.max(0, Math.min(rows, from[1]))) * cell;
      start = performance.now() - away * 0.8;
      waits = far;
      if (waits) draw(0); else wake();
    },
    stop() {
      latest = -1;
      cancelAnimationFrame(frame); clearTimeout(next);
      [sizes, theme, views].forEach((one) => one.disconnect());
      listen.forEach((name) => around.removeEventListener(name, move));
    },
  };
}

/* The cover of a title. `from` finds the point on the page where a new one starts, and `ready` is
   for one that comes from somewhere else on the page. Until there's a picture for a title, it gets
   the drawing of its kind. */
function Cover({ of, from, ready, cell = 2, align = [0.5, 0.5], fill, lively, className = '' }) {
  const canvas = useRef(null), screen = useRef(null), [missing, setMissing] = useState(null);
  React.useLayoutEffect(() => { screen.current = drawCovers(canvas.current, { cell, align, fill, lively }); return screen.current.stop; }, []);
  React.useLayoutEffect(() => { screen.current.show(coverOf(of), from?.(), ready).catch(() => setMissing(of)); }, [of]);
  return <span className={'cover ' + className} aria-hidden="true">
    <canvas ref={canvas} hidden={missing === of} />
    {missing === of && <NowPlayingArt medium={of.m} pickKey={of.t} />}
  </span>;
}
/* The middle of something on the page */
const middleOf = (el) => { const box = el.getBoundingClientRect(); return [box.left + box.width / 2, box.top + box.height / 2]; };

/* ---- Clips ----
   They play in the player of whoever put them out: the studio's own trailer on YouTube, or thirty
   seconds of a song in Apple Music. Nothing of theirs is loaded before someone presses play. */
const CLIPS = {
  film: {
    ask: 'Play the trailer', on: 'YouTube', page: (id) => 'https://www.youtube.com/watch?v=' + id,
    player: (id) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`,
  },
  sound: {
    ask: 'Play a preview', on: 'Apple Music', page: (id) => 'https://music.apple.com/us/album/' + id,
    player: (id) => 'https://embed.music.apple.com/us/album/' + id,
  },
};
CLIPS.series = CLIPS.film;

function Clip({ of }) {
  const { on, page, player } = CLIPS[of.m], [blocked, setBlocked] = useState(false);
  React.useLayoutEffect(() => {
    const no = (e) => { if (/frame|child/.test(e.effectiveDirective)) setBlocked(true); };
    document.addEventListener('securitypolicyviolation', no);
    return () => document.removeEventListener('securitypolicyviolation', no);
  }, []);
  return <div className={'clip clip-' + of.m}>
    {blocked ? <p>The {on} player can’t open here. <a href={page(of.clip[0])} target="_blank" rel="noopener">Open it on {on} ↗&#xFE0E;</a></p>
      : <iframe src={player(of.clip[0])} title={`${of.t} on ${on}`} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />}
  </div>;
}

/* On a wide screen a clip gets a console of its own, in front of the page. */
function ClipScreen({ of, onStop }) {
  const dialog = useRef(null), { on, page } = CLIPS[of.m], [id, by] = of.clip;
  React.useLayoutEffect(() => {
    const it = dialog.current;
    it.showModal();
    it.querySelector('button').focus(); // not the player, or Escape would go there
    return () => it.close();
  }, []);
  return <dialog className="clip-screen" ref={dialog} aria-label={`${of.t} on ${on}`} onCancel={(e) => { e.preventDefault(); onStop(); }} onClick={(e) => { if (e.target === dialog.current) onStop(); }}>
    <div className="screen-shell">
      <div className="lcd-screen">
        <div className="lcd-status"><span><Led />Playing</span><span>{MEDIUM_LABEL[of.m]}</span></div>
        <Clip of={of} />
        <div className="clip-foot">
          <div><h2>{of.t}</h2><p>{by ? `From ${by}, on ${on}` : `On ${on}`}</p></div>
          <button type="button" className="start-button" onClick={onStop}>■&#xFE0E; Stop</button>
          <a className="start-button ghost" href={page(id)} target="_blank" rel="noopener">Open in {on} ↗&#xFE0E;</a>
        </div>
      </div>
    </div>
  </dialog>;
}

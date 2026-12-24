/* ============================================================
   Portfolio — shared helpers.
   Scroll reveals, the theme toggle, and the small ASCII and
   LCD text effects.
   ============================================================ */
const { useState, useEffect, useRef } = React;

function useReveal() {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) { setShown(true); return; }
    // If already in (or above) the viewport at mount, reveal on next frame.
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.92) {
      const id = requestAnimationFrame(() => setShown(true));
      return () => cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } });
    }, { threshold: 0.16 });
    io.observe(el);
    // Safety fallback: never leave content invisible.
    const t = setTimeout(() => setShown(true), 1200);
    return () => { io.disconnect(); clearTimeout(t); };
  }, []);
  return [ref, shown];
}

function Reveal({ children, delay = 0, y = '18px', as = 'div', style = {}, ...rest }) {
  const [ref, shown] = useReveal();
  const Tag = as;
  return (
    <Tag ref={ref} style={{
      opacity: shown ? 1 : 0,
      transform: shown ? 'none' : `translateY(${y})`,
      transition: `opacity 0.7s var(--ease-out) ${delay}ms, transform 0.7s var(--ease-out) ${delay}ms`,
      ...style,
    }} {...rest}>{children}</Tag>
  );
}

/* ---- Theme toggle pill (Light / Dark mode) ---- */
function ThemeToggle() {
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('rs-mode') === 'dark' ? 'dark' : 'light'; } catch (e) { return 'light'; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const bar = document.querySelector('meta[name="theme-color"]');
    if (bar) bar.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  }, [theme]);
  const next = theme === 'dark' ? 'light' : 'dark';
  /* Saved only when someone picks one, so everyone else gets light. */
  const pick = () => {
    setTheme(next);
    try { localStorage.setItem('rs-mode', next); } catch (e) {}
  };
  return (
    <button type="button" onClick={pick} className="theme-toggle">
      <span aria-hidden="true" className="theme-toggle-icon">◐</span>
      <span className="theme-toggle-label"><span className="sr-only">Switch to </span>{next} mode</span>
    </button>
  );
}

/* ---- Game motion: small ASCII loops and LCD text effects ----
   Everything here holds still when the visitor prefers reduced
   motion, and stops ticking while off screen or in a hidden tab. */
const REDUCED_Q = '(prefers-reduced-motion: reduce)';
function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia(REDUCED_Q).matches);
  useEffect(() => {
    const m = window.matchMedia(REDUCED_Q);
    const fn = () => setReduced(m.matches);
    m.addEventListener ? m.addEventListener('change', fn) : m.addListener(fn);
    return () => { m.removeEventListener ? m.removeEventListener('change', fn) : m.removeListener(fn); };
  }, []);
  return reduced;
}

/* Counts frames at `fps` while the element in `ref` is on screen. */
function useTicker(ref, fps) {
  const reduced = useReducedMotion();
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (reduced) return;
    let onScreen = true, id = 0;
    const run = () => {
      clearInterval(id);
      if (onScreen && !document.hidden) id = setInterval(() => setTick((t) => t + 1), 1000 / fps);
    };
    const io = ref.current ? new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; run(); }) : null;
    if (io) io.observe(ref.current);
    document.addEventListener('visibilitychange', run);
    run();
    return () => { clearInterval(id); if (io) io.disconnect(); document.removeEventListener('visibilitychange', run); };
  }, [reduced, fps]);
  return [tick, reduced];
}

/* Plays a list of ASCII frames (or a frame function) on a loop. Frame 0 is the still. */
function AsciiLoop({ frames, fps = 6, className = '', as: Tag = 'pre' }) {
  const ref = useRef(null);
  const [tick] = useTicker(ref, fps);
  const text = typeof frames === 'function' ? frames(tick) : frames[tick % frames.length];
  return <Tag ref={ref} aria-hidden="true" className={'ascii-scene ' + className}>{text}</Tag>;
}

/* Types a line out like an LCD, then leaves a blinking caret. The untyped
   rest stays in the layout (invisible) so nothing shifts while it types. */
function TypeOn({ text, speed = 55, delay = 180 }) {
  const reduced = useReducedMotion();
  const [n, setN] = useState(reduced ? text.length : 0);
  useEffect(() => {
    if (reduced) { setN(text.length); return; }
    setN(0);
    let i = 0, id = 0;
    const t = setTimeout(() => {
      id = setInterval(() => { i += 1; setN(i); if (i >= text.length) clearInterval(id); }, speed);
    }, delay);
    return () => { clearTimeout(t); clearInterval(id); };
  }, [text, reduced]);
  return (
    <React.Fragment>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{text.slice(0, n)}<span className="type-caret">_</span><span className="type-rest">{text.slice(n)}</span></span>
    </React.Fragment>
  );
}

/* Decodes text from random glyphs, left to right, whenever it changes. */
const SCRAMBLE_GLYPHS = '#%&*+=-/<>?_';
function Scramble({ text, duration = 650 }) {
  const reduced = useReducedMotion();
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (reduced) { setOut(text); return; }
    const start = performance.now();
    let raf = 0, last = 0;
    const step = (now) => {
      const p = Math.min(1, (now - start) / duration);
      if (now - last > 40 || p === 1) {
        last = now;
        const fixed = Math.floor(p * text.length);
        let s = '';
        for (let i = 0; i < text.length; i++) {
          s += (i < fixed || text[i] === ' ') ? text[i] : SCRAMBLE_GLYPHS[(Math.random() * SCRAMBLE_GLYPHS.length) | 0];
        }
        setOut(s);
      }
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [text, reduced]);
  return <React.Fragment><span className="sr-only">{text}</span><span aria-hidden="true">{out}</span></React.Fragment>;
}

/* LCD static, sized to match a piece of ASCII art. */
function asciiNoise(art) {
  const rows = art.split('\n');
  const w = Math.max(...rows.map((r) => r.length));
  const chars = '   ..::-=+*#';
  return rows.map(() => Array.from({ length: w }, () => chars[(Math.random() * chars.length) | 0]).join('')).join('\n');
}

/* A status light: the same dot as before, now blinking. */
function Led() { return <span className="led" aria-hidden="true">●</span>; }

Object.assign(window, { Reveal, useReveal, ThemeToggle,
  useReducedMotion, useTicker, AsciiLoop, TypeOn, Scramble, asciiNoise, Led });

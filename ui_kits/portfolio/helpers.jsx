/* ============================================================
   Portfolio — shared helpers.
   Scroll reveals, the atmospheric aurora backdrop, the glass
   sphere primitive, theme toggle, and the intro curtain.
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

/* ---- Blueprint backdrop: slow clay/pine aurora + cursor spotlight ---- */
function BlueprintBg() {
  return <div aria-hidden="true" className="console-backdrop" />;
}

function ScrollProgress() {
  const ref = useRef(null);
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const p = h.scrollTop / ((h.scrollHeight - h.clientHeight) || 1);
      if (ref.current) ref.current.style.transform = `scaleX(${Math.min(1, Math.max(0, p))})`;
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    return () => removeEventListener('scroll', onScroll);
  }, []);
  return <div ref={ref} aria-hidden="true" style={{ position:'fixed', top:0, left:0, right:0, height:2, zIndex:900,
    transformOrigin:'0 50%', transform:'scaleX(0)', background:'var(--signal-line)',
    transition:'transform 0.1s linear' }} />;
}

/* ---- Magnetic hover (fine pointers only) ---- */
function useMagnetic(strength = 0.28) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * strength;
      const y = (e.clientY - r.top - r.height / 2) * strength;
      el.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
    };
    const leave = () => { el.style.transform = 'translate(0,0)'; };
    el.addEventListener('mousemove', move);
    el.addEventListener('mouseleave', leave);
    return () => { el.removeEventListener('mousemove', move); el.removeEventListener('mouseleave', leave); };
  }, [strength]);
  return ref;
}

/* ---- Channel sphere: dense volumetric glass. Same optical language as
   the kiosk orbs — rim light from behind-right, whisper specular, fine
   grain to kill the CGI plastic sheen, optional instrument ring. ---- */
function Sphere({ size = 160, ring = false, style = {} }) {
  return (
    <div className="rs-sphere-wrap" style={{ width:size, height:size, ...style }}>
      <div className="rs-sphere">
        <div className="rs-sphere-grad" />
        <div className="rs-sphere-shade" />
        <div className="rs-sphere-spec" />
        <div className="rs-sphere-grain" />
      </div>
      {ring && <div className="rs-sphere-ring" />}
      <style>{`
        .rs-sphere-wrap{ position:relative; }
        .rs-sphere{ position:absolute; inset:0; border-radius:50%; overflow:hidden; isolation:isolate; }
        .rs-sphere::after{ content:''; position:absolute; inset:0; border-radius:50%; z-index:4;
          box-shadow: inset -2px -3px 7px rgba(255,255,255,0.20),
                      inset -9px -13px 28px rgba(255,255,255,0.05),
                      inset 10px 12px 34px rgba(0,0,0,0.40),
                      inset 0 0 0 1px rgba(240,236,227,0.10); }
        .rs-sphere-grad{ position:absolute; inset:-35%; z-index:0;
          background:conic-gradient(from 0deg, var(--clay), var(--pine-soft), var(--clay-soft), var(--pine-deep), var(--clay));
          filter:blur(16px) saturate(1.1); animation:rsSpin 34s linear infinite; will-change:transform; }
        .rs-sphere-shade{ position:absolute; inset:0; z-index:1; border-radius:50%;
          background:radial-gradient(72% 72% at 50% 120%, rgba(0,0,0,0.60), transparent 58%); }
        .rs-sphere-spec{ position:absolute; inset:0; z-index:2; border-radius:50%;
          background:radial-gradient(38% 34% at 33% 24%, rgba(255,255,255,0.13), transparent 66%); }
        .rs-sphere-grain{ position:absolute; inset:0; z-index:3; border-radius:50%; opacity:0.13;
          background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.42'/%3E%3C/svg%3E");
          background-size:120px 120px; }
        .rs-sphere-ring{ position:absolute; inset:-14%; border-radius:50%; pointer-events:none;
          border:1px solid rgba(240,236,227,0.06);
          border-top-color:var(--clay-soft); border-right-color:rgba(240,236,227,0.13);
          animation:rsSpin 40s linear infinite; will-change:transform; }
        @keyframes rsSpin{ to{ transform:rotate(360deg); } }
        @media (prefers-reduced-motion: reduce){ .rs-sphere-grad, .rs-sphere-ring{ animation:none; } }
      `}</style>
    </div>
  );
}

/* ---- Intro curtain: sphere assembles + a 00→100 counter, then wipes up ---- */
function IntroCurtain() {
  const [n, setN] = useState(0);
  const [lifted, setLifted] = useState(false);
  const [gone, setGone] = useState(false);
  const [skip] = useState(() => {
    try { if (sessionStorage.getItem('rs-intro')) return true; } catch (e) {}
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  useEffect(() => {
    try { sessionStorage.setItem('rs-intro', '1'); } catch (e) {}
    if (skip) { setLifted(true); setGone(true); return; }
    let v = 0;
    const tick = setInterval(() => {
      v = Math.min(100, v + Math.round(3 + Math.random() * 6));
      setN(v);
      if (v >= 100) {
        clearInterval(tick);
        setTimeout(() => setLifted(true), 320);
        setTimeout(() => setGone(true), 320 + 1100);
      }
    }, 34);
    return () => clearInterval(tick);
  }, [skip]);
  if (gone) return null;
  return (
    <div aria-hidden="true" style={{ position:'fixed', inset:0, zIndex:9500, background:'var(--bg)',
      display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:'2.2rem',
      transform: lifted ? 'translateY(-100%)' : 'none',
      transition:'transform 1.1s var(--ease-io)' }}>
      <div style={{ opacity: lifted ? 0 : 1, transform: `scale(${lifted ? 0.9 : 1})`,
        transition:'opacity 0.5s var(--ease-out), transform 0.9s var(--ease-out)' }}>
        <Sphere size="clamp(120px, 22vw, 180px)" ring />
      </div>
      <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'0.9rem',
        opacity: lifted ? 0 : 1, transition:'opacity 0.4s var(--ease-out)' }}>
        <div style={{ fontFamily:'var(--font-mono)', fontSize:'var(--text-micro)', letterSpacing:'var(--track-micro)',
          textTransform:'uppercase', color:'var(--text-muted)' }}>Rapheal Suber</div>
        <div style={{ fontFamily:'var(--font-mono)', fontSize:'var(--text-h2)', fontWeight:'var(--fw-regular)',
          color:'var(--text-strong)', fontVariantNumeric:'tabular-nums', letterSpacing:'var(--track-tight)' }}>
          {String(n).padStart(3,'0')}
        </div>
        <div style={{ width:180, maxWidth:'40vw', height:1, background:'var(--border)', position:'relative', overflow:'hidden' }}>
          <div style={{ position:'absolute', inset:0, transformOrigin:'0 50%', transform:`scaleX(${n/100})`,
            background:'var(--clay-soft)', transition:'transform 0.1s linear' }} />
        </div>
      </div>
    </div>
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
    <button data-hot onClick={pick} className="theme-toggle"
      aria-label={`Switch to ${next} mode`}>
      <span aria-hidden="true" className="theme-toggle-icon">◐</span>
      <span className="theme-toggle-label">{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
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

Object.assign(window, { Reveal, useReveal, BlueprintBg, ScrollProgress, useMagnetic, Sphere, IntroCurtain, ThemeToggle,
  useReducedMotion, useTicker, AsciiLoop, TypeOn, Scramble, asciiNoise, Led });

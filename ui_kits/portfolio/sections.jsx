/* ============================================================
   Portfolio: the menu, the console home (with the Rally game),
   the cartridge dock, and the footer.
   The home screen is a console: four buttons, one per section.
   ============================================================ */
const { useState: useStateS, useEffect: useEffectS } = React;

/* A real link, so opening one in a new tab works. A plain click swaps the view. */
const viewLink = (id, onOpen) => ({
  href: id === 'home' ? 'index.html' : '#' + id,
  onClick: (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onOpen(id);
  },
});

/* ---- The menu, the same on every page ----
   scripts/build-project-pages.js prints this markup for the case studies.
   The parts are in site.jsx, and js/top-bar.js brings them to life. */
const html = (__html) => ({ dangerouslySetInnerHTML: { __html } });
function Nav({ view, onOpen }) {
  const bar = React.useRef(null);
  React.useLayoutEffect(() => startTopBar(bar.current), []);
  return (
    <header className="site-header" ref={bar}>
      <div className="menu-bar">
        <nav aria-label="Main">
          {SITE_MENU.map(item => <a key={item[0]} className={'menu-' + item[0]} aria-current={view === item[0] ? 'page' : undefined} {...viewLink(item[0], onOpen)} {...html(menuItem(item))} />)}
          <i className="menu-light" aria-hidden="true" />
        </nav>
        <span className="menu-title" aria-hidden="true" />
        <button type="button" className="day-night" role="switch" aria-checked="true" aria-label="Dark mode" title="Dark mode" {...html(DAY_NIGHT)} />
        <button type="button" className="menu-key" aria-haspopup="dialog">Menu</button>
      </div>
    </header>
  );
}

/* A quiet handheld console. */
const ASCII_WORLD = `                 .           +                       .
         +                 __________________
                          /_________________/|
       .                 |  .  .  .  .  .  | |
                   ______|  .  .  .  .  .  | |______
                  /      |_________________|/      /|
     ____________/________________________________/ |
    / . . . . . /    ____                  ____  /  |
   / . . . . . /    |____|     +          |____|/   /
  /___________/_______________________________/   /
  |           |                               |  /
  |___________|_______________________________|/
             .                 +                    .`;

function AsciiScene({ className = '' }) {
  return <pre aria-hidden="true" className={'ascii-scene ' + className}>{ASCII_WORLD}</pre>;
}

/* ---- Rally: an original paddle game for the console screen ----
   Attract mode: both paddles play themselves. START (button, tap, or
   Enter) hands the left paddle to the visitor; first to five wins and
   the end screen points to the case studies. Reduced motion gets a
   still title card and only moves if the visitor chooses to play.
   On a phone it fills the whole screen of the console, and the buttons
   under it play it (`phone` has those, and what to do when you quit). */
const RW = 160, PAD_W = 3, BALL = 3, PAD_X = 6, WIN_AT = 5;
const pad2 = n => String(n).padStart(2, '0');

function RallyGame({ onOpen, pad, speaker, phone }) {
  const reduced = React.useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const idle = reduced ? 'still' : 'demo';
  const [mode, setMode] = useStateS(phone ? 'play' : 'boot');           // boot | demo | still | play | over
  const quit = phone ? phone.onQuit : () => setMode(idle);
  const field = React.useRef(100);                     // how tall it is, in its own pixels
  const [score, setScore] = useStateS([0, 0]);
  const [hint, setHint] = useStateS(false);
  const wrap = React.useRef(null), canvas = React.useRef(null);
  const keys = React.useRef({ up:false, down:false }), pointer = React.useRef(null);

  const start = () => { setMode('play'); wrap.current && wrap.current.focus({ preventScroll:true }); };

  // Boot splash, then the demo.
  useEffectS(() => {
    if (mode !== 'boot') return;
    const t = setTimeout(() => setMode(idle), 1500);
    return () => clearTimeout(t);
  }, [mode]);

  // After a game ends, drift back to the demo if nobody acts.
  useEffectS(() => {
    if (mode !== 'over' || phone) return;
    const t = setTimeout(() => setMode(idle), 15000);
    return () => clearTimeout(t);
  }, [mode]);

  // Game loop: runs only while the demo or a game is on screen.
  useEffectS(() => {
    if (mode !== 'demo' && mode !== 'play') return;
    const human = mode === 'play';
    const cv = canvas.current, ctx = cv.getContext('2d');
    if (phone) field.current = Math.round(RW * cv.clientHeight / cv.clientWidth);
    const RH = cv.height = field.current, PAD_H = Math.round(RH / 5.5), pace = RH / 100;
    const readColors = () => {
      const cs = getComputedStyle(cv);
      const v = (name, fallback) => cs.getPropertyValue(name).trim() || fallback;
      return { bg:v('--screen','#c9cfc2'), ink:v('--screen-ink','#151812'), mid:v('--screen-muted','#40463b') };
    };
    let col = readColors();
    const themeWatch = new MutationObserver(() => { col = readColors(); });
    themeWatch.observe(document.documentElement, { attributes:true, attributeFilter:['data-theme'] });
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold:0.05 });
    io.observe(cv);

    // You can't hear the ball, but you can see it in the speaker.
    const beep = () => [...speaker.current.children].forEach((slot, i) => slot.animate(
      [{ background:'#ccff33', boxShadow:'0 0 10px #ccff33' }, {}], { duration:320, delay:i * 28, easing:'ease-out' }));
    const rnd = (a, b) => a + Math.random() * (b - a);
    const s = { ly:RH/2 - PAD_H/2, ry:RH/2 - PAD_H/2, bx:0, by:0, vx:0, vy:0, speed:0, wait:0, err:[0,0], score:[0,0] };
    // Each paddle aims with a little error, so rallies end now and then.
    const aim = p => { s.err[p] = rnd(-1, 1) * PAD_H * (human && p === 1 ? 0.6 : 0.68); };
    const serve = dir => {
      s.bx = RW/2 - BALL/2; s.by = rnd(RH*0.3, RH*0.7); s.speed = 72;
      const a = rnd(-0.45, 0.45); s.vx = Math.cos(a) * s.speed * dir; s.vy = Math.sin(a) * s.speed;
      s.wait = 0.8; aim(dir > 0 ? 1 : 0);
    };
    const track = (y, p, dt, maxV) => {
      const coming = p === 0 ? s.vx < 0 : s.vx > 0;
      const target = coming ? s.by + BALL/2 + s.err[p] - PAD_H/2 : RH/2 - PAD_H/2;
      const step = maxV * dt;
      return y + Math.max(-step, Math.min(step, target - y));
    };
    const clampY = y => Math.max(0, Math.min(RH - PAD_H, y));
    const hit = (py, dirOut) => {
      const rel = Math.max(-1, Math.min(1, ((s.by + BALL/2) - (py + PAD_H/2)) / (PAD_H/2)));
      const a = rel * 0.95;
      s.speed = Math.min(s.speed * 1.07, 175);
      s.vx = Math.cos(a) * s.speed * dirOut; s.vy = Math.sin(a) * s.speed;
      aim(dirOut > 0 ? 1 : 0);
      if (!reduced) beep();
    };
    serve(Math.random() < 0.5 ? -1 : 1);
    setScore([0, 0]);

    const step = dt => {
      if (human) {
        if (pointer.current != null) s.ly += (pointer.current - PAD_H/2 - s.ly) * Math.min(1, dt * 18);
        if (keys.current.up) s.ly -= 130 * pace * dt;
        if (keys.current.down) s.ly += 130 * pace * dt;
      } else s.ly = track(s.ly, 0, dt, 82 * pace);
      s.ry = track(s.ry, 1, dt, (human ? 74 : 82) * pace);
      s.ly = clampY(s.ly); s.ry = clampY(s.ry);
      if (s.wait > 0) { s.wait = serveNow.current ? 0 : s.wait - dt; serveNow.current = false; return; }
      s.bx += s.vx * dt; s.by += s.vy * dt;
      if (s.by < 0) { s.by = 0; s.vy = Math.abs(s.vy); }
      if (s.by > RH - BALL) { s.by = RH - BALL; s.vy = -Math.abs(s.vy); }
      const rx = RW - PAD_X - PAD_W;
      if (s.vx < 0 && s.bx <= PAD_X + PAD_W && s.bx + BALL >= PAD_X && s.by + BALL >= s.ly && s.by <= s.ly + PAD_H) { s.bx = PAD_X + PAD_W; hit(s.ly, 1); }
      if (s.vx > 0 && s.bx + BALL >= rx && s.bx <= rx + PAD_W && s.by + BALL >= s.ry && s.by <= s.ry + PAD_H) { s.bx = rx - BALL; hit(s.ry, -1); }
      if (s.bx < -BALL * 2 || s.bx > RW + BALL) {
        const scorer = s.bx < 0 ? 1 : 0;
        s.score[scorer]++;
        if (s.score[scorer] >= WIN_AT) {
          if (human) { setScore([...s.score]); setMode('over'); return 'stop'; }
          s.score = [0, 0];
        }
        setScore([...s.score]);
        serve(scorer === 0 ? 1 : -1);   // serve toward whoever just lost the point
      }
    };
    const draw = ghost => {
      // A partial wipe leaves a faint trail, like a slow handheld LCD.
      ctx.globalAlpha = ghost ? 0.5 : 1; ctx.fillStyle = col.bg; ctx.fillRect(0, 0, RW, RH); ctx.globalAlpha = 1;
      ctx.fillStyle = col.mid;
      for (let y = 2; y < RH; y += 7) ctx.fillRect(RW/2 - 1, y, 1, 3);
      ctx.fillStyle = col.ink;
      ctx.fillRect(PAD_X, Math.round(s.ly), PAD_W, PAD_H);
      ctx.fillRect(RW - PAD_X - PAD_W, Math.round(s.ry), PAD_W, PAD_H);
      if (s.wait <= 0 || Math.floor(s.wait * 6) % 2 === 0) ctx.fillRect(Math.round(s.bx), Math.round(s.by), BALL, BALL);
    };

    let raf = 0, last = performance.now(), acc = 0;
    const DT = 1 / 120;
    const loop = now => {
      raf = requestAnimationFrame(loop);
      const elapsed = Math.min(0.1, (now - last) / 1000); last = now;
      if (!visible || document.hidden || isPaused()) return;
      acc += elapsed;
      while (acc >= DT) {
        acc -= DT;
        if (step(DT) === 'stop') { cancelAnimationFrame(raf); draw(false); return; }
      }
      draw(!reduced);
    };
    draw(false);
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); themeWatch.disconnect(); io.disconnect(); };
  }, [mode]);

  // Controls while playing: arrows / W S, pointer or touch drag, Esc to quit.
  useEffectS(() => {
    if (mode !== 'play') return;
    setHint(true);
    const t = setTimeout(() => setHint(false), 3500);
    const map = { ArrowUp:'up', w:'up', W:'up', ArrowDown:'down', s:'down', S:'down' };
    const down = e => {
      if (isPaused()) return;
      if (e.key === 'Escape') { quit(); return; }
      const k = map[e.key];
      if (k) { e.preventDefault(); hold(k, true); if (pad) pad.current.dataset.press = k; }
    };
    const up = e => { const k = map[e.key]; if (k) { hold(k, false); if (pad) delete pad.current.dataset.press; } };
    addEventListener('keydown', down); addEventListener('keyup', up);
    return () => {
      clearTimeout(t); removeEventListener('keydown', down); removeEventListener('keyup', up);
      keys.current = { up:false, down:false }; pointer.current = null;
      if (pad && pad.current) delete pad.current.dataset.press;
    };
  }, [mode]);
  const hold = (side, down) => { keys.current[side] = down; if (down) pointer.current = null; };
  const serveNow = React.useRef(false); // A sends the ball off without the wait
  useButtons(phone && mode === 'play' ? phone.buttons : null, { pad: hold, a: () => { serveNow.current = true; }, b: quit });

  const onPointer = e => {
    if (mode !== 'play') return;
    const r = canvas.current.getBoundingClientRect();
    pointer.current = (e.clientY - r.top) / r.height * field.current;
  };
  const human = mode === 'play' || mode === 'over';
  const won = score[0] >= WIN_AT;
  const caption = { boot:'Loading Rally…', demo:'Demo · press start to play', still:'Rally · a tiny paddle game', play: phone ? 'The pad moves you. So does a finger.' : 'You are the left paddle', over:'Thanks for playing' }[mode];

  return (
    <div className={'rally rally-' + mode} ref={wrap} tabIndex={-1}
      onKeyDown={e => { if (mode === 'demo' && e.key === 'Enter' && e.target === wrap.current) start(); }}>
      <div className="rally-hud" aria-hidden="true">
        <span>{human ? 'You' : 'CPU'} <b>{pad2(score[0])}</b></span>
        <span>{mode === 'play' ? 'First to ' + WIN_AT : 'Rally'}</span>
        <span><b>{pad2(score[1])}</b> CPU</span>
      </div>
      <div className="rally-screen">
        <canvas ref={canvas} width={RW} height={100} role="img"
          aria-label={mode === 'play' ? 'Rally game in progress. Use the arrow keys or drag to move your paddle. Press Escape to quit.' : 'Rally, a small paddle game, playing a demo on the console screen.'}
          onPointerMove={onPointer} onPointerDown={onPointer}
          onClick={() => { if (mode === 'demo') start(); }} />
        {(mode === 'boot' || mode === 'still') && (
          <div className="rally-cover">
            <AsciiScene />
            {mode === 'boot'
              ? <span className="rally-blink">Loading…</span>
              : <button className="rally-btn" onClick={start}>▶&#xFE0E; Play a quick game</button>}
          </div>
        )}
        {mode === 'demo' && <div className="rally-overlay rally-overlay-demo"><button className="rally-btn rally-blink" onClick={start}>▶&#xFE0E; Press start</button></div>}
        {mode === 'play' && hint && !phone && <div className="rally-hint" aria-hidden="true">↑ ↓ or drag · Esc to quit</div>}
        {mode === 'over' && (
          <div className="rally-overlay rally-end" role="status">
            <p className="rally-title">{won ? 'You win!' : 'Game over'}</p>
            <p className="rally-score">{pad2(score[0])} : {pad2(score[1])}</p>
            <p className="rally-continue">Continue?</p>
            {phone ? <Picks as="div" buttons={phone.buttons} onBack={quit} items={[
              { name: 'again', body: 'Play again', onClick: start },
              { name: 'work', body: 'See my work', onClick: () => onOpen('work') },
            ]} /> : <div className="rally-actions">
              <button className="rally-btn" onClick={() => onOpen('work')}>▶&#xFE0E; See my work</button>
              <button className="rally-btn rally-btn-ghost" onClick={start}>↻ Play again</button>
            </div>}
          </div>
        )}
      </div>
      <div className="rally-caption">
        <span>{caption}</span>
      </div>
    </div>
  );
}

/* Three projects one click from the home screen. */
const START_WITH = ['birk', 'prox', 'runa'];
const HOME_INTRO = 'I learn how people work, then I design and build around that. My background is in human factors.';
const CONSOLE_KEYS = { work: WORK.length + ' projects', about: 'Where I’ve worked', currently: 'Films, books and music', contact: 'Email is best' };

function Hero({ onOpen }) {
  const featured = START_WITH.map(id => WORK.find(w => w.id === id));
  const pad = React.useRef(null), speaker = React.useRef(null);
  return <section className="console-home">
    <div className="handheld">
      <div className="lcd-screen">
        <Pixels from={[0.5, 0.5]} />
        <div className="lcd-status" data-lit><span>Player 01</span><span><Led />Open to work</span></div>
        <div className="lcd-content" data-lit>
          <div className="lcd-copy"><p className="console-label">Hello, I’m</p><h1 tabIndex="-1">Rapheal<br/>Suber<span className="pixel-cursor" aria-hidden="true">_</span></h1><p className="lcd-role">UX engineer and product designer.</p><p className="lcd-intro">{HOME_INTRO}</p><a className="start-button" {...viewLink('work', onOpen)}><span className="press" aria-hidden="true">▶&#xFE0E;</span> See my work</a></div>
          <nav className="lcd-featured" aria-label="Start with these projects">{featured.map(w=><a key={w.id} href={w.caseStudyUrl}><img src={w.thumb} alt="" width="1400" height="636" /><strong>{w.title}</strong><span>{w.short}</span><b aria-hidden="true">→</b></a>)}</nav>
          <div className="lcd-art"><RallyGame onOpen={onOpen} pad={pad} speaker={speaker} /></div>
        </div>
      </div>
      <div className="console-controls"><div className="d-pad" aria-hidden="true" ref={pad} /><nav aria-label="Console buttons" className="channel-buttons">{SITE_NAV.map(([id,label])=><a key={id} {...viewLink(id, onOpen)}><strong>{label}</strong><span>{CONSOLE_KEYS[id]}</span></a>)}</nav><div className="speaker" aria-hidden="true" ref={speaker}><i /><i /><i /><i /><i /></div></div>
    </div>
    <SiteFooter />
  </section>;
}

/* Case studies are cartridges standing in a console, one slot each. Pushing one down
   loads it on the screen. Pressing the loaded one again opens it. */
const LAST_CART = 'rs-cart';
function CaseStudies({ items, phone, onBack }) {
  const [active, setActive] = useStateS(() => {
    let id = null;
    try { id = sessionStorage.getItem(LAST_CART); } catch (e) {}
    return Math.max(0, items.findIndex((it) => it.id === id));
  });
  const carts = React.useRef([]);
  const item = items[active];
  const load = (i, focus) => {
    setActive(i);
    try { sessionStorage.setItem(LAST_CART, items[i].id); } catch (e) {}
    if (focus) carts.current[i].focus();
  };
  // What's on the screen comes from the cartridge that was pushed in.
  const underCart = (screen) => {
    const cart = carts.current[active].getBoundingClientRect();
    return [(cart.left + cart.width / 2 - screen.left) / screen.width, 0];
  };
  const next = (by) => (active + by + items.length) % items.length;
  const onKey = (e) => {
    const to = { ArrowRight: next(1), ArrowLeft: next(-1), Home: 0, End: items.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    load(to, true);
  };
  // On a phone the pad goes from one cartridge to the next, and so does a swipe over the screen.
  const link = React.useRef(null), swipe = useSwipe((by) => load(next(by)));
  useButtons(phone, {
    pad: (side, on) => { if (on) load(next(side === 'right' || side === 'down' ? 1 : -1)); },
    a: () => link.current.click(),
    b: onBack,
  });
  return <section className="dock">
    <div className="dock-slots" style={{ '--slots': items.length }} role="tablist" aria-label="Case study cartridges" onKeyDown={onKey}>
      {items.map((it, i) => <div className={'slot' + (i === active ? ' is-loaded' : '') + (i === items.length - 1 ? ' is-last' : '')} style={{ '--i': i }} role="presentation" data-project={it.id} key={it.id}>
        <div className="slot-well" role="presentation">
          <button type="button" role="tab" id={'cart-' + it.id} ref={(el) => { carts.current[i] = el; }} className="cart"
            aria-selected={i === active} aria-controls="dock-screen" tabIndex={i === active ? 0 : -1}
            onClick={() => { if (i === active) location.href = it.caseStudyUrl; else load(i); }}>
            <span className="cart-grip" aria-hidden="true" />
            <span className="cart-label">
              <span className="cart-code">{it.code}</span>
              <strong>{phone ? <React.Fragment>{it.title.split(' ')[0]}<span className="sr-only">{it.title.slice(it.title.split(' ')[0].length)}</span></React.Fragment> : it.title}</strong>
              {!phone && <img src={it.thumb} alt="" width="1400" height="636" />}
            </span>
            <span className="cart-arrow" aria-hidden="true">▼</span>
            <span className="cart-pins" aria-hidden="true" />
            {i === active && <span className="sr-only">, loaded. Press again to open the case study.</span>}
          </button>
        </div>
        <span className="slot-led" aria-hidden="true" />
      </div>)}
      {/* A small window shows rows of three. Empty slots finish the last one. */}
      {Array.from({ length: (3 - items.length % 3) % 3 }, (_, i) => <span className="slot is-empty" aria-hidden="true" key={i}><span className="slot-led" /></span>)}
    </div>
    <div className="handheld dock-console">
      {phone && <div className="lcd-status"><span>{item.status}</span><span><Led />Slot {pad2(active + 1)} loaded</span></div>}
      <div className="lcd-screen lcd-live dock-screen" id="dock-screen" role="tabpanel" aria-labelledby={'cart-' + item.id} {...(phone ? swipe : {})}>
        <Pixels wave={item.id} from={underCart} after={phone ? 30 : 90} />
        {!phone && <div className="lcd-status" data-lit><span>{item.status}</span><span><Led />Slot {pad2(active + 1)} loaded</span></div>}
        {phone ? <a className="dock-body" key={item.id} data-lit ref={link} href={item.caseStudyUrl} draggable="false">
          <img src={item.thumb} alt="" width="1400" height="636" draggable="false" />
          <h2>{item.title}</h2>
          <p className="dock-less">{item.short}</p>
          <p className="dock-more">{item.blurb}</p>
          <PressA>Read the case study</PressA>
        </a> : <div className="dock-body" key={item.id} data-lit>
          <div className="dock-copy">
            <h2>{item.title}</h2>
            <p className="dock-tags">{tagLine(item.disciplines)}</p>
            <p>{item.blurb}</p>
            <a className="start-button" href={item.caseStudyUrl} aria-label={'Read the ' + item.title + ' case study'}><span className="press" aria-hidden="true">▶&#xFE0E;</span> Read the case study</a>
          </div>
          <a className="dock-art" href={item.caseStudyUrl} tabIndex="-1" aria-hidden="true"><img src={item.thumb} alt="" width="1400" height="636" /></a>
        </div>}
      </div>
    </div>
    {!phone && <div className="case-list">
      <h2>Or go straight to one</h2>
      <ul>{items.map((it) => <li key={it.id}><a href={it.caseStudyUrl}><img src={it.thumb} alt="" width="1400" height="636" /><strong>{it.title}</strong><b aria-hidden="true">→</b><span>{it.short}</span><i>{it.disciplines.join(', ')}</i></a></li>)}</ul>
    </div>}
  </section>;
}

/* Sign-off: a small LCD panel that closes a section and points onward. */
function SignOff({ onOpen, current }) {
  return (
    <section className="signoff">
      <div className="lcd-screen lcd-live signoff-panel">
        <Pixels />
        <div className="signoff-body">
          <div>
            <h2>Have a role or project in mind?</h2>
            <p>{LOOKING_FOR}</p>
          </div>
          <div className="signoff-actions">
            <a className="start-button" {...viewLink('contact', onOpen)}><span className="press" aria-hidden="true">▶&#xFE0E;</span> Get in touch</a>
            {current !== 'work' && <a className="start-button ghost" {...viewLink('work', onOpen)}>See case studies →</a>}
          </div>
        </div>
      </div>
    </section>
  );
}

/* The last line of every page. The case study pages print the same links. */
function SiteFooter() {
  return <footer className="site-footer">
    <p>{SITE_SIGNATURE}</p>
    <nav aria-label="Elsewhere">{SITE_LINKS.map(([label, href]) => <a key={label} href={href} {...(href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener' })}>{label}</a>)}</nav>
  </footer>;
}

Object.assign(window, { Nav, Hero, CaseStudies, SignOff, SiteFooter, viewLink });

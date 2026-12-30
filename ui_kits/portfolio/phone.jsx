/* ============================================================
   On a phone, the phone is the console.
   Every page of index.html is a screen on top and buttons under it
   that work: the pad picks, A opens and B goes back. Everything on
   the screen can be tapped too. Nothing scrolls. The case studies
   are for reading, so they stay pages.
   First the parts, then the screens. How it looks is in
   tokens/phone.css.
   ============================================================ */
const PHONE = '(max-width:600px) and (orientation:portrait)';

/* What the buttons do right now. The screen that's showing decides. */
const useButtons = (buttons, does) => React.useLayoutEffect(() => { if (buttons) buttons.current = does; });
/* A phone that can buzz gives a small click. */
const click = () => { if (!light.calm.matches) navigator.vibrate?.(8); };

const ARROWS = { up: 'M60 15l8 11H52z', right: 'M105 60l-11 8V52z', down: 'M60 105l-8-11h16z', left: 'M15 60l11-8v16z' };

/* The pad is one piece, so a thumb can roll from one side to another without letting go. Held down,
   it keeps going. */
function Pad({ buttons }) {
  const pad = React.useRef(null), held = React.useRef(''), again = React.useRef(0);
  const press = (side) => {
    if (side === held.current) return;
    clearTimeout(again.current);
    if (held.current) buttons.current.pad?.(held.current, false);
    held.current = pad.current.dataset.press = side;
    if (!side) return;
    click();
    const go = (wait) => {
      buttons.current.pad?.(side, true);
      again.current = setTimeout(go, wait, 130);
    };
    go(420);
  };
  React.useEffect(() => () => clearTimeout(again.current), []);
  const under = (e) => {
    const box = pad.current.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5, y = (e.clientY - box.top) / box.height - 0.5;
    if (Math.hypot(x, y) < 0.09) return held.current; // the middle isn't a side
    return Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'down' : 'up');
  };
  const letGo = () => press('');
  return <div className="pad" ref={pad} aria-hidden="true"
    onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); press(under(e)); }}
    onPointerMove={(e) => { if (held.current) press(under(e)); }}
    onPointerUp={letGo} onPointerCancel={letGo} onLostPointerCapture={letGo}>
    <svg viewBox="0 0 120 120">
      <path className="pad-cross" d="M47 4h26a7 7 0 0 1 7 7v29h29a7 7 0 0 1 7 7v26a7 7 0 0 1-7 7H80v29a7 7 0 0 1-7 7H47a7 7 0 0 1-7-7V80H11a7 7 0 0 1-7-7V47a7 7 0 0 1 7-7h29V11a7 7 0 0 1 7-7z" />
      <circle className="pad-dip" cx="60" cy="60" r="13" />
      {Object.entries(ARROWS).map(([side, d]) => <path key={side} className={'pad-' + side} d={d} />)}
    </svg>
  </div>;
}

/* The buttons stay where they are when the screen changes. The pad, A and B only repeat what's on
   the screen, so a screen reader skips them. */
function Deck({ buttons, speaker, onPlay }) {
  return <div className="deck">
    <Pad buttons={buttons} />
    <div className="round-keys" aria-hidden="true">
      {['b', 'a'].map((key) => <button key={key} type="button" tabIndex={-1} onPointerDown={click} onClick={() => buttons.current[key]?.()}>{key.toUpperCase()}</button>)}
    </div>
    <div className="small-keys">
      <button type="button" onPointerDown={click} onClick={(e) => light.flip(e.currentTarget)}>Light</button>
      <button type="button" onPointerDown={click} onClick={onPlay}>Play</button>
    </div>
    <div className="speaker" aria-hidden="true" ref={speaker}><i /><i /><i /><i /><i /></div>
    <p className="deck-print">{SITE_SIGNATURE}</p>
  </div>;
}

/* The next one over on that side, by where things are on the screen. Past the last one it starts again,
   and when they're all in one row, up and down go along it. */
function nextOver(all, from, side) {
  const [dx, dy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[side];
  const middles = all.map((el) => { const box = el.getBoundingClientRect(); return [box.left + box.width / 2, box.top + box.height / 2]; });
  let next = from, least = Infinity;
  middles.forEach(([x, y], i) => {
    x -= middles[from][0]; y -= middles[from][1];
    const ahead = x * dx + y * dy, away = ahead + 2 * Math.abs(x * dy + y * dx);
    if (ahead > 4 && away < least) { least = away; next = i; }
  });
  if (next !== from || dx) return next;
  if (middles.every(([, y]) => Math.abs(y - middles[from][1]) < 4)) return (from + dy + all.length) % all.length;
  return dy > 0 ? 0 : all.length - 1;
}

/* A list on the phone's screen. The pad moves a light over it, and A presses what's lit. The light is
   the same list once more in the opposite colors, cut to the size of one item. `keep` is a ref that
   remembers the one you picked, for when you come back. */
function Picks({ items, buttons, onBack, as: Tag = 'nav', label, className = '', keep }) {
  const list = React.useRef(null), lit = React.useRef(null), start = React.useRef(0), at = keep || start;
  const pick = (i) => {
    at.current = i;
    const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = list.current.children[i];
    lit.current.style.clipPath = `inset(${y}px ${list.current.offsetWidth - x - w}px ${list.current.offsetHeight - y - h}px ${x}px round 4px)`;
  };
  React.useLayoutEffect(() => {
    const sizes = new ResizeObserver(() => pick(at.current));
    pick(at.current);
    sizes.observe(list.current);
    return () => sizes.disconnect();
  }, []);
  useButtons(buttons, {
    pad: (side, down) => { if (down) pick(nextOver([...list.current.children], at.current, side)); },
    a: () => list.current.children[at.current].click(),
    b: onBack,
  });
  return <Tag className={'picks ' + className} aria-label={label} role={Tag === 'nav' ? undefined : 'group'} data-lit>
    <div className="picks-list" ref={list}>
      {items.map(({ name, body, ...link }, i) => link.href
        ? <a key={name} {...link} onPointerDown={() => pick(i)}>{body}</a>
        : <button key={name} type="button" {...link} onPointerDown={() => pick(i)}>{body}</button>)}
    </div>
    <div className="picks-list picks-lit" ref={lit} aria-hidden="true">{items.map(({ name, body }) => <span key={name}>{body}</span>)}</div>
  </Tag>;
}

/* A swipe over the screen goes to the next one, or to the one before. */
const useSwipe = (go) => {
  const down = React.useRef([0, 0]);
  return {
    onPointerDown: (e) => { down.current = [e.clientX, e.clientY]; },
    onPointerUp: (e) => {
      const x = e.clientX - down.current[0], y = e.clientY - down.current[1];
      if (Math.abs(x) > 36 && Math.abs(x) > Math.abs(y) * 1.5) go(x < 0 ? 1 : -1);
    },
  };
};

/* One screen, with two short things to say on its edge. */
function PhoneScreen({ left, right, from, wave, children, ...rest }) {
  return <section className="console-home">
    <div className="handheld">
      <div className="lcd-status"><span>{left}</span><span>{right}</span></div>
      <div className="lcd-screen" {...rest}>
        <Pixels from={from} wave={wave} />
        {children}
      </div>
    </div>
    <SiteFooter />
  </section>;
}

/* What A does here, if it isn't a list. */
const PressA = React.forwardRef(({ as: Tag = 'span', children, ...rest }, ref) => <Tag className="press-a" ref={ref} {...rest}><i aria-hidden="true">A</i>{children}</Tag>);

/* ---- Home: the title screen. Who, what, and where to go. ---- */
function PhoneHome({ buttons, onOpen, keep }) {
  return <PhoneScreen left="Player 01" right={<React.Fragment><Led />Open to work</React.Fragment>} from={[0.5, 0.2]}>
    <div className="lcd-copy phone-title" data-lit><p className="console-label">Hello, I’m</p><h1 tabIndex="-1">Rapheal Suber<span className="pixel-cursor" aria-hidden="true">_</span></h1><p className="lcd-role">UX engineer and product designer.</p><p className="lcd-intro">{HOME_INTRO}</p></div>
    <Picks label="Pages" buttons={buttons} keep={keep} onBack={() => document.querySelector('.menu-key').click()} items={SITE_NAV.map(([id, label]) => ({ name: id, body: <React.Fragment><strong>{label}</strong><span>{CONSOLE_KEYS[id]}</span></React.Fragment>, ...viewLink(id, onOpen) }))} />
  </PhoneScreen>;
}

/* ---- About: who I am, and three lists behind it. `part` says which one is open. ---- */
const years = (period) => { const [from, to = from] = period.match(/\d{4}/g); return from === to ? from : from + '–' + to.slice(2); };
function PhoneAbout({ buttons, part, onOpen, onBack }) {
  const picked = React.useRef(0), job = React.useRef(0);
  if (part === 'jobs') return <PhoneScreen key="jobs" left="Player 01" right={JOBS.length + ' jobs'} from={[0.1, 0]}>
    <h1 className="phone-head" tabIndex="-1" data-lit>Where I’ve worked</h1>
    <Picks as="div" label="Jobs" className="picks-jobs" buttons={buttons} keep={job} onBack={onBack} items={JOBS.map(([company, role, period], i) => (
      { name: company, onClick: () => onOpen(i), body: <React.Fragment><strong>{company}</strong><span>{years(period)}</span><em>{role}</em></React.Fragment> }))} />
  </PhoneScreen>;
  if (typeof part === 'number') return <PhoneJob key="job" at={part} buttons={buttons} onBack={onBack} onTurn={(i) => { job.current = i; onOpen(i, true); }} />;
  const facts = part && SPECS.filter(([name]) => PHONE_FACTS[part].includes(name));
  if (facts) return <PhoneScreen key={part} left="About" right="Player 01" from={[0.1, 0]}>
    <PhoneFacts title={ABOUT_PARTS[part][0]} facts={facts} buttons={buttons} onBack={onBack} />
  </PhoneScreen>;
  return <PhoneScreen key="me" left="Player 01" right={<React.Fragment><Led />Open to work</React.Fragment>} from={[0.1, 0]}>
    <div className="lcd-copy" data-lit><h1 tabIndex="-1">{ABOUT_TITLE}</h1>{ABOUT_INTRO.map((text, i) => <p className={'lcd-intro' + (i ? ' if-tall' : '')} key={i}>{text}</p>)}</div>
    <Picks as="div" label="More about me" className="picks-about" buttons={buttons} keep={picked} onBack={onBack} items={[
      ...Object.entries(ABOUT_PARTS).map(([id, [name, words]]) => ({ name, onClick: () => onOpen(id), body: <React.Fragment><strong>{name}</strong><span>{words}</span></React.Fragment> })),
      { name: 'resume', href: RESUME, target: '_blank', rel: 'noopener', body: <React.Fragment><strong>My resume</strong><span>PDF</span></React.Fragment> },
    ]} />
  </PhoneScreen>;
}

function PhoneFacts({ title, facts, buttons, onBack }) {
  const link = React.useRef(null);
  useButtons(buttons, { a: () => link.current.click(), b: onBack });
  return <div className="phone-page" data-lit>
    <h1 className="phone-head" tabIndex="-1">{title}</h1>
    <dl className="phone-facts">{facts.map(([name, text]) => <div key={name}><dt className="console-label">{name}</dt><dd>{text.replace(/ · /g, '\u00a0· ')}</dd></div>)}</dl>
    <PressA as="a" ref={link} href={RESUME} target="_blank" rel="noopener">Read my resume</PressA>
  </div>;
}

/* One job. Left and right go to the others. */
function PhoneJob({ at, buttons, onBack, onTurn }) {
  const [company, role, period, words, study] = JOBS[at], does = React.useRef(null);
  const go = (by) => onTurn((at + by + JOBS.length) % JOBS.length);
  useButtons(buttons, {
    pad: (side, down) => { if (down) go(side === 'right' || side === 'down' ? 1 : -1); },
    a: () => does.current.querySelector('.press-a').click(),
    b: onBack,
  });
  return <PhoneScreen left={period} right={`${at + 1} of ${JOBS.length}`} from={[0.5, 0]} wave={at} {...useSwipe(go)}>
    <div className="phone-page" data-lit key={at} ref={does}>
      <h1 className="phone-head" tabIndex="-1">{company}</h1>
      <p className="phone-role">{role}</p>
      <p className="lcd-intro">{words}</p>
      {study ? <PressA as="a" href={study}>Read the case study</PressA> : <PressA as="button" type="button" onClick={() => go(1)}>Next job</PressA>}
    </div>
  </PhoneScreen>;
}

/* ---- Currently: everything on the shelf, one at a time. ----
   The shelf itself is small here: one bar for each thing on it. The pad goes along it, and so does
   a finger. Up and down go to the next kind. A plays the clip, right here on the screen. */
function PhoneCurrently({ buttons, onBack }) {
  const today = FEATURED[dayIndex() % FEATURED.length];
  const [at, setAt] = React.useState(() => ON_SHELF.indexOf(today));
  const [playing, setPlaying] = React.useState(false);
  const it = ON_SHELF[at], [site, href] = LINKS[it.m](it.t), does = React.useRef(null), shelf = React.useRef(null);
  const to = (i) => { setPlaying(false); setAt((i + ON_SHELF.length) % ON_SHELF.length); };
  const go = (by) => to(at + by);
  const jump = (by) => {
    const kind = SHELF_GROUPS.findIndex((group) => group.m === it.m) + by;
    to(ON_SHELF.indexOf(SHELF_GROUPS[(kind + SHELF_GROUPS.length) % SHELF_GROUPS.length].items[0]));
  };
  useButtons(buttons, {
    pad: (side, down) => { if (down) (side === 'up' || side === 'down' ? jump : go)(side === 'left' || side === 'up' ? -1 : 1); },
    a: () => does.current.querySelector('.press-a').click(),
    b: playing ? () => setPlaying(false) : onBack,
  });
  // The bar nearest to the finger
  const under = (e) => {
    const away = [...shelf.current.querySelectorAll('i')].map((bar) => { const box = bar.getBoundingClientRect(); return Math.abs(box.left + box.width / 2 - e.clientX); });
    const near = away.indexOf(Math.min(...away));
    if (near !== at) to(near);
  };
  const onKey = (e) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (by) { e.preventDefault(); go(by); }
  };
  // A cover comes up from its place on the shelf.
  const place = () => middleOf(document.querySelector('.mini-shelf .is-on'));
  const { ask, on, page } = CLIPS[it.m] || {};
  return <PhoneScreen left={it === today ? <React.Fragment><Led />Now playing</React.Fragment> : 'On the shelf'} right={MEDIUM_LABEL[it.m]} wave={at}
    from={(screen) => { const [x, y] = place(); return [(x - screen.left) / screen.width, (y - screen.top) / screen.height]; }}>
    <h1 className="sr-only" tabIndex="-1">Currently playing</h1>
    <div className={'phone-pick pick-' + it.m} ref={does} {...useSwipe(go)}>
      {playing && <Clip of={it} />}
      <div className="pick-now" hidden={playing}>
        <div>
          <Cover of={it} from={place} cell={1.5} align={[0, 0]} lively />
          <div className="pick-words" data-lit key={at} style={{ '--long': Math.max(...it.t.split(' ').map((word) => word.length)) }}>
            <h2>{it.t}</h2>
            {it.by && <p><span>{it.by}<i>, </i></span><span>{it.yr}</span></p>}
          </div>
        </div>
      </div>
      {!playing && it.note && <p className="lcd-intro" data-lit key={'note' + at}>{it.note}</p>}
      <div className="pick-keys" data-lit key={'keys' + at}>
        {playing ? <PressA as="a" href={page(it.clip[0])} target="_blank" rel="noopener">Open in {on}</PressA>
          : it.clip ? <PressA as="button" type="button" onClick={() => setPlaying(true)}>{ask}</PressA>
          : <PressA as="a" href={href} target="_blank" rel="noopener">Open in {site}</PressA>}
        {playing ? <button type="button" className="pick-also" onClick={() => setPlaying(false)}>Stop</button>
          : it.clip && <a className="pick-also" href={href} target="_blank" rel="noopener">{site} ↗&#xFE0E;</a>}
      </div>
    </div>
    <div className="mini-shelf" ref={shelf} role="slider" tabIndex="0" aria-label="The shelf" aria-valuemin="1" aria-valuemax={ON_SHELF.length} aria-valuenow={at + 1} aria-valuetext={`${it.t}, ${MEDIUM_LABEL[it.m]}`}
      onKeyDown={onKey} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); under(e); }} onPointerMove={(e) => { if (e.buttons) under(e); }}>
      {SHELF_GROUPS.map((group) => <div key={group.m} style={{ '--n': group.items.length }} className={group.m === it.m ? 'is-on-now' : undefined}>
        <div>{group.items.map((one) => <i key={one.t} className={one === it ? 'is-on' : undefined} style={{ height: Math.round(spineSize(one)[1] / 2.55) + '%' }} />)}</div>
        <span>{group.name}</span>
      </div>)}
    </div>
  </PhoneScreen>;
}

/* ---- Contact ---- */
function PhoneContact({ buttons, onBack }) {
  const [copied, copy] = useCopyAddress();
  return <PhoneScreen left="Player 2" right={<React.Fragment><Led />Ready</React.Fragment>} from={[0.1, 0]}>
    <div className="lcd-copy" data-lit>
      <h1 tabIndex="-1">{CONTACT_TITLE}</h1>
      <p className="lcd-intro">{LOOKING_FOR}<span className="if-room"> {GOOD_FIT}</span></p>
    </div>
    <Picks as="div" label="Ways to reach me" className="picks-email" buttons={buttons} onBack={onBack} items={[
      { name: 'send', href: 'mailto:' + CONTACT_EMAIL, body: <React.Fragment><strong>Send an email</strong><span id="contact-email">{CONTACT_EMAIL}</span></React.Fragment> },
      { name: 'copy', onClick: copy, body: <strong>{copied ? 'Copied' : 'Copy it'}</strong> },
      ...ELSEWHERE.map(([name, , href]) => ({ name, href, target: '_blank', rel: 'noopener', body: <strong>{name}</strong> })),
    ]} />
    <span role="status" className="sr-only">{copied ? 'Email address copied' : ''}</span>
  </PhoneScreen>;
}

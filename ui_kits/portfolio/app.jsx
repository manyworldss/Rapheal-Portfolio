/* ============================================================
   Portfolio — section content + console composition.
   Home is the console; every button opens its own screen,
   framed by the same shell and LCD banner.
   Case-study records live in work.jsx.
   ============================================================ */
const { useState: useAppState } = React;

/* What About says. A phone shows the same words in parts (phone.jsx). */
const ABOUT_TITLE = 'A little about me';
const ABOUT_INTRO = [
  'I’m a UX engineer and product designer studying Human Factors Psychology at Embry-Riddle.',
  'I like the look and feel of a product, and I care just as much about whether it works for the person using it.',
];
const RESUME = 'assets/Rapheal-Suber-Resume.pdf';
const SPECS = [
  ['Design', 'Figma · prototyping · interaction design · design systems · accessibility'],
  ['Research', 'Interviews · surveys · usability testing · heuristic evaluation · rubric design'],
  ['Build', 'SwiftUI · React · TypeScript · HTML and CSS · Python · Claude Code · Cursor'],
  ['Education', 'B.S. Human Factors Psychology (STEM) · Embry-Riddle Aeronautical University · Expected March 2028 · GPA 3.7/4.0'],
  ['Coursework', 'HCI · Cognitive Systems Engineering · Research Methods · Technical Writing · HFES member'],
];
/* Company, role, dates, what I did, and its case study if it has one. */
const JOBS = [
  ['Birk Aerosystems', 'Software Engineer · Contract', 'Oct 2026 – Dec 2026', 'Interviewed and surveyed staff, then built Birk Metrics, now used at two sites. It cut audit prep from an estimated 90 to 120 team hours a week to a couple of hours. I also automated the certification reminders a manager emailed to about 60 suppliers by hand, and built a project board used by 15 engineers, quality staff, and assemblers.', 'birk.html'],
  ['Handshake AI', 'AI Evaluation Specialist · Contract', 'Oct 2025 – Oct 2026', 'Evaluated 500+ AI-generated interfaces and reasoning tasks. Built a taxonomy of interface and interaction defects that a 12 person team adopted, and wrote seven rubrics, used by hundreds of contractors, for how a coding agent talks to developers.'],
  ['Prox', 'UX Engineer · Contract', 'Apr 2026 – June 2026', 'Redesigned onboarding for a grocery savings app around a three to five minute wait, and took it from 28 screens to 12. The founder reported sign ups up 30 to 40%. I also shipped SwiftUI features for the iPhone app.', 'prox.html'],
  ['Wazzle AI', 'Software Engineer · Part Time', 'Aug 2023 – Sept 2025', 'Turned survey, email, and in app feedback into onboarding fixes that helped cut monthly support tickets from about 120 to 60. Helped find and fix a six second sign up delay, and shipped three features across UX and frontend.'],
  ['Greenville County', 'Technical Support Engineer', 'June 2018 – Dec 2022', 'Trained election officials and poll workers, and presented election technology in more than 20 sessions to over 300 people. Cut device setup for new employees and contractors from two hours to under 30 minutes.'],
];
const ABOUT_PARTS = { jobs: ['Where I’ve worked', JOBS.length + ' jobs'], skills: ['What I work with', 'Skills'], school: ['What I’m studying', 'Degree'] };
const PHONE_FACTS = { skills: ['Design', 'Research', 'Build'], school: ['Education', 'Coursework'] };

function AboutContent() {
  return (
    <div>
      <div className="about-grid">
        <div className="about-intro">
          {ABOUT_INTRO.map((text) => <p key={text}>{text}</p>)}
          <a className="console-button about-resume" href={RESUME} target="_blank" rel="noopener">Read my resume (PDF) ↗&#xFE0E;</a>
        </div>
        <div className="spec-sheet">
          {SPECS.map(([k,v])=>(
            <div key={k} className="spec">
              <div className="console-label">{k}</div>
              <div>{v.replace(/ · /g, '\u00a0· ')}</div>
            </div>
          ))}
        </div>
      </div>
      <section className="experience-list" aria-labelledby="experience-heading">
        <h2 id="experience-heading">Where I’ve worked</h2>
        {JOBS.map(([company, role, period, description]) => (
          <article key={company}>
            <div><h3>{company}</h3><p className="experience-role">{role}</p><p className="experience-dates">{period}</p></div>
            <p>{description}</p>
          </article>
        ))}
      </section>
    </div>
  );
}

const CONTACT_TITLE = 'Let’s work together';
const LOOKING_FOR = 'I’m looking for contract work now, and an internship for summer 2027.';
const GOOD_FIT = 'UX engineering, product design, human factors, human-AI interaction, and UX research are all a good fit.';
const ELSEWHERE = [
  ['LinkedIn', 'in/raphealsuber', 'https://www.linkedin.com/in/raphealsuber/'],
  ['GitHub', 'manyworldss', 'https://github.com/manyworldss'],
  ['Resume', 'Read the PDF', RESUME],
];

function useCopyAddress() {
  const [copied, setCopied] = useAppState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch (e) {
      // Clipboard blocked: select the address so it can be copied by hand.
      const el = document.getElementById('contact-email');
      const range = document.createRange(); range.selectNodeContents(el);
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
    }
  };
  return [copied, copy];
}

function ContactContent() {
  const [copied, copy] = useCopyAddress();
  return (
    <div className="contact-grid">
      <div className="lcd-screen lcd-live contact-card">
        <Pixels />
        <div className="lcd-status"><span>Player 2</span><span><Led />Ready</span></div>
        <div className="contact-card-body">
          <h2>Email me</h2>
          <p id="contact-email" className="contact-email">{CONTACT_EMAIL}</p>
          <div className="contact-actions">
            <a className="start-button" href={'mailto:' + CONTACT_EMAIL}><span className="press" aria-hidden="true">▶&#xFE0E;</span> Send an email</a>
            <button className={'start-button ghost' + (copied ? ' is-done' : '')} onClick={copy}>{copied ? '✓ Copied' : 'Copy address'}</button>
          </div>
          <span role="status" className="sr-only">{copied ? 'Email address copied' : ''}</span>
        </div>
      </div>
      <div className="contact-side">
        {ELSEWHERE.map(([name, words, href]) => <a className="contact-tile" href={href} target="_blank" rel="noopener" key={name}>
          <span className="console-label">{name}</span><strong>{words}</strong><b aria-hidden="true">↗&#xFE0E;</b>
        </a>)}
      </div>
    </div>
  );
}

/* ---- Banner sprites: one small ASCII loop per channel ---- */
const bannerPad = (s, w) => s + ' '.repeat(Math.max(0, w - s.length));

/* About: player one walks to the star while the XP bar fills, then levels up. */
function walkerFrames() {
  const out = [];
  const scene = (head, x, arms, legs, xp, top) => [
    bannerPad(top, 20), head, bannerPad(' '.repeat(x) + arms, 20), bannerPad(' '.repeat(x) + legs, 20),
    ' ' + '='.repeat(18) + ' ', bannerPad(' XP [' + '#'.repeat(xp) + '-'.repeat(12 - xp) + ']', 20),
  ].join('\n');
  for (let x = 1; x <= 15; x++) {
    const head = bannerPad(' '.repeat(x) + ' o ', 20).split('');
    if (x < 15) head[17] = '*';
    out.push(scene(head.join(''), x, '/|\\', x % 2 ? '/ \\' : ' | ', Math.round(((x - 1) / 14) * 12), ' PLAYER 1'));
  }
  for (let b = 0; b < 5; b++) {
    out.push(scene(bannerPad(' '.repeat(15) + '\\o/', 20), 15, ' | ', '/ \\', 12, b % 2 ? ' PLAYER 1' : ' PLAYER 1  LEVEL UP!'));
  }
  return out;
}

/* Contact: an envelope sends out a signal, with a blinking prompt. */
function signalFrames() {
  const env = [' .--------. ', ' |\\      /| ', " | '.__.' | ", " '--------' "];
  const out = [];
  for (let f = 0; f < 8; f++) {
    const waves = [0, 1, 2].map((i) => (i < Math.min(f, 3) ? ')  ' : '   ')).join('');
    out.push([env[0], env[1] + ' ' + waves, env[2] + ' ' + waves, env[3], f % 2 ? '' : ' > PRESS START']
      .map((r) => bannerPad(r, 22)).join('\n'));
  }
  return out;
}

const BANNER_ART = {
  about:     { frames: walkerFrames(),    fps: 6 },
  contact:   { frames: signalFrames(),    fps: 4 },
};

/* `plain` skips the LCD banner for views that bring their own console. */
function SectionView({ title, intro, art, plain, children }) {
  // The intro prints in once the title has finished typing.
  const printDelay = 180 + title.length * 55 + 120;
  return (
    <div className="section-view">
      {plain ? <header className="view-in plain-head">
        <h1 tabIndex="-1"><TypeOn text={title} /></h1>
        {intro && <p>{intro}</p>}
      </header> : <header className="view-in screen-shell">
        <div className="lcd-screen lcd-live screen-banner">
          <Pixels from={[0, 0.5]} />
          <div data-lit>
            <h1 tabIndex="-1"><TypeOn text={title} /></h1>
            {intro && <p className="banner-intro" style={{ '--print-delay': printDelay + 'ms' }}>{intro}</p>}
          </div>
          {art && <div data-lit><AsciiLoop className="banner-art" frames={art.frames} fps={art.fps} /></div>}
        </div>
      </header>}
      <div className="view-in view-in-2">{children}</div>
      <SiteFooter />
    </div>
  );
}

const VIEW_TITLES = Object.fromEntries(SITE_NAV);
const HOME_TITLE = document.title;
const viewFromHash = () => {
  const h = location.hash.slice(1);
  return VIEW_TITLES[h] ? h : (h === '' ? 'home' : null);
};
const jumpTo = (top) => window.scrollTo({ top, behavior: 'instant' });
const focusHeading = () => { const h = document.querySelector('main h1'); if (h) h.focus({ preventScroll: true }); };

function App() {
  const [view, setView] = useAppState(viewFromHash() || 'home');
  const [part, setPart] = useAppState(null); // on a phone, what's open in About
  const [game, setGame] = useAppState(0);    // on a phone, which game is on the screen, or none
  const shown = React.useRef([view, part]);
  const phone = useMedia(PHONE), buttons = React.useRef({}), speaker = React.useRef(null);
  const picked = React.useRef(Math.max(0, SITE_NAV.findIndex(([id]) => id === view)));
  const playing = phone && game > 0;

  // The console goes to its new place, see js/light.js. The pause screen has its own way out, and so
  // does a phone when you swipe back.
  const show = (id, { y = 0, part = null } = {}, still) => {
    const swap = () => { ReactDOM.flushSync(() => { setView(id); setPart(part); setGame(0); }); jumpTo(y); };
    if (still || (id === view && part === shown.current[1] && !game) || isPaused()) swap(); else light.turn('view', swap);
  };

  // Each view remembers how far down it was, so Back returns to the same spot. `under` is on a
  // screen that was opened from the one above it, so B can go back the way you came.
  const goTo = (id, part = null) => {
    if (id !== view || part !== shown.current[1]) {
      history.replaceState({ ...history.state, y: window.scrollY }, '');
      history.pushState({ part, under: part !== null || view === 'home' }, '', id === 'home' ? location.pathname + location.search : '#' + id);
    }
    show(id, { part });
  };
  const back = () => { if (history.state?.under) history.back(); else goTo(part === null ? 'home' : view, typeof part === 'number' ? 'jobs' : null); };

  // Keep the view in sync with Back/Forward and hand-typed hashes.
  const latest = React.useRef(show);
  latest.current = show;
  React.useEffect(() => {
    const sync = (e) => {
      const next = viewFromHash();
      if (next) latest.current(next, e.state || {}, e.hasUAVisualTransition);
    };
    addEventListener('popstate', sync);
    return () => removeEventListener('popstate', sync);
  }, []);

  // A new view gets its own page title, and focus moves to its heading.
  React.useLayoutEffect(() => {
    document.title = view === 'home' ? HOME_TITLE : VIEW_TITLES[view] + ' | Rapheal Suber';
    if (shown.current.join() !== [view, part].join()) focusHeading();
    shown.current = [view, part];
  }, [view, part]);

  // On a phone, the game takes over the screen, and quitting brings back what was on it.
  const play = (n) => light.turn('view', () => ReactDOM.flushSync(() => setGame(n)));
  // Going from one job to the next is still the same place, so Back leaves them all.
  const openPart = (to, turn) => {
    if (!turn) { goTo('about', to); return; }
    history.replaceState({ ...history.state, part: to }, '');
    setPart(to);
  };

  return (
    <div className={'site' + (phone ? ' is-console' : '')}>
      <a className="skip-link" href="#top" onClick={(e) => { e.preventDefault(); focusHeading(); }}>Skip to the content</a>
      <Nav onOpen={goTo} view={view} />
      <main id="top">
        {playing ? <PhoneScreen left="Rally" right="Press B to quit">
          <RallyGame key={game} onOpen={goTo} speaker={speaker} phone={{ buttons, onQuit: () => play(0) }} />
        </PhoneScreen> : <React.Fragment>
        {view === 'home' && (phone ? <PhoneHome buttons={buttons} onOpen={goTo} keep={picked} /> : <Hero onOpen={goTo} />)}
        {view === 'work' && (
          <SectionView title="Case studies" plain>
            <CaseStudies items={WORK} phone={phone && buttons} onBack={back} />
            {!phone && <SignOff onOpen={goTo} current="work" />}
          </SectionView>
        )}
        {view === 'about' && (phone ? <PhoneAbout buttons={buttons} part={part} onOpen={openPart} onBack={back} /> :
          <SectionView title={ABOUT_TITLE} art={BANNER_ART.about}>
            <AboutContent />
            <SignOff onOpen={goTo} current="about" />
          </SectionView>
        )}
        {view === 'currently' && (phone ? <PhoneCurrently buttons={buttons} onBack={back} /> :
          <SectionView title="Currently playing" plain
            intro="Films, shows, books, and records I keep coming back to. There’s a new pick every day.">
            <Currently />
            <SignOff onOpen={goTo} current="currently" />
          </SectionView>
        )}
        {view === 'contact' && (phone ? <PhoneContact buttons={buttons} onBack={back} /> :
          <SectionView title={CONTACT_TITLE} art={BANNER_ART.contact} intro={LOOKING_FOR + ' ' + GOOD_FIT}>
            <ContactContent />
          </SectionView>
        )}
        </React.Fragment>}
      </main>
      {phone && <Deck buttons={buttons} speaker={speaker} onPlay={() => play(game + 1)} />}
    </div>
  );
}

// All at once, so the first picture of the page already has everything on it.
ReactDOM.flushSync(() => ReactDOM.createRoot(document.getElementById('root')).render(<App />));

/* ============================================================
   Portfolio — section content + console composition.
   Home is the console; every button opens its own screen,
   framed by the same shell and LCD banner.
   Case-study records live in work.jsx.
   ============================================================ */
const { useState: useAppState } = React;

function AboutContent() {
  return (
    <div>
      <div className="about-grid">
        <div className="about-intro">
          <p>
            I’m a UX engineer and product designer studying Human Factors Psychology at Embry-Riddle. I like the look and feel of a product, and I care just as much about whether it works for the person using it.
          </p>
          <p>
            Most recently I designed and built internal tools for an aerospace company, including one that non-technical staff use at two sites.
          </p>
          <a className="console-button about-resume" href="assets/Rapheal-Suber-Resume.pdf" target="_blank" rel="noopener">Read my resume (PDF) ↗&#xFE0E;</a>
        </div>
        <div className="spec-sheet">
          {[
            ['Focus', 'UX engineering · product design · human factors · human-AI interaction'],
            ['Design', 'Figma · prototyping · interaction design · design systems · accessibility'],
            ['Research', 'Interviews · surveys · usability testing · heuristic evaluation · rubric design'],
            ['Build', 'SwiftUI · React · TypeScript · HTML and CSS · Python · Claude Code · Cursor'],
            ['Education', 'B.S. Human Factors Psychology (STEM) · Embry-Riddle Aeronautical University · Expected March 2028 · GPA 3.7/4.0'],
            ['Coursework', 'HCI · Cognitive Systems Engineering · Research Methods · Technical Writing · HFES member'],
          ].map(([k,v])=>(
            <div key={k} className="spec">
              <div className="console-label">{k}</div>
              <div>{v.replace(/ · /g, '\u00a0· ')}</div>
            </div>
          ))}
        </div>
      </div>
      <section className="experience-list" aria-labelledby="experience-heading">
        <h2 id="experience-heading">Where I’ve worked</h2>
        {[
          ['Birk Aerosystems', 'Software Engineer · Contract', 'Oct 2026 – Dec 2026', 'Interviewed and surveyed staff, then designed and built Birk Metrics, now used at two sites. It cut audit prep from an estimated 90 to 120 team hours a week to a couple of hours. I also automated the certification reminders a manager emailed to about 60 suppliers by hand, and built a project board used by 15 engineers, quality staff, and assemblers.'],
          ['Handshake AI', 'AI Evaluation Specialist · Contract', 'Oct 2025 – Oct 2026', 'Evaluated 500+ AI-generated interfaces and reasoning tasks. Built a taxonomy of interface and interaction defects that a 12 person team adopted, and wrote seven rubrics, used by hundreds of contractors, for how a coding agent talks to developers.'],
          ['Prox', 'UX Engineer · Contract', 'Apr 2026 – June 2026', 'Redesigned onboarding for a grocery savings app around a three to five minute wait, and took it from 28 screens to 12. The founder reported sign ups up 30 to 40%. I also shipped SwiftUI features for the iPhone app.'],
          ['Wazzle AI', 'Software Engineer · Part Time', 'Aug 2023 – Sept 2025', 'Turned survey, email, and in app feedback into onboarding fixes that helped cut monthly support tickets from about 120 to 60. Helped find and fix a six second sign up delay, and shipped three features across UX and frontend.'],
          ['Greenville County', 'Technical Support Engineer', 'June 2018 – Dec 2022', 'Trained election officials and poll workers, and presented election technology in more than 20 sessions to over 300 people. Cut device setup for new employees and contractors from two hours to under 30 minutes.'],
        ].map(([company, role, period, description], i) => (
          <Reveal as="article" key={company} delay={i * 70} y="12px">
            <div><h3>{company}</h3><p className="experience-role">{role}</p><p className="experience-dates">{period}</p></div>
            <p>{description}</p>
          </Reveal>
        ))}
      </section>
    </div>
  );
}

function ContactContent() {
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
  return (
    <div className="contact-grid">
      <div className="lcd-screen lcd-live contact-card">
        <div className="lcd-status"><span>Player 2</span><span><Led />Ready</span></div>
        <div className="contact-card-body">
          <h2>Email me</h2>
          <p id="contact-email" className="contact-email">{CONTACT_EMAIL}</p>
          <div className="contact-actions">
            <a className="start-button" href={'mailto:' + CONTACT_EMAIL}><span className="press" aria-hidden="true">▶&#xFE0E;</span> Send an email</a>
            <button className="start-button ghost" onClick={copy}>{copied ? '✓ Copied' : 'Copy address'}</button>
          </div>
          <span role="status" className="sr-only">{copied ? 'Email address copied' : ''}</span>
          <p className="contact-roles">I’m open to roles in UX engineering, product design, human factors, human-AI interaction and UX research.</p>
        </div>
      </div>
      <div className="contact-side">
        <a className="contact-tile" href="https://www.linkedin.com/in/raphealsuber/" target="_blank" rel="noopener">
          <span className="console-label">LinkedIn</span><strong>in/raphealsuber</strong><b aria-hidden="true">↗&#xFE0E;</b>
        </a>
        <a className="contact-tile" href="https://github.com/manyworldss" target="_blank" rel="noopener">
          <span className="console-label">GitHub</span><strong>manyworldss</strong><b aria-hidden="true">↗&#xFE0E;</b>
        </a>
        <a className="contact-tile" href="assets/Rapheal-Suber-Resume.pdf" target="_blank" rel="noopener">
          <span className="console-label">Resume</span><strong>Read the PDF</strong><b aria-hidden="true">↗&#xFE0E;</b>
        </a>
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

/* Currently: equalizer bars. */
function equalizerFrames() {
  const out = [];
  for (let f = 0; f < 24; f++) {
    const h = [0, 1, 2, 3, 4, 5, 6].map((i) => 1 + Math.round(4 * Math.abs(Math.sin(f * 0.55 + i * 1.7) * Math.cos(f * 0.21 + i * 0.6))));
    const rows = [];
    for (let r = 5; r >= 1; r--) rows.push(h.map((v) => (v >= r ? '##' : '  ')).join(' '));
    rows.push('-'.repeat(20));
    out.push(rows.join('\n'));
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
  currently: { frames: equalizerFrames(), fps: 6 },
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
        <p>{intro}</p>
      </header> : <header className="view-in screen-shell">
        <div className="lcd-screen lcd-live screen-banner">
          <div>
            <h1 tabIndex="-1"><TypeOn text={title} /></h1>
            {intro && <p className="banner-intro" style={{ '--print-delay': printDelay + 'ms' }}>{intro}</p>}
          </div>
          {art && <AsciiLoop className="banner-art" frames={art.frames} fps={art.fps} />}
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
const jumpTo = (top) => requestAnimationFrame(() => window.scrollTo({ top, behavior: 'instant' }));
const focusHeading = () => { const h = document.querySelector('main h1'); if (h) h.focus({ preventScroll: true }); };

function App() {
  const [view, setView] = useAppState(viewFromHash() || 'home');
  const shown = React.useRef(view);

  // Each view remembers how far down it was, so Back returns to the same spot.
  const goTo = (id) => {
    if (id !== view) {
      history.replaceState({ y: window.scrollY }, '');
      history.pushState(null, '', id === 'home' ? location.pathname + location.search : '#' + id);
      setView(id);
    }
    jumpTo(0);
  };

  // Keep the view in sync with Back/Forward and hand-typed hashes.
  React.useEffect(() => {
    const sync = (e) => {
      const next = viewFromHash();
      if (!next) return;
      setView(next);
      jumpTo((e.state && e.state.y) || 0);
    };
    addEventListener('popstate', sync);
    return () => removeEventListener('popstate', sync);
  }, []);

  // A new view gets its own page title, and focus moves to its heading.
  React.useEffect(() => {
    document.title = view === 'home' ? HOME_TITLE : VIEW_TITLES[view] + ' | Rapheal Suber';
    if (shown.current !== view) focusHeading();
    shown.current = view;
  }, [view]);

  return (
    <React.Fragment>
      <a className="skip-link" href="#top" onClick={(e) => { e.preventDefault(); focusHeading(); }}>Skip to the content</a>
      <Nav onOpen={goTo} view={view} />
      <main id="top">
        {view === 'home' && <Hero onOpen={goTo} />}
        {view === 'work' && (
          <SectionView title="Case studies" plain
            intro="What I made, why I made it that way, and what I know about how it worked.">
            <CaseStudies items={WORK} />
            <SignOff onOpen={goTo} current="work" />
          </SectionView>
        )}
        {view === 'about' && (
          <SectionView title="A little about me" art={BANNER_ART.about}>
            <AboutContent />
            <SignOff onOpen={goTo} current="about" />
          </SectionView>
        )}
        {view === 'currently' && (
          <SectionView title="Currently playing" art={BANNER_ART.currently}
            intro="The films, shows, books, and records I keep coming back to. A new pick loads each day.">
            <Currently />
            <SignOff onOpen={goTo} current="currently" />
          </SectionView>
        )}
        {view === 'contact' && (
          <SectionView title="Let’s work together" art={BANNER_ART.contact}
            intro="I’m looking for contract work now, and for human factors, UX and product design internships for summer 2027. Email is the best way to reach me.">
            <ContactContent />
          </SectionView>
        )}
      </main>
    </React.Fragment>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);

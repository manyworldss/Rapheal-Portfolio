/* ============================================================
   Currently playing: the art that stays with me. One featured
   pick with a personal note, changed daily, plus a shelf you can
   pull anything off. Shuffle re-rolls the pick.
   ============================================================ */
const { useState: useCurState } = React;

/* medium → external search link (robust search URLs, never dead deep-links) */
const LINKS = {
  film:   (t) => ['Letterboxd',   'https://letterboxd.com/search/films/' + encodeURIComponent(t) + '/'],
  series: (t) => ['Rotten Tomatoes', 'https://www.rottentomatoes.com/search?search=' + encodeURIComponent(t)],
  book:   (t) => ['Goodreads',    'https://www.goodreads.com/search?q=' + encodeURIComponent(t)],
  sound:  (t) => ['Apple Music',  'https://music.apple.com/us/search?term=' + encodeURIComponent(t)],
};
const MEDIUM_LABEL = { film: 'Film', series: 'Series', book: 'Book', sound: 'Music' };

/* Featured-eligible picks carry a personal note. */
const FEATURED = [
  { t: 'Dune', by: 'Denis Villeneuve', yr: '2021', m: 'film',
    note: "The scale is impressive, but I like the sound design and the quiet scenes just as much." },
  { t: 'Akira', by: 'Katsuhiro Otomo', yr: '1988', m: 'film',
    note: "The animation still holds up decades later, and so does the way Neo-Tokyo is built." },
  { t: 'Memories of Murder', by: 'Bong Joon-ho', yr: '2003', m: 'film',
    note: "A crime film that spends a lot of its time on uncertainty and what an investigation can’t do." },
  { t: 'The Wire', by: 'David Simon', yr: '2002', m: 'series',
    note: "It shows how institutions shape the decisions people make, even when they want to do the right thing." },
  { t: 'Chernobyl', by: 'Craig Mazin', yr: '2019', m: 'series',
    note: "I like this one for the human factors. Communication, authority, and equipment all played a part in the disaster." },
  { t: 'The Brothers Karamazov', by: 'Fyodor Dostoevsky', yr: '1880', m: 'book',
    note: "The questions about morality, faith, and responsibility are what make it for me." },
  { t: 'Meditations', by: 'Marcus Aurelius', yr: '180 AD', m: 'book',
    note: "His own notes on responsibility, judgment, and dealing with things you can’t control." },
  { t: 'To Pimp a Butterfly', by: 'Kendrick Lamar', yr: '2015', m: 'sound',
    note: "There’s a lot to unpack here, in the music and in the ideas Kendrick gets into." },
  { t: 'Hyperion', by: 'Dan Simmons', yr: '1989', m: 'book',
    note: "It tells one big story through several different people. The way it’s put together is part of what I like." },
  { t: 'Mindhunter', by: 'Joe Penhall', yr: '2017', m: 'series',
    note: "My favorite parts are the interviews, and watching them work out a research method." },
];

/* The rest of the shelf, title and medium only. */
const SHELF = [
  { t: 'Parasite', m: 'film' }, { t: 'Blade Runner', m: 'film' }, { t: 'Pulp Fiction', m: 'film' },
  { t: 'The Thing', m: 'film' }, { t: 'A Clockwork Orange', m: 'film' }, { t: 'Get Out', m: 'film' },
  { t: 'Lawrence of Arabia', m: 'film' }, { t: 'Casino Royale', m: 'film' }, { t: 'Layer Cake', m: 'film' },
  { t: 'The Silence of the Lambs', m: 'film' }, { t: 'Menace II Society', m: 'film' }, { t: 'Boyz n the Hood', m: 'film' },
  { t: 'Sinners', m: 'film' }, { t: 'The Holdovers', m: 'film' }, { t: 'Drive My Car', m: 'film' },
  { t: 'Wind River', m: 'film' }, { t: 'Beasts of No Nation', m: 'film' }, { t: 'Inside Man', m: 'film' },
  { t: 'The Sopranos', m: 'series' }, { t: 'Breaking Bad', m: 'series' }, { t: 'Silicon Valley', m: 'series' },
  { t: 'Game of Thrones', m: 'series' }, { t: 'Shrinking', m: 'series' },
  { t: 'Crime and Punishment', m: 'book' }, { t: 'The Alchemist', m: 'book' },
  { t: 'Children of Blood and Bone', m: 'book' }, { t: 'The Prince', m: 'book' },
  { t: 'The Miseducation of Lauryn Hill', m: 'sound' }, { t: 'My Beautiful Dark Twisted Fantasy', m: 'sound' },
  { t: 'The College Dropout', m: 'sound' }, { t: 'Tame Impala', m: 'sound' },
  { t: 'Anderson .Paak', m: 'sound' }, { t: 'Kaytranada', m: 'sound' }, { t: 'Steve Lacy', m: 'sound' },
  { t: 'The Roots', m: 'sound' }, { t: 'Daft Punk', m: 'sound' },
];

/* What can be played: the trailer on the channel of whoever put the film or show out, with the
   name of that channel, or the record in Apple Music. A title that isn't here only gets a link. */
const CLIP_OF = {
  'Dune': ['8g18jFHCLXk', 'Warner Bros.'],
  'Akira': ['PQ3WfTBd17w', 'Crunchyroll Dubs'],
  'Memories of Murder': ['0n_HQwQU8ls', 'NEON'],
  'Parasite': ['isOGD_7hNIY', 'NEON'],
  'Blade Runner': ['iYhJ7Mf2Oxs', 'Warner Bros. Entertainment'],
  'Pulp Fiction': ['tGpTpVyI_OQ', 'Miramax'],
  'The Thing': ['ySvzHdtCiWE', 'Scream Factory TV'],
  'A Clockwork Orange': ['T54uZPI4Z8A', 'Warner Bros. Entertainment'],
  'Get Out': ['sRfnevzM9kQ', 'Universal Pictures'],
  'Lawrence of Arabia': ['_AznzZAlwVA', 'Park Circus'],
  'Casino Royale': ['U4NT78c-pYs', 'James Bond 007'],
  'The Silence of the Lambs': ['6iB21hsprAQ', 'Amazon MGM Studios'],
  'Boyz n the Hood': ['ZI-qlj-4cpk', 'Sony Pictures Entertainment'],
  'Sinners': ['bKGxHflevuk', 'Warner Bros.'],
  'The Holdovers': ['AhKLpJmHhIg', 'Focus Features'],
  'Drive My Car': ['6BPKPb_RTwI', 'Criterion'],
  'Wind River': ['E0qRHABxvfc', 'VVS Films'],
  'Beasts of No Nation': ['2xb9Ty-1frw', 'Netflix'],
  'The Wire': ['uDcQbk78CSw', 'HBO'],
  'Chernobyl': ['s9APLXM9Ei8', 'HBO'],
  'Mindhunter': ['evdxH50J3rs', 'Netflix'],
  'Silicon Valley': ['Vm4tx1O9GAc', 'HBO UK'],
  'Game of Thrones': ['BpJYNVhGf1s', 'Game of Thrones'],
  'Shrinking': ['YjHfjQDWl1A', 'Apple TV'],
  'To Pimp a Butterfly': ['1440828886'],
  'The Miseducation of Lauryn Hill': ['1276760743'],
  'My Beautiful Dark Twisted Fantasy': ['1440742903'],
  'The College Dropout': ['1412872568'],
  'Tame Impala': ['1440838039'], // Currents
  'Anderson .Paak': ['1065681363'], // Malibu
  'Kaytranada': ['1092026376'], // 99.9%
  'Steve Lacy': ['1631909576'], // Gemini Rights
  'The Roots': ['1440632803'], // Things Fall Apart
  'Daft Punk': ['697194953'], // Discovery
};
[...FEATURED, ...SHELF].forEach((it) => { it.clip = CLIP_OF[it.t]; });

function dayIndex() { return Math.floor(Date.now() / 86400000); }

/* Animated ASCII per medium, drawn on the "now playing" screen.
   A frame is a string, or a function for frames with random static.
   Frame 0 of each medium is the still shown with reduced motion. */
const npNoiseRow = (n) => Array.from({ length: n }, () => " .:'-=+*"[(Math.random() * 8) | 0]).join('');

/* Film: two reels turning while the strip runs underneath. */
const REEL_PLUS = ['  .-----.  ', ' /   |   \\ ', '|  --o--  |', ' \\   |   / ', "  '-----'  "];
const REEL_X    = ['  .-----.  ', ' /  \\ /  \\ ', '|    o    |', ' \\  / \\  / ', "  '-----'  "];
function filmFrames() {
  const out = [];
  for (let f = 0; f < 6; f++) {
    const reel = f % 2 ? REEL_X : REEL_PLUS;
    const rows = reel.map((r, i) => r + (i === 2 ? '--' : '  ') + r);
    const strip = '[] '.repeat(10).slice(f % 3, f % 3 + 23);
    rows.push(' ' + '_'.repeat(23), '|' + strip + '|', '|' + '_'.repeat(23) + '|');
    out.push(rows.join('\n'));
  }
  return out;
}

/* Series: a marquee and a bouncing dot on screen, then a channel change through static. */
function seriesFrames() {
  const top = ['        \\      /', '         \\    /', '  .-------\\--/-------.', '  | .--------------. |'];
  const bottom = ["  | '--------------' |", "  '------------------'"];
  const tv = (a, b) => [...top, '  | |' + a + '| |', '  | |' + b + '| |', ...bottom].join('\n');
  const marquee = '  NOW SHOWING  *  EPISODE 01  *';
  const out = [];
  for (let f = 0; f < 26; f++) {
    const a = (marquee + marquee).slice(f % marquee.length, f % marquee.length + 14);
    const p = f <= 13 ? f : 26 - f;
    out.push(tv(a, ' '.repeat(p) + 'o' + ' '.repeat(13 - p)));
  }
  for (let f = 0; f < 3; f++) out.push(() => tv(npNoiseRow(14), npNoiseRow(14)));
  return out;
}

/* Book: lines get read left page then right, then the page turns. */
function bookFrames() {
  const line = (k) => '  ' + '='.repeat(k) + '~'.repeat(7 - k) + '  ';
  const book = (L, R, Lb = '___________', Rb = '___________') =>
    ['   ___________ ___________', ...[0, 1, 2].map((r) => '  |' + L[r] + '|' + R[r] + '|'), '  |' + Lb + '|' + Rb + '|'].join('\n');
  const fresh = [0, 1, 2].map(() => line(0)), done = [0, 1, 2].map(() => line(7));
  const out = [book(fresh, fresh), book(fresh, fresh)];
  for (let row = 0; row < 6; row++) {
    for (const k of [2, 4, 6, 7]) {
      const read = (r) => line(r < row ? 7 : r === row ? k : 0);
      out.push(book([0, 1, 2].map(read), [3, 4, 5].map(read)));
    }
  }
  for (const w of [9, 6, 3, 1]) {
    out.push(book(done, fresh.map((t) => ' '.repeat(w - 1) + '|' + t.slice(w)), undefined, '_'.repeat(w - 1) + '|' + '_'.repeat(11 - w)));
  }
  for (const w of [3, 6, 9]) {
    out.push(book(done.map((t) => t.slice(0, 11 - w) + '|' + ' '.repeat(w - 1)), fresh, '_'.repeat(11 - w) + '|' + '_'.repeat(w - 1)));
  }
  return out;
}

/* Record: two glints travel the groove so the vinyl reads as spinning. */
const RECORD = [
  "      .-------.",
  "    .'  .---.  '.",
  "   /   / .-. \\   \\",
  "  |   | ( o ) |   |",
  "   \\   \\ '-' /   /",
  "    '.  '---'  .'",
  "      '-------'",
];
const GROOVE = [[1, 13], [2, 15], [3, 16], [4, 15], [5, 13], [5, 7], [4, 5], [3, 4], [2, 5], [1, 7]];
function soundFrames() {
  return GROOVE.map((_, f) => {
    const rows = RECORD.map((r) => r.split(''));
    for (const [r, c] of [GROOVE[f], GROOVE[(f + 5) % GROOVE.length]]) rows[r][c] = '*';
    return rows.map((r) => r.join('')).join('\n');
  });
}

const MEDIUM_FRAMES = { film: filmFrames(), series: seriesFrames(), book: bookFrames(), sound: soundFrames() };
const npFrameText = (fr) => (typeof fr === 'function' ? fr() : fr);

/* The art on the LCD. A new pick tunes in through a few frames of static. */
function NowPlayingArt({ medium, pickKey }) {
  const ref = React.useRef(null);
  const [tick, reduced] = useTicker(ref, 7);
  const frames = MEDIUM_FRAMES[medium];
  const tuned = React.useRef({ key: pickKey, at: 0 });
  if (tuned.current.key !== pickKey) tuned.current = { key: pickKey, at: tick };
  const since = tick - tuned.current.at, TUNE = 4;
  const text = reduced ? npFrameText(frames[0])
    : since < TUNE ? asciiNoise(npFrameText(frames[0]))
    : npFrameText(frames[(since - TUNE) % frames.length]);
  return <pre ref={ref} aria-hidden="true" className="ascii-scene np-art">{text}</pre>;
}

/* ---- The shelf ----
   Every title stands on it as an object: tapes, box sets, books, records.
   Sizes come from the title, so they vary but never change between visits. */
const hashOf = (t) => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
/* Records face you, and so does anything with a note. */
const faces = ({ m, note }) => m === 'sound' || !!note;
function spineSize({ t, m, note }) {
  const h = hashOf(t), long = t.length > 19;
  if (faces({ m, note })) return m === 'sound' ? [116, 116] : [116, 170];
  if (m === 'film') return [long ? 52 : 36, 186];
  if (m === 'series') return [44 + (h % 2) * 6, 168];
  return [(long ? 48 : 36) + (h % 3) * 4, 152 + (h % 5) * 10];
}
const SHELF_GROUPS = [['film', 'Films'], ['series', 'Series'], ['book', 'Books'], ['sound', 'Records']].map(([m, name]) => ({
  m, name, items: [...FEATURED, ...SHELF].filter((x) => x.m === m).sort((a, b) => hashOf(a.t) - hashOf(b.t)),
}));
const ON_SHELF = SHELF_GROUPS.flatMap((group) => group.items);

function Shelf({ playing, onPlay }) {
  // One title starts out pulled, so the plate shows what pulling one does.
  const sample = FEATURED.find((x) => ['Akira', 'Mindhunter'].includes(x.t) && x.t !== playing);
  const [picked, setPicked] = useCurState(undefined);
  const held = picked === undefined || (picked && picked.t === playing) ? sample : picked;
  const link = held && LINKS[held.m](held.t);
  const shelf = React.useRef(null), plate = React.useRef(null), moving = React.useRef(0);
  const placeOf = (it) => shelf.current.querySelectorAll('button')[ON_SHELF.filter((x) => x.t !== playing).indexOf(it)];
  const cover = () => plate.current.querySelector('.cover');
  // What you pull comes down to the plate, and what was there goes back.
  const pull = (it) => {
    const next = it === held ? null : it;
    light.turn('pull', () => ReactDOM.flushSync(() => setPicked(next)), {
      pulled: [next && placeOf(next), () => next && cover()],
      put: [held && cover(), () => held && placeOf(held)],
    });
  };
  const flies = picked !== undefined && !!document.startViewTransition;
  // Like running a finger along them: the ones near the pointer come up a little.
  const lift = (e) => {
    if (e.pointerType === 'touch' || light.calm.matches) return;
    const x = e.clientX, y = e.type === 'pointerleave' ? -1 : e.clientY;
    cancelAnimationFrame(moving.current);
    moving.current = requestAnimationFrame(() => shelf.current.querySelectorAll('li').forEach((li) => {
      const box = li.getBoundingClientRect(), near = Math.max(0, 1 - Math.abs(x - box.left - box.width / 2) / 130);
      li.lastElementChild.style.setProperty('--lift', y > box.top && y < box.bottom ? `${(-16 * near ** 1.6).toFixed(1)}px` : '0px');
    }));
  };
  const look = (it) => {
    const [w, h] = spineSize(it);
    return { '--w': w, '--h': h, '--tone': (hashOf(it.t) % 3) * 13 + '%' };
  };
  return (
    <div className="shelf">
      <div className="shelf-head">
        <h2>The rest of the shelf</h2>
        <p>Pull one out. A dot <i className="shelf-key" aria-hidden="true" /> means I left a note.</p>
      </div>
      <div className="shelf-case" ref={shelf} onPointerMove={lift} onPointerLeave={lift}>
        {SHELF_GROUPS.map((g) => (
          <ul key={g.m} className={'shelf-' + g.m} aria-label={g.name}>
            {g.items.map((it, i) => {
              const on = held === it, front = faces(it), kind = (front ? 'front' : 'spine spine-' + it.m) + (it.note ? ' has-note' : '');
              return (
                <li key={it.t} className={!on && !front && i === g.items.length - 1 ? 'is-leaning' : undefined}>
                  {i === 0 && <span className="shelf-tag" aria-hidden="true">{g.name}</span>}
                  {it.t === playing
                    ? <span className={kind + ' is-out'} style={look(it)}><span>Playing now</span></span>
                    : <button type="button" className={kind} style={look(it)} aria-pressed={on} onClick={() => pull(it)}>
                        {!on && <Cover of={it} ready={flies} cell={front ? 1.5 : 1} fill align={[0.5, 0.4]} />}
                        <span className={front && !on ? 'sr-only' : undefined}>{it.t}</span>
                      </button>}
                </li>
              );
            })}
          </ul>
        ))}
      </div>
      <div className={'shelf-plate' + (picked && held === picked ? ' is-holding' : '')} ref={plate}>
        {held && <div className={'lcd-screen plate-screen plate-' + held.m}><Cover of={held} ready={flies} cell={1.5} fill /></div>}
        <div className="plate-words" aria-live="polite">
          {held ? <div className="np-swap" key={held.t}>
            <h3>{held.t}</h3>
            <p className="np-meta">{[held.by, MEDIUM_LABEL[held.m], held.yr].filter(Boolean).join(' · ')}</p>
            {held.note && <p className="shelf-note">{held.note}</p>}
          </div> : <p className="shelf-empty">Pull one out to see what it is.</p>}
        </div>
        {held && <div className="plate-keys">
          {held.clip && <button type="button" className="console-button is-primary" onClick={() => onPlay(held, cover())}><span aria-hidden="true">▶&#xFE0E;</span> {CLIPS[held.m].ask}</button>}
          <a className="console-button" href={link[1]} target="_blank" rel="noopener">Open in {link[0]} ↗&#xFE0E;</a>
        </div>}
      </div>
    </div>
  );
}

function Currently() {
  const [roll, setRoll] = useCurState(0);
  const [clip, setClip] = useCurState(null); // what's playing, if something is
  const seed = dayIndex() + roll;
  const feat = FEATURED[seed % FEATURED.length];
  const [site, href] = LINKS[feat.m](feat.t);
  const shuffle = React.useRef(null), place = React.useRef(null);
  const cover = () => document.querySelector('.np-cover');
  // A new pick spreads out from the button that asked for it.
  const start = () => middleOf(roll ? shuffle.current : cover());
  // A clip opens out of the cover it belongs to, and goes back there.
  const console = () => document.querySelector('.clip-screen .screen-shell');
  const play = (it, from) => { place.current = from; light.turn('zoom', () => ReactDOM.flushSync(() => setClip(it)), { player: [from, console] }); };
  const stop = () => light.turn('zoom', () => ReactDOM.flushSync(() => setClip(null)), { player: [console(), () => place.current] });

  return (
    <section className="now-playing">
      <div className="screen-shell">
        <div className="lcd-screen lcd-live np-screen">
          <Pixels wave={seed} from={(box) => { const [x, y] = start(); return [(x - box.left) / box.width, (y - box.top) / box.height]; }} />
          <div className="lcd-status"><span><Led />Now playing</span><span>{MEDIUM_LABEL[feat.m]}</span></div>
          <div className="np-copy" data-lit>
            <h2 className="np-title"><Scramble text={feat.t} /></h2>
            <p className="np-by">{feat.by}, {feat.yr}</p>
            <h3>Why it stays with me</h3>
            <p className="np-quote">{feat.note}</p>
          </div>
          <div className="np-keys" data-lit>
            {feat.clip && <button type="button" className="start-button" onClick={() => play(feat, cover())}><span className="press" aria-hidden="true">▶&#xFE0E;</span> {CLIPS[feat.m].ask}</button>}
            <a className={'start-button' + (feat.clip ? ' ghost' : '')} href={href} target="_blank" rel="noopener">Open in {site} ↗&#xFE0E;</a>
            <button type="button" className="start-button ghost" ref={shuffle} onClick={() => setRoll((r) => r + 1)}><span aria-hidden="true">↻</span> Shuffle</button>
          </div>
          <Cover of={feat} from={start} align={[1, 0.5]} lively className="np-cover" />
          <span role="status" className="sr-only">{roll ? feat.t + ' by ' + feat.by : ''}</span>
        </div>
      </div>

      <Shelf playing={feat.t} onPlay={play} />
      {clip && <ClipScreen of={clip} onStop={stop} />}
    </section>
  );
}

Object.assign(window, { Currently });

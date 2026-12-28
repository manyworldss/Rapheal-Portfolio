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
    note: "The scale of the world is impressive, but the sound design and quieter scenes are just as interesting." },
  { t: 'Akira', by: 'Katsuhiro Otomo', yr: '1988', m: 'film',
    note: "The animation and the way Neo-Tokyo is built are still impressive decades later." },
  { t: 'Memories of Murder', by: 'Bong Joon-ho', yr: '2003', m: 'film',
    note: "A crime film that spends a great deal of time exploring uncertainty and the limitations of an investigation." },
  { t: 'The Wire', by: 'David Simon', yr: '2002', m: 'series',
    note: "An interesting look at how institutions shape the decisions people make, even when they want to do the right thing." },
  { t: 'Chernobyl', by: 'Craig Mazin', yr: '2019', m: 'series',
    note: "The series is particularly interesting from a human factors perspective, given the role of communication, authority, and equipment in the disaster." },
  { t: 'The Brothers Karamazov', by: 'Fyodor Dostoevsky', yr: '1880', m: 'book',
    note: "The questions about morality, faith, and responsibility are what make this book interesting." },
  { t: 'Meditations', by: 'Marcus Aurelius', yr: '180 AD', m: 'book',
    note: "A collection of personal reflections on responsibility, judgment, and dealing with things outside our control." },
  { t: 'To Pimp a Butterfly', by: 'Kendrick Lamar', yr: '2015', m: 'sound',
    note: "There is a great deal to unpack in the album, both musically and in the ideas Kendrick explores." },
  { t: 'Hyperion', by: 'Dan Simmons', yr: '1989', m: 'book',
    note: "The book uses several different perspectives to tell one larger story. The structure itself is an interesting part of the experience." },
  { t: 'Mindhunter', by: 'Joe Penhall', yr: '2017', m: 'series',
    note: "The interviews and the process of developing a research method are some of the most interesting parts of the series." },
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
function spineSize({ t, m }) {
  const h = hashOf(t), long = t.length > 19;
  if (m === 'film') return [long ? 48 : 36, 180];
  if (m === 'series') return [44 + (h % 2) * 6, 160];
  if (m === 'sound') return [long ? 44 : 30, 200];
  return [(long ? 48 : 36) + (h % 3) * 4, 152 + (h % 5) * 10];
}
const SHELF_GROUPS = [['film', 'Films'], ['series', 'Series'], ['book', 'Books'], ['sound', 'Records']].map(([m, name]) => ({
  m, name, items: [...FEATURED, ...SHELF].filter((x) => x.m === m).sort((a, b) => hashOf(a.t) - hashOf(b.t)),
}));

function Shelf({ playing }) {
  // One title starts out pulled, so the plate shows what pulling one does.
  const sample = FEATURED.find((x) => x.t !== playing);
  const [picked, setPicked] = useCurState(undefined);
  const held = picked === undefined || (picked && picked.t === playing) ? sample : picked;
  const link = held && LINKS[held.m](held.t);
  const look = (it) => {
    const [width, height] = spineSize(it);
    return { width, height, '--tone': (hashOf(it.t) % 3) * 13 + '%' };
  };
  return (
    <div className="shelf">
      <div className="shelf-head">
        <h2>The rest of the shelf</h2>
        <p>Pull one out. A dot <i className="shelf-key" aria-hidden="true" /> means I left a note.</p>
      </div>
      <div className="shelf-case">
        {SHELF_GROUPS.map((g) => (
          <ul key={g.m} aria-label={g.name}>
            {g.items.map((it, i) => {
              const on = held === it;
              const out = it.t === playing;
              return (
                <li key={it.t} className={!on && i === g.items.length - 1 ? 'is-leaning' : undefined}>
                  {i === 0 && <span className="shelf-tag" aria-hidden="true">{g.name}</span>}
                  {out
                    ? <span className="spine is-out" style={look(it)}><span>Playing now</span></span>
                    : <button type="button" className={'spine spine-' + it.m + (it.note ? ' has-note' : '')} style={look(it)}
                        aria-pressed={on} onClick={() => setPicked(on ? null : it)}><span>{it.t}</span>{it.note && <i aria-hidden="true" />}</button>}
                </li>
              );
            })}
          </ul>
        ))}
      </div>
      <div className={'shelf-plate' + (picked && held === picked ? ' is-holding' : '')} aria-live="polite">
        {held ? (
          <div className="np-swap" key={held.t}>
            <div>
              <h3>{held.t}</h3>
              <p className="np-meta">{[held.by, MEDIUM_LABEL[held.m], held.yr].filter(Boolean).join(' · ')}</p>
              {held.note && <p className="shelf-note">{held.note}</p>}
            </div>
            <a className="console-button" href={link[1]} target="_blank" rel="noopener">Open in {link[0]} ↗&#xFE0E;</a>
          </div>
        ) : <p className="shelf-empty">Pull one out to see what it is.</p>}
      </div>
    </div>
  );
}

function Currently() {
  const [roll, setRoll] = useCurState(0);
  const seed = dayIndex() + roll;
  const pick = seed % FEATURED.length;
  const feat = FEATURED[pick];
  const [fLabel, fHref] = LINKS[feat.m](feat.t);

  return (
    <section className="now-playing">
      <div className="np-feature">
        <div className="lcd-screen lcd-live np-screen">
          <div className="lcd-status"><span><Led />Now playing</span><span>{MEDIUM_LABEL[feat.m]}</span></div>
          <NowPlayingArt medium={feat.m} pickKey={seed} />
          <h2 className="np-title"><Scramble text={feat.t} /></h2>
          <p className="np-by">{feat.by}, {feat.yr}</p>
        </div>
        <div className="np-note">
          <div className="np-swap" key={seed}>
            <h3>Why it stays with me</h3>
            <p className="np-quote">{feat.note}</p>
          </div>
          <div className="np-actions">
            <button type="button" className="console-button is-primary" onClick={() => setRoll((r) => r + 1)}><span aria-hidden="true">↻</span> Shuffle</button>
            <a className="console-button" href={fHref} target="_blank" rel="noopener">Open in {fLabel} ↗&#xFE0E;</a>
          </div>
          <span role="status" className="sr-only">{roll ? feat.t + ' by ' + feat.by : ''}</span>
        </div>
      </div>

      <Shelf playing={feat.t} />
    </section>
  );
}

Object.assign(window, { Currently });

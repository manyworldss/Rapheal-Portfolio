/* Birk Metrics prototype.

   A redesign of an internal tool, running on a made up log (see log.js).
   Everything on screen is drawn from `now()`, which reads the log together
   with the fixes made so far, so a fix changes every number it should. */
const { MONTHS, YEAR, NOV, DAY, SITES, MEASURES, writeLog, read, tally, monthOf } = BirkLog;

/* Icons: Phosphor, MIT license. See CREDITS.md. */
const ICONS = {
  month: 'M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-38.34-85.66a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L116,164.69l42.34-42.35A8,8,0,0,1,169.66,122.34Z',
  history: 'M136,80v43.47l36.12,21.67a8,8,0,0,1-8.24,13.72l-40-24A8,8,0,0,1,120,128V80a8,8,0,0,1,16,0Zm-8-48A95.44,95.44,0,0,0,60.08,60.15C52.81,67.51,46.35,74.59,40,82V64a8,8,0,0,0-16,0v40a8,8,0,0,0,8,8H72a8,8,0,0,0,0-16H49c7.15-8.42,14.27-16.35,22.39-24.57a80,80,0,1,1,1.66,114.75,8,8,0,1,0-11,11.64A96,96,0,1,0,128,32Z',
  rows: 'M224,48H32a8,8,0,0,0-8,8V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A8,8,0,0,0,224,48ZM40,112H80v32H40Zm56,0H216v32H96ZM216,64V96H40V64ZM40,160H80v32H40Zm176,32H96V160H216v32Z',
  chart: 'M232,208a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V48a8,8,0,0,1,16,0V156.69l50.34-50.35a8,8,0,0,1,11.32,0L128,132.69,180.69,80H160a8,8,0,0,1,0-16h40a8,8,0,0,1,8,8v40a8,8,0,0,1-16,0V91.31l-58.34,58.35a8,8,0,0,1-11.32,0L96,123.31l-56,56V200H224A8,8,0,0,1,232,208Z',
  report: 'M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,51.31,188.69,80H160ZM200,216H56V40h88V88a8,8,0,0,0,8,8h48V216Zm-32-80a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,136Zm0,32a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,168Z',
  help: 'M232,48H160a40,40,0,0,0-32,16A40,40,0,0,0,96,48H24a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8H96a24,24,0,0,1,24,24,8,8,0,0,0,16,0,24,24,0,0,1,24-24h72a8,8,0,0,0,8-8V56A8,8,0,0,0,232,48ZM96,192H32V64H96a24,24,0,0,1,24,24V200A39.81,39.81,0,0,0,96,192Zm128,0H160a39.81,39.81,0,0,0-24,8V88a24,24,0,0,1,24-24h64ZM160,88h40a8,8,0,0,1,0,16H160a8,8,0,0,1,0-16Zm48,40a8,8,0,0,1-8,8H160a8,8,0,0,1,0-16h40A8,8,0,0,1,208,128Zm0,32a8,8,0,0,1-8,8H160a8,8,0,0,1,0-16h40A8,8,0,0,1,208,160Z',
  lock: 'M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Z',
  ask: 'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm-8,56a8,8,0,0,1,16,0v56a8,8,0,0,1-16,0Zm8,104a12,12,0,1,1,12-12A12,12,0,0,1,128,184Z',
  look: 'M236.8,188.09,149.35,36.22h0a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.35,24.35,0,0,0,40.55,224h174.9a24.35,24.35,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM120,104a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm8,88a12,12,0,1,1,12-12A12,12,0,0,1,128,192Z',
  good: 'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm45.66,85.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z',
  out: 'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm40,112H88a8,8,0,0,1,0-16h80a8,8,0,0,1,0,16Z',
  auto: 'M232,96a72,72,0,0,1-100.94,66L79,222.22c-.12.14-.26.29-.39.42a32,32,0,0,1-45.26-45.26c.14-.13.28-.27.43-.39L94,124.94a72.07,72.07,0,0,1,83.54-98.78,8,8,0,0,1,3.93,13.19L144,80l5.66,26.35L176,112l40.65-37.52a8,8,0,0,1,13.19,3.93A72.6,72.6,0,0,1,232,96Z',
  tick: 'M232.49,80.49l-128,128a12,12,0,0,1-17,0l-56-56a12,12,0,1,1,17-17L96,183,215.51,63.51a12,12,0,0,1,17,17Z',
  next: 'M224.49,136.49l-72,72a12,12,0,0,1-17-17L187,140H40a12,12,0,0,1,0-24H187L135.51,64.48a12,12,0,0,1,17-17l72,72A12,12,0,0,1,224.49,136.49Z',
  right: 'M184.49,136.49l-80,80a12,12,0,0,1-17-17L159,128,87.51,56.49a12,12,0,1,1,17-17l80,80A12,12,0,0,1,184.49,136.49Z',
  left: 'M168.49,199.51a12,12,0,0,1-17,17l-80-80a12,12,0,0,1,0-17l80-80a12,12,0,0,1,17,17L97,128Z',
  down: 'M216.49,104.49l-80,80a12,12,0,0,1-17,0l-80-80a12,12,0,0,1,17-17L128,159l71.51-71.52a12,12,0,0,1,17,17Z',
  undo: 'M236,144a68.07,68.07,0,0,1-68,68H80a12,12,0,0,1,0-24h88a44,44,0,0,0,0-88H61l27.52,27.51a12,12,0,0,1-17,17l-48-48a12,12,0,0,1,0-17l48-48a12,12,0,1,1,17,17L61,76H168A68.08,68.08,0,0,1,236,144Z',
  close: 'M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z',
  print: 'M214.67,72H200V40a8,8,0,0,0-8-8H64a8,8,0,0,0-8,8V72H41.33C27.36,72,16,82.77,16,96v80a8,8,0,0,0,8,8H56v32a8,8,0,0,0,8,8H192a8,8,0,0,0,8-8V184h32a8,8,0,0,0,8-8V96C240,82.77,228.64,72,214.67,72ZM72,48H184V72H72ZM184,208H72V160H184Zm40-40H200V152a8,8,0,0,0-8-8H64a8,8,0,0,0-8,8v16H32V96c0-4.41,4.19-8,9.33-8H214.67c5.14,0,9.33,3.59,9.33,8Zm-24-52a12,12,0,1,1-12-12A12,12,0,0,1,200,116Z',
  sheet: 'M156,208a8,8,0,0,1-8,8H120a8,8,0,0,1-8-8V152a8,8,0,0,1,16,0v48h20A8,8,0,0,1,156,208ZM92.65,145.49a8,8,0,0,0-11.16,1.86L68,166.24,54.51,147.35a8,8,0,1,0-13,9.3L58.17,180,41.49,203.35a8,8,0,0,0,13,9.3L68,193.76l13.49,18.89a8,8,0,0,0,13-9.3L77.83,180l16.68-23.35A8,8,0,0,0,92.65,145.49Zm98.94,25.82c-4-1.16-8.14-2.35-10.45-3.84-1.25-.82-1.23-1-1.12-1.9a4.54,4.54,0,0,1,2-3.67c4.6-3.12,15.34-1.72,19.82-.56a8,8,0,0,0,4.07-15.48c-2.11-.55-21-5.22-32.83,2.76a20.58,20.58,0,0,0-8.95,14.95c-2,15.88,13.65,20.41,23,23.11,12.06,3.49,13.12,4.92,12.78,7.59-.31,2.41-1.26,3.33-2.15,3.93-4.6,3.06-15.16,1.55-19.54.35A8,8,0,0,0,173.93,214a60.63,60.63,0,0,0,15.19,2c5.82,0,12.3-1,17.49-4.46a20.81,20.81,0,0,0,9.18-15.23C218,179,201.48,174.17,191.59,171.31ZM40,112V40A16,16,0,0,1,56,24h96a8,8,0,0,1,5.66,2.34l56,56A8,8,0,0,1,216,88v24a8,8,0,1,1-16,0V96H152a8,8,0,0,1-8-8V40H56v72a8,8,0,0,1-16,0ZM160,80h28.68L160,51.31Z',
  idea: 'M176,232a8,8,0,0,1-8,8H88a8,8,0,0,1,0-16h80A8,8,0,0,1,176,232Zm40-128a87.55,87.55,0,0,1-33.64,69.21A16.24,16.24,0,0,0,176,186v6a16,16,0,0,1-16,16H96a16,16,0,0,1-16-16v-6a16,16,0,0,0-6.23-12.66A87.59,87.59,0,0,1,40,104.49C39.74,56.83,78.26,17.14,125.88,16A88,88,0,0,1,216,104Zm-16,0a72,72,0,0,0-73.74-72c-39,.92-70.47,33.39-70.26,72.39a71.65,71.65,0,0,0,27.64,56.3A32,32,0,0,1,96,186v6h64v-6a32.15,32.15,0,0,1,12.47-25.35A71.65,71.65,0,0,0,200,104Zm-16.11-9.34a57.6,57.6,0,0,0-46.56-46.55,8,8,0,0,0-2.66,15.78c16.57,2.79,30.63,16.85,33.44,33.45A8,8,0,0,0,176,104a9,9,0,0,0,1.35-.11A8,8,0,0,0,183.89,94.66Z',
  fell: 'M208.49,152.49l-72,72a12,12,0,0,1-17,0l-72-72a12,12,0,0,1,17-17L116,187V40a12,12,0,0,1,24,0V187l51.51-51.52a12,12,0,0,1,17,17Z',
  rose: 'M208.49,120.49a12,12,0,0,1-17,0L140,69V216a12,12,0,0,1-24,0V69L64.49,120.49a12,12,0,0,1-17-17l72-72a12,12,0,0,1,17,0l72,72A12,12,0,0,1,208.49,120.49Z',
  search: 'M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z',
  moon: 'M233.54,142.23a8,8,0,0,0-8-2,88.08,88.08,0,0,1-109.8-109.8,8,8,0,0,0-10-10,104.84,104.84,0,0,0-52.91,37A104,104,0,0,0,136,224a103.09,103.09,0,0,0,62.52-20.88,104.84,104.84,0,0,0,37-52.91A8,8,0,0,0,233.54,142.23ZM188.9,190.34A88,88,0,0,1,65.66,67.11a89,89,0,0,1,31.4-26A106,106,0,0,0,96,56,104.11,104.11,0,0,0,200,160a106,106,0,0,0,14.92-1.06A89,89,0,0,1,188.9,190.34Z',
  new: 'M244,56v48a12,12,0,0,1-12,12H184a12,12,0,1,1,0-24H201.1l-19-17.38c-.13-.12-.26-.24-.38-.37A76,76,0,1,0,127,204h1a75.53,75.53,0,0,0,52.15-20.72,12,12,0,0,1,16.49,17.45A99.45,99.45,0,0,1,128,228h-1.37A100,100,0,1,1,198.51,57.06L220,76.72V56a12,12,0,0,1,24,0Z',
};
const icon = (name, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;

/* ---- Words and numbers ---- */
const short = m => MONTHS[m].slice(0, 3);
const date = t => new Date(t);
const day = t => `${short(monthOf(t))} ${date(t).getUTCDate()}`;
const fullDay = t => `${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][date(t).getUTCDay()]}, ${day(t)}`;
const typed = t => `${monthOf(t) + 1}/${String(date(t).getUTCDate()).padStart(2, '0')}`;
const num = n => n.toLocaleString('en-US');
const many = (n, one, more = one + 's') => `${num(n)} ${n === 1 ? one : more}`;
const list = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const TODAY = 'Dec 2';
const nice = who => who.startsWith('new:') ? `${who.slice(4)} (new)` : who;
/* Never round a miss up to 100%. */
const percent = (p, digits) => p === null ? 'None yet' : p === 100 ? '100%' : `${(Math.min(p, 100 - 10 ** -digits)).toFixed(digits)}%`;

/* ---- What the prototype remembers ---- */
const logs = { CA: writeLog('CA'), FL: writeLog('FL') };
const fresh = () => ({ step: 0, files: 'none', fixes: new Map(), skipped: new Set(), at: null, closed: false, picked: NOV, done: [] });
const S = { site: 'CA', page: 'month', period: 'year', audit: { period: 'year', who: 'all', chart: true, each: true, months: true, page: 0 }, find: '', show: 'all', rows: 30 };
let sites = { CA: fresh(), FL: fresh() };
const me = () => sites[S.site];
const log = () => logs[S.site];
const fixValues = (skip, upTo = Infinity) => { const v = {}; let i = 0; for (const [k, value] of me().fixes) if (i++ < upTo && k !== skip) v[k] = value; return v; };
const now = () => read(log(), fixValues());
const november = { from: NOV, to: NOV };

/* ---- Outliers ----
   Each one says what's wrong, shows the rows, suggests a fix with its reasons,
   and lists the choices. The facts are looked up in the log, not typed in. */
const letters = s => s.toUpperCase().replace(/[^A-Z]/g, '');
const sameStart = (a, b) => { a = letters(a); b = letters(b); let i = 0; while (i < a.length && a[i] === b[i]) i++; return i; };
const LIKELY = { CA: 'Orion Anodizing', FL: 'Keystone Hinge' };

function cases() {
  const L = log(), of = k => L.rows.filter(r => r.key === k), out = [];
  const rowsText = rs => rs.length === 1 ? `Row ${rs[0].row}` : `${rs.length} orders, rows ${list(rs.map(r => r.row))}`;
  let rs = of('name');
  if (rs.length) {
    const raw = rs[0].name, best = LIKELY[S.site], one = rs.length === 1;
    const known = rs.every(r => L.rows.some(x => x.who === best && x.part === r.part && x.row < r.row));
    out.push({ key: 'name', level: 'ask', rows: rs, odd: ['name'], keep: ['name', 'part', 'done'], tag: 'Unknown supplier', item: 'Supplier it doesn’t know', sub: `${raw}, ${many(rs.length, 'order')}`,
      title: `Who is ${raw}?`, what: `This name isn’t on the supplier list, so the tool can’t tell whose record ${one ? 'this order belongs' : `these ${rs.length} orders belong`} on. For now, ${one ? 'it counts' : 'they count'} as a new supplier.`,
      suggest: `Count ${one ? 'it' : 'them'} as ${best}`, why: [`The first ${sameStart(raw, best)} letters are the same.`, known && `${best} has sent ${one ? 'this part' : `all ${rs.length} of these parts`} before.`],
      best, go: `Use ${best}`, others: [['new', 'It’s a new supplier']], pick: ['Someone else', L.suppliers.map(s => s[0]).filter(s => s !== best).sort()],
      done: v => v === 'new' ? `${raw} is a new supplier` : `${raw} now counts as ${v}`, where: rowsText(rs), after: 'The name is remembered for next month.' });
  }
  [rs] = [of('mark')];
  if (rs.length) {
    const r = rs[0], late = Math.round((r.done - r.due) / DAY);
    out.push({ key: 'mark', level: 'ask', rows: rs, odd: ['due', 'done', 'mark'], keep: ['due', 'done', 'mark'], tag: 'Mark doesn’t match', item: 'Marked on time, shipped late', sub: `${r.who}, row ${r.row}`,
      title: `Marked ON-TIME, but it shipped ${late} days late`, what: 'The dates and the mark don’t agree. For now it counts as on time, the way it was typed.',
      suggest: 'Count it as late', why: [`It was due ${fullDay(r.due)}, and it shipped ${fullDay(r.done)}.`, 'When both dates are filled in, the tool goes by the dates.'],
      best: 'late', go: 'Count it as late', others: [['typed', 'Keep it as on time']], done: v => v === 'late' ? `Row ${r.row} now counts as late` : `Row ${r.row} stays on time`, where: `${r.who}. Due ${day(r.due)}, shipped ${day(r.done)}` });
  }
  rs = of('date');
  if (rs.length) {
    const r = rs[0], i = L.rows.indexOf(r), above = L.rows[i - 1], below = L.rows[i + 1];
    out.push({ key: 'date', level: 'ask', rows: rs, near: [above, below], odd: ['ref', 'due', 'done'], keep: ['name', 'due', 'done'], tag: 'No date', item: 'No ship date', sub: `${r.who}, row ${r.row}`,
      title: 'This shipment has no date', what: 'There’s no ship date and no shipper number, so the tool can’t tell which month it belongs to. For now it isn’t counted anywhere.',
      suggest: 'Count it in November', why: [`The row above it is from ${day(above.done)}, and the row below is from ${day(below.done)}.`, 'It’s marked ON-TIME, so it counts as on time.'],
      best: String(NOV), go: 'Count it in November', others: [['out', 'Leave it out']], pick: ['Another month', MONTHS.slice(0, NOV).map((m, k) => [String(k), m])],
      done: v => v === 'out' ? `Row ${r.row} is left out` : `Row ${r.row} now counts in ${MONTHS[v]}`, where: `${r.who}. No date in the log` });
  }
  rs = of('blank');
  if (rs.length) {
    const r = rs[0], before = L.rows.filter(x => x.part === r.part && x.who && x.row < r.row), best = before[0].who;
    out.push({ key: 'blank', level: 'ask', rows: rs, odd: ['name'], keep: ['name', 'part', 'done'], tag: 'No supplier name', item: 'No supplier name', sub: `Part ${r.part}, row ${r.row}`,
      title: 'This order has no supplier name', what: 'The name was left blank. The order counts in November, but on nobody’s record.',
      suggest: `Count it as ${best}`, why: [`All ${before.length} earlier orders of part ${r.part} came from them.`],
      best, go: `Use ${best}`, others: [], pick: ['Someone else', L.suppliers.map(s => s[0]).filter(s => s !== best).sort()], done: v => `Row ${r.row} now belongs to ${v}`, where: `Part ${r.part}. The name was blank` });
  }
  rs = of('qty');
  if (rs.length) {
    const r = rs[0], before = L.rows.filter(x => x.part === r.part && x.row < r.row).map(x => x.qty), usual = Math.round(before.reduce((a, b) => a + b, 0) / before.length);
    out.push({ key: 'qty', level: 'look', rows: rs, odd: ['qty'], keep: ['name', 'part', 'qty'], tag: 'Unusual quantity', item: 'Ten times the usual quantity', sub: `${r.who}, row ${r.row}`,
      title: `${r.qty} pieces is about ten times the usual`, what: `Nothing is missing, so it counts as ${r.qty} for now. It’s just far from what this customer normally gets.`,
      suggest: `Read it as ${usual}`, why: [`The last ${before.length} shipments of this part were ${Math.min(...before)} to ${Math.max(...before)} pieces.`, 'It could be one zero too many.'],
      best: String(usual), go: `Use ${usual}`, others: [['keep', `${r.qty} is right`]], done: v => v === 'keep' ? `Row ${r.row} stays at ${r.qty} pieces` : `Row ${r.row} now counts ${v} pieces, not ${r.qty}`, where: `${r.who}. Part ${r.part}` });
  }
  rs = of('sunday');
  if (rs.length) {
    const r = rs[0];
    out.push({ key: 'sunday', level: 'look', rows: rs, odd: ['done'], keep: ['name', 'due', 'done'], tag: 'Weekend date', item: 'Shipped on a Sunday', sub: `${r.who}, row ${r.row}`,
      title: 'This one shipped on a Sunday', what: `${day(r.done)} was a Sunday, and it’s the only weekend date in the log. It counts for now, but the date may be off by a day.`,
      suggest: 'Keep it as it is', why: [`It was due ${day(r.due)}, so it’s on time either way.`], best: 'keep', go: 'Keep it', others: [['monday', `Use Monday, ${day(r.done + DAY)}`]],
      done: v => v === 'keep' ? `Row ${r.row} keeps its Sunday date` : `Row ${r.row} now ships ${day(r.done + DAY)}`, where: `${r.who}. Due ${day(r.due)}` });
  }
  out.forEach(c => { c.why = c.why.filter(Boolean); });
  return out;
}

/* What a choice would change, worked out by counting the log both ways. */
function effects(c, value, base = fixValues(c.key)) {
  const L = log(), a = read(L, base), b = read(L, { ...base, [c.key]: value }), r = c.rows[0], rowsOut = [];
  const pct = (label, sub, measure, opts) => { const x = tally(a, measure, opts), y = tally(b, measure, opts), d = MEASURES[measure].digits, from = percent(x.pct, d), to = percent(y.pct, d); rowsOut.push({ label, sub, from, to, same: from === to, tone: y.pct > x.pct ? 'better' : 'worse', brief: label === 'All customers' ? `Customers ${sub[0].toLowerCase()}${sub.slice(1)}` : `${label}, ${sub[0].toLowerCase()}${sub.slice(1)}` }); };
  const count = (label, sub, f) => { const from = num(f(a)), to = num(f(b)); rowsOut.push({ label, sub, from, to, same: from === to, tone: '', brief: `${label} ${sub[0].toLowerCase()}${sub.slice(1)}` }); };
  const names = e => new Set(e.filter(x => x.kind === 'in' && x.who).map(x => x.who)).size;
  if (c.key === 'name') {
    if (value !== 'new') pct(value, 'On time this year', 'supplierTime', { who: value });
    count('Suppliers on the list', 'This year', names);
    pct('All suppliers', 'On time in November', 'supplierTime', november);
  }
  if (c.key === 'mark') { pct('All customers', 'On time in November', 'customerTime', november); pct(r.who, 'On time this year', 'customerTime', { who: r.who }); }
  if (c.key === 'date') {
    const m = value === 'out' ? NOV : +value;
    count('Shipments counted', `In ${MONTHS[m]}`, e => tally(e, 'customerTime', { from: m, to: m }).all);
    pct('All customers', `On time in ${MONTHS[m]}`, 'customerTime', { from: m, to: m });
  }
  if (c.key === 'blank') { pct(value, 'On time this year', 'supplierTime', { who: value }); count('Orders on nobody’s record', 'In November', e => e.filter(x => x.kind === 'in' && !x.who).length); }
  if (c.key === 'qty') { count('Parts delivered', 'In November', e => tally(e, 'customerQuality', november).all); pct('Customer quality', 'In November', 'customerQuality', november); }
  if (c.key === 'sunday') pct('All customers', 'On time in November', 'customerTime', november);
  return rowsOut;
}
const headline = { name: 0, mark: 0, date: 1, blank: 0, qty: 0, sunday: 0 }; // the effect worth showing on one line

/* The rows the tool sorted by itself, and the ones it left out on purpose */
const LEFT_OUT = {
  heading: ['Month heading', 'It’s the name of a month typed across the log, not an order.'],
  open: ['Not due yet', 'Nothing has come in and the due date hasn’t passed. They’ll count in the month they arrive.'],
  canceled: ['Canceled', 'Canceled orders don’t count for or against a supplier.'],
  sample: ['Sample', 'Samples aren’t orders, so they don’t count.'],
};
function sorted() {
  const rows = log().rows.filter(r => r.month === NOV || r.key === 'date');
  const auto = [], out = [];
  for (const who of [...new Set(rows.filter(r => r.auto === 'name').map(r => r.who))].sort()) {
    const rs = rows.filter(r => r.auto === 'name' && r.who === who), said = [...new Set(rs.map(r => r.name))];
    auto.push({ id: 'auto:' + who, rows: rs, odd: ['name'], item: who, sub: `Spelled another way in ${many(rs.length, 'row')}`, tag: 'Fixed for you', title: `${said[0]} counts as ${who}`, what: 'You’ve matched this spelling before, so the tool does it for you every month. It only changes how the name is read. The log keeps what was typed.' });
  }
  const text = rows.filter(r => r.auto === 'date');
  if (text.length) auto.push({ id: 'auto:date', rows: text, odd: ['due'], item: 'Dates typed as text', sub: many(text.length, 'row'), tag: 'Fixed for you', title: `${many(text.length, 'date was', 'dates were')} typed as text`, what: 'Excel didn’t see these as dates, but they’re clear enough to read, so the tool reads them as dates.' });
  for (const [kind, [name, what]] of Object.entries(LEFT_OUT)) { const rs = rows.filter(r => r.skip === kind); if (rs.length) out.push({ id: 'out:' + kind, rows: rs, odd: [], item: name, sub: many(rs.length, 'row'), tag: 'Left out on purpose', title: `${name}: ${many(rs.length, 'row')}`, what }); }
  return { rows, auto, out };
}

/* ---- Drawing: small pieces ---- */
const stamp = (state, size = 30, press = '') => state === 'closed'
  ? `<svg class="${press}" width="${size}" height="${size}" viewBox="0 0 30 30" fill="none" stroke="var(--good-mark)" aria-hidden="true"><circle cx="15" cy="15" r="13.1" stroke-width="1.8"/><circle cx="15" cy="15" r="10.2" stroke-width=".9" opacity=".6"/><path d="m10.3 15.4 3.1 3.1 6.3-6.7" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  : `<svg width="${size}" height="${size}" viewBox="0 0 30 30" fill="none" aria-hidden="true"><circle cx="15" cy="15" r="13.1" stroke="${state === 'open' ? 'var(--accent)' : 'var(--line-strong)'}" stroke-width="1.8" stroke-dasharray="${state === 'open' ? '3.6 3.26' : '1 5.86'}" stroke-linecap="round"/>${state === 'open' ? '<circle cx="15" cy="15" r="3.2" fill="var(--accent)"/>' : ''}</svg>`;
const LEVEL = { ask: ['ask', 'is-bad'], look: ['look', 'is-warn'] };
const tag = (name, cls, text, size = 17) => `<span class="tag ${cls}">${icon(name, size)}${text}</span>`;

function targetTag(measure, t, size) {
  const M = MEASURES[measure];
  if (M.target === null) return '<span class="tag is-off">No target set</span>';
  const gap = M.target - t.pct;
  return gap > 0 ? tag('fell', 'is-bad', `${gap.toFixed(M.digits)} under target`, 13) : tag('good', 'is-good', 'Meets target', size || 16);
}

/* A line for the year. The dashed line is the target, and a diamond is a month that missed it. */
function spark(measure, entries, { width = 148, height = 38, focus = NOV } = {}) {
  const M = MEASURES[measure], v = MONTHS.slice(0, NOV + 1).map((_, m) => tally(entries, measure, { from: m, to: m }).pct);
  const lo = Math.min(...v, M.target ?? 100), hi = Math.max(...v), pad = Math.max((hi - lo) * .12, .02), px = 7;
  const x = i => px + i * (width - 2 * px) / NOV, y = p => 6 + (height - 12) * (1 - (p - lo + pad) / (hi - lo + 2 * pad));
  const at = focus ?? NOV, low = focus !== null && M.target !== null && v[at] < M.target, cx = x(at).toFixed(1), cy = y(v[at]).toFixed(1);
  return `<figure><svg width="100%" viewBox="0 0 ${width} ${height}" role="img" aria-label="${M.name} from January to November: ${v.map((p, i) => `${short(i)} ${percent(p, M.digits)}`).join(', ')}">
    ${M.target === null ? '' : `<path d="M${px} ${y(M.target).toFixed(1)}H${width - px}" stroke="var(--ink-3)" stroke-width="1" stroke-dasharray="2.5 3" opacity=".75"/>`}
    <path d="M${v.map((p, i) => `${x(i).toFixed(1)} ${y(p).toFixed(1)}`).join('L')}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
    ${low ? `<rect x="${cx - 4}" y="${cy - 4}" width="8" height="8" rx="1.6" transform="rotate(45 ${cx} ${cy})" fill="var(--mark-bad)" stroke="var(--panel)" stroke-width="1.6"/>` : `<circle cx="${cx}" cy="${cy}" r="4.1" fill="currentColor" stroke="var(--panel)" stroke-width="1.6"/>`}</svg></figure>`;
}

/* Rows from the log, drawn like the spreadsheet they came from */
const COLUMNS = {
  in: [['name', 'Supplier'], ['ref', 'PO'], ['part', 'Part'], ['qty', 'Qty', 'r'], ['due', 'Due'], ['done', 'Received'], ['mark', 'Mark']],
  out: [['name', 'Customer'], ['ref', 'Shipper'], ['part', 'Part'], ['qty', 'Qty', 'r'], ['due', 'Due'], ['done', 'Shipped'], ['mark', 'Mark']],
  both: [['name', 'Name'], ['ref', 'PO or shipper'], ['part', 'Part'], ['qty', 'Qty', 'r'], ['due', 'Due'], ['done', 'Done'], ['mark', 'Mark']],
};
const cell = (r, k) => k === 'due' && r.auto === 'date' && r.due ? `${short(monthOf(r.due))}. ${date(r.due).getUTCDate()}` : k === 'due' || k === 'done' ? (r[k] ? typed(r[k]) : '') : k === 'mark' ? (r.skip === 'canceled' ? 'CANCELED' : r.skip === 'sample' ? 'SAMPLE' : r.mark || '') : r[k] ?? '';
function sheet(rows, { odd = [], near = [], columns, extra, keep } = {}) {
  const cols = (columns || COLUMNS[rows[0].kind === 'out' ? 'out' : 'in']).map(([k, name, cls = '']) => [k, name, `${cls}${k === 'name' ? ' name' : ''}${keep && !keep.includes(k) ? ' wide' : ''}`.trim()]);
  const all = [...rows, ...near].sort((a, b) => a.row - b.row), marked = rows.length;
  return `<div class="sheet" tabindex="0" role="group" aria-label="Rows from the log"><table><thead><tr><th scope="col"><span class="sr">Row</span></th>${cols.map(c => `<th scope="col" class="${c[2] || ''}">${c[1]}</th>`).join('')}${extra ? `<th scope="col">${extra[0]}</th>` : ''}</tr></thead><tbody>${all.map(r => {
    const i = rows.indexOf(r);
    return `<tr class="${i < 0 ? 'near' : ''}"><th scope="row">${r.row}</th>${cols.map(([k, , cls = '']) => { const v = cell(r, k), isOdd = i >= 0 && odd.includes(k); return `<td class="${cls}${isOdd ? ` odd${marked > 1 ? i === 0 ? ' top' : i === marked - 1 ? ' end' : ' mid' : ''}` : ''}">${v === '' ? (isOdd ? 'blank' : '') : esc(v)}</td>`; }).join('')}${extra ? `<td>${extra[1](r)}</td>` : ''}</tr>`;
  }).join('')}</tbody></table></div>`;
}

/* ---- Closing a month: the four steps ---- */
function status() {
  const all = cases(), open = all.filter(c => !me().fixes.has(c.key));
  return { all, open, ask: open.filter(c => c.level === 'ask'), look: open.filter(c => c.level === 'look'), mine: all.filter(c => me().fixes.has(c.key)).sort((a, b) => [...me().fixes.keys()].indexOf(a.key) - [...me().fixes.keys()].indexOf(b.key)) };
}

function stepper(st) {
  const m = me(), read = m.files === 'read';
  const steps = [
    ['Files', read ? `2 logs, ${num(log().rows.length + log().returns)} rows` : 'Add the two logs', read],
    ['Month', read ? 'November 2026' : 'Pick what to close', m.step > 1],
    ['Outliers', !read ? 'Rows it can’t sort' : st.ask.length ? `${st.ask.length} need${st.ask.length === 1 ? 's' : ''} you` : st.look.length ? `${st.look.length} to double check` : 'All sorted', read && m.step > 1 && !st.open.length || m.closed],
    ['Check and close', m.closed ? `Closed ${TODAY}` : 'Not closed yet', m.closed],
  ];
  return `<ol class="steps panel" aria-label="Steps to close a month">${steps.map(([name, sub, done], i) => `<li class="${i === m.step ? 'now' : done ? 'done' : ''}"><button type="button" data-go-step="${i}" ${i === m.step ? 'aria-current="step"' : ''} ${i && !read ? 'disabled' : ''}><i>${done && (i !== m.step || m.closed) ? icon('tick', 13) : i + 1}</i><span><b>${name}</b><small>${sub}</small></span>${done ? '<span class="sr">Done</span>' : ''}</button></li>`).join('')}</ol>`;
}

function monthPage() {
  const m = me(), st = status();
  const head = [
    ['Start with the two logs', 'The tool reads them to work out on time delivery and quality. It never changes them.'],
    ['November is ready to work on', 'Every month before it is closed, so November is picked for you.'],
    [st.ask.length ? `November needs ${st.ask.length === 1 ? 'one answer' : `${st.ask.length} answers`} from you` : st.look.length ? `${st.look.length === 1 ? 'One row is' : `${st.look.length} rows are`} worth a second look` : 'Every outlier in November is sorted', ''],
    [m.closed ? 'November is closed' : 'Check November, then close it', m.closed ? 'Its numbers are kept for the charts and the Audit PDF.' : 'These are the numbers the tool will keep for the month.'],
  ][m.step];
  return `<div class="page"><header class="page-head"><div><h1 tabindex="-1">${head[0]}</h1>${head[1] ? `<p>${head[1]}</p>` : ''}</div></header>${stepper(st)}${[filesStep, pickStep, outlierStep, closeStep][m.step](st)}</div>`;
}

function filesStep() {
  const m = me(), L = log(), read = m.files === 'read', busy = m.files === 'busy', done = L.rows.filter(r => r.done).map(r => r.done), first = Math.min(...done), last = Math.max(...done);
  const file = (name, title, what) => `<li class="panel ${read ? 'read' : ''}">${icon(read ? 'good' : 'sheet', 30)}<h2>${read ? esc(name) : title}</h2><p>${what}</p></li>`;
  const kinds = [['out', 'Shipments to customers<i class="out" aria-hidden="true"></i>'], ['in', 'Orders from suppliers<i class="in" aria-hidden="true"></i>'], ['skip', 'Rows that aren’t either, like month headings']].map(([k, t]) => [L.rows.filter(r => r.kind === k).length, t]);
  const each = MONTHS.map((_, i) => ['out', 'in'].map(k => L.rows.filter(r => r.month === i && r.kind === k).length)), tall = Math.max(...each.map(([a, b]) => a + b));
  return `<ul class="files">${file(L.lot, 'The lot log', 'Everything shipped to customers and everything that came in from suppliers.')}${file(L.rma, 'The returns log', 'Everything customers sent back and everything rejected on arrival.')}</ul>
  ${read ? `<section class="found panel"><div><h2>${num(L.rows.length + L.returns)} rows, ${day(first)} to ${day(last)}</h2><dl>${[...kinds, [L.returns, 'Returns and rejections']].map(([n, t]) => `<div><dt>${t}</dt><dd class="num">${num(n)}</dd></div>`).join('')}</dl></div><ol class="cols" aria-label="Shipments and orders each month">${each.map(([a, b], i) => `<li><span aria-hidden="true">${b ? `<i class="in" style="height:${b / tall * 100}%"></i>` : ''}${a ? `<i class="out" style="height:${a / tall * 100}%"></i>` : ''}</span>${short(i)}<span class="sr">${a} shipments and ${b} orders</span></li>`).join('')}</ol></section>` : ''}
  <div class="under"><p class="note">${read ? `Only ${SITES[S.site].name} logs work here. A file from the other site is turned away, so the two never mix.` : 'This prototype always opens the same made up logs. Nothing on your computer is read.'}</p>${read ? `<button type="button" class="btn go" data-go-step="1">Pick the month ${icon('next', 15)}</button>` : `<button type="button" class="btn go" data-act="read" ${busy ? 'disabled' : ''}>${icon('sheet')}${busy ? 'Reading the logs' : 'Open the sample logs'}</button>`}</div>`;
}

function pickStep() {
  const m = me(), rows = log().rows;
  return `<div class="months panel" role="group" aria-label="Month to close">${MONTHS.map((name, i) => {
    const n = rows.filter(r => r.month === i && r.kind !== 'skip').length, state = i === NOV && !m.closed ? 'open' : n ? 'closed' : 'none';
    return `<button type="button" ${i === NOV ? 'aria-pressed="true"' : 'disabled'}>${stamp(state, 34)}<span><b>${name}</b><br><small>${state === 'none' ? 'No rows yet' : state === 'closed' ? 'Closed' : 'Not closed'}</small></span></button>`;
  }).join('')}</div><div class="under"><p class="note">A closed month keeps its numbers. If someone changes its rows later, it says so and asks to be closed again.</p><button type="button" class="btn go" data-go-step="2">Sort November’s outliers ${icon('next', 15)}</button></div>`;
}

function outlierStep(st) {
  const g = sorted(), m = me();
  const rowsIn = l => l.reduce((n, c) => n + c.rows.length, 0);
  const auto = rowsIn(g.auto), out = rowsIn(g.out), ask = rowsIn(st.ask), look = rowsIn(st.look), mine = rowsIn(st.mine), asIs = g.rows.length - auto - out - ask - look - mine;
  const parts = [['as', asIs, 'counted as written'], ['auto', auto, 'fixed for you'], ['out', out, 'left out'], ['yours', mine, 'fixed by you'], ['look', look, 'to double check'], ['ask', ask, `waiting on ${ask === st.ask.length ? 'you' : st.ask.length === 1 ? 'your answer' : `your ${st.ask.length} answers`}`]].filter(p => p[1]);
  const items = [...st.all, ...g.auto, ...g.out], id = c => c.key || c.id;
  const cur = items.find(c => id(c) === m.at) || st.open[0];
  const entry = (c, title = c.item, sub = c.sub, cls = '') => `<li><button type="button" class="${cls}" data-open="${esc(id(c))}" ${cur && id(cur) === id(c) ? 'aria-current="true"' : ''}><b>${esc(title)}</b><small>${esc(sub)}${m.skipped.has(c.key) && !m.fixes.has(c.key) ? '. Skipped for now' : ''}</small>${icon('right', 13)}</button></li>`;
  const group = (name, cls, title, hint, cs, f) => cs.length ? `<section><h3 class="${cls}">${icon(name, 17)}${title}<span class="num">${cs.length}</span></h3>${hint && `<p class="hint">${hint}</p>`}<ul>${cs.map(f || (c => entry(c))).join('')}</ul></section>` : '';
  const fold = (name, title, hint, cs, n) => cs.length ? `<section><details ${cur && cs.includes(cur) ? 'open' : ''}><summary><span class="sr"></span>${`<i class="is-off">${icon(name, 17)}</i>`}${title}<span class="num">${n}${icon('down', 12)}</span></summary><p class="hint">${hint}</p><ul>${cs.map(c => entry(c)).join('')}</ul></details></section>` : '';
  return `<section class="sorted panel"><p><b>An outlier is a row the tool can’t count for sure.</b> It doesn’t guess. It suggests a fix and waits for your answer.</p>
    <div class="bar" aria-hidden="true">${parts.map(p => `<i class="k-${p[0]}" style="flex:${p[1]} 1 0"></i>`).join('')}</div><ul class="key" aria-label="How November’s rows were sorted"><li class="all-rows num">${g.rows.length} rows in November:</li>${parts.map(p => `<li><i class="k-${p[0]}" aria-hidden="true"></i><span><b class="num">${p[1]}</b> ${p[2]}</span></li>`).join('')}</ul></section>
  <div class="desk ${m.peek ? 'at-case' : 'at-list'}"><nav class="queue panel" aria-label="Outliers">
    ${group('ask', 'is-bad', 'Needs you', 'It can’t tell. Pick a fix, or skip it.', st.ask)}
    ${group('look', 'is-warn', 'Double check', 'Counted, but something looks off.', st.look)}
    ${group('good', 'is-good', 'Fixed by you', '', st.mine, c => entry(c, c.done(m.fixes.get(c.key)), c.where, m.just === c.key ? 'fresh' : ''))}
    ${fold('auto', 'Fixed for you', 'Sorted by a rule you’ve used before.', g.auto, auto)}
    ${fold('out', 'Left out on purpose', 'These were never orders or shipments.', g.out, out)}
  </nav><button type="button" class="back" data-act="list">${icon('left', 14)}All outliers</button>${cur ? caseView(cur, st) : `<section class="clear panel">${icon('good', 38)}<h2 tabindex="-1">That’s all of them</h2><p>Every row in November is either counted or left out for a reason. ${st.mine.length ? `You made ${many(st.mine.length, 'decision')}, and you’ll look them over before the month closes.` : ''}</p><button type="button" class="btn go" data-go-step="3">Check the numbers ${icon('next', 15)}</button></section>`}</div>`;
}

const effectList = (c, value) => `<dl>${effects(c, value).map(e => `<div class="${e.same ? 'same' : e.tone}"><dt>${esc(e.label)}<small>${esc(e.sub)}</small></dt><dd class="num">${e.same ? `${e.to}, no change` : `<s>${e.from}</s>${icon('next', 13)}<span class="sr">becomes</span><b>${e.to}</b>`}</dd></div>`).join('')}</dl>${c.key === 'mark' && value === 'late' ? '<p class="plain">This makes November look worse, but it’s the right number.</p>' : ''}`;

function caseView(c, st) {
  const m = me(), ask = !!c.key, value = m.fixes.get(c.key), order = [...st.ask, ...st.look], i = order.indexOf(c);
  const file = `<figure class="log"><figcaption>From the log <span>${esc(log().lot)}</span></figcaption>${sheet(c.rows.slice(0, 5), { odd: c.odd, near: c.near, keep: c.keep || ['name', 'due', 'done'] })}</figure>${c.rows.length > 5 ? `<p class="note" style="margin-top:8px">And ${c.rows.length - 5} more like these.</p>` : ''}`;
  if (!ask) return `<section class="case panel calm enter"><div class="case-top">${tag(c.id.startsWith('auto') ? 'auto' : 'out', 'is-off', c.tag)}</div><h2 tabindex="-1">${esc(c.title)}</h2><p class="what">${c.what}</p>${file}</section>`;
  const [ic, cls] = LEVEL[c.level];
  return `<section class="case panel ${c.level} ${m.moved ? 'enter' : ''}" aria-label="${esc(c.item)}"><div class="case-top">${value === undefined ? tag(ic, cls, c.tag) : tag('good', 'is-good', 'Fixed by you')}${i >= 0 && order.length > 1 ? `<nav aria-label="Move between outliers"><span class="num">${i + 1} of ${order.length}</span><button type="button" data-open="${order[i - 1]?.key || ''}" ${i ? '' : 'disabled'} aria-label="Previous outlier">${icon('left', 14)}</button><button type="button" data-open="${order[i + 1]?.key || ''}" ${order[i + 1] ? '' : 'disabled'} aria-label="Next outlier">${icon('right', 14)}</button></nav>` : ''}</div>
    <h2 tabindex="-1">${esc(c.title)}</h2><p class="what">${esc(c.what)}</p>${file}
    <div class="answer"><div class="suggest"><h3>${value === undefined ? 'Suggested fix' : 'What you chose'}</h3><strong>${esc(value === undefined ? c.suggest : c.done(value))}</strong><ul class="why">${c.why.map(w => `<li>${icon('tick', 14)}<span>${esc(w)}</span></li>`).join('')}</ul></div>
      <div class="effect" id="effect">${(value === undefined ? [[c.best, 'What it changes'], ...c.others.map(([v, t]) => [v, `If you pick “${t}”`])] : [[value, 'What it changed']]).map(([v, h], i) => `<div id="fx${i}" class="fx ${i ? '' : 'on'}" data-v="${esc(v)}"><h3>${h}</h3>${effectList(c, v)}</div>`).join('')}</div></div>
    ${value === undefined ? `<div class="acts"><button type="button" class="btn go" data-fix="${esc(c.best)}" aria-describedby="fx0">${esc(c.go)}</button>${c.others.map(([v, t], i) => `<button type="button" class="btn" data-fix="${esc(v)}" aria-describedby="fx${i + 1}">${t}</button>`).join('')}${c.pick ? `<select class="pick" data-pick aria-label="${c.pick[0]}"><option value="" selected>${c.pick[0]}</option>${c.pick[1].map(o => Array.isArray(o) ? `<option value="${o[0]}">${o[1]}</option>` : `<option>${esc(o)}</option>`).join('')}</select>` : ''}<button type="button" class="btn soft" data-act="skip">Skip for now</button></div>
    <p class="note">Your log isn’t touched, and you can undo this until you close.${c.after ? ` ${c.after}` : ''}</p>`
    : `<div class="settled">${icon('good', 20)}<span>${m.closed ? 'November is closed, so this is kept.' : 'You can undo this until November is closed.'}</span>${m.closed ? '' : `<button type="button" class="btn" data-undo="${c.key}">${icon('undo', 15)}Undo</button>`}</div>`}</section>`;
}

/* One plain sentence on what's behind a number. A short second sentence starts on its own line rather than leave its number behind. */
function behind(measure, entries, opts = november) {
  const M = MEASURES[measure], t = tally(entries, measure, opts), by = {};
  for (const e of entries) if (e.kind === M.kind && e.month >= opts.from && e.month <= opts.to) by[e.who] = (by[e.who] || 0) + (M.quality ? e.bad : e.late ? 1 : 0);
  const [who, n] = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
  const out = M.kind === 'out';
  if (!t.miss) return M.quality ? `${num(t.all)} parts ${out ? 'delivered. None&nbsp;came&nbsp;back.' : 'came in. None&nbsp;were&nbsp;rejected.'}` : `All ${num(t.all)} ${out ? 'shipments left' : 'orders came in'} on time.`;
  const first = M.quality ? `${num(t.miss)} of ${num(t.all)} parts ${out ? 'came back' : 'were rejected'}.` : `${num(t.miss)} of ${num(t.all)} ${out ? 'shipments left' : 'orders came in'} late.`;
  return `${first} ${n === t.miss ? (n === 1 ? 'It was' : 'All of them were') : `${n}&nbsp;${n === 1 ? 'was' : 'were'}`}&nbsp;${out ? 'for' : 'from'} ${esc(nice(who))}.`;
}

function closeStep(st) {
  const e = now(), m = me(), keys = Object.keys(MEASURES);
  const late = e.filter(x => x.kind === 'out' && x.month === NOV && x.late).map(x => x.row).sort((a, b) => (b.done - b.due) - (a.done - a.due));
  const under = keys.filter(k => MEASURES[k].target !== null && tally(e, k, november).pct < MEASURES[k].target).length;
  const line = (ok, text) => `<li class="${ok ? 'is-good' : 'is-warn'}">${icon(ok ? 'good' : 'look', 18)}<span>${text}</span></li>`;
  return `<div class="check"><div><section class="measures panel"><div class="measures-head"><span>What’s measured, and what’s behind it</span><span>Jan to Nov, target dashed</span><span>November</span></div><ol>${keys.map(k => { const t = tally(e, k, november), M = MEASURES[k]; return `<li><div><h2>${M.name}</h2><p>${behind(k, e)}</p></div>${spark(k, e)}<div class="value"><strong class="num">${percent(t.pct, M.digits)}</strong>${targetTag(k, t)}</div></li>`; }).join('')}</ol></section>
    ${late.length ? `<section class="why-low panel ask"><header><h2>What pulled on time delivery down</h2><span class="note">Target ${MEASURES.customerTime.target}%</span></header>${sheet(late, { columns: COLUMNS.out.filter(c => !['ref', 'qty', 'mark'].includes(c[0])), extra: ['Days late', r => { const d = Math.round((r.done - r.due) / DAY); return `<span class="days"><i style="--n:${d}"></i>${d}</span>`; }], keep: ['name', 'done'] })}</section>` : ''}</div>
    <aside class="closer panel"><h2>${m.closed ? 'Closed on December 2' : 'Close November'}</h2><ol class="stamps" aria-label="Months closed in 2026">${MONTHS.map((_, i) => { const s = i < NOV || (i === NOV && m.closed) ? 'closed' : i === NOV ? 'open' : 'none'; return `<li class="${i === NOV ? 'now' : s}">${stamp(s, 26, i === NOV && m.stamped ? 'press' : '')}<span>${short(i)}<span class="sr"> ${s === 'closed' ? 'closed' : s === 'open' ? 'not closed' : 'no rows yet'}</span></span></li>`; }).join('')}</ol>
      <ul class="ready">${m.closed ? line(1, '<b>November’s numbers are kept.</b> If its rows change later, the tool will say so.') + line(1, `${many(st.mine.length, 'decision')} saved with it`) : `${line(!st.ask.length, st.ask.length ? `<b>${many(st.ask.length, 'outlier')} still need${st.ask.length === 1 ? 's' : ''} you.</b> <button type="button" class="link" data-go-step="2">Go back to ${st.ask.length === 1 ? 'it' : 'them'}</button>` : 'Every outlier has an answer')}
        ${st.look.length ? line(0, `<b>${many(st.look.length, 'row')} to double check.</b> <button type="button" class="link" data-go-step="2">Take a look</button>`) : line(1, 'Nothing left to double check')}
        ${under ? line(0, `<b>${many(under, 'measure is', 'measures are')} under target.</b> You can still close. The month keeps its real number.`) : line(1, 'Every target is met')}`}</ul>
      ${m.closed ? `<button type="button" class="btn go" data-page="audit">Make the Audit PDF ${icon('next', 15)}</button><p class="note">Changed your mind? <button type="button" class="link" data-act="reopen">Open November again</button></p>` : `<button type="button" class="btn go" data-act="review">Close November</button><p class="note">Closing keeps these numbers for the charts and the Audit PDF. Nothing is written in Excel.</p>`}</aside></div>`;
}

function reviewBody() {
  const st = status(), a = tally(read(log(), {}), 'customerTime', november), b = tally(now(), 'customerTime', november), d = MEASURES.customerTime.digits, moved = percent(a.pct, d) !== percent(b.pct, d);
  return `<form method="dialog"><header><h2>${st.mine.length ? `Look over your ${many(st.mine.length, 'decision')}` : 'You didn’t change anything'}</h2><p>${st.mine.length ? `This is everything you decided for November.${moved ? ` Together, they take customer on time delivery from ${percent(a.pct, d)} to ${percent(b.pct, d)}.` : ''} If one is wrong, undo it here.` : 'November will close with the numbers exactly as the logs give them.'}</p></header>
    ${st.mine.length ? `<ol>${st.mine.map((c, i) => { const v = me().fixes.get(c.key), e = effects(c, v, fixValues(null, i))[headline[c.key]]; return `<li><div><b>${esc(c.done(v))}</b><p>${esc(c.where)}</p></div><div class="moved">${esc(e.brief)}<span class="num">${e.same ? 'No change' : `${e.from}${icon('next', 12)}<em class="sr">to</em><span class="${e.tone}">${e.to}</span>`}</span></div><button type="button" class="btn" data-undo="${c.key}">${icon('undo', 15)}Undo</button></li>`; }).join('')}</ol>` : ''}
    <footer><p>You can open November again later if you need to.</p><button class="btn" value="no">Not yet</button><button type="button" class="btn go" data-act="close">Close November</button></footer></form>`;
}

/* ---- Performance ---- */
const range = p => p === 'year' ? { from: 0, to: NOV } : { from: +p, to: +p };
const rangeName = p => p === 'year' ? 'this year' : `in ${MONTHS[p]}`;
function performancePage() {
  const e = now(), r = range(S.period), focus = S.period === 'year' ? null : +S.period;
  const kpi = k => { const M = MEASURES[k], t = tally(e, k, r); return `<li><h2>${M.name}</h2><strong class="num">${percent(t.pct, M.digits)}</strong><p>${M.quality ? `${num(t.miss)} ${M.kind === 'out' ? 'returned' : 'rejected'} of ${num(t.all)} parts` : `${num(t.miss)} late of ${num(t.all)} ${M.kind === 'out' ? 'shipments' : 'orders'}`}</p>${spark(k, e, { width: 206, height: 42, focus })}${M.target === null ? '<span class="tag is-off">No target set</span>' : targetTag(k, t)}</li>`; };
  const most = (kind, field, word) => { const by = {}; for (const x of e) if (x.kind === kind && x.who && x.month >= r.from && x.month <= r.to) by[x.who] = (by[x.who] || 0) + (field === 'late' ? +x.late : x.bad); const top = Object.entries(by).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 4); return top.length ? `<ul class="most">${top.map(([who, n]) => `<li><b>${esc(nice(who))}</b><span class="num"><i style="width:${(n / top[0][1] * 62).toFixed(1)}%"></i>${n}<small>${n === top[0][1] ? word : ''}</small></span></li>`).join('')}</ul>` : `<p class="note" style="margin-top:14px">None ${rangeName(S.period)}.</p>`; };
  const when = S.period === 'year' ? 'Year to date' : MONTHS[S.period];
  return `<div class="page"><header class="page-head"><div><h1 tabindex="-1">${S.period === 'year' ? 'How 2026 is going' : `How ${MONTHS[S.period]} went`}</h1><p>On time delivery and quality, for customers and from suppliers.</p></div></header>
    <div class="period" role="group" aria-label="Period"><button type="button" data-period="year" aria-pressed="${S.period === 'year'}">Year to date</button>${MONTHS.map((m, i) => `<button type="button" data-period="${i}" aria-pressed="${S.period === String(i)}" aria-label="${m}" ${i > NOV ? 'disabled' : ''}>${short(i)}</button>`).join('')}</div>
    <ul class="kpis panel">${Object.keys(MEASURES).map(kpi).join('')}</ul>
    <div class="charts"><section class="chart panel"><h2>Customer on time delivery by month</h2><p>Distance from the 95% target. A red diamond missed it.</p><div class="plot" data-plot="months"></div></section>
    <section class="chart panel"><h2>On time by customer</h2><p>${when}, lowest first. The line is the target.</p>${customerRows(e, r)}</section></div>
    <div class="charts"><section class="chart panel"><h2>Suppliers with the most late orders</h2>${most('in', 'late', 'late')}</section><section class="chart panel"><h2>Suppliers with the most rejected parts</h2>${most('in', 'bad', 'rejected')}</section></div></div>`;
}

function customerRows(e, r) {
  const main = log().customers.slice(0, 5).map(c => c[0]), lo = 86, at = p => `${Math.max(0, (p - lo) / (100 - lo) * 100).toFixed(2)}%`, target = MEASURES.customerTime.target;
  const rows = main.map(who => [who, tally(e, 'customerTime', { ...r, who })]).filter(x => x[1].all).sort((a, b) => a[1].pct - b[1].pct);
  if (log().customers.length > 5) { const rest = e.filter(x => !main.includes(x.who)); rows.push(['Everyone else', tally(rest, 'customerTime', r)]); }
  return `<ul class="who">${rows.map(([who, t]) => { const low = t.pct < target, a = Math.min(t.pct, target), b = Math.max(t.pct, target); return `<li><b>${esc(who)}<small>${t.miss ? `${t.miss} late of ${t.all}` : `All ${t.all} on time`}</small></b><span class="rail ${low ? 'low' : 'ok'}" aria-hidden="true"><i style="left:${at(a)};width:calc(${at(b)} - ${at(a)})"></i><u style="left:${at(target)}"></u><em style="left:${at(Math.max(t.pct, lo))}"></em></span><strong class="num">${percent(t.pct, 1)}</strong></li>`; }).join('')}</ul>`;
}

/* The months, each hanging from the target line or standing on it */
function monthsPlot(entries, { width, height = 218, who, print = false, focus = null, top = 100 }) {
  const target = MEASURES.customerTime.target, t = MONTHS.slice(0, NOV + 1).map((_, m) => tally(entries, 'customerTime', { from: m, to: m, who }));
  const l = 36, r = 12, b = 26, a = 14, low = Math.min(...t.map(x => x.pct ?? 100), target);
  const room = 18 / (height - a - b), floor = Math.min(88, Math.floor((low - 1) / 2) * 2, Math.floor((low - room * top) / (1 - room))); // room for the lowest month’s number above the names
  const gap = (width - l - r) / 12, x = m => l + gap * (m + .5), y = p => a + (height - a - b) * (top - p) / (top - floor);
  const ink = { ok: print ? '#2f5fd0' : 'var(--mark-ok)', bad: print ? '#b3301c' : 'var(--mark-bad)', grid: print ? '#e6e8ee' : 'var(--line)', target: print ? '#5a6170' : 'var(--ink-2)' };
  const ticks = [100, 95, 90, 85, 80].filter(p => p >= floor);
  return `<svg width="${print ? '100%' : width}" ${print ? '' : `height="${height}"`} viewBox="0 0 ${width} ${height}" role="img" aria-label="On time delivery by month: ${t.map((v, m) => `${short(m)} ${percent(v.pct, 1)}`).join(', ')}">
    ${ticks.map(p => `<path d="M${l} ${y(p).toFixed(1)}H${width - r}" stroke="${p === target ? ink.target : ink.grid}" stroke-width="${p === target ? 1.4 : 1}"/><text x="${l - 9}" y="${(y(p) + 4).toFixed(1)}" text-anchor="end" class="${p === target ? 't' : ''}">${p}%</text>`).join('')}
    <text x="${width - r}" y="${(y(target) - 7).toFixed(1)}" text-anchor="end" class="t">Target</text>
    ${t.map((v, m) => { const miss = v.pct < target, open = !print && m === NOV && !me().closed, cy = y(v.pct ?? target), c = miss ? ink.bad : ink.ok, cx = x(m); return v.pct === null ? '' : `<g data-month="${m}" opacity="${focus !== null && focus !== m ? .35 : 1}"><path d="M${cx.toFixed(1)} ${y(target).toFixed(1)}V${cy.toFixed(1)}" stroke="${c}" stroke-width="3" stroke-linecap="round" opacity=".38"/>${miss ? `<rect x="${(cx - 5.2).toFixed(1)}" y="${(cy - 5.2).toFixed(1)}" width="10.4" height="10.4" rx="2" transform="rotate(45 ${cx.toFixed(1)} ${cy.toFixed(1)})" fill="${open ? 'var(--panel)' : c}" stroke="${c}" stroke-width="2"/>` : `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5.6" fill="${open ? 'var(--panel)' : c}" stroke="${c}" stroke-width="2"/>`}${miss ? `<text x="${cx.toFixed(1)}" y="${(cy + 22).toFixed(1)}" text-anchor="middle" class="v ${print ? '' : 'bad'}">${percent(v.pct, 1)}</text>` : ''}</g>`; }).join('')}
    ${MONTHS.map((_, m) => `<text x="${x(m).toFixed(1)}" y="${height - 5}" text-anchor="middle" ${m === focus ? 'class="t"' : ''}>${gap < 32 ? short(m)[0] : short(m)}</text>`).join('')}
    ${print ? '' : t.map((v, m) => `<rect data-hit="${m}" x="${(x(m) - gap / 2).toFixed(1)}" y="0" width="${gap.toFixed(1)}" height="${height}" fill="transparent" style="cursor:pointer"/>`).join('')}</svg>`;
}

/* ---- The audit PDF ---- */
function auditSpan() {
  const p = S.audit.period, q = { q1: [0, 2], q2: [3, 5], q3: [6, 8] }[p];
  const [from, to] = p === 'year' ? [0, NOV] : q || [+p, +p];
  return { from, to, name: from === to ? `${MONTHS[from]} 2026` : `${MONTHS[from]} to ${MONTHS[to]} 2026` };
}
function auditPage() {
  const A = S.audit, st = status(), span = auditSpan(), closed = me().closed || span.to < NOV, sortedOut = !st.ask.length || span.to < NOV, final = closed && sortedOut, total = tally(now(), 'customerTime', span).all;
  const check = (k, text) => `<label><input type="checkbox" data-audit="${k}" ${A[k] ? 'checked' : ''}><span>${text}</span></label>`;
  const line = (ok, text) => `<li class="${ok ? 'is-good' : 'is-warn'}">${icon(ok ? 'good' : 'look', 17)}<span>${text}</span></li>`;
  const pages = papers(final), page = Math.min(A.page, pages.length - 1);
  return `<div class="audit"><div><header class="page-head"><div><h1 tabindex="-1">Audit PDF</h1><p>Pick what the auditors need. The page you see is what they’ll get.</p></div></header><div class="opts">
    <label style="display:block"><span class="lab">Months</span><select class="pick" data-audit="period">${[['year', 'January to November'], ['q1', 'January to March'], ['q2', 'April to June'], ['q3', 'July to September'], ...MONTHS.slice(0, NOV + 1).map((m, i) => [String(i), `${m} only`])].map(([v, t]) => `<option value="${v}" ${v === A.period ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <label style="display:block"><span class="lab">Who it’s about</span><select class="pick" data-audit="who"><option value="all">Every customer</option>${log().customers.map(c => `<option ${A.who === c[0] ? 'selected' : ''}>${esc(c[0])}</option>`).join('')}<option value="in" ${A.who === 'in' ? 'selected' : ''}>Suppliers</option></select></label>
    <fieldset><legend>What goes in</legend>${A.who === 'in' ? '' : check('chart', 'Chart by month')}${check('each', A.who === 'in' ? 'Table of suppliers' : A.who === 'all' ? 'Table of customers' : 'Table of late shipments')}${check('months', 'Second page, month by month')}</fieldset>
    <section class="final panel"><h2>${final ? 'Ready for the auditors' : 'It prints as a draft for now'}</h2><ul>${line(closed, closed ? 'Every month in it is closed' : 'November isn’t closed yet')}${line(sortedOut, sortedOut ? 'No outliers left' : `${many(st.ask.length, 'outlier')} left to sort`)}${line(1, 'The returns log is in')}${line(1, `Customers add up to all ${num(total)} shipments`)}</ul></section>
    <button type="button" class="btn go" data-act="print">${icon('print')}Print or save as PDF</button></div></div>
  <div class="desk-top"><div class="pager"><span>Page ${page + 1} of ${pages.length}</span><div><button type="button" data-paper="${page - 1}" ${page ? '' : 'disabled'} aria-label="Previous page">${icon('left', 14)}</button><button type="button" data-paper="${page + 1}" ${pages[page + 1] ? '' : 'disabled'} aria-label="Next page">${icon('right', 14)}</button></div></div>
    ${reportPage(pages, page)}</div></div>`;
}

const reportPage = (pages, i) => `<article class="paper" aria-label="Page ${i + 1} of the report"><div class="sheet-in">${pages[i]}<footer><span>Counted from ${esc(log().lot)} and ${esc(log().rma)}, read December 2, 2026</span><span>Page ${i + 1} of ${pages.length}</span></footer></div></article>`;
function papers(final) {
  const A = S.audit, e = now(), span = auditSpan(), supply = A.who === 'in', one = A.who !== 'all' && !supply ? A.who : undefined, opts = { ...span, who: one };
  const keys = supply ? ['supplierTime', 'supplierQuality'] : one ? ['customerTime', 'customerQuality'] : Object.keys(MEASURES);
  const head = `<header><div><b>${supply ? 'Supplier delivery and quality' : 'Delivery and quality'}</b><p>${one ? `For ${esc(one)}, by ` : ''}Birk Aerosystems, ${SITES[S.site].name}. ${span.name}</p></div>${final ? `<div class="seal">${stamp('closed', 1).replace(/width="1" height="1"/, 'style="width:6.4cqw;height:6.4cqw"')}Closed ${TODAY}</div>` : '<div class="seal draft">DRAFT</div>'}</header>`;
  const word = (k, t) => { const M = MEASURES[k]; return M.target === null ? '<td class="nil">None set</td><td class="nil">For reference</td>' : `<td>${M.target}%</td><td class="${t.pct < M.target ? 'low' : 'met'}">${t.pct < M.target ? `${(M.target - t.pct).toFixed(M.digits)} under` : 'Met'}</td>`; };
  const base = k => { const M = MEASURES[k], t = tally(e, k, opts); return M.quality ? `${num(t.miss)} of ${num(t.all)} parts ${M.kind === 'out' ? 'returned' : 'rejected'}` : `${num(t.miss)} of ${num(t.all)} ${M.kind === 'out' ? 'shipments' : 'orders'} late`; };
  const results = `<h3>Results against targets</h3><table><thead><tr><th scope="col">Measure</th><th scope="col">Counted</th><th scope="col">Result</th><th scope="col">Target</th><th scope="col">Status</th></tr></thead><tbody>${keys.map(k => { const t = tally(e, k, opts); return `<tr><th scope="row">${MEASURES[k].name}</th><td class="soft">${base(k)}</td><td><b>${percent(t.pct, MEASURES[k].digits)}</b></td>${word(k, t)}</tr>`; }).join('')}</tbody></table>`;
  const chart = !supply && A.chart && span.to > span.from ? `<h3>Customer on time delivery by month</h3>${monthsPlot(e.filter(x => x.month >= span.from && x.month <= span.to), { width: 520, height: 138, who: one, print: true })}` : '';
  const target = MEASURES.customerTime.target;
  let each = '';
  if (A.each && one) {
    const late = e.filter(x => x.kind === 'out' && x.who === one && x.late && x.month >= span.from && x.month <= span.to).map(x => x.row);
    each = `<h3>Late shipments</h3>${late.length ? `<table><thead><tr><th scope="col">Part</th><th scope="col">Shipper</th><th scope="col">Due</th><th scope="col">Shipped</th><th scope="col">Days late</th></tr></thead><tbody>${late.map(r => `<tr><td>${r.part}</td><td>${r.ref}</td><td>${day(r.due)}</td><td>${day(r.done)}</td><td>${Math.round((r.done - r.due) / DAY)}</td></tr>`).join('')}</tbody></table>` : '<p>None in these months.</p>'}`;
  } else if (A.each) {
    const kind = supply ? 'supplier' : 'customer', small = (supply ? log().suppliers.slice(11) : log().customers.slice(5)).map(c => c[0]), names = [...new Set(e.filter(x => x.kind === (supply ? 'in' : 'out') && x.who && !small.includes(x.who)).map(x => x.who))].map(who => [who, tally(e, kind + 'Time', { ...span, who }), tally(e, kind + 'Quality', { ...span, who })]).filter(x => x[1].all).sort((a, b) => b[1].all - a[1].all);
    if (small.length) { const rest = e.filter(x => small.includes(x.who)); names.push([`${small.length} smaller ${kind}s`, tally(rest, kind + 'Time', span), tally(rest, kind + 'Quality', span)]); }
    each = `<h3>By ${kind}</h3><table><thead><tr><th scope="col">${supply ? 'Supplier' : 'Customer'}</th><th scope="col">${supply ? 'Orders' : 'Shipments'}</th><th scope="col">Late</th><th scope="col">On time</th><th scope="col">Parts</th><th scope="col">${supply ? 'Rejected' : 'Returned'}</th><th scope="col">Quality</th></tr></thead><tbody>${names.map(([who, t, q]) => `<tr><th scope="row">${esc(nice(who))}</th><td>${t.all}</td><td>${t.miss}</td><td class="${!supply && t.pct < target ? 'low' : ''}">${percent(t.pct, 1)}</td><td>${num(q.all)}</td><td>${q.miss}</td><td>${percent(q.pct, 2)}</td></tr>`).join('')}</tbody></table>`;
  }
  const main = supply ? 'supplier' : 'customer', T = tally(e, main + 'Time', opts), Q = tally(e, main + 'Quality', opts);
  const lede = `<p class="lede">${supply ? `Suppliers delivered ${num(T.all - T.miss)} of ${num(T.all)} orders on time, and ${num(Q.miss)} of ${num(Q.all)} parts were rejected on arrival.` : `${num(T.all - T.miss)} of ${num(T.all)} shipments left on time, which is ${percent(T.pct, 1)} against a target of ${target}%. ${num(Q.miss)}&nbsp;of&nbsp;the&nbsp;${num(Q.all)} parts delivered came back.`}</p>`;
  const pages = [`${head}${lede}${results}${chart}${each}`];
  if (A.months) pages.push(`${head}<h3>Month by month</h3><table><thead><tr><th scope="col">Month</th><th scope="col">${supply ? 'Orders' : 'Shipments'}</th><th scope="col">Late</th><th scope="col">On time</th><th scope="col">Parts</th><th scope="col">${supply ? 'Rejected' : 'Returned'}</th><th scope="col">Quality</th></tr></thead><tbody>${MONTHS.map((m, i) => { if (i < span.from || i > span.to) return ''; const at = { from: i, to: i, who: one }, t = tally(e, main + 'Time', at), q = tally(e, main + 'Quality', at); return `<tr><th scope="row">${m}</th><td>${t.all}</td><td>${t.miss}</td><td class="${!supply && t.pct !== null && t.pct < target ? 'low' : ''}">${percent(t.pct, 1)}</td><td>${num(q.all)}</td><td>${q.miss}</td><td>${percent(q.pct, 2)}</td></tr>`; }).join('')}</tbody></table>
    <h3>How these are counted</h3><p style="max-width:74cqw">${supply ? 'An order is on time when it arrives on or before the date it was due.' : 'A shipment is on time when it leaves on or before the date it was due.'} Quality is the share of parts that weren’t ${supply ? 'rejected on arrival' : 'sent back'}. Any row the tool couldn’t sort was settled by a person before the month was closed.</p>`);
  return pages;
}

/* ---- History, rows, and how it works ---- */
function historyPage() {
  const st = status(), m = me();
  const closed = [[NOV - 1, 'Nov 3'], [NOV - 2, 'Oct 2'], [NOV - 3, 'Sep 2'], [NOV - 4, 'Aug 4']];
  return `<div class="page"><header class="page-head"><div><h1 tabindex="-1">Change history</h1><p>Every fix and every closed month, newest first. A fix can be undone until its month is closed.</p></div></header><ol class="past panel">${m.closed ? `<li>${stamp('closed', 20)}<div><b>November was closed</b><p>${TODAY}, with ${many(st.mine.length, 'decision')}</p></div></li>` : ''}${[...st.mine].reverse().map(c => `<li class="is-good">${icon('good', 20)}<div style="color:var(--ink)"><b>${esc(c.done(m.fixes.get(c.key)))}</b><p>${esc(c.where)}</p></div>${m.closed ? '' : `<button type="button" class="btn" data-undo="${c.key}">${icon('undo', 15)}Undo</button>`}</li>`).join('')}${closed.map(([k, d]) => `<li>${stamp('closed', 20)}<div><b>${MONTHS[k]} was closed</b><p>${d}</p></div></li>`).join('')}</ol></div>`;
}

function rowsFound() {
  const q = S.find.trim().toUpperCase();
  return log().rows.filter(r => (S.show === 'all' || (S.show === 'late' && r.mark === 'LATE') || (S.show === 'odd' && r.key) || (S.show === 'out' && r.kind === 'skip') || (S.show.startsWith('m') && r.month === +S.show.slice(1))) && (!q || `${r.name} ${r.part} ${r.ref} ${r.row}`.includes(q)));
}
const rowsTable = () => { const f = rowsFound(); return f.length ? `${sheet(f.slice(0, S.rows), { columns: COLUMNS.both })}<footer><span class="num">${num(Math.min(S.rows, f.length))} of ${many(f.length, 'row')}</span>${f.length > S.rows ? '<button type="button" class="btn" data-act="more">Show 30 more</button>' : ''}</footer>` : '<p style="padding:28px 22px">No rows match. Try part of a name, a part number or a row number.</p>'; };
const rowsPage = () => `<div class="page"><header class="page-head"><div><h1 tabindex="-1">Raw data</h1><p>The log exactly as it was typed. You can look things up here, but nothing can be changed.</p></div></header><div class="tools"><label class="find">${icon('search')}<span class="sr">Search the log</span><input type="search" data-find placeholder="Search a name, part, PO or row" value="${esc(S.find)}"></label><select class="pick" data-show aria-label="Which rows to show">${[['all', 'Every row'], ['late', 'Late rows'], ['odd', 'Outliers'], ['out', 'Left out on purpose'], ...MONTHS.slice(0, NOV + 1).map((m, i) => ['m' + i, m])].map(([v, t]) => `<option value="${v}" ${S.show === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div><section class="all panel" id="rows">${rowsTable()}</section></div>`;

const helpPage = () => `<div class="page"><header class="page-head"><div><h1 tabindex="-1">How it works</h1><p>What the tool counts, what it asks you, and what it never does.</p></div></header><div class="help panel">${[
  ['On time', 'A shipment is on time when it leaves on or before the day it was due. A supplier’s order is on time when it arrives on or before the day it was due.'],
  ['Quality', 'Out of all the parts delivered, how many didn’t come back. For suppliers, it’s how many weren’t rejected when they arrived.'],
  ['Outliers', 'Rows the tool can’t count for sure, like a name it doesn’t know or a missing date. It suggests a fix and says why. You decide.'],
  ['Skipping one', 'That’s safe. Its card says how it’s counted for now, and you can come back to it any time before the month is closed.'],
  ['Closing a month', 'Closing keeps the month’s numbers, so the charts and the Audit PDF always agree. If the log changes later, the month asks to be closed again.'],
  ['What it never does', 'It never changes your logs, never uploads anything, and never mixes California and Florida.'],
].map(([h, p]) => `<section><h2>${h}</h2><p>${p}</p></section>`).join('')}</div></div>`;

/* The other pages, before this site's logs are open */
const emptyPage = name => `<div class="page"><section class="empty panel">${icon('sheet', 40)}<h1 tabindex="-1">Open ${SITES[S.site].name}’s logs first</h1><p>${name} is counted from the lot log and the returns log. Open them once and every page fills in.</p><button type="button" class="btn go" data-act="read" ${me().files === 'busy' ? 'disabled' : ''}>${icon('sheet')}${me().files === 'busy' ? 'Reading the logs' : 'Open the sample logs'}</button></section></div>`;

/* ---- Putting it on the page ---- */
const PAGES = [['month', 'month', 'Monthly update'], ['history', 'history', 'Change history'], ['rows', 'rows', 'Raw data'], ['help', 'help', 'How it works'], null, ['performance', 'chart', 'Performance'], ['audit', 'report', 'Audit PDF']];
const app = document.getElementById('app'), dialog = document.getElementById('review'), toast = document.getElementById('toast');

function draw({ top = false, focus } = {}) {
  const keep = document.activeElement?.closest?.('[data-k]')?.dataset.k, scroll = document.querySelector('.main')?.scrollTop || 0;
  document.body.dataset.site = S.site;
  const n = me().files === 'read' && !me().closed ? status().ask.length : 0;
  app.innerHTML = `<aside class="side"><div class="brand"><svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="8" fill="currentColor"/><path d="M10 7.6h5.1c2.3 0 3.7 1.2 3.7 3 0 1.3-.7 2.3-1.9 2.7 1.6.3 2.6 1.4 2.6 3.1 0 2.2-1.6 3.6-4.2 3.6H10zm2.6 5h2c1 0 1.6-.5 1.6-1.4s-.6-1.4-1.6-1.4h-2zm0 5.3h2.3c1.2 0 1.8-.6 1.8-1.6s-.6-1.6-1.8-1.6h-2.3z" fill="var(--side)"/></svg>Birk Metrics</div>
    <div class="sites" role="group" aria-label="Site">${Object.keys(SITES).map(k => `<button type="button" data-k="site${k}" data-site-to="${k}" aria-pressed="${k === S.site}">${SITES[k].name}</button>`).join('')}</div>
    <nav class="nav" aria-label="Pages">${PAGES.map(p => p ? `<button type="button" data-k="page${p[0]}" data-page="${p[0]}" ${p[0] === S.page ? 'aria-current="page"' : ''}>${icon(p[1], 20)}${p[2]}${p[0] === 'month' && n ? `<span class="count num">${n}<span class="sr"> outliers need you</span></span>` : ''}</button>` : '<hr>').join('')}</nav>
    <div class="side-end"><button type="button" class="flip" data-k="dark" data-act="dark" aria-pressed="${isDark()}">${icon('moon', 20)}Dark mode<i aria-hidden="true"></i></button><button type="button" class="flip" data-k="big" data-act="bigger" aria-pressed="${!!S.big}"><b aria-hidden="true">Aa</b>Larger text<i aria-hidden="true"></i></button><p class="private">${icon('lock', 17)}<span>Everything stays on this computer. Nothing is uploaded.</span></p></div></aside>
    <main class="main ${S.big ? 'big' : ''}">${S.page !== 'month' && S.page !== 'help' && me().files !== 'read' ? emptyPage(PAGES.find(p => p && p[0] === S.page)[2]) : { month: monthPage, history: historyPage, rows: rowsPage, help: helpPage, performance: performancePage, audit: auditPage }[S.page]()}</main>`;
  plot();
  const main = document.querySelector('.main');
  main.scrollTop = top ? 0 : scroll;
  if (top && narrow()) scrollTo(0, 0);
  const nav = document.querySelector('.nav'), tab = nav.querySelector('[aria-current]');
  if (tab) nav.scrollLeft = tab.offsetLeft - (nav.clientWidth - tab.offsetWidth) / 2;
  const to = focus ? app.querySelector(focus) : keep && app.querySelector(`[data-k="${keep}"]`);
  to?.focus({ preventScroll: !focus });
}

function plot() {
  for (const el of app.querySelectorAll('[data-plot]')) {
    const e = now(), focus = S.period === 'year' ? null : +S.period;
    el.innerHTML = monthsPlot(e, { width: Math.max(230, el.clientWidth), focus }) + '<div class="tip" aria-hidden="true"></div>';
    const tip = el.querySelector('.tip');
    el.onpointerleave = () => tip.classList.remove('on');
    el.onpointermove = ev => {
      const hit = ev.target.closest('[data-hit]'); if (!hit) return;
      const m = +hit.dataset.hit, t = tally(e, 'customerTime', { from: m, to: m }), box = hit.getBBox();
      tip.innerHTML = `<b>${MONTHS[m]}: ${percent(t.pct, 1)}</b>${t.miss ? `${t.miss} late of ${t.all} shipments` : `All ${t.all} shipments on time`}`;
      tip.classList.add('on');
      const x = Math.min(Math.max(0, box.x + box.width / 2 - tip.offsetWidth / 2), el.clientWidth - tip.offsetWidth);
      tip.style.transform = `translate(${x}px,-6px)`;
    };
  }
}

const narrow = () => innerWidth <= 860;
/* The portfolio and the prototype share one setting, so it's the same on both. */
const isDark = () => document.documentElement.dataset.theme === 'dark';
function setDark(on) {
  document.documentElement.dataset.theme = on ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]').content = on ? '#11151d' : '#f3f5f8';
  for (const b of document.querySelectorAll('[data-act="dark"]')) b.setAttribute('aria-pressed', on);
}
const say = (text, action = '') => { toast.innerHTML = `${icon('good', 20)}<span>${text}</span>${action}`; toast.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => toast.classList.remove('on'), 5200); };
const next = () => { const st = status(), order = [...st.ask, ...st.look], left = order.filter(c => !me().skipped.has(c.key)); return (left[0] || order[0])?.key || null; };

function fix(value) {
  const m = me(), c = cases().find(x => x.key === (m.at || next())); if (!c) return;
  m.fixes.set(c.key, value); m.skipped.delete(c.key); m.just = c.key; m.moved = true; m.at = next();
  draw(narrow() ? { top: true, focus: m.at ? '.case h2' : '.clear h2' } : { focus: m.at ? '.case .go' : '.clear .go' });
}
function undo(key) {
  const m = me(); m.fixes.delete(key); m.at = key; m.just = null; m.moved = m.peek = true;
  if (dialog.open) { dialog.innerHTML = reviewBody(); draw(); dialog.querySelector('[data-act="close"]').focus(); } else draw({ focus: S.page === 'month' && m.step === 2 ? '.case .go' : 'h1' });
}

const ACTIONS = {
  read() { const m = me(); m.files = 'busy'; draw(); setTimeout(() => { m.files = 'read'; draw({ focus: S.page === 'month' ? '.under .go' : 'h1' }); say(`${num(log().rows.length + log().returns)} rows read from two logs.`); }, 700); },
  skip() { const m = me(), k = m.at || next(); m.skipped.add(k); const st = status(), order = [...st.ask, ...st.look].map(c => c.key), i = order.indexOf(k); m.at = order[(i + 1) % order.length]; m.moved = true; draw(narrow() ? { top: true, focus: '.case h2' } : { focus: '.case .go' }); },
  list() { const m = me(), k = m.at; m.peek = false; draw({ top: true, focus: k ? `.queue [data-open="${CSS.escape(k)}"]` : 'h1' }); },
  review() {
    dialog.innerHTML = reviewBody(); dialog.style.marginTop = ''; dialog.showModal();
    dialog.style.marginTop = `${dialog.offsetTop}px`; // undoing makes the list shorter, and the next Undo should land under the pointer
    dialog.querySelector('[data-act="close"]').focus();
  },
  close() { const m = me(); dialog.close(); m.closed = true; m.stamped = true; draw({ focus: '.closer .go' }); m.stamped = false; say('November is closed.'); },
  reopen() { me().closed = false; draw({ focus: '.closer .go' }); },
  print() { window.print(); },
  dark() { setDark(!isDark()); try { localStorage.setItem('rs-mode', document.documentElement.dataset.theme); } catch {} },
  bigger() { S.big = !S.big; draw(); },
  more() { S.rows += 30; document.getElementById('rows').innerHTML = rowsTable(); },
};
const goPage = page => { S.page = page; me().moved = false; draw({ top: true, focus: 'h1' }); };

document.addEventListener('click', ev => {
  const b = ev.target.closest('button'), hit = ev.target.closest('[data-hit]');
  if (hit) { S.period = S.period === hit.dataset.hit ? 'year' : hit.dataset.hit; return draw(); }
  if (!b) return;
  const d = b.dataset, m = me();
  if (d.siteTo) { S.site = d.siteTo; S.audit.who = 'all'; S.audit.page = 0; S.find = ''; S.show = 'all'; draw({ top: true }); say(`You’re in ${SITES[S.site].name} now.`); }
  else if (d.page) goPage(d.page);
  else if (d.goStep) { m.step = +d.goStep; m.moved = false; if (m.step === 2) { m.at = next(); m.peek = !status().open.length; } S.page = 'month'; draw({ top: true, focus: 'h1' }); }
  else if (d.open !== undefined) { m.at = d.open; m.moved = m.peek = true; m.just = null; draw(narrow() ? { top: true, focus: '.case h2' } : { focus: `.queue [data-open="${CSS.escape(d.open)}"]` }); }
  else if (d.fix) fix(d.fix);
  else if (d.undo) undo(d.undo);
  else if (d.period) { S.period = d.period; draw(); app.querySelector(`[data-period="${d.period}"]`).focus(); }
  else if (d.paper) { S.audit.page = +d.paper; draw(); }
  else if (d.act) ACTIONS[d.act]();
});
document.addEventListener('change', ev => {
  const d = ev.target.dataset;
  if (d.pick !== undefined && ev.target.value) fix(ev.target.value);
  if (d.audit) { S.audit[d.audit] = ev.target.type === 'checkbox' ? ev.target.checked : ev.target.value; S.audit.page = 0; draw(); app.querySelector(`[data-audit="${d.audit}"]`)?.focus(); }
  if (d.show !== undefined) { S.show = ev.target.value; S.rows = 30; document.getElementById('rows').innerHTML = rowsTable(); }
});
document.addEventListener('input', ev => { if (ev.target.dataset.find !== undefined) { S.find = ev.target.value; S.rows = 30; document.getElementById('rows').innerHTML = rowsTable(); } });
/* Point at a choice, or tab to it, and the panel shows what that choice changes. Leave, and it goes back to the suggested fix. */
const preview = ev => { const v = (ev.target.closest?.('[data-fix]') || document.activeElement?.closest?.('[data-fix]') || document.querySelector('[data-fix]'))?.dataset.fix; if (v !== undefined) for (const f of document.querySelectorAll('#effect .fx')) f.classList.toggle('on', f.dataset.v === v); };
document.addEventListener('pointerover', preview);
document.addEventListener('focusin', preview);
let wide = innerWidth;
// Paper gets every page of the report, not only the one on screen
const prints = document.getElementById('prints');
addEventListener('beforeprint', () => {
  if (S.page !== 'audit' || me().files !== 'read') return;
  const before = auditSpan().to < NOV, pages = papers(before || (me().closed && !status().ask.length));
  prints.innerHTML = pages.map((_, i) => reportPage(pages, i)).join('');
});
addEventListener('afterprint', () => { prints.innerHTML = ''; });
addEventListener('resize', () => { dialog.style.marginTop = ''; if (innerWidth !== wide) { wide = innerWidth; plot(); } });

draw();
setDark(isDark());

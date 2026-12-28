/* The made up logs behind the Birk Metrics prototype.

   Nothing in here came from Birk Aerosystems. The customers, suppliers, part
   numbers and dates are invented. The code below writes the same rows every
   time, and every number on screen is counted from those rows, so any figure
   can be traced back to the lines it came from. */
(root => {
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const YEAR = 2026;
  const NOV = 10;
  const DAY = 864e5;
  const on = (m, d) => Date.UTC(YEAR, m, d);
  const monthOf = t => new Date(t).getUTCMonth();
  const weekday = t => { const d = new Date(t).getUTCDay(); return d > 0 && d < 6; };
  const step = (t, n) => { const dir = Math.sign(n); for (let k = Math.abs(n); k > 0;) { t += dir * DAY; if (weekday(t)) k--; } return t; };

  /* ---- What each site's year looks like ----
     months:    [shipments, late, parts out, parts returned, orders, late, parts in, parts rejected]
     customers: [name, shipments, late, parts returned, other spellings]
     suppliers: [name, orders, late, parts rejected, part number family, other spellings] */
  const SITES = {
    CA: {
      name: 'California', seed: 61, lot: 'LOT NUMBERS 2026.xlsx', rma: 'RMA-NCR & CAR-SCAR Log 2026.xlsx', rows: 1552,
      months: [
        [63, 5, 1204, 2, 74, 2, 1512, 1], [71, 3, 1392, 2, 71, 7, 1466, 2], [57, 6, 1268, 4, 78, 6, 1588, 3], [55, 3, 1187, 1, 73, 5, 1497, 5],
        [56, 0, 1341, 3, 77, 4, 1622, 3], [57, 1, 1296, 3, 72, 6, 1541, 3], [61, 3, 1418, 0, 76, 2, 1604, 1], [55, 3, 1322, 4, 79, 6, 1655, 11],
        [59, 1, 1348, 2, 77, 4, 1632, 3], [56, 1, 1131, 0, 80, 5, 1433, 2], [69, 5, 1787, 0, 89, 5, 1638, 6],
      ],
      customers: [
        ['Wrenfield Aviation', 211, 7, 6, ['WRENFIELD AVTN', 'WREN FIELD AVIATION']], ['Meridian Jets', 138, 10, 7, ['MERIDIAN JET']],
        ['Larkmoor Aero', 114, 7, 5, ['LARKMOOR AERO INC']], ['Saltreed Air', 89, 5, 2, ['SALTREED AIR LLC']], ['Vantage Rotor', 38, 1, 0, []],
        ['Tidewater Charter', 21, 1, 1, []], ['Coral Helicopters', 17, 0, 0, []], ['Quailmoor Aviation', 16, 0, 0, []], ['Pinecrest Air', 15, 0, 0, []],
      ],
      suppliers: [
        ['Ironwood Tooling', 96, 4, 2, 230, ['IRONWOOD TOOL']], ['Harborview Plastics', 88, 5, 4, 318, ['HARBORVIEW PLASTIC']], ['Cedar Wire & Cable', 84, 11, 1, 142, ['CEDAR WIRE AND CABLE', 'CEDAR WIRE']],
        ['Brightline Coatings', 78, 8, 7, 507, ['BRIGHT LINE COATINGS']], ['Falcon Machining', 74, 3, 2, 264, []], ['Evergreen Electronics', 67, 4, 1, 871, ['EVERGREEN ELEC']],
        ['Maple Composites', 63, 6, 8, 655, []], ['Delta Polishing', 58, 4, 12, 733, ['DELTA POLISH']], ['Summit Fasteners', 52, 1, 0, 101, []], ['Juniper Foam', 41, 1, 1, 922, []],
        ['Copperline Metals', 36, 2, 1, 288, []], ['Redwood Laminates', 30, 1, 1, 610, []], ['Orion Anodizing', 22, 2, 0, 417, []], ['Bluebird Textiles', 17, 0, 0, 540, []],
        ['Lakeside Machine', 14, 0, 0, 265, []], ['Larkspur Lighting', 12, 0, 0, 880, []], ['Foxglove Hardware', 10, 0, 0, 104, []],
      ],
      late: { out: ['Meridian Jets', 'Meridian Jets', 'Meridian Jets', 'Saltreed Air', 'Larkmoor Aero'], in: ['Cedar Wire & Cable', 'Cedar Wire & Cable', 'Brightline Coatings', 'Maple Composites', 'Harborview Plastics'] },
      bad: { in: ['Delta Polishing', 'Delta Polishing', 'Delta Polishing', 'Delta Polishing', 'Maple Composites', 'Maple Composites'] },
      story: 'CA',
    },
    FL: {
      name: 'Florida', seed: 27, lot: 'FL LOT LOG 2026.xlsx', rma: 'FL RMA LOG 2026.xlsx', rows: 604,
      months: [
        [24, 1, 402, 1, 28, 1, 506, 0], [22, 0, 388, 0, 26, 2, 471, 1], [26, 2, 431, 0, 27, 1, 498, 2], [21, 1, 377, 1, 30, 3, 540, 1],
        [25, 0, 420, 0, 29, 1, 515, 0], [23, 1, 396, 0, 26, 2, 468, 1], [27, 1, 455, 1, 31, 1, 552, 2], [24, 1, 409, 0, 28, 2, 503, 0],
        [22, 0, 381, 0, 27, 1, 489, 1], [26, 1, 437, 1, 30, 2, 533, 0], [28, 1, 466, 0, 32, 1, 561, 1],
      ],
      customers: [
        ['Palmetto Jets', 92, 4, 2, ['PALMETTO JET']], ['Osprey Aero', 71, 3, 1, []], ['Mangrove Air', 48, 1, 1, ['MANGROVE AIR INC']], ['Reedmarsh Aviation', 34, 1, 0, []], ['Gulfline Charter', 23, 0, 0, []],
      ],
      suppliers: [
        ['Cypress Finishing', 84, 6, 4, 512, ['CYPRESS FINISH']], ['Marlin Springs', 71, 3, 1, 348, []], ['Everline Fabrics', 62, 4, 2, 545, ['EVERLINE FABRIC']], ['Keystone Hinge', 51, 3, 1, 126, []], ['Seagrape Metals', 46, 1, 1, 283, []],
      ],
      late: { out: ['Palmetto Jets'], in: ['Cypress Finishing'] }, bad: { in: ['Cypress Finishing'] },
      story: 'FL',
    },
  };

  /* A small seeded random number, so the log is the same on every visit. */
  const dice = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  function writeLog(key) {
    const S = SITES[key];
    const rnd = dice(S.seed);
    const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
    const pick = list => list[int(0, list.length - 1)];
    const shuffle = list => { for (let i = list.length - 1; i > 0; i--) { const j = int(0, i); [list[i], list[j]] = [list[j], list[i]]; } return list; };
    const people = { out: S.customers, in: S.suppliers };
    const count = { out: [0, 1, 2, 3], in: [4, 5, 6, 7] }; // where each number sits in `months`
    const lateDays = [1, 1, 2, 2, 3, 3, 4, 5, 6];

    const make = (kind, who, m) => {
      const days = []; for (let d = m ? 1 : 2; monthOf(on(m, d)) === m && d < 32; d++) if (weekday(on(m, d))) days.push(on(m, d));
      const done = pick(days);
      const family = kind === 'in' ? (S.suppliers.find(s => s[0] === who) || [])[4] : 700 + S.customers.findIndex(c => c[0] === who);
      return { kind, who, name: who ? who.toUpperCase() : '', month: m, done, due: step(done, int(0, 5)), late: false, bad: 0, part: `${family}-${pick([1120, 1188, 1240, 2260, 2261, 2288, 2310, 2415, 3064, 3172])}` };
    };

    /* Deal every customer and supplier out over the months, then mark which rows were
       late and which had parts rejected, until the year adds up to the totals above. */
    const rows = [];
    for (const kind of ['out', 'in']) {
      const [nRows, nLate, nParts, nBad] = count[kind];
      const special = S.story === 'CA' && kind === 'in' ? 4 : 0; // the four orders whose supplier isn't clear are added further down
      const names = shuffle(people[kind].flatMap(p => Array(p[1]).fill(p[0])));
      const mine = [];
      // November goes first, so everyone in its story is there.
      const wanted = [...S.late[kind], ...S.late[kind], ...((S.bad[kind]) || [])];
      const nov = wanted.map(w => names.splice(names.indexOf(w), 1)[0]);
      while (nov.length < S.months[NOV][nRows] - special) nov.push(names.pop());
      nov.forEach(who => mine.push(make(kind, who, NOV)));
      S.months.forEach((c, m) => { if (m !== NOV) for (let i = 0; i < c[nRows]; i++) mine.push(make(kind, names.pop(), m)); });

      const spread = (each, perMonth, first, mark) => {
        const pool = people[kind].flatMap(p => Array(p[each]).fill(p[0]));
        const take = (m, who) => { const free = mine.filter(r => r.month === m && r.who === who && mark.ok(r)); if (!free.length) return false; mark.set(pick(free)); return true; };
        for (const who of first) { take(NOV, who); pool.splice(pool.indexOf(who), 1); }
        shuffle(pool);
        S.months.forEach((c, m) => {
          for (let left = c[perMonth] - (m === NOV ? first.length : 0); left > 0; left--) {
            const at = pool.findIndex(who => take(m, who));
            if (at < 0) throw new Error(`The made up ${key} log doesn't add up`);
            pool.splice(at, 1);
          }
        });
      };
      spread(2, nLate, S.late[kind], { ok: r => !r.late, set: r => { r.late = true; } });
      for (const r of mine) if (r.late) { r.due = step(r.done, -pick(lateDays)); }
      spread(3, nBad, S.bad[kind] || [], { ok: r => r.bad < 4, set: r => { r.bad++; } });
      rows.push(...mine);
    }

    /* ---- The rows in November that a person has to look at ---- */
    const find = (kind, who, extra = () => true) => rows.find(r => r.month === NOV && r.kind === kind && r.who === who && !r.late && !r.bad && !r.key && extra(r));
    const put = (key, row) => { const r = { ...row, key }; rows.push(r); return r; };
    if (S.story === 'CA') {
      // A supplier name that isn't on the list, three times
      [['417-2260', 6], ['417-2415', 13], ['417-1188', 20]].forEach(([part, d]) => put('name', { ...make('in', null, NOV), name: 'ORION ANODIZE', part, done: on(NOV, d), due: step(on(NOV, d), 2) }));
      rows.filter(r => r.who === 'Orion Anodizing' && r.month < NOV).slice(0, 9).forEach((r, i) => { r.part = ['417-2260', '417-2415', '417-1188'][i % 3]; });
      // An order with no supplier name at all
      put('blank', { ...make('in', null, NOV), name: '', part: '230-1188', done: on(NOV, 18), due: on(NOV, 20) });
      const iron = rows.filter(r => r.who === 'Ironwood Tooling' && r.month < NOV);
      iron.forEach((r, i) => { r.part = i < 14 ? '230-1188' : r.part.replace('1188', '1240'); });
      rows.filter(r => r.who === 'Ironwood Tooling' && r.month === NOV).forEach(r => { r.part = r.part.replace('1188', '1240'); });
      // Typed ON-TIME, though the dates say it was late
      Object.assign(find('out', 'Meridian Jets'), { key: 'mark', due: on(NOV, 12), done: on(NOV, 17), mark: 'ON-TIME' });
      // Ten times the usual quantity
      const big = find('out', 'Saltreed Air');
      const before = rows.filter(r => r.who === 'Saltreed Air' && r.month > 4 && r.month < NOV).slice(0, 6);
      rows.filter(r => r.who === 'Saltreed Air').forEach(r => { r.part = r.part.replace('2310', '2288'); });
      Object.assign(big, { key: 'qty', part: '703-2310', qty: 480 });
      before.forEach((r, i) => Object.assign(r, { part: '703-2310', qty: [44, 48, 36, 52, 60, 48][i] }));
      // Shipped on a Sunday
      Object.assign(find('out', 'Larkmoor Aero'), { key: 'sunday', done: on(NOV, 15), due: on(NOV, 18) });
    } else {
      put('name', { ...make('in', null, NOV), name: 'KEYSTONE HINGES', part: '126-2260', done: on(NOV, 10), due: on(NOV, 12) });
      rows.filter(r => r.who === 'Keystone Hinge').slice(0, 3).forEach(r => { r.part = '126-2260'; });
      S.months[NOV][4] === 32 && rows.splice(rows.findIndex(r => r.month === NOV && r.kind === 'in' && !r.late && !r.bad && !r.key), 1);
    }

    /* Quantities that add up to each month's parts */
    for (const kind of ['out', 'in']) S.months.forEach((c, m) => {
      const mine = rows.filter(r => r.kind === kind && r.month === m);
      const free = mine.filter(r => !r.qty);
      const goal = c[count[kind][2]] - mine.reduce((n, r) => n + (r.qty || 0), 0);
      const weight = free.map(() => 0.35 + rnd() * rnd() * 2.4);
      const all = weight.reduce((a, b) => a + b, 0);
      free.forEach((r, i) => { r.qty = Math.max(r.bad + 4, Math.round(goal * weight[i] / all)); });
      for (let off = goal - free.reduce((n, r) => n + r.qty, 0), i = 0; off; i = (i + 1) % free.length) { const d = Math.sign(off); if (free[i].qty + d > free[i].bad + 3) { free[i].qty += d; off -= d; } }
    });

    /* Other spellings the tool already knows, and dates typed as text */
    for (const r of rows) {
      const p = people[r.kind].find(x => x[0] === r.who);
      if (p && !r.key && p[p.length - 1].length && rnd() < 0.07) { r.name = pick(p[p.length - 1]); r.auto = 'name'; } else if (r.who && !r.key && rnd() < 0.02) r.auto = 'date';
    }

    /* A shipment with no date or shipper number. Its neighbors shipped on Nov 24 and 25. */
    if (S.story === 'CA') rows.push({ kind: 'out', who: 'Vantage Rotor', name: 'VANTAGE ROTOR', month: null, done: null, due: null, late: false, bad: 0, part: '704-1240', qty: 14, key: 'date', at: on(NOV, 24) + DAY / 2 });

    /* Rows that were never shipments or orders */
    const extra = S.rows - rows.length;
    for (let i = 0; i < extra; i++) {
      const m = i < 11 ? i : i < 13 ? NOV : (i - 13) % NOV;
      const skip = i < 11 ? 'heading' : i < 13 ? 'open' : i === 13 ? 'canceled' : pick(['sample', 'canceled']);
      const base = make('in', pick(S.suppliers)[0], i === 13 ? NOV : m);
      rows.push(skip === 'heading' ? { kind: 'skip', skip, name: MONTHS[m].toUpperCase(), month: m, done: null, due: null, part: '', qty: null, at: on(m, 1) - 1 }
        : { ...base, kind: 'skip', skip, qty: int(2, 30), at: base.done, ...(skip === 'open' ? { done: null, due: on(11, i === 11 ? 9 : 16) } : {}) });
    }

    /* Number the rows the way Excel would: the header is row 1 */
    const time = r => r.at ?? r.done;
    rows.sort((a, b) => time(a) - time(b));
    rows.forEach((r, i) => {
      r.row = i + 2;
      if (r.kind !== 'skip') r.mark ??= r.late ? 'LATE' : 'ON-TIME';
      r.ref = r.kind === 'out' ? (r.key === 'date' ? '' : `S-${20400 + i}`) : r.kind === 'in' || r.skip === 'open' ? `${61000 + i}` : '';
    });
    return { key, ...S, rows, returns: rows.filter(r => r.bad).length };
  }

  /* ---- Counting ----
     Takes the log and the fixes made so far, and returns the numbers. Fixes
     never touch the rows. They only change how a row is read. */
  function read(log, fixes = {}) {
    const list = [];
    for (const r of log.rows) {
      if (r.kind === 'skip') continue;
      const e = { row: r, kind: r.kind, who: r.who, month: r.month, qty: r.qty, bad: r.bad, late: r.mark === 'LATE' };
      const fix = r.key && fixes[r.key];
      if (r.key === 'name') e.who = fix && fix !== 'new' ? fix : 'new:' + r.name;
      if (r.key === 'blank') e.who = fix || null;
      if (r.key === 'mark' && fix === 'late') e.late = true;
      if (r.key === 'qty' && fix && fix !== 'keep') e.qty = +fix;
      if (r.key === 'date') { if (!fix || fix === 'out') continue; e.month = +fix; }
      list.push(e);
    }
    return list;
  }

  const MEASURES = {
    customerTime: { name: 'Customer on time delivery', short: 'Customers, on time', kind: 'out', quality: false, target: 95, digits: 1 },
    customerQuality: { name: 'Customer quality', short: 'Customers, quality', kind: 'out', quality: true, target: 99, digits: 2 },
    supplierTime: { name: 'Supplier on time delivery', short: 'Suppliers, on time', kind: 'in', quality: false, target: null, digits: 1 },
    supplierQuality: { name: 'Supplier quality', short: 'Suppliers, quality', kind: 'in', quality: true, target: null, digits: 2 },
  };

  /* One measure for some months and, if asked, one customer or supplier. */
  function tally(entries, measure, { from = 0, to = NOV, who } = {}) {
    const M = MEASURES[measure];
    let all = 0, miss = 0;
    for (const e of entries) {
      if (e.kind !== M.kind || e.month < from || e.month > to || (who !== undefined && e.who !== who)) continue;
      all += M.quality ? e.qty : 1;
      miss += M.quality ? e.bad : e.late ? 1 : 0;
    }
    return { all, miss, pct: all ? 100 * (all - miss) / all : null };
  }

  root.BirkLog = { MONTHS, YEAR, NOV, DAY, SITES, MEASURES, writeLog, read, tally, monthOf };
})(typeof window === 'undefined' ? globalThis : window);

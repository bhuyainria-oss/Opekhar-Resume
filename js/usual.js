// Usual: which words normally stand next to each other in English. A plain table of counted word groups, no AI:
// data/usual.bin holds how often groups of one to four words appear in 76 million words of ordinary English text.
// A rule or a small list proposes a change, and the table has to show clearly that English normally says it that way.
const Usual = (() => {
  const src = new URL('../data/usual.bin?v=29', document.currentScript?.src || 'http://localhost/js/usual.js'), N = 75887921, STARTS = 4100000;
  let T = null, words = [], known = () => true, wait = null;
  const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const step = (h, w) => { h = Math.imul(h ^ w, 0x9E3779B1); h ^= h >>> 15; h = Math.imul(h, 0x85EBCA6B); h ^= h >>> 13; return h >>> 0; };
  function open(buf) {
    const D = new DataView(buf), B = new Uint8Array(buf), out = []; let at = 0;
    for (let n = 0; n < 4; n++) {
      const m = D.getUint32(at, true), size = D.getUint32(at + 4, true), hb = B[at + 8], r = B[at + 9], qb = B[at + 10], low = D.getUint16(at + 12, true), base = D.getUint16(at + 14, true) / 100, k = new Uint32Array(m), c = new Uint8Array(m);
      let p = (at + 16) * 8, last = -1; const get = q => { let v = 0; for (; q > 0;) { const o = p & 7, t = Math.min(8 - o, q); v = v << t | B[p >> 3] >> 8 - o - t & (1 << t) - 1; p += t; q -= t; } return v >>> 0; };
      for (let i = 0; i < m; i++) { let hi = 0; while (B[p >> 3] >> 7 - (p & 7) & 1) { hi++; p++; } p++; last += hi * 2 ** r + get(r) + 1; k[i] = last; c[i] = get(qb); }
      out.push({ k, c, hb, val: Array.from({ length: 2 ** qb }, (_, i) => low * base ** i) }); at += 16 + size;
    }
    return out;
  }
  // list: the everyday words, is: does this word exist
  const use = (buf, list, is) => { T = open(buf); IDS.clear(); known = is; words = [...list]; build(); return true; };
  const load = (list, is) => T ? Promise.resolve(true) : wait ||= fetch(src).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => use(b, list(), is)).catch(() => { wait = null; return false; });
  const find = (n, h) => { const { k, c, hb, val } = T[n - 1]; h >>>= 32 - hb; let a = 0, b = k.length - 1; while (a <= b) { const m = a + b >> 1; if (k[m] === h) return val[c[m]]; if (k[m] < h) a = m + 1; else b = m - 1; } return 0; };
  const IDS = new Map(), one = w => find(1, step(0x1234567, fnv(w))), id = w => { let x = IDS.get(w); if (x === undefined) { x = w === '<s>' || w === '</s>' || one(w) ? fnv(w) : fnv('*'); IDS.set(w, x); } return x; };
  const cnt = (ws, i, j) => { let h = Math.imul(0x1234567, j - i) >>> 0; for (let q = i; q < j; q++) h = step(h, id(ws[q])); return find(j - i, h); }, n = (...w) => cnt(w, 0, w.length);
  // how normal word i is after the words before it
  const p = (ws, i) => { let pen = 0; for (let m = Math.min(4, i + 1); m > 1; m--) { const c = cnt(ws, i - m + 1, i + 1); if (c) { const h = m === 2 && ws[i - 1] === '<s>' ? STARTS : cnt(ws, i - m + 1, i); if (h) return Math.min(0, Math.log(c / h)) + pen; } pen -= .916; } return Math.log((cnt(ws, i, i + 1) || 1) / N) + pen; };
  const span = (ws, a, b) => { let s = 0; for (let i = Math.max(1, a); i <= Math.min(ws.length - 1, b); i++) s += p(ws, i); return s; };
  const gain = (ws, a, b, r) => { const m = [...ws.slice(0, a), ...r, ...ws.slice(b)]; return span(m, a, a + r.length + 2) - span(ws, a, b + 2); };

  // ---------- word forms ----------
  const IRREG = 'be is was been being|have has had had having|do does did done doing|go goes went gone going|make makes made made making|take takes took taken taking|give gives gave given giving|get gets got got getting|see sees saw seen seeing|know knows knew known knowing|think thinks thought thought thinking|come comes came come coming|find finds found found finding|tell tells told told telling|feel feels felt felt feeling|leave leaves left left leaving|put puts put put putting|mean means meant meant meaning|keep keeps kept kept keeping|let lets let let letting|begin begins began begun beginning|show shows showed shown showing|hear hears heard heard hearing|run runs ran run running|hold holds held held holding|bring brings brought brought bringing|write writes wrote written writing|sit sits sat sat sitting|stand stands stood stood standing|lose loses lost lost losing|pay pays paid paid paying|meet meets met met meeting|set sets set set setting|lead leads led led leading|understand understands understood understood understanding|speak speaks spoke spoken speaking|read reads read read reading|spend spends spent spent spending|grow grows grew grown growing|win wins won won winning|teach teaches taught taught teaching|buy buys bought bought buying|send sends sent sent sending|build builds built built building|fall falls fell fallen falling|cut cuts cut cut cutting|say says said said saying|become becomes became become becoming|choose chooses chose chosen choosing|drive drives drove driven driving|break breaks broke broken breaking|eat eats ate eaten eating|sell sells sold sold selling|rise rises rose risen rising|hit hits hit hit hitting|catch catches caught caught catching|draw draws drew drawn drawing|wear wears wore worn wearing|forget forgets forgot forgotten forgetting|fight fights fought fought fighting|throw throws threw thrown throwing|fly flies flew flown flying|sing sings sang sung singing|drink drinks drank drunk drinking|hurt hurts hurt hurt hurting|cost costs cost cost costing|hide hides hid hidden hiding|sleep sleeps slept slept sleeping|deal deals dealt dealt dealing|oversee oversees oversaw overseen overseeing|seek seeks sought sought seeking|feed feeds fed fed feeding|ride rides rode ridden riding|steal steals stole stolen stealing|undergo undergoes underwent undergone undergoing|withdraw withdraws withdrew withdrawn withdrawing|quit quits quit quit quitting|freeze freezes froze frozen freezing|shake shakes shook shaken shaking|swim swims swam swum swimming|bend bends bent bent bending|lend lends lent lent lending';
  const V = new Map(), FORM = new Map(), PL = new Map(), SG = new Map(), NOUN = new Map(), PAST = new Map();
  const reg = (b, [s, d, q, g]) => { FORM.set(b, { b, s, p: d, q, g }); for (const [w, k] of [[b, 'b'], [s, 's'], [d, 'p'], [q, 'q'], [g, 'g']]) { const o = V.get(w) || {}; o[k] ??= b; V.set(w, o); } };
  // how often a word is used as a thing: after "the", "a", "of" ...
  const noun = w => { let x = NOUN.get(w); if (x === undefined) { x = (n('the', w) + n('a', w) + n('an', w) + n('of', w) * .5 + n('this', w) + n('their', w) + n('his', w)) / (one(w) || 1); NOUN.set(w, x); } return x; };
  let SIZE = {}, WORDS = [];
  function build() {
    [V, FORM, PL, SG, NOUN, MEMO].forEach(m => m.clear());
    for (const l of IRREG.split('|')) { const [b, ...r] = l.split(' '); reg(b, r); if (!/e?d$/.test(r[1]) || /^(?:feed|send|spend|lead|build|hold|stand|find|read|understand|bend|lend)$/.test(b)) PAST.set(b, r[1]); } ['am', 'are', 'were'].forEach(w => V.set(w, { x: 'be' }));
    const plural = w => /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : /(?:s|x|z|ch|sh)$/.test(w) ? w + 'es' : w + 's', c = new Map(words.map(w => [w, one(w)]));
    for (const [w, k] of c) {
      if (k < 45 || w.length < 3 || !/^[a-z]+$/.test(w) || FORM.has(w)) continue;
      const e = w.endsWith('e'), y = /[^aeiou]y$/.test(w), has = x => (c.get(x) ?? one(x)) >= 10 && x, S = plural(w), D = has(y ? w.slice(0, -1) + 'ied' : e ? w + 'd' : w + 'ed') || has(w + w.at(-1) + 'ed'), G = has(e && !/ee$/.test(w) ? w.slice(0, -1) + 'ing' : w + 'ing') || has(w + w.at(-1) + 'ing');
      if (D && G && one(S) >= 4 && n('to', w) >= 8 && !/(?:ing|ed)$/.test(w)) reg(w, [S, D, D, G]);
    }
    for (const [a, b] of 'man men|woman women|child children|person people|foot feet|tooth teeth|life lives|wife wives|half halves|analysis analyses'.split('|').map(x => x.split(' '))) { PL.set(a, b); SG.set(b, a); }
    for (const [w, k] of c) { if (k < 30 || w.length < 3 || !/^[a-z]+$/.test(w) || PL.has(w) || SG.has(w) || /(?:ing|ous|ful|ive|al|ic|ed)$/.test(w) && !/^(?:hospital|animal|professional|individual|material|goal|proposal|journal|festival|relative|executive|initiative|objective|perspective|topic|clinic|critic|meeting|building|training|drawing|painting|feeling|setting|meal|signal|deal|manual|potential|official|rental|referral)$/.test(w)) continue; const s = plural(w); if (one(s) >= 10 && noun(w) > .08) { PL.set(w, s); if (!SG.has(s)) SG.set(s, w); } }
    WORDS = [...c].filter(([w, k]) => k >= 18 && /^[a-z]+$/.test(w) && (w.length > 1 || w === 'a')).map(([w, k]) => [w, Math.log(k)]); SIZE = {}; WORDS.forEach(x => (SIZE[x[0].length] ??= []).push(x));
  }

  // ---------- unknown words ----------
  const KEYS = {}; ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].forEach((r, y) => [...r].forEach((c, x) => KEYS[c] = [x + y * .4, y]));
  const close = (a, b) => KEYS[a] && KEYS[b] && Math.hypot(KEYS[a][0] - KEYS[b][0], KEYS[a][1] - KEYS[b][1]) < 1.3, VO = 'aeiouy', SOUND = new Set('ck cs sz fv gj cq kq'.split(' ').flatMap(x => [x, x[1] + x[0]]));
  const swap = (a, b) => VO.includes(a) && VO.includes(b) ? .6 : SOUND.has(a + b) ? .7 : close(a, b) ? .85 : 1.15;
  // how far apart two spellings are: a doubled letter, a wrong vowel or a silent h counts less than a wrong consonant
  function dist(a, b, lim) {
    const m = b.length, miss = j => b[j - 1] === b[j - 2] ? .45 : b[j - 1] === 'h' ? .6 : VO.includes(b[j - 1]) ? .75 : .95; let p2 = null, q0 = [0]; for (let j = 1; j <= m; j++) q0[j] = q0[j - 1] + miss(j);
    for (let i = 1; i <= a.length; i++) {
      const extra = i > 1 && a[i - 1] === a[i - 2] ? .45 : i === a.length && a[i - 1] === 'e' ? .55 : .95, q = [q0[0] + extra + (i === 1 ? .4 : 0)]; let low = q[0];
      for (let j = 1; j <= m; j++) { let v = Math.min(q0[j - 1] + (a[i - 1] === b[j - 1] ? 0 : swap(a[i - 1], b[j - 1]) + (i === 1 && j === 1 ? .7 : 0)), q0[j] + extra, q[j - 1] + miss(j)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + .6); q[j] = v; if (v < low) low = v; }
      if (low > lim) return 9; p2 = q0; q0 = q;
    }
    return q0[m];
  }
  const FOREIGN = new Set('situ facie vivo vitro prima bona fide hoc quo versa vitae laude alia ipso facto locum tempore cuisine chef sous'.split(' '));
  const APOS = { im: "I'm", ive: "I've", youre: "you're", theyre: "they're", thats: "that's", whats: "what's", theres: "there's", donnot: 'do not', "dosen't": "doesn't", "dosn't": "doesn't", "does'nt": "doesn't", ofcourse: 'of course', alot: 'a lot', aswell: 'as well', infact: 'in fact', eachother: 'each other', everytime: 'every time', inspite: 'in spite', nowdays: 'nowadays', atleast: 'at least', incase: 'in case', upto: 'up to', highschool: 'high school', fulltime: 'full time' };
  for (const x of "don't doesn't didn't isn't aren't wasn't weren't hasn't haven't hadn't won't wouldn't shouldn't couldn't can't".split(' ')) { const y = x.replace("'", ''); if (!/^(?:wont|cant)$/.test(y)) APOS[y] = x; APOS[x.replace("n't", "'nt")] = x; APOS[x.replace("sn't", "ns't")] = x; APOS[y.replace(/nt$/, "t'n")] = x; if (/en't$/.test(x)) APOS[x.replace("en't", "ne't")] = x; if (x === "doesn't") APOS["doens't"] = x; }
  for (const x of Object.keys(APOS)) if (APOS[x] === x) delete APOS[x]; Object.assign(APOS, { womens: "women's", cant: "can't", wont: "won't" });
  const MEMO = new Map();
  function near(w) {
    if (MEMO.has(w)) return MEMO.get(w); const lim = w.length < 5 ? 1.2 : w.length < 8 ? 2 : 2.7, o = [];
    if (APOS[w]) o.push({ x: APOS[w], d: 0, f: 14 }); for (const b of [w.replace(/ed$/, ''), w.replace(/d$/, ''), w.replace(/(.)\1ed$/, '$1')]) if (/ed$/.test(w) && PAST.has(b)) o.push({ x: PAST.get(b), d: .2, f: 11 }); if (/[^aeiou]ys$/.test(w) && one(w.slice(0, -2) + 'ies')) o.push({ x: w.slice(0, -2) + 'ies', d: .4, f: 10 });
    for (let L = w.length - 2; L <= w.length + 3; L++) for (const [x, f] of SIZE[L] || []) { const d = dist(w, x, lim); if (d <= lim) o.push({ x, d, f }); }
    if (w.length > 4) for (let i = 1; i < w.length; i++) { const a = w.slice(0, i), b = w.slice(i); if ((a.length > 1 || a === 'a') && b.length > 1 && one(a) > 2000 && one(b) > 800) { const k = n(a, b); if (k > 25) o.push({ x: a + ' ' + b, d: 1, f: Math.log(k) }); } }
    const s = w.endsWith('s'), ed = /ed$/.test(w), ing = /ing$/.test(w), ly = /ly$/.test(w);
    for (const z of o) { const x = z.x; let e = 0; if (z.d > .4 || z.x.length < 3) { if (s !== x.endsWith('s')) e += .7; if (ed && !/(?:ed|t|n|w)$/.test(x)) e += .8; if (ing !== /ing$/.test(x)) e += .9; if (ly && !/ly$/.test(x)) e += .9; if (w.at(-1) !== x.at(-1)) e += .25; if (w[0] !== x[0]) e += .45; } z.s = z.f * .55 - (z.d + e) * 4.2; }
    o.sort((a, b) => b.s - a.s); const r = o.slice(0, 12); if (MEMO.size > 3000) MEMO.clear(); MEMO.set(w, r); return r;
  }
  // the most likely word at place i, looking at the neighbours too; sure: how clear the choice is
  function word(ws, i) {
    const l = near(ws[i]); if (!l.length) return null;
    const o = l.map(z => { const r = z.x.toLowerCase().split(' '), m = [...ws.slice(0, i), ...r, ...ws.slice(i + 1)]; return { ...z, t: z.s + span(m, i, i + r.length + 1) * .5 }; }).sort((a, b) => b.t - a.t);
    return { fix: o[0].x, d: o[0].d, sure: o[1] ? o[0].t - o[1].t : 9 };
  }
  // ---------- rules: a pattern proposes, the table decides ----------
  const set = s => new Set(s.split(' '));
  const UNC = set('information advice equipment furniture homework knowledge software hardware research feedback staff work money time traffic music news evidence luggage progress training experience english water air health education business help support food fish'), MOD = set("will can could should would may might must shall cannot can't couldn't won't wouldn't shouldn't"), DO = set("do does did don't doesn't didn't"),
    ADV = set('not also always never often usually really just still only even already easily quickly probably actually sometimes certainly now then simply definitely directly successfully completely finally mostly generally currently'), BE = set("is are was were am been be being isn't aren't wasn't weren't"), HV = set("have has had haven't hasn't hadn't"), P3 = set('he she it'), PX = set('i you we they'), QP = set('many few several these those two three four five six seven eight nine ten various both different numerous other most such'), QS = set('a an this each every another'), STOP = new Set(['.', ',', ';', ':', '?', '!', '(', ')', '"', '-', '</s>', '<s>', '']),
    PREP = set('of in on at for with from to by about into over under between among through during without within against across behind near like as per'), WH = set('who which that where when what why how whether if because while although and or but so than'), DET = set('the a an my your his her its our their this that these those some any no every each all another'), WAS = set('was were'),
    PAIRS = "there their they're|then than|to too|its it's|your you're|affect effect|lose loose|form from|of off|where were|whose who's|this these|that those|much many|little few|less fewer|other another others|also so|advice advise|quite quiet|weather whether|accept except|principal principle|economic economical|live life|peoples people|everyday every|past passed|by buy|here hear|no not|no know|now know|hard hardly|good well|health healthy|important importance|different difference|success succeed successful|it is|and an|has as|his is|he the|then them|them they|us use|on one|most almost|thing think|things thinks|been being|because of|than that|save safe|safety safely|believe belief|choice choose|experience experienced|practice practise|leave live|convenience convenient|confident confidence|poor poverty|interested interesting|bored boring|aim am|though through thought|sale sell|die dead death|tough though|lead led|raise rise|say tell|do make|lend borrow|job work|besides beside|developing developed|product produce production|everyday every_day|everyone every_one|sometimes sometime|some_time sometime|maybe may_be|already all_ready|together all_together|cannot can_not|into in_to|which witch|whether wether|does dose|decease>disease|personal personnel|costumer>customer|loosing>losing|beside besides|worse worst|effective affective|specially especially|respectful respectable|sensible sensitive|opened open|closed close|married marry|tired tiring|excited exciting|satisfied satisfying|motivated motivating|challenged challenging|skill skilled|organised organise|organized organize|responsible responsibility|able ability|possible possibility|independent independence|patient patience|professional profession|reliable reliability|flexible flexibility|creative creativity|motivation motivated|technique technical|analysis analyse analyze|manage management|develop development|improve improvement|apply application|communicate communication|organisation organise|organization organize|science scientific|language languages|strong strength|long length|high height|know knowledge|please pleased|first firstly|near nearly|late lately|real really|quick quickly|careful carefully|easy easily|successful successfully|effective effectively|efficient efficiently|professional professionally|independent independently|main mainly|usual usually|direct directly|final finally|serious seriously|perfect perfectly|complete completely|safe safely|regular regularly|daily day".split('|').map(x => x.split(' '));
  const MIX = new Map(); for (const g of PAIRS) if (/>/.test(g[0])) { const [a, b] = g[0].split('>'); (MIX.get(a) || MIX.set(a, new Set()).get(a)).add(b); } else for (const a of g) for (const b of g) if (a !== b) (MIX.get(a) || MIX.set(a, new Set()).get(a)).add(b);
  const INTRO = ['in addition', 'for example', 'for instance', 'on the other hand', 'on the one hand', 'in conclusion', 'as a result', 'in fact', 'however', 'moreover', 'furthermore', 'therefore', 'nowadays', 'finally', 'besides', 'additionally', 'in my opinion', 'secondly', 'firstly', 'consequently', 'unfortunately', 'fortunately', 'to sum up', 'in summary', 'first of all', 'as a consequence', 'thirdly', 'lastly', 'overall', 'in contrast', 'of course', 'anyway', 'actually', 'to be honest', 'in other words', 'last but not least', 'to conclude'].map(x => x.split(' '));
  const WHY = { mod: 'Verb form after can, will or do', to: 'Verb form after to', be: 'Verb form after to be', hv: 'Verb form after have', s3: 'He, she, it: verb with -s', n3: 'One person or thing: verb with -s', sx: 'Verb without -s', ag: 'One or several', th: 'There is or there are', pl: 'Several: with -s', sg: 'One: without -s', co: 'Comma after the opening words', J: 'One word', C: 'Similar words', V: 'Verb form', S: 'One or several', N: 'One or several', 'd-': 'No article here', 'd+': 'Article missing', D: 'Article', P: 'Small word', 'p+': 'Small word missing', 'v+': 'Verb missing' };
  const NEED = { V: 8, S: 6.5, N: 9, C: 5, A: 8, D: 9, 'd-': 7, 'd+': 5, P: 9.5, 'p+': 9, 'v+': 8, J: 4 };
  const w0 = (ws, a) => ws[a] || '';
  const ly = (a, b) => b && (a + 'ly' === b || b + 'ly' === a || a.replace(/y$/, 'ily') === b || b.replace(/y$/, 'ily') === a);
  const S3 = { is: 'are', are: 'is', was: 'were', were: 'was', has: 'have', have: 'has', do: 'does', does: 'do' };
  // small changes at place i that could be meant
  function change(ws, i, full) {
    const w = ws[i], x = ws[i + 1] || '', o = []; if (!/^[a-z']+$/.test(w)) return o; const f = V.get(w);
    if (f && !f.x) { const b = f.b || f.s || f.p || f.q || f.g, F = FORM.get(b); if (F) for (const y of new Set([F.b, F.s, F.p, F.q, F.g])) if (y !== w) o.push([i, i + 1, [y], w === F.b && y === F.s || w === F.s && y === F.b ? 'S' : 'V']); }
    if (PL.has(w) && !(f && f.b)) o.push([i, i + 1, [PL.get(w)], 'N']); if (SG.has(w) && !(f && f.s)) o.push([i, i + 1, [SG.get(w)], 'N']);
    for (const y of MIX.get(w) || []) if (!y.includes('_')) o.push([i, i + 1, [y], 'C']); else o.push([i, i + 1, y.split('_'), 'C']);
    if (full) { if (/^(?:a|an|the)$/.test(w)) { for (const d of ['a', 'an', 'the']) if (d !== w) o.push([i, i + 1, [d], 'D']); o.push([i, i + 1, [], 'd-']); } else if (!/^(?:a|an|the)$/.test(ws[i - 1]) && w.length > 1) { o.push([i, i, [/^(?:[aeio]|u(?!ni|se|su))/.test(w) ? 'an' : 'a'], 'd+'], [i, i, ['the'], 'd+']); } }
    if (PREP.has(w) && w.length < 6) { for (const y of ['at', 'by', 'for', 'from', 'in', 'of', 'on', 'to', 'with']) if (y !== w) o.push([i, i + 1, [y], 'P']); } else if (!PREP.has(ws[i - 1])) for (const y of ['of', 'to', 'in', 'for', 'on', 'at', 'with']) o.push([i, i, [y], 'p+']);
    if (full) for (const y of ['is', 'are', 'be']) o.push([i, i, [y], 'v+']);
    if (/^[a-z]+$/.test(x) && w.length > 2 && x.length > 1 && !(w === 'in' || w === 'non') && one(w + x) >= 40 && known(w + x) && w + x !== 'maybe' && w + x !== 'into' && !/^(?:up|out|down|in|off|on|over|back|away|to|time|by|or|and|as|at|is|it|an|so|but)$/.test(x) && n(w, x) * 6 < one(w + x)) o.push([i, i + 2, [w + x], 'J']);
    return o;
  }
  function props(ws, fixed, full) {
    const o = [], free = (a, b) => { for (let q = a; q < b; q++) if (fixed[q]) return false; return true; }, add = (a, b, r, k, need) => { if (!free(a, b)) return; const g = gain(ws, a, b, r); if (g > need) o.push({ a, b, r, k, m: g - need }); };
    for (let i = 1; i < ws.length - 1; i++) {
      const w = ws[i], f = V.get(w), pr = ws[i - 1], x = ws[i + 1]; if (!/^[a-z']+$/.test(w) || fixed[i - 1] && pr === 'to') continue; let q = i - 1; while (q > 0 && ADV.has(ws[q])) q--; const L = ws[q], b0 = f && (f.b || f.s || f.p || f.q || f.g || f.x), F = FORM.get(b0);
      if (F) {
        if ((MOD.has(L) && !/^(?:as|so)$/.test(ws[q - 1]) || DO.has(L) && (/n't$/.test(L) && q === i - 1 || pr === 'not' || L === 'did' && f.p && !f.b && q === i - 1)) && !f.b && !(DO.has(L) && /^(?:the|a|this)$/.test(x) && f.g) && w !== 'been' && !(DO.has(L) && b0 === 'be') && !(L === 'may' && PREP.has(ws[q - 1])) && !(MOD.has(L) && DET.has(ws[q - 1]))) add(i, i + 1, [b0], 'mod', .3);
        const wish = /^(?:wants?|wanted|needs?|needed|have|has|had|able|try|tries|tried|likes?|going|decided|how|learn|learned|started|ready|plans?|planned|not)$/.test(ws[q - 1]);
        if (L === 'to' && !f.x && !f.b && !f.g && !((f.p || f.q) && F.q === w && !wish) && !(f.s && !wish) && !(f.p && noun(w) > .1) && !DET.has(pr)) add(i, i + 1, [b0], 'to', 1);
        if (BE.has(L) && !DO.has(ws[q - 1]) && f.b && b0 === w && !f.q && !/^(?:be|have|do|let|like|set|put|cut)$/.test(w) && noun(w) < .2 && n('is', w) + n('are', w) + n('be', w) + n('was', w) < 25) { if (F.q !== w) add(i, i + 1, [F.q], 'be', 2); add(i, i + 1, [F.g], 'be', 2); }
        if (BE.has(L) && f.s && noun(w) < .1 && !f.b) { add(i, i + 1, [F.q], 'be', 2); add(i, i + 1, [F.g], 'be', 2); }
        if (HV.has(L) && !f.q && (f.b && noun(w) < .12 || f.p || f.g && noun(w) < .05) && F.q !== w) add(i, i + 1, [F.q], 'hv', 1);
        const VB = f.b && b0 === w, no = s => MOD.has(s) || DO.has(s) || BE.has(s) || V.has(s) || PREP.has(s);
        if (P3.has(L) && VB && !/^(?:be|let|make|help)$/.test(w) && !no(ws[q - 1])) { add(i, i + 1, [F.s], 's3', .5); add(i, i + 1, [F.p], 's3', 2.5); }
        if ((PX.has(L) || L === 'who' && SG.has(ws[q - 1])) && f.s && !f.b && !/^(?:and|of)$/.test(ws[q - 1]) && !/^(?:is|was)$/.test(w)) add(i, i + 1, [b0], 'sx', .5);
        const one1 = s => DET.has(s) && !/^(?:these|those|all|some|no|any)$/.test(s);
        if (PL.has(L) && !UNC.has(L) && VB && noun(w) < .2 && !f.p && !V.get(x)?.p && !BE.has(x) && !HV.has(x) && !MOD.has(x) && (one1(ws[q - 1]) || one1(ws[q - 2]) || /^(?:if|when|because|that|while|<s>)$/.test(ws[q - 1]) && noun(L) > .15 && one(L) > 3000) && ![2, 3, 4, 5].some(z => PREP.has(ws[q - z]) || V.has(ws[q - z]) || MOD.has(ws[q - z]) || ws[q - z] === 'and') && !PREP.has(ws[q - 1])) add(i, i + 1, [F.s], 'n3', 1.5);
      }
      const alt = S3[w];
      if (alt) {
        const sg = /^(?:is|was|has|does)$/.test(w), before = ws[q - 1];
        if (sg && /^(?:we|they|you)$/.test(L) && !PREP.has(before) && before !== 'and' && !V.has(before)) add(i, i + 1, [alt], 'ag', 0);
        if (!sg && P3.has(L) && !/^(?:if|wish|as|though|and|make|makes|made|let|help|had|to|would|should|could|did|does|will|can|that)$/.test(before)) add(i, i + 1, [alt], 'ag', 0);
        let pre = 0; for (let j = q - 1; j > q - 6 && j > 0; j--) { if (ws[j] === '"') pre = 1; if (STOP.has(ws[j]) || WH.has(ws[j]) && ws[j] !== 'and') break; if (PREP.has(ws[j]) || ws[j] === 'and' || /ing$/.test(ws[j])) pre = 1; }
        const many = SG.has(L) && !PL.has(L), single = PL.has(L) && !SG.has(L) && !UNC.has(L);
        if (many && sg && !pre) add(i, i + 1, [alt], 'ag', .5); if (single && !sg && !pre && w !== 'have' && w !== 'do') add(i, i + 1, [alt], 'ag', 1.5); if (single && !pre && /^(?:have|do)$/.test(w) && !MOD.has(ws[q - 2]) && !DO.has(ws[q - 2]) && DET.has(before) && !/^(?:these|those|all|some)$/.test(before)) add(i, i + 1, [alt], 'ag', 1.5);
        if ((L === 'there' || L === 'here') && /^(?:is|was|are|were)$/.test(w)) { let j = i + 1; while (j < i + 4 && !SG.has(ws[j]) && !PL.has(ws[j]) && !STOP.has(ws[j])) j++; if (sg && (SG.has(ws[j]) && !PL.has(ws[j]) && !/^(?:a|an|no|one|the|always|nothing|something|any)$/.test(x) || /^(?:many|several|two|three|various|few)$/.test(x))) add(i, i + 1, [alt], 'th', -.5); if (!sg && /^(?:a|an)$/.test(x) && !/^(?:lot|number|few|couple|variety|range|wide|large|great|huge|growing)$/.test(ws[i + 2])) add(i, i + 1, [alt], 'th', -.5); }
      }
      const end = STOP.has(x) || PREP.has(x) || WH.has(x) || BE.has(x) || MOD.has(x) || HV.has(x) || V.has(x) && noun(x) < .1 || P3.has(x) || PX.has(x) || DET.has(x);
      if (PL.has(w) && !SG.has(w) && !UNC.has(w)) {
        let j = i - 1, adj = 0; while (j > 0 && adj < 2 && !DET.has(ws[j]) && !QP.has(ws[j]) && !PREP.has(ws[j]) && !STOP.has(ws[j]) && !V.has(ws[j]) && !PL.has(ws[j])) { j--; adj++; }
        const Q = ws[j], of = Q === 'of', mass = of && n('of', w) > n('of', PL.get(w)) * .4;
        if (end && !mass && (QP.has(Q) && !(Q === 'other' && /^(?:the|any|some|no|each|every|one)$/.test(ws[j - 1])) && !/^(?:most|such|different)$/.test(Q) || of && !adj && (/^(?:lot|lots|kinds|types|variety|couple)$/.test(ws[j - 1]) || ws[j - 1] === 'number' && ws[j - 2] === 'a') || /^(?:the|my|our|his|her|these|those)$/.test(Q) && ws[j - 1] === 'of' && ws[j - 2] === 'one')) { if (!(Q === 'various' && x === 'of')) add(i, i + 1, [PL.get(w)], 'pl', of ? 1 : .5); }
        else if (!end && !mass && !adj && /^(?:many|several|these|those|two|three|four|five|six|seven|eight|nine|ten|few|various)$/.test(Q) && !(Q === 'few' && ws[j - 1] !== 'a') && n(w, x) < 9 && /^[a-z]+$/.test(x) && !PL.has(x) && !SG.has(x) && !/s$/.test(x)) add(i, i + 1, [PL.get(w)], 'pl', 1.5);
      }
      if (/^an?$/.test(w) && /^(?:information|advice|equipment|furniture|homework|knowledge|software|hardware|feedback|luggage|evidence|staff|progress)$/.test(x) && (STOP.has(ws[i + 2]) || PREP.has(ws[i + 2]) || WH.has(ws[i + 2]))) o.push({ a: i, b: i + 1, r: [], k: 'd-', m: 5 });
      if (w === 'lot' && x === 'of' && /^(?:is|are|have|has|had|with|get|got|be|need|learn|learned|spend|do|make|there|of|in|to|for|was|were)$/.test(pr)) o.push({ a: i, b: i, r: ['a'], k: 'd+', m: 5 });
      if (SG.has(w) && !PL.has(w) && QS.has(pr) && (end || pr === 'this') && !(f?.s && (pr === 'this' || pr === 'each') && (pr === 'this' && noun(w) < .3 || DET.has(x) || PX.has(x) || PREP.has(x) || P3.has(x) || noun(w) < .1))) { if (pr === 'another' && w === 'people') add(i - 1, i, ['other'], 'sg', -1); else add(i, i + 1, [SG.get(w)], 'sg', 1); if (pr === 'this') add(i - 1, i, ['these'], 'sg', 0); }
    }
    // everything else needs strong evidence: the new wording is well known, the old one hardly ever seen
    for (let i = 1; i < ws.length - 1; i++) for (const [a, b, r, k] of change(ws, i, full)) {
      if (!free(a, b) || a === b && fixed[a] && k !== 'd+') continue; const g = gain(ws, a, b, r); if (k === 'V' && (a === 1 || ws[a - 1] === 'as') || k === 'S' && ws[a - 1] === ',' || k === 'C' && a === 1 && /(?:ed|ing)$/.test(w0(ws, a)) || g <= NEED[k] || !full && /^[NS]$/.test(k)) continue;
      const m = [...ws.slice(0, a), ...r, ...ws.slice(b)], e = a + r.length, now = cnt(m, a - 1, e + 1), old = cnt(ws, a - 1, b + 1); if (old * 20 > now || now < 2 && k !== 'J') continue;
      const wide = Math.max(a > 1 ? cnt(m, a - 2, e + 1) : 0, cnt(m, a - 1, e + 2)); if (/^(?:V|P|p\+|v\+)$/.test(k) && (wide < 4 || cnt(ws, a, b + 1) > 40 && cnt(ws, a - 1, b))) continue;
      if (k === 'S' && /^(?:and|or)$/.test(ws[a - 1]) || k === 'S' && /^(?:he|she|it|they|we|you|i)$/.test(ws[a - 1]) && (DO.has(ws[a - 2]) || MOD.has(ws[a - 2]) || V.has(ws[a - 2])) || /^d|^D/.test(k) && (fixed[b] && k !== 'd+' || k === 'd-' && /^(?:and|or|both|between)$/.test(ws[a - 1]))) continue;
      if (/^[NS]$/.test(k) && ws[a - 1] === '0' || k === 'V' && noun(ws[a]) > .12 || k === 'P' && /^(?:about|like)$/.test(ws[a]) || k === 'd+' && fixed[a] && ws[a] !== 'united' || k === 'J' && ws[a] === 'heavy') continue;
      if (/^[NS]$/.test(k) && (DET.has(ws[a - 1]) && !/^(?:a|an|this|each|every|these|those|many)$/.test(ws[a - 1])) || k === 'N' && (SG.has(ws[a]) && !PL.has(ws[a]) || [1, 2, 3].some(z => QS.has(ws[a - z])))) continue; if (/^(?:C|d-|D)$/.test(k) && wide < (ly(ws[a], r[0]) ? 5 : 2) || k === 'd-' && ws[a] !== 'the' && PL.has(ws[a + 2]) || k === 'd-' && ws[a] === 'the' && (wide < 25 || g < 10) || k === 'd-' && /^(?:the|a|an|to)$/.test(ws[a + 1]) || k === 'd+' && (wide < 3 || /^(?:now|away|here|there)$/.test(ws[a + 1]))) continue;
      o.push({ a, b, r, k, m: g - NEED[k] });
    }
    for (const s of INTRO) if (s.every((w, j) => ws[1 + j] === w)) { const a = 1 + s.length, x = ws[a]; if (P3.has(x) || PX.has(x) || DET.has(x) || /^(?:there|if|when|many|most|people|my|one)$/.test(x) && !(s[0] === 'however' && /^(?:many)$/.test(x))) o.push({ a, b: a, r: [','], k: 'co', m: .1 }); }
    return o.sort((x, y) => y.m - x.m);
  }
  const TOK = /[A-Za-z\u00c0-\u024f]+(?:['’][A-Za-z]+)*|\d+(?:[.,]\d+)*|[.,;:?!()"“”\-–—]|[^\s\w]/g;
  const parse = t => [...t.matchAll(TOK)].map(m => ({ t: m[0], a: m.index, b: m.index + m[0].length, w: /^\d/.test(m[0]) ? '0' : /^[A-Za-z\u00c0-\u024f]/.test(m[0]) ? m[0].toLowerCase().replace(/’/g, "'") : /[“”"]/.test(m[0]) ? '"' : /[-–—]/.test(m[0]) ? '-' : /[.,;:?!()]/.test(m[0]) ? m[0] : '"' }));
  const pieces = t => t.split(/(?<=[.!?]["”)]?)\s+(?=["“(]?[A-Z])|\n+/).filter(x => x.trim());
  // finds what does not sound like English in a text and proposes the usual wording
  function check(text, keep = new Set()) {
    if (!T) return []; const out = [];
    for (const s of pieces(text)) {
      const k = parse(s); k.forEach((x, i) => { if (x.w === '-' && k[i - 1]?.b === x.a && k[i + 1]?.a === x.b) { x.gone = true; k[i - 1].hy = k[i + 1].hy = true; } }); for (let i = k.length; i--;) if (k[i].gone) k.splice(i, 1); if (k.length < 3 || k.length > 90 || !/[a-z]{2}/.test(s)) continue;
      const full = /\b(?:I|we|they|he|she|it|you|is|are|was|were|am|there|this|who|my|will|can|have|has)\b/i.test(s) && /^["“(]?(?:[A-Z]|i\b)/.test(s) || /[.!?]["”)]?$/.test(s) && !/^[A-Z][a-z]+(?:ed|ing)\b/.test(s);
      let ws = ['<s>', ...k.map(x => x.w), '</s>'], at = [null, ...k, null], fixed = ws.map((w, i) => { const x = at[i]; return !x || x.hy || /^['’]/.test(s.slice(x.b)) && /s$/.test(w) || i > 1 && /^[A-Z]/.test(x.t) && x.t !== 'I' || keep.has(w) || !/^[a-z']+$/.test(w) || !id(w) || one(w) < 1; });
      for (let r = 0; r < 6; r++) {
        const z = props(ws, fixed, full).find(x => !(x.a === x.b && out.some(y => y.s === s && y.at === x.a))); if (!z) break;
        const A = at[z.a] || at[z.a - 1], a = z.a, b = z.b, l = a - 1, ok = x => x && /^[A-Za-z]/.test(x.t) || x && x.w === '0';
        // shown with its neighbours, so that the place is clear
        const lo = ok(at[l]) ? at[l] : null, hi = ok(at[b]) ? at[b] : null, from = lo ? lo.a : a < b ? at[a].a : hi?.a, to = hi ? hi.b : a < b ? at[b - 1].b : lo?.b;
        if (from !== undefined && to !== undefined && to > from) {
          let mid = z.r.join(' '); if (a < b && /^[A-Z]/.test(at[a].t) && mid) mid = mid[0].toUpperCase() + mid.slice(1);
          const left = lo ? s.slice(from, lo.b) : '', right = hi ? s.slice(hi.a, to) : ''; let fix = z.k === 'co' ? left + ', ' + right : [left, mid, right].filter(Boolean).join(' '); if (!lo && a === b && /^[A-Z]/.test(right)) fix = mid[0].toUpperCase() + mid.slice(1) + ' ' + right[0].toLowerCase() + right.slice(1); if (!lo && !mid && a === 1) fix = right[0].toUpperCase() + right.slice(1);
          const word = s.slice(from, to); if (word !== fix && !/[’'-]/.test(s.slice(from, to).replace(/\w['’]\w/g, '')) && !out.some(y => y.s === s && (y.word.includes(word) || word.includes(y.word)))) out.push({ word, fix, raw: true, why: WHY[z.k], k: z.k, s, at: z.a });
        }
        const add = z.r.map(() => null); ws = [...ws.slice(0, a), ...z.r, ...ws.slice(b)]; at = [...at.slice(0, a), ...z.r.map((w, i) => at[a + i] && a + i < b ? { ...at[a + i], t: w } : null), ...at.slice(b)]; fixed = [...fixed.slice(0, a), ...add.map(() => true), ...fixed.slice(b)];
      }
    }
    return out.map(({ s, at, ...x }) => x);
  }
  // spelling of one word in its place; '' when it is fine or when the right word is not clear
  function fix(text, at, raw, w) {
    if (!T) return ''; if (APOS[w]) return APOS[w]; if (w.includes("'") || FOREIGN.has(w) || !/[^aeiou]ys$/.test(w) && known(w) || w.length < 4 && one(w) > 0) return ''; const c = one(w);
    const from = Math.max(0, text.slice(0, at).search(/[^.!?\n]*$/)), k = parse(text.slice(from, at + raw.length + 60)), i = k.findIndex(x => x.a + from === at); if (i < 0) return '';
    const r = word(['<s>', ...k.map(x => x.w), '</s>'], i + 1); if (!r) return ''; const short = w.length < 5, f = r.fix.toLowerCase();
    if (c && (r.d > .8 || !f.includes(' ') && one(f) < c * (r.d < .8 && w.length > 7 ? 20 : 150))) return '';                    // a rare word, not a slip
    if (raw !== w && (r.d > 1 || w.length < 6 && r.d > .7)) return '';                          // could be a name
    if (r.d > 1.3 && (/(?:i[sz]ed?|i[sz]ing|i[sz]ation|ins?|ase|ose|itis|olog(?:y|ist|ical)|ics?|isms?|ware|ium|oid|gram|scope|ectomy|cyte)$/.test(w) || r.sure < 1.5)) return '';
    return r.d <= (short ? .95 : w.length < 7 ? 1.35 : 2.4) && r.sure > (r.d < .7 ? 0 : r.d < 1.2 ? .4 : 1) ? r.fix : '';
  }
  const seen = w => !!T && one(w) > 0;
  return { load, use, check, word, fix, seen, near, get ready() { return !!T; }, _: { cnt, one, span, gain, noun, FORM, PL, SG, V } };
})();

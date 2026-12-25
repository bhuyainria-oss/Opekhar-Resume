// Spelling: a word list, no guessing. Flags a word only when it is unknown and one small slip away from a common word.
const Spell = (() => {
  let common = null, rare = null, wait = null; const src = new URL('../data/words.txt?v=27', document.currentScript?.src || 'http://localhost/js/score.js');
  const open = s => { const o = new Set(); let p = ''; for (const m of s.matchAll(/([A-Z])([a-z]*)/g)) { p = p.slice(0, m[1].charCodeAt(0) - 65) + m[2]; o.add(p); } return o; };
  const use = t => { const [a, b] = t.split('\n'); common = open(a); rare = open(b); return true; };
  const load = () => common ? Promise.resolve(true) : wait ||= fetch(src).then(r => r.ok ? r.text() : Promise.reject()).then(use).catch(() => { wait = null; return false; });
  const known = w => common.has(w) || rare.has(w) || /^(?:un|re|non|pre|co|multi|over|under|inter|sub|self|anti|micro|post|out|up)/.test(w) && known2(w.replace(/^(?:un|re|non|pre|co|multi|over|under|inter|sub|self|anti|micro|post|out|up)/, '')) || (b => b !== w && known2(b))(w.replace(/(?:s|er|ers|ing|ed|ly|ness|less|able|wise)$/, ''));
  const known2 = w => w.length > 3 && (common.has(w) || common.has(w + 'e') || rare.has(w));
  // "presure" is not "pre" + "sure": one letter doubled gives an everyday word
  const slip = w => { if (common.has(w) || rare.has(w) || !/^(?:un|re|pre|co|over|under|inter|sub|out|up|post|in|dis)/.test(w) || known2(w.replace(/(?:s|er|ers|ing|ed|ly|ness|less|able|wise)$/, ''))) return ''; for (let i = 1; i < w.length; i++) { const x = w.slice(0, i) + w[i] + w.slice(i); if (common.has(x)) return x; } return ''; };
  const PROPER = new Set('spain germany france italy portugal poland austria switzerland england scotland ireland britain europe asia africa america canada mexico brazil argentina india pakistan bangladesh russia ukraine norway sweden denmark finland iceland belgium netherlands luxembourg greece romania bulgaria hungary croatia serbia slovenia slovakia czechia albania egypt morocco tunisia algeria nigeria kenya ghana ethiopia israel iran iraq syria lebanon jordan afghanistan nepal vietnam thailand indonesia malaysia philippines singapore japan korea australia english german french spanish italian portuguese dutch russian arabic turkish hindi urdu bengali japanese chinese korean swedish norwegian danish finnish greek romanian ukrainian european american british london berlin paris madrid rome vienna munich hamburg cologne frankfurt dubai istanbul monday tuesday wednesday thursday friday saturday sunday january february april june july august september october november december christmas easter'.split(' ')), EVERYDAY = /^(?:august|jordan|cologne)$/;
  const AZ = 'abcdefghijklmnopqrstuvwxyz';
  function near(w) {                                       // most likely slips first: swapped, doubled or missing letters, then others
    const out = [], put = (x, r) => { if (x !== w && common.has(x)) out.push([r, x]); };
    for (let i = 0; i < w.length; i++) {
      put(w.slice(0, i) + w.slice(i + 1), w[i] === w[i + 1] || w[i] === w[i - 1] ? 1 : 3); if (i < w.length - 1) put(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2), 0);
      for (const c of AZ) { put(w.slice(0, i) + c + w.slice(i), c === w[i] || c === w[i - 1] ? 1 : 2); if (i) put(w.slice(0, i) + c + w.slice(i + 1), 'aeiou'.includes(c) && 'aeiou'.includes(w[i]) ? 1.5 : 4); }
    }
    for (const c of AZ) { put(w + c, c === w.at(-1) ? 1 : 2); if (w.length > 6 && c !== 's' && rare.has(w + c)) out.push([2.5, w + c]); }
    return out.sort((a, b) => a[0] - b[0])[0]?.[1] || '';
  }
  // keep: words the person means, such as skills or names, in lower case
  function check(text, keep = new Set()) {
    const out = [], seen = new Set(['lorem', 'ipsum', 'dolor', 'amet', 'consectetur', 'adipiscing', 'slurries', 'skidders', 'skidder', 'adzing', 'spackling', 'slitters', 'slitter', 'serging', 'viner', 'pointe', 'gasses']);
    for (const m of text.matchAll(/(^|[\s(“"'/-])([A-Za-z]{3,})(?=$|[\s,.;:!?)”"/-]|['’](?!(?:t|re|ve|ll|d|m)\b))/gm)) {
      const raw = m[2], w = raw.toLowerCase(), at = m.index + m[1].length; if (seen.has(w) || keep.has(w)) continue;
      const start = !text.slice(0, at).trim() || /[.!?:\n]\s*(?:[-•*]\s*)?$/.test(text.slice(0, at)); if (raw !== w && !(start && raw.slice(1) === w.slice(1))) continue;     // names and short forms are left alone
      seen.add(w); let fix = Rewrite.TYPO.get(w) || ''; if (!fix && raw === w && PROPER.has(w) && !EVERYDAY.test(w)) { out.push({ word: raw, fix: w[0].toUpperCase() + w.slice(1) }); continue; } if (!fix) { if (!common || w.length < 5) continue; fix = slip(w); if (!fix) { if (known(w)) continue; fix = near(w); for (const m of fix || w.length < 7 ? [] : w.matchAll(/(.)\1/g)) fix ||= near(w.slice(0, m.index) + w.slice(m.index + 1)); } } if (!fix) continue;
      out.push({ word: raw, fix: raw === w ? fix : fix[0].toUpperCase() + fix.slice(1) });
    }
    for (const x of Proof.grammar(text)) if (!out.some(y => x.word.includes(y.word))) out.push(x);
    for (const m of text.matchAll(/\b([a-z]{2,}) \1\b/gi)) if (!/^(had|that)$/i.test(m[1])) out.push({ word: m[0], fix: m[1] });
    return out;
  }
  const mend = (text, l) => Proof.mend(l.filter(x => !x.raw).reduce((t, x) => t.replace(new RegExp(`(^|[^A-Za-z])${x.word}(?![A-Za-z])`, 'g'), (m, a) => a + x.fix), text), l.filter(x => x.raw));
  return { load, use, check, mend, get ready() { return !!common; } };
})();

// One honest score with the most useful fix first. Every rule is visible in this file. It judges the document, not the person.
const Score = (() => {
  const R = Resume, NOW = i => !i.to.trim() || /present|now|today|current|heute/i.test(i.to), clip = t => { t = R.bare(t); return t.length > 150 ? t.slice(0, 147).replace(/\s\S*$/, '') + '…' : t; };
  const CLICHE = /\b(hard[- ]?working|team player|results?[- ](?:driven|oriented)|highly motivated|self[- ]?(?:motivated|starter)|dynamic|passionate|go[- ]getter|detail[- ]oriented|proven track record|think outside the box|enthusiastic|perfectionist)\b/i;
  const german = t => (t.match(/\b(und|der|die|das|mit|für|von|bei|eine?)\b/gi) || []).length > 4;
  const AREAS = [['full', 'Nothing missing'], ['words', 'Strong wording'], ['look', 'Easy to read']];

  // points: every line of every job, with its place in the form
  function points(d) {
    const out = []; d.sections.forEach((s, a) => { if (s.hidden || !['work', 'projects', 'volunteer'].includes(s.kind)) return; s.items.forEach((it, b) => R.lines(it.text).forEach((t, n) => out.push({ t, plain: Improve.body(t), it, n, now: NOW(it), at: `sections.${a}.items.${b}.text`, kind: s.kind }))); }); return out;
  }
  function read(d, { pages = 1 } = {}) {
    const p = d.p, L = [], add = (area, max, got, good, fix) => L.push({ area, max, got: max * Math.max(0, Math.min(1, got)), good, ...fix });
    const secs = k => d.sections.filter(s => s.kind === k && !s.hidden), idx = k => d.sections.findIndex(s => s.kind === k && !s.hidden), jobs = secs('work').flatMap(s => s.items.filter(R.full)), edu = secs('edu').flatMap(s => s.items.filter(R.full)), skills = secs('skills').flatMap(s => R.tags(s.text)).filter(x => !x.includes('[')), pts = points(d), text = R.text(d), de = german(text), W = idx('work'), at = (k, f) => idx(k) < 0 ? 'sections' : `sections.${idx(k)}.${f}`;
    const path = it => { for (let a = 0; a < d.sections.length; a++) { const b = d.sections[a].items.indexOf(it); if (b >= 0) return `sections.${a}.items.${b}`; } return ''; };
    const old = jobs.length || !edu.length, holes = text.match(/\[[^\]]+\]/g) || [];
    // ---- nothing missing ----
    add('full', 5, !!p.name.trim(), 'Your name is there', { title: 'Add your name', at: 'p.name', first: 1 });
    add('full', 4, !!p.role.trim(), 'A job title under your name', { title: 'Add a job title under your name', why: 'It tells the reader in one second what you do.', at: 'p.role', first: 2 });
    add('full', 5, (/^\S+@\S+\.\S{2,}$/.test(p.email.trim()) ? .6 : 0) + (p.phone.replace(/\D/g, '').length > 5 ? .4 : 0), 'Email and phone are there', { title: /^\S+@\S+\.\S{2,}$/.test(p.email.trim()) ? 'Add your phone number' : p.email.trim() ? 'Check your email address' : 'Add your email and phone', why: 'Without them nobody can invite you.', at: /^\S+@\S+\.\S{2,}$/.test(p.email.trim()) ? 'p.phone' : 'p.email', first: 3 });
    add('full', 1, !!p.city.trim(), 'Your city is there', { title: 'Add your city', at: 'p.city', first: 9 });
    add('full', 7, jobs.length ? jobs.filter(i => i.role.trim() && i.org.trim()).length / jobs.length : edu.length ? .5 : 0, jobs.length ? 'Every job has a title and an employer' : '', { title: jobs.length ? 'Name the employer and title of every job' : 'Add your latest job', why: jobs.length ? '' : 'No job yet? Add an internship, a side job, a project or volunteering.', at: jobs.length ? path(jobs.find(i => !i.role.trim() || !i.org.trim())) + '.role' : W < 0 ? 'sections' : `sections.${W}.items.0.role`, first: 4 });
    if (jobs.length) add('full', 4, jobs.filter(i => i.from.trim()).length / jobs.length, 'Every job has dates', { title: 'Add dates to every job', why: 'Missing dates look like a gap somebody wants to hide.', at: path(jobs.find(i => !i.from.trim())) + '.from' });
    add('full', 4, edu.length ? 1 : 0, 'Your education is there', { title: 'Add your education', at: idx('edu') < 0 ? 'sections' : `sections.${idx('edu')}.items.0.role`, first: 6 });
    add('full', 6, skills.length / 6, `You list ${skills.length} skills`, { title: skills.length ? `List at least six skills, you have ${skills.length}` : 'Add your skills', why: 'Recruiters search for them by name.', at: at('skills', 'text'), first: 7 });
    const n = d.summary.trim().length; add('full', 6, !n ? 0 : n < 80 ? .5 : n > 650 ? .6 : 1, 'Your profile is a good length', { title: !n ? 'Write a short profile' : n < 80 ? 'Say a little more in your profile' : 'Shorten your profile to about four lines', why: 'Two or three sentences at the top: what you do, for how long, and what you are good at.', at: 'summary', act: n ? '' : 'profile', do: 'Write my profile', first: 8 });
    // ---- strong wording ----
    const main = jobs.slice(0, 2), thin = main.find(i => R.lines(i.text).length < 3), few = main.length ? main.reduce((s, i) => s + Math.min(1, R.lines(i.text).length / 3), 0) / main.length : pts.length ? .6 : 0;
    if (old) add('words', 8, few, 'Your latest jobs have enough points', { title: thin && !R.lines(thin.text).length ? `Say what you did as ${thin.role.trim() || 'this job'}` : 'Add a point or two to your latest job', why: 'Three to six points for the latest jobs, fewer for older ones.', at: thin ? path(thin) + '.text' : W < 0 ? 'sections' : `sections.${W}.items.0.text`, first: 5 });
    if (pts.length) {
      const weak = de ? [] : pts.filter(x => Improve.isWeak(x.t) || /^(?:help|helped|assist|assisted|worked|work|did|do|made) (?:with|on|in|the|out)\b/i.test(x.plain) && !/\d/.test(x.plain) || !Improve.startsWithVerb(x.plain) && x.plain.split(' ').length > 2 && !x.t.includes('[')), num = pts.filter(x => /\d|\bhalv|\bdoubl|\btripl/i.test(x.plain)), bare = pts.filter(x => !num.includes(x) && !x.t.includes('[')), long = pts.filter(x => x.plain.split(/\s+/).length > 28), short = pts.filter(x => x.plain.split(/\s+/).length < 4);
      add('words', 9, 1 - weak.length / pts.length * 1.7, 'Every point starts with what you did', { title: weak.length === 1 ? 'One point starts weakly' : `${weak.length} points start weakly`, why: 'Start with the action, not with "I" or "Responsible for".', quote: weak[0]?.t, at: weak[0]?.at, point: weak[0], do: 'Improve this point' });
      add('words', 9, num.length / Math.max(1, Math.ceil(pts.length * .4)), `${num.length} of your points have a number in them`, { title: 'Put a number in more points', why: `${num.length ? `Only ${num.length} of ${pts.length} points have one` : 'None of your points has one'}. How many, how often, how much faster?`, quote: bare[0]?.t, at: bare[0]?.at, point: bare[0], do: 'Add a number to this one' });
      if (!de) { const g = pts.map(x => ({ x, s: Rewrite.strength(x.t.replace(/\*\*/g, '')) })).sort((a, b) => a.s.n - b.s.n), avg = g.reduce((a, b) => a + b.s.n, 0) / g.length, low = g[0]; add('words', 14, (avg - 2) / 2, 'Your points say what you did and what came of it', { title: 'Make your weakest point stronger', why: `To do: ${low.s.miss.slice(0, 2).join(', ')}.`, quote: low.x.t, at: low.x.at, point: low.x, do: 'Improve this point' }); }
      const first = new Map(); if (!de) pts.forEach(x => { const w = (x.plain.match(/^[A-Za-z]+/) || [''])[0].toLowerCase(); if (w.length > 2) first.set(w, [...first.get(w) || [], x]); }); const twin = [...first].sort((a, b) => b[1].length - a[1].length)[0];
      if (pts.length > 3) add('words', 4, twin?.[1].length > 2 ? .2 : 1, 'Your points begin in different ways', { title: `${twin?.[1].length} points begin with "${twin?.[0]}"`, why: 'A different first word each time keeps people reading.', quote: twin?.[1][1]?.t, at: twin?.[1][1]?.at, point: twin?.[1][1], do: 'Find another wording' });
      add('words', 4, 1 - (long.length + short.length) / pts.length * 1.5, 'Your points have a good length', { title: long.length ? `${long.length === 1 ? 'One point is' : long.length + ' points are'} too long` : `${short.length === 1 ? 'One point is' : short.length + ' points are'} too short`, why: long.length ? 'More than two lines are rarely read. Split it or cut it.' : 'Add what, for whom or how much.', quote: (long[0] || short[0])?.t, at: (long[0] || short[0])?.at, point: long[0] || short[0], do: 'Improve this point' });
      const time = de ? [] : pts.filter(x => !x.now && !x.t.includes('[') && Improve.startsWithVerb(x.plain) && Improve.tense(x.plain, false).toLowerCase() !== x.plain.toLowerCase());
      if (!de) add('words', 3, time.length ? .2 : 1, 'Past jobs are told in the past', { title: `${time.length === 1 ? 'One point' : time.length + ' points'} of a past job ${time.length === 1 ? 'is' : 'are'} in the present tense`, quote: time[0]?.t, fixed: time[0] && Improve.tense(time[0].plain, false), at: time[0]?.at, auto: 1 });
      const stop = pts.filter(x => /[^.]\.$/.test(x.t.trim())).length; if (pts.length > 2) add('look', 2, stop && stop < pts.length ? .2 : 1, 'Full stops are used the same way', { title: 'Some points end with a full stop, some don\'t', why: 'Pick one way. Most resumes leave it out.', auto: 1, at: pts[0].at });
    }
    if (d.summary.trim() || pts.length) {
      const cl = [d.summary, ...pts.map(x => x.t)].find(t => CLICHE.test(t)), typos = de ? [] : slips(d);
      add('words', 5, typos.length ? .4 - typos.length * .1 : 1, Spell.ready ? 'No spelling mistakes found' : 'No common spelling mistakes found', { title: typos.length === 1 ? typos[0].raw ? `Grammar: "${typos[0].word.trim()}"` : `Spelling: "${typos[0].word}"` : `${typos.length} slips in spelling or grammar`, why: typos.slice(0, 5).map(x => x.raw && x.why ? `${x.why}: ${x.word.trim()} → ${x.fix.trim() || '(nothing)'}` : `${x.word} → ${x.fix}`).join(', '), quote: typos[0]?.line, hit: typos[0]?.word, at: typos[0]?.at, auto: 1 });
      add('words', 3, cl ? 0 : 1, 'No empty phrases', { title: `"${cl?.match(CLICHE)[0]}" says little`, why: 'Everybody writes it. Show it with something you did.', quote: cl, hit: cl?.match(CLICHE)[0], at: cl === d.summary ? 'summary' : pts.find(x => x.t === cl)?.at });
      add('full', 5, holes.length ? 0 : 1, 'No unfinished [brackets]', { title: `${holes.length} [bracket${holes.length > 1 ? 's' : ''}] still to fill in`, why: 'Never send it with brackets in it.', quote: R.lines(text).find(t => /\[[^\]]+\]/.test(t)), at: find(d, /\[[^\]]+\]/) });
    }
    // ---- easy to read ----
    if (pts.length || n) {
      const w = jobs, styles = new Set(w.flatMap(i => [i.from, i.to]).map(x => x.trim()).filter(x => /\d/.test(x)).map(x => /^\p{L}{3,4}\.?\s/u.test(x) ? 'short' : /^\p{L}/u.test(x) ? 'long' : /^\d{4}$/.test(x) ? 'year' : 'number')), { clash, hole } = Improve.timeline(d), T = R.look(d), size = d.size * (T.k.size || 1), lone = w.map(i => R.lines(i.text).map(t => Meaning.split(t).lead).filter((t, x, a) => t && a.findIndex(y => y?.toLowerCase() === t.toLowerCase()) < x)[0]).find(Boolean);
      add('look', 6, pages <= 2 ? 1 : pages === 3 ? .4 : 0, `It fits on ${pages} page${pages > 1 ? 's' : ''}`, { title: `${pages} pages are too many`, why: 'Two is a sensible limit for most jobs. Shorten the oldest jobs first.', at: 'fit' });
      if (w.length > 1) add('look', 3, d.dates !== 'typed' || styles.size <= 1 ? 1 : 0, 'Your dates look the same everywhere', { title: 'Your dates are written in different ways', why: 'Such as "03/2022" and "March 2022".', auto: 1, at: path(w[0]) + '.from' });
      add('look', 3, clash ? 0 : 1, 'No jobs or studies clash', { title: 'Two dates overlap', why: `${clash}. If both are true, add "part-time" or "remote" so nobody has to guess.`, at: W < 0 ? 'sections' : `sections.${W}.items.0.from` });
      add('look', 2, hole ? 0 : 1, 'No long gaps between dates', { title: `${hole?.n} months are not explained`, why: `Before "${hole?.t}". One plain line helps, such as a language course or parental leave.`, at: 'sections' });
      add('look', 2, size < .86 ? 0 : 1, 'The text is large enough', { title: 'The text is very small', why: 'Make it larger under Design and cut words instead.', at: 'size' });
      if (lone) add('look', 2, 0, '', { title: `The bold heading "${lone}" is there twice`, why: 'Give each point in a job its own.', at: pts.find(x => Meaning.split(x.t).lead?.toLowerCase() === lone.toLowerCase())?.at });
      const twice = skills.filter((x, i) => skills.findIndex(y => y.toLowerCase() === x.toLowerCase()) < i); if (twice.length) add('look', 2, 0, '', { title: `Listed twice: ${twice[0]}`, auto: 1, at: at('skills', 'text') });
    }
    for (const x of Proof.extra(d, { points: pts, jobs, edu, skills, path, find, at, W, german: de })) add(x.area, x.max, 0, '', x);
    const top = { full: 47, words: old ? 59 : 51, look: 18 }, sum = L.reduce((s, x) => s + x.got, 0), all = Math.max(L.reduce((s, x) => s + x.max, 0), Object.values(top).reduce((a, b) => a + b)), of = a => { const l = L.filter(x => x.area === a); return l.length ? Math.round(l.reduce((s, x) => s + x.got, 0) / Math.max(l.reduce((s, x) => s + x.max, 0), top[a] * .8) * 100) : 0; };
    const score = Math.round(sum / all * 100), started = pts.length > 1, fixes = L.filter(x => x.got < x.max - .01).map(x => ({ ...x, gain: Math.max(1, Math.round((x.max - x.got) / all * 100)) })).sort((a, b) => started ? b.gain - a.gain : (a.first || 50) - (b.first || 50) || b.gain - a.gain);
    return { score, areas: AREAS.map(([id, name]) => ({ id, name, pct: Math.min(100, of(id)) })), fixes, good: L.filter(x => x.got >= x.max - .01 && x.good).map(x => x.good) };
  }
  const word = s => s >= 90 ? 'Excellent' : s >= 75 ? 'Good' : s >= 50 ? 'Getting there' : s >= 20 ? 'A start' : 'Just begun';
  const find = (d, re) => { if (re.test(d.summary)) return 'summary'; for (const k of Object.keys(d.p)) if (k !== 'photo' && re.test(d.p[k])) return 'p.' + k; for (let a = 0; a < d.sections.length; a++) { if (re.test(d.sections[a].text)) return `sections.${a}.text`; for (let b = 0; b < d.sections[a].items.length; b++) for (const f of ['role', 'org', 'place', 'from', 'to', 'text']) if (re.test(d.sections[a].items[b][f])) return `sections.${a}.items.${b}.${f}`; } return 'summary'; };
  // Misspelled words with the line they sit in
  function slips(d) {
    const keep = new Set(R.text({ ...d, summary: '', sections: d.sections.map(s => R.KINDS[s.kind].form === 'tags' || R.KINDS[s.kind].form === 'levels' ? s : { ...s, items: s.items.map(i => ({ ...i, text: '' })), text: '' }) }).concat(' ', d.ad || '').toLowerCase().match(/[a-z]{3,}/g) || []), out = [];
    const look = (t, at) => Spell.check(R.bare(t), keep).forEach(x => out.push({ ...x, line: t, at })); R.lines(d.summary).forEach(t => look(t, 'summary')); points(d).forEach(x => look(x.t, x.at));
    d.sections.forEach((s, a) => { if (!s.hidden && s.kind === 'edu') s.items.forEach((i, b) => R.lines(i.text).forEach(t => look(t, `sections.${a}.items.${b}.text`))); });
    // skills, titles and degrees: names of tools and firms live here, so only clear cases
    const plain = (t, at, set) => { if (!t.trim()) return; const l = []; for (const m of t.matchAll(/(?<![\w@./-])([A-Za-z]{5,})(?![\w@/]|\.\w)/g)) { const w = m[1], k = w.toLowerCase(), alone = /^[A-Z]/.test(w) && !Rewrite.TYPO.get(k) && !/\s/.test((t.split(/[,;\n]/).find(x => x.includes(w)) || '').trim()); if (alone || /[a-z][A-Z]/.test(w) || w === w.toUpperCase() || out.some(o => o.word === w)) continue; const f = Spell.check(k)[0]; if (f && !f.raw && f.word === k && (Rewrite.TYPO.get(k) || k.length > 5)) l.push({ word: w, fix: /^[A-Z]/.test(w) ? f.fix[0].toUpperCase() + f.fix.slice(1) : f.fix }); } l.forEach(x => out.push({ ...x, line: t, at, set })); };
    plain(d.p.role, 'p.role', 'p.role'); d.sections.forEach((s, a) => { if (s.hidden) return; if (s.kind === 'skills') plain(s.text, `sections.${a}.text`, `sections.${a}.text`); if (['work', 'edu', 'volunteer'].includes(s.kind)) s.items.forEach((i, b) => plain(i.role, `sections.${a}.items.${b}.role`, `sections.${a}.items.${b}.role`)); });
    return out;
  }
  // Everything that can be put right without asking for new facts. Each entry shows before and after, and is applied only when ticked.
  function repairs(d) {
    const out = [], better = new Map(), text = R.text(d); if (german(text)) return out;
    const wrong = slips(d), pts = points(d);
    // spelling and grammar first, so the wording rules read clean lines
    const clean = { ...d, sections: d.sections.map(s => ({ ...s, items: s.items.map(i => ({ ...i, text: R.lines(i.text).map(t => { const l = wrong.filter(w => w.line === t && !w.set); return l.length ? Spell.mend(t, l) : t; }).join('\n') })) })) };
    Improve.whole(clean).forEach(x => better.set(x.it + ':' + x.n, x));
    const stop = pts.filter(x => /[^.]\.$/.test(x.t.trim())).length, mixed = stop && stop < pts.length, small = pts.some(x => !/^[a-z][a-z]+ /.test(x.plain));
    for (const x of pts) {
      const b = better.get(x.it.id + ':' + x.n); let t = b?.after || x.t; const why = b ? [b.why] : [], had = wrong.some(w => w.line === x.t && !w.set); if (b && had) why.unshift('Spelling and grammar');
      if (!b) { const s = wrong.filter(w => w.line === x.t); if (s.length) { t = Spell.mend(t, s); why.push(s.every(q => q.raw) ? 'Grammar' : 'Spelling'); } if (small && /^[a-z][a-z]+ /.test(t)) { t = t[0].toUpperCase() + t.slice(1); why.push('Capital letter at the start'); } if (!x.now && Improve.startsWithVerb(Improve.body(t)) && !t.includes('[')) { const { lead } = Meaning.split(t), y = Improve.tense(Improve.body(t), false); if (y.toLowerCase() !== Improve.body(t).toLowerCase()) { t = (lead ? `**${lead}:** ` : '') + y; why.push('Past tense for a past job'); } } }
      else { const s = Spell.check(R.bare(t)).filter(w => w.raw || wrong.some(q => q.word.toLowerCase() === w.word.toLowerCase())); if (s.length) t = Spell.mend(t, s); }
      if (mixed && /[^.]\.$/.test(t.trim())) { t = t.trim().slice(0, -1); if (!why.length) why.push('No full stop at the end'); }
      if (t !== x.t) out.push({ before: x.t, after: t, why: why.join(', '), run: () => { const l = R.lines(x.it.text); l[x.n] = t; return [x.it, x.n, t]; }, it: x.it, n: x.n });
    }
    const s = wrong.filter(w => w.at === 'summary'); if (s.length) out.push({ before: d.summary, after: Spell.mend(d.summary, s), why: 'Spelling in your profile', set: 'summary' });
    const jobs = d.sections.filter(q => q.kind === 'work' && !q.hidden).flatMap(q => q.items), styles = new Set(jobs.flatMap(i => [i.from, i.to]).filter(q => /\d/.test(q)).map(q => /^\s*\p{L}{3,4}\.?\s/u.test(q) ? 'short' : /^\s*\p{L}/u.test(q) ? 'long' : /^\s*\d{4}\s*$/.test(q) ? 'year' : 'number'));
    if (d.dates === 'typed' && styles.size > 1) out.push({ before: [...new Set(jobs.flatMap(i => [i.from, i.to]).filter(q => /\d/.test(q)))].slice(0, 3).join(', '), after: 'All dates like "Mar 2022"', why: 'One date style', set: 'dates', to: 'short' });
    d.sections.forEach((q, a) => { if (q.kind !== 'skills' || q.hidden || R.grouped(q.text)) return; const l = R.tags(q.text), u = l.filter((v, i) => l.findIndex(y => y.toLowerCase() === v.toLowerCase()) === i); if (u.length < l.length) out.push({ before: q.text, after: u.join(', '), why: 'Skills listed twice', set: `sections.${a}.text` }); });
    for (const k of new Set(wrong.filter(w => w.set).map(w => w.set))) { const l = wrong.filter(w => w.set === k), t = l[0].line; if (!out.some(o => o.set === k)) out.push({ before: t, after: Spell.mend(t, l), why: 'Spelling', set: k }); else { const o = out.find(o => o.set === k); o.after = Spell.mend(o.after, l); } }
    const jb = d.sections.findIndex(s => s.kind === 'work' && !s.hidden), all = k => d.sections.filter(s => s.kind === k && !s.hidden).flatMap(s => s.items.filter(R.full));
    for (const x of Proof.extra(d, { points: pts, jobs: all('work'), edu: all('edu'), path: () => '', find: () => '', at: () => '', W: jb })) if (x.auto && x.set && x.set !== 'caps') out.push(x.set === 'order' ? { before: all('work').map(i => i.role || i.org).join(', '), after: all('work').map(i => i.role || i.org).reverse().join(', '), why: 'Newest job first', set: 'order', at: jb } : { before: x.set.split('.').reduce((o, k) => o[k], d), after: x.after || '(taken out)', to: x.after, why: x.title, set: x.set });
    return out;
  }
  function apply(d, list) {
    const by = new Map(); for (const x of list) { if (x.it) by.set(x.it, [...by.get(x.it) || [], x]); else if (x.set === 'order') d.sections[x.at].items.reverse(); else { const k = x.set.split('.'), l = k.pop(); k.reduce((o, v) => o[v], d)[l] = x.to ?? x.after; } }
    for (const [it, l] of by) { const t = R.lines(it.text); l.forEach(x => { t[x.n] = x.after; }); it.text = t.join('\n'); }
  }
  return { read, word, repairs, apply, slips, clip };
})();

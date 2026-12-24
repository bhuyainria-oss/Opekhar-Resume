// Fits a whole resume to one job ad, by rules and on this device. No AI.
// It only rearranges and rewords what the person wrote. Anything new is asked as a yes-or-no question first.
const Adapt = (() => {
  const R = Resume, W = Rewrite, STOP = new Set('a an and are as at be been but by can for from has have if in into is it its of on or our that the their them they this to us we will with you your who what when where which while about all also any more most new not other such than then these those work working job role team year years experience skills strong good great well including etc would should must may across per within company applicant candidate apply application position like very time day people find join us benefit offer need want able various minimum least plus ideally ideal preferably preferred desirable knowledge ability skill environment field area task responsibility responsible und der die das mit'.split(' '));
  const words = t => t.toLowerCase().match(/[\p{L}][\p{L}\p{M}\d+#.-]*[\p{L}\p{M}\d+#]|[\p{L}]/gu) || [], esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), low = Improve.soft;
  const GENERIC = /^(accounts|claims|colour|concepts|contracts|cutting|deadlines|design|display|drawing|events|facilities|feedback|fitness|fitting|headlines|heating|languages|loans|machines|margins|materials|mixing|motivation|music|networks|observation|ordering|planning|policies|presentation|presentations|production|publications|recipes|recording|regulations|renewals|reporting|reports|rescue|research|safety|sales|scripts|security|service|signals|sorting|sound|spark|speed|suppliers|support|swift|targets|teaching|testing|training|turning|unity|weather|windows|workshops|writing|patience|perform|driving|statistics|testing|repairs|installation|maintenance|surveys|budgets|bookings|supervision|stocking)$/i;
  const KNOWN = [...new Map([...Roles.LIST.flatMap(r => R.tags(r.skills)).filter(x => !/[\[(]/.test(x)), ...'Excel,Word,PowerPoint,Outlook,Salesforce,Jira,Azure,Power BI,Tableau,HACCP,Scrum,Agile,Teamwork,Leadership,Communication,German,English,French,Spanish,Italian,Turkish,Polish,Driving licence,Forklift licence,Shift work,Customer service,Project management,Data analysis,Accounting,Negotiation,Problem solving,Time management,Microsoft Office,Google Analytics,HubSpot,Node.js,Angular,Vue,PHP,Ruby,Go,C++,Machine learning,GitHub,Kanban,Stakeholder management,Quality management,Risk management,First aid,Deutsch,Englisch,Führerschein,Teamfähigkeit,Schichtarbeit,Projektmanagement,Buchhaltung,Kundenservice'.split(',')].filter(x => !GENERIC.test(x)).map(x => [x.toLowerCase(), x])).values()];
  const KIND = { duty: /\b(your (?:tasks|role|job|mission|responsibilities|duties)|what you(?:'|’)?ll do|what you will do|you will|the (?:role|job)|tasks|duties|responsibilities|key responsibilities|day[- ]to[- ]day|about the (?:role|job)|aufgaben)\b/i, need: /\b(requirements?|qualifications?|your profile|what you bring|you bring|about you|who you are|we(?:'|’)re looking for|we are looking for|what we expect|must[- ]haves?|you have|skills|profil|anforderungen)\b/i, off: /\b(we offer|what we offer|our offer|benefits|perks|why (?:join|us|work)|what you get|what's in it|about us|about the company|who we are|how to apply|contact|equal opportunit|wir bieten)\b/i };

  const SAME = ['customer service|client service', 'customers|clients', 'customer|client', 'Microsoft Office|MS Office|MS-Office', 'Microsoft Excel|MS Excel|Excel', 'stock control|inventory control', 'stock management|inventory management', 'staff|employees|team members', 'forklift licence|forklift license|forklift certificate', "driving licence|driver's license|driving license", 'recruiting|recruitment|talent acquisition', 'onboarding|induction', 'JavaScript|JS', 'InDesign|Adobe InDesign', 'Photoshop|Adobe Photoshop', 'Illustrator|Adobe Illustrator', 'SEO|search engine optimisation|search engine optimization', 'purchasing|procurement', 'phone|telephone', 'front desk|reception desk', 'care home|nursing home', 'pupils|students', 'mistakes|errors', 'parcels|packages', 'revenue|turnover', 'suppliers|vendors', 'shop|store', 'shops|stores', 'bookkeeping|book-keeping', 'user experience|UX', 'residents|elderly people', 'spreadsheets|Excel sheets', 'cash register|till', 'minute taking|taking minutes', 'invoices|bills', 'colleagues|co-workers|coworkers', 'website|web site', 'appointments|bookings', 'complaints|customer complaints', 'B2B|business-to-business', 'KPIs|key figures', 'travel booking|travel arrangements', 'diary management|calendar management', 'calendar planning|calendar management', 'team leadership|leading a team|people management', 'shift planning|staff scheduling|rota planning', 'hygiene rules|hygiene regulations|hygiene standards', 'quality checks|quality inspections', 'order picking|picking orders', 'goods inwards|goods receipt|incoming goods'].map(g => g.split('|'));
  const PLAINWORD = /^(customers?|staff|phone|pupils|mistakes|parcels|revenue|suppliers|shops?|residents|invoices|colleagues|website|appointments|complaints)$/;
  // ---------- reading the ad ----------
  const plainly = s => words(s.replace(/\((?:[mwfdxhi*]\s*[/|]?\s*)+\)|\((?:all genders|gn)\)/gi, '')).join(' ');
  function read(ad, job = {}) {
    let kind = 'duty'; const lines = [];
    for (let l of ad.replace(/\r/g, '').split(/\n+|(?<=[.!?;])\s+(?=[A-Z])|\s*[•·▪●]\s*/)) {
      l = l.replace(/^[\s\-–*✓✔>]+/, '').trim(); if (!l) continue; const n = l.split(/\s+/).length, head = n <= 7 && (/[:?]$/.test(l) || !/[.,;]/.test(l));
      if (head) { const k = KIND.off.test(l) ? 'off' : KIND.need.test(l) ? 'need' : KIND.duty.test(l) ? 'duty' : ''; if (k) { kind = k; if (/:$/.test(l) || n <= 5) continue; } }
      if (job.role && plainly(l) === plainly(job.role) || job.org && plainly(l).replace(/ (?:gmbh|ag|se|kg|inc|ltd)$/, '') === plainly(job.org).replace(/ (?:gmbh|ag|se|kg|inc|ltd)$/, '') || /^(?:job type|pay|salary|location|contract|start(?: date)?|reference|department|working hours|hours|posted|deadline|industry|employment type|seniority level)\s*:/i.test(l)) continue;
      l = l.replace(/^[^\p{L}\p{N}(]+/u, '').replace(/ \((?:required|erforderlich)\)$/i, '').replace(/ (?:is|are) (?:essential|required|a must)$/i, ''); if (!l) continue;
      lines.push({ t: l.replace(/[.;,:]+$/, ''), kind: /\b(salary|holiday|vacation days|pension|discount|free (?:coffee|fruit|parking|drinks)|we offer|days off)\b/i.test(l) ? 'off' : kind });
    }
    const weight = new Map(), title = new Set(words(job.role || '').filter(w => w.length > 2 && !STOP.has(w)).map(W.key)), org = new Set(words(job.org || ''));
    for (const { t, kind: k } of lines) for (const w of new Set(words(t).filter(w => w.length > 2 && !STOP.has(w) && !org.has(w)).map(W.key))) weight.set(w, (weight.get(w) || 0) + (k === 'off' ? 0 : k === 'need' ? 1.3 : 1));
    for (const [k, v] of weight) weight.set(k, v ? 1 + Math.log2(v + .5) : 0); for (const k of title) weight.set(k, (weight.get(k) || 0) + 1);
    const real = lines.filter(l => l.kind !== 'off'), text = ' ' + words(real.map(l => l.t).join(' . ')).join(' ') + ' ', own = SAME.filter(g => !PLAINWORD.test(g[0])).map(g => g.find(x => text.includes(' ' + words(x).join(' ') + ' '))).filter(Boolean).map(Improve.cap), skills = [...new Set(own), ...KNOWN.filter(k => text.includes(' ' + words(k).join(' ') + ' ') && !SAME.some(g => own.some(o => g.some(x => x.toLowerCase() === o.toLowerCase())) && g.some(x => x.toLowerCase() === k.toLowerCase())))];
    return { lines, real, weight, skills, text, enough: words(ad).length >= 12 };
  }
  const relevance = (t, A) => { let s = 0; const b = W.bag(t); for (const k of b) s += A.weight.get(k) || 0; for (const x of A.skills) if (new RegExp(`(^|[^\\p{L}])${esc(x)}([^\\p{L}]|$)`, 'iu').test(t)) s += 1.5; return s / Math.sqrt(5 + b.size); };

  // ---------- how well it fits ----------
  const stem = w => w.replace(/(ing|ment|ed|es|s)$/, '');
  function score(d, A = read(d.ad, d.job)) {
    const mine = words(R.text(d)), st = new Set(mine.map(stem)), keys = new Set(mine.map(W.key)), all = ' ' + mine.join(' ') + ' ', skip = new Set(words(d.job.org + ' ' + d.job.role)), used = new Set(A.skills.flatMap(words).map(stem)), f = new Map();
    for (const { t } of A.real) for (const w of words(t)) if (w.length > 2 && !STOP.has(w) && !used.has(stem(w)) && !skip.has(w)) f.set(w, (f.get(w) || 0) + 1);
    const freq = [...f].filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 14).map(x => x[0]);
    const has = w => all.includes(' ' + words(w).join(' ') + ' ') || words(w).every(x => st.has(stem(x)) || !/ /.test(w) && !A.skills.includes(w) && keys.has(W.key(x)));
    const pts = A.skills.length * 3 + freq.length, got = A.skills.filter(has).length * 3 + freq.filter(has).length;
    if (!pts) {                                             // short ads without known skills: the lines themselves count
      const l = map(d, A).filter(x => x.state !== 'soft'), w = { yes: 1, part: .5, no: 0 };
      if (l.length) return { pct: Math.round(l.reduce((s, x) => s + w[x.state], 0) / l.length * 100), skills: [], freq: [], has, any: true, lines: true };
    }
    return { pct: pts ? Math.round(got / pts * 100) : 0, skills: A.skills, freq, has, any: pts > 0 };
  }

  // ---------- wording: only pairs that mean the same ----------
  const US = [['organis', 'organiz'], ['analyse', 'analyze'], ['optimis', 'optimiz'], ['colour', 'color'], ['centre', 'center'], ['programme', 'program'], ['labour', 'labor'], ['licence', 'license'], ['specialis', 'specializ'], ['catalogue', 'catalog'], ['prioritis', 'prioritiz'], ['summaris', 'summariz'], ['favourite', 'favorite'], ['fulfil ', 'fulfill '], ['behaviour', 'behavior'], ['jewellery', 'jewelry'], ['minimis', 'minimiz'], ['maximis', 'maximiz'], ['digitis', 'digitiz'], ['standardis', 'standardiz'], ['modernis', 'moderniz'], ['recognis', 'recogniz']];
  const word = x => new RegExp(`(?<![\\p{L}\\d-])${esc(x).replace(/'/g, "['’]")}(?![\\p{L}\\d-])`, 'iu'), like = (a, b) => /^[A-Z][a-z]/.test(a) && !/^[A-Z]{2}/.test(b) ? b[0].toUpperCase() + b.slice(1) : b;
  function swaps(d, A) {
    const ad = A.real.map(l => l.t).join(' . '), me = R.text(d), out = [];
    for (const g of SAME) { const want = g.find(x => word(x).test(ad)); if (!want || word(want).test(me)) continue; const have = g.find(x => x !== want && word(x).test(me)); if (have && !g.some(x => x !== want && word(x).test(ad) && x === have)) out.push([have, want]); }
    // American or British spelling, whichever the ad uses
    const uk = US.filter(p => ad.toLowerCase().includes(p[0])).length, us = US.filter(p => ad.toLowerCase().includes(p[1])).length;
    for (const [a, b] of US) { const [x, y] = us > uk ? [a, b] : uk > us ? [b, a] : []; if (x && x !== 'check' && x !== 'center ' && new RegExp(`(?<!\\p{L})${x.trim()}`, 'iu').test(me)) out.push([x, y, true]); }
    return out;
  }
  const swap = (t, l) => l.reduce((s, [a, b, part]) => s.replace(part ? new RegExp(`(?<!\\p{L})${a}`, 'giu') : new RegExp(word(a).source, 'giu'), m => like(m, b)), t);

  // ---------- the plan ----------
  const jobs = d => d.sections.filter(s => s.kind === 'work' && !s.hidden).flatMap(s => s.items).filter(i => i.role.trim());
  function plan(d) {
    const A = read(d.ad, d.job), out = [], role = d.job.role.trim(), mine = Roles.match(d.p.role), his = Roles.match(role), L = jobs(d);
    const add = o => out.push({ on: true, ...o });
    if (role && role.toLowerCase() !== d.p.role.trim().toLowerCase() && (!d.p.role.trim() || mine && his && (mine === his || mine.group === his.group) || words(role).some(w => w.length > 4 && !STOP.has(w) && words(d.p.role).includes(w)))) add({ id: 'role', on: mine === his || !d.p.role.trim(), title: 'Use the job title from the ad', why: 'The line under your name is read first. Untick this if the title would not be true for you.', before: d.p.role, after: role, run: x => { x.p.role = role; } });
    const sw = swaps(d, A), named = sw.filter(x => !x[2]), spell = sw.filter(x => x[2]);
    if (named.length) add({ id: 'words', title: 'Use the words from the ad', why: 'Same meaning, but it is what they search for.', before: named.map(x => x[0]).join(', '), after: named.map(x => x[1]).join(', '), run: x => each(x, t => swap(t, named)) });
    if (spell.length) add({ id: 'spell', title: `Use the ad's spelling`, why: 'The ad is written in the other kind of English.', before: spell.map(x => x[0].trim() + '…').join(', '), after: spell.map(x => x[1].trim() + '…').join(', '), run: x => each(x, t => swap(t, spell)) });
    const sk = d.sections.find(s => s.kind === 'skills' && !s.hidden), tags = sk ? R.tags(sk.text) : [];
    if (tags.length > 2 && !R.grouped(sk.text)) { const v = tags.map((t, i) => [t, (A.skills.some(k => k.toLowerCase() === t.toLowerCase()) ? 10 : 0) + relevance(t, A), i]), s = [...v].sort((a, b) => (b[1] > .4 ? b[1] : 0) - (a[1] > .4 ? a[1] : 0) || a[2] - b[2]).map(x => x[0]); if (s.slice(0, 5).join() !== tags.slice(0, 5).join()) add({ id: 'skills', title: 'Put the skills they ask for first', why: `They ask for ${list(s.filter(t => v.find(x => x[0] === t)[1] >= 1).slice(0, 3).map(low)) || low(s[0])}.`, before: tags.join(', '), after: s.join(', '), run: x => { const q = x.sections.find(z => z.kind === 'skills' && !z.hidden); const now = R.tags(q.text), at = t => { const i = s.findIndex(y => y.toLowerCase() === t.toLowerCase()); return i < 0 ? tags.findIndex(y => swap(y, sw).toLowerCase() === t.toLowerCase()) < 0 ? 99 : s.indexOf(tags.find(y => swap(y, sw).toLowerCase() === t.toLowerCase())) : i; }; q.text = now.map((t, i) => [t, at(t), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(z => z[0]).join(', '); } }); }
    for (const it of L) {
      const l = R.lines(it.text), v = l.map((t, i) => [t, relevance(t, A), i]); if (l.length < 2) continue;
      const o = [...v].sort((a, b) => b[1] - a[1] || a[2] - b[2]), gain = o[0][1] - v[0][1];
      const order = o.map(x => x[2]); if (order.join() !== v.map(x => x[2]).join() && gain > .25) add({ id: 'order-' + it.id, title: `Most relevant point first: ${[it.role, it.org].filter(Boolean).join(', ')}`, why: `"${short(o[0][0])}" fits this ad best.`, lines: o.map(x => x[0]), run: x => { const q = find(x, it.id), z = R.lines(q.text); if (z.length === order.length) q.text = order.map(i => z[i]).join('\n'); } });
      const off = v.filter(x => x[1] < .12 && x[2] !== order[0] && !/\d/.test(x[0])); if (l.length >= 4 && off.length && off.length <= l.length - 3) add({ id: 'cut-' + it.id, on: false, title: `Leave out what doesn't fit: ${[it.role, it.org].filter(Boolean).join(', ')}`, why: 'These points have nothing in common with the ad. Your other resume keeps them.', before: off.map(x => R.bare(x[0])).join('. '), after: 'Not on this version', run: x => { const q = find(x, it.id), gone = new Set(off.map(z => swap(z[0], sw)).concat(off.map(z => z[0]))); q.text = R.lines(q.text).filter(t => !gone.has(t)).join('\n'); } });
    }
    // Bold headings in the ad's own words: same fact, the name they are looking for
    const used = new Set(), ren = []; for (const s of d.sections) if (['work', 'projects', 'volunteer'].includes(s.kind) && !s.hidden) for (const it of s.items) for (const t of R.lines(it.text)) { const { lead, text } = Meaning.split(t); if (!lead) continue; const h = Meaning.headingFor(lead, text, A.real.map(l => l.t)); if (h && !used.has(h)) { used.add(h); ren.push([it.id, lead, h]); } else used.add(lead); }
    if (ren.length) add({ id: 'heads', title: "Name your headings the way the ad does", why: 'The facts under them stay the same. Recruiters scan the left edge for their own words.', before: ren.map(x => x[1]).join(', '), after: ren.map(x => x[2]).join(', '), run: x => { for (const [id, a, b] of ren) { const q = find(x, id); if (q) q.text = q.text.split('\n').map(l => { const m = Meaning.split(l); return m.lead === a ? `**${b}:** ${m.text}` : l; }).join('\n'); } } });
    const p = profile(d, A, sw); const good = d.summary.trim().split(/\s+/).length > 24 && !/\[/.test(d.summary), other = good && /\b(?:keen|looking|eager|hoping|aim|would like|excited)\b/i.test(d.summary); if (p) add({ id: 'profile', on: !good, title: 'A profile written for this job', why: good ? `You already have a profile. Tick this only if you like the new one better.${other ? ' If you keep yours, check that its last sentence fits this company.' : ''}` : 'Built from your own resume: what fits this ad, in the order they ask for it.', before: d.summary.trim(), after: p, run: x => { x.summary = p; } });
    return { A, items: out, from: score(d, A).pct };
  }
  const list = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l[0] || '', short = t => { t = R.bare(t); return t.length > 70 ? t.slice(0, 67).replace(/\s\S*$/, '') + '…' : t; };
  const find = (d, id) => d.sections.flatMap(s => s.items).find(i => i.id === id);
  const each = (d, f) => { d.summary = f(d.summary); for (const s of d.sections) { if (s.kind === 'skills' || s.kind === 'interests') s.text = f(s.text); for (const i of s.items) i.text = f(i.text); } };
  const end = s => s.replace(/[.;,\s]+$/, ''), bare = s => s.replace(/\s*\((?:[mwfdx]\s*[/|]?\s*)+\)/i, '').trim();
  function profile(d, A, sw) {
    const L = jobs(d); if (!L.length) return '';
    const n = Improve.years(L), role = d.job.role.trim(), same = Roles.match(role) && Roles.match(role) === Roles.match(d.p.role || L[0].role), who = same ? role : d.p.role.trim() || L[0].role.trim();
    const own = d.sections.find(s => s.kind === 'skills' && !s.hidden)?.text || '', tags = R.tags(R.grouped(own) ? own.split('\n').filter(l => !/^\s*(?:languages?|certifi|courses?|training|interests|hobb|sprachen|zertifi)[^:]*:/i.test(l)).join('\n') : own).filter(x => !/[\[|]|\(.*\d{4}|\b[ABC][12]\b/.test(x)), sk = Answers.able(tags).map((t, i) => [swap(t, sw), relevance(t, A) + (A.skills.some(k => k.toLowerCase() === t.toLowerCase()) ? 5 : 0), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).slice(0, 3).map(x => low(x[0]));
    const wins = L.flatMap((j, i) => R.lines(j.text).map(Improve.body).filter(t => !t.includes('[')).map(t => { const x = Improve.tidy(t, { now: false, role: j.role }); return { t: swap(Improve.tense(x, false), sw), j, r: relevance(t, A) + (/\d/.test(t) ? .5 : 0) - i * .15 }; })).filter(x => Improve.startsWithVerb(x.t) && x.t.split(' ').length < 26).sort((a, b) => b.r - a.r);
    const at = x => { const o = x.j.org.split(' | ')[0].trim(); return o && !new RegExp(`\\bat ${esc(o)}`, 'i').test(x.t) ? ` at ${o}` : ''; }, a = wins[0], b = wins.find(x => x !== a && x.r > .9 && x.j !== a?.j) || wins.find(x => x !== a && x.r > 1.2);
    return [`${Improve.cap(who)}${n >= 1 ? ` with ${n} year${n > 1 ? 's' : ''} of experience` : ''}${sk.length ? `, skilled in ${list(sk)}` : ''}.`, a && `${Improve.cap(end(a.t))}${at(a)}.`, b && `${b.j === a.j ? 'Also ' + low(end(b.t)) : Improve.cap(end(b.t)) + at(b)}.`, role && d.job.org.trim() && `Keen to bring this experience to ${d.job.org.trim()}${same ? '' : ` as ${/^[aeiou]/i.test(role) ? 'an' : 'a'} ${bare(role).split(' ').map(low).join(' ')}`}.`].filter(Boolean).join(' ');
  }

  // ---------- questions about what is missing ----------
  const SOFT = /^(?:you(?:'|’)?ll|you will|you|your (?:tasks?|job|role) (?:is|are|includes?)|we expect you to|responsible for|responsibility for|in this role,? you(?: will|'ll)?|support(?:ing)? (?:us |our team |the team )?(?:in|with)|to)\s+/i;
  function asks(d, A = read(d.ad, d.job)) {
    const { skills, has } = score(d, A), mine = new Set(words(R.text(d)).map(W.key)), out = [], tidy = (t, now) => Improve.point(t, { now, role: d.job.role }).options.find(o => o.why === 'Tidied')?.text || Improve.cap(t);
    for (const { t, kind } of A.real) {
      if (kind !== 'duty') continue; const n = t.split(/\s+/).length; if (n < 2 || n > 34 || t === t.toUpperCase() || /^(?:you )?(?:will )?report(?:s|ing)? to\b|^(?:you )?(?:will )?work(?:ing)? (?:with|in) (?:a|our|the) team\b/i.test(t) || /[?!]|\b(we are|we're|our company|ideal|looking for|join us|located|based in|per week|full[- ]time|part[- ]time)\b/i.test(t)) continue;
      const s = t.replace(SOFT, '').replace(/^(?:be|been) (?=responsible|in charge)/i, ''), whole = tidy(s, false); if (/\b(you|your)\b/i.test(whole) || !Improve.startsWithVerb(whole)) continue;
      // one duty at a time: "managed contracts, organised events and trained staff"
      const parts = []; let at = 0; for (const m of whole.matchAll(/(?:,\s+(?:and\s+)?|\s+and\s+)([a-z]+)\b(?=\s+\w)/g)) if (!/^\w+,(?: \w+,)* and \w+ |^\w+ and \w+ /.test(whole) && Improve.V.has(m[1]) && (Improve.past(Improve.V.get(m[1])) === m[1] || Improve.V.get(m[1]) === m[1] && /^\s+(?:the |our |all |new |[a-z]{4,}s\b(?! (?:and|of|for|to|in)\b))/.test(whole.slice(m.index + m[0].length))) && whole.slice(at, m.index).split(' ').length > 1) { parts.push(whole.slice(at, m.index)); at = m.index + m[0].length - m[1].length; } parts.push(whole.slice(at));
      for (const y of parts.map(x => Improve.cap(Improve.tense(end(x.trim()), false)))) {
        const keys = [...W.bag(y)], miss = keys.filter(k => !mine.has(k)); if (keys.length < 2 || /, \w+$/.test(y) || y.split(' ').length > 14 || miss.length / keys.length < .5) continue;
        const now = y.replace(/(^|, (?:and )?| and )([A-Za-z]+)\b/g, (m, a, w) => { const v = Improve.V.get(w.toLowerCase()); return v && (!a || Improve.past(v) === w.toLowerCase()) ? a + (a ? v : Improve.cap(v)) : m; }), p = Improve.point(y, { now: false, role: d.job.role });
        out.push({ kind: 'point', q: low(end(now)), text: p.options.find(o => o.why === 'Shows how much')?.text || (Meaning.ASK[p.theme]?.[0] ? `${y}${/^(about|\[|up to|covering)/.test(Meaning.ASK[p.theme][0]) ? ',' : ''} ${Meaning.ASK[p.theme][0]}` : y), w: relevance(y, A) });
      }
    }
    return [...out.sort((a, b) => b.w - a.w).slice(0, 4), ...skills.filter(k => !has(k)).slice(0, 8).map(k => ({ kind: 'skill', q: k, text: k }))];
  }
  // ---------- requirement by requirement: where the resume shows it ----------
  // Words that sit in every ad prove nothing on their own
  const WEAK = new Set('support process project projects activity activities various different member members international company companies business department departments daily regular prepare preparation help assist assistance contribute participate ensure provide perform conduct maintain maintenance develop development manage management improve improvement implement create good very high own use using insight insights gain working work including related relevant'.split(' ').map(W.key)), LANGS = 'English|German|French|Spanish|Italian|Turkish|Polish|Dutch|Portuguese|Russian|Arabic|Hindi|Bangla|Bengali|Chinese|Japanese'.split('|');
  const CHARACTER = /\b(?:motivat|reliab|flexib|communicativ|team player|enjoy|independent|structured|detail|curious|curiosity|proactive|friendly|passion|willing|enthusias|open[- ]minded|hands-on mentality|mindset|punctual|self-)/i, EXTRA = /\b(?:plus|advantage|preferred|preferably|ideally|nice to have|desirable|not required|von vorteil)\b/i;
  const OFFICE = /\b(?:excel|word|powerpoint|outlook)\b/i, DEGREE = /\b(?:degree|enrolled|enrollment|bachelor|master|studies|student|graduated?|university|diploma|apprenticeship|training as)\b/i, rung = t => /native|mother/i.test(t) ? 7 : 'A1A2B1B2C1C2'.indexOf((t.match(/\b[ABC][12]\b/) || ['--'])[0]) / 2 + 1 || (/fluent|business|very good|excellent|proficient|verhandlungs/i.test(t) ? 5 : /good|conversational|working/i.test(t) ? 3 : /basic/i.test(t) ? 1 : 0);
  function map(d, A = read(d.ad, d.job)) {
    const show = d.sections.filter(s => !s.hidden), langs = show.flatMap(s => s.kind === 'langs' ? s.items.map(i => `${i.name} – ${i.level}`) : s.kind === 'skills' ? R.tags(s.text).filter(t => LANGS.some(l => t.startsWith(l))) : []), edu = show.filter(s => s.kind === 'edu').flatMap(s => s.items).filter(i => i.role.trim());
    const tags = show.filter(s => s.kind === 'skills').flatMap(s => R.tags(s.text)).filter(t => !langs.includes(t)), pts = show.filter(s => !['edu', 'langs', 'skills'].includes(s.kind)).flatMap(s => s.items.flatMap(i => R.lines(i.text).map(t => ({ t: R.bare(t), at: i.role || i.org })))).concat(R.lines(d.summary).flatMap(l => R.bare(l).split(/(?<=[.!?])\s+/)).map(t => ({ t, at: 'Profile' }))).map(x => ({ ...x, b: W.bag(x.t) })), out = [];
    for (const [at, { t, kind }] of A.real.entries()) {
      const n = t.split(/\s+/).length; if (n < 2 || n > 36 || !at && n < 11 && !/^you\b/i.test(t) && (t.toLowerCase().includes(d.job.role.trim().toLowerCase()) || Roles.match(t)) || /[?!]$/.test(t) || /^(?:we|our|the|become|immerse|gain|discover|get to know|are you|as (?:a|an) (?:leading|global))\b/i.test(t) && kind !== 'need') continue;
      const extra = EXTRA.test(t), must = !extra && (kind === 'need' || /\b(?:must|required|mandatory|compulsory)\b/i.test(t)), add = (state, by = '', at = '') => out.push({ need: t, must, extra, state, by, at });
      const L = LANGS.filter(l => new RegExp(`\\b${l}\\b`).test(t));
      if (L.length) { const have = L.map(l => langs.find(x => x.startsWith(l))), want = rung(t); add(have.every(Boolean) && have.every(h => extra || !want || rung(h) >= want) ? 'yes' : have.some(Boolean) ? 'part' : 'no', have.filter(Boolean).join(', '), 'Languages'); continue; }
      if (DEGREE.test(t) && edu.length) { add(/enrol/i.test(t) && !edu.some(i => /present|today|expected/i.test(i.to + i.role)) ? 'part' : 'yes', edu.slice(0, 2).map(i => i.role).join(', '), 'Education'); continue; }
      const named = [...A.skills, ...KNOWN].filter((k, i, a) => a.indexOf(k) === i && k.length > 1 && word(k).test(t)), mine = tags.filter(k => word(k).test(t) || named.some(x => x.toLowerCase() === k.toLowerCase()) || /\boffice\b/i.test(t) && OFFICE.test(k));
      const keys = [...W.bag(t)].filter(k => k.length > 1 && !STOP.has(k)), firm = keys.filter(k => !WEAK.has(k));
      const best = pts.map(p => { const f = firm.filter(k => p.b.has(k)), all = keys.filter(k => p.b.has(k)); return { p, f: f.length, r: f.length + (all.length - f.length) * .35 + named.filter(k => word(k).test(p.t)).length }; }).sort((a, b) => b.r - a.r)[0];
      if (mine.length) { add('yes', best?.r >= 2 ? best.p.t : mine.slice(0, 4).join(', '), best?.r >= 2 ? best.p.at : 'Skills'); continue; }
      if (CHARACTER.test(t) && (!best || best.f < 2)) { add('soft'); continue; }
      if (best && best.f >= 2 && best.r / Math.sqrt(keys.length) >= .8) add(best.r / Math.sqrt(keys.length) >= 1.1 ? 'yes' : 'part', best.p.t, best.p.at); else if (best && best.f >= 1 && best.r >= 1.3) add('part', best.p.t, best.p.at); else add('no');
    }
    return out;
  }
  function apply(d, p, ids) { for (const i of p.items) if (ids.includes(i.id)) i.run(d); return d; }
  // A first line such as "Office Manager (m/f/d)" is usually the job title
  function guess(ad) { for (const l of ad.split('\n').slice(0, 6)) { const t = l.replace(/\((?:[mfwdxn][\s/|]*)+\)|[*:]in(?:nen)?\b/gi, '').replace(/^(?:job title|position|we(?:'|’| a)re (?:looking for|hiring)|join us as|wanted)\s*:?\s*(?:an? )?/i, '').replace(/\s+/g, ' ').trim(); if (t && t.split(' ').length <= 6 && !/[.!?]$/.test(t) && Roles.match(t)) return t; } return ''; }
  return { read, score, plan, apply, asks, map, relevance, swaps, guess, KNOWN };
})();

// How well does a resume fit a job ad? One honest number out of five questions a recruiter asks, with the reasons. Fixed rules, no AI, on this device.
//   Is it the same kind of work? Are the requirements shown? Are the named skills there? Is it enough experience? Is a must missing?
const Fit = (() => {
  const R = Resume, W = Rewrite, A_ = Adapt, words = t => String(t || '').toLowerCase().match(/[\p{L}][\p{L}\p{M}\d+#.-]*[\p{L}\p{M}\d+#]|[\p{L}]/gu) || [], clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const plain = t => String(t || '').replace(/\((?:[mwfdxhi*]\s*[/|,]?\s*)+\)|\((?:all genders|gn)\)|\b[mwf]\/[mwfd](?:\/[dx])?\b/gi, ' ').replace(/[*:_]in(?:nen)?\b/g, '').replace(/\s+/g, ' ').trim();

  // ---------- the map of jobs: what people in 176 jobs write about ----------
  // A text is described by the jobs it sounds like. Two texts fit together when they sound like the same jobs, even with other words.
  const POW = 2.5; let atlas = null; const text = o => typeof o === 'string' ? o : Array.isArray(o) ? o.map(text).join('\n') : o && typeof o === 'object' ? Object.values(o).map(text).join('\n') : '';
  function map() {
    if (atlas) return atlas; const L = Roles.LIST.map(r => { const m = new Map(), add = (t, w) => { for (const k of W.bag(t)) m.set(k, (m.get(k) || 0) + w); }; add(r.name + ' ' + r.words.join(' '), 3); add(r.skills, 2); for (const x of [r.now, r.before, r.lead]) if (x) { add(x.role || x.title || '', 2); String(x.text || text(x)).split('\n').forEach(l => add(l, 1)); } add(text(r.profile), 1); add(text(r.full), 1); return m; });
    const df = new Map(); L.forEach(m => m.forEach((_, k) => df.set(k, (df.get(k) || 0) + 1))); const idf = new Map([...df].map(([k, n]) => [k, Math.log(1 + L.length / n)])), at = new Map();
    L.forEach((m, i) => { let s = 0; for (const [k, v] of m) { const x = (1 + Math.log(v)) * idf.get(k); m.set(k, x); s += x * x; } s = Math.sqrt(s); for (const [k, v] of m) { if (!at.has(k)) at.set(k, []); at.get(k).push([i, v / s]); } });
    return atlas = { at, idf, n: L.length };
  }
  const heard = new Map(); function sounds(parts) {           // parts: [text, weight]
    const id = JSON.stringify(parts); if (heard.has(id)) return heard.get(id); const v = hear(parts); if (heard.size > 400) heard.clear(); heard.set(id, v); return v;
  }
  function hear(parts) {
    const M = map(), out = new Float64Array(M.n); for (const [t, w] of parts) { const v = new Float64Array(M.n); let q = 0; for (const k of W.bag(t)) { const l = M.at.get(k); if (!l) continue; const f = M.idf.get(k); q += f * f; for (const [i, x] of l) v[i] += x * f; } if (q) for (let i = 0; i < M.n; i++) out[i] += w * v[i] / Math.sqrt(q); }
    let top = 0; for (const x of out) top = Math.max(top, x); if (!top) return out; let s = 0; for (let i = 0; i < M.n; i++) { out[i] = (out[i] / top) ** POW; s += out[i] ** 2; } s = Math.sqrt(s); for (let i = 0; i < M.n; i++) out[i] /= s; return out;
  }
  // The same field, such as finance or care, even when the jobs differ
  const field = v => { const m = {}; let s = 0; v.forEach((x, i) => { const g = Roles.LIST[i].group; m[g] = (m[g] || 0) + x; }); for (const g in m) s += m[g] ** 2; s = Math.sqrt(s) || 1; for (const g in m) m[g] /= s; return m; }, same = (a, b) => { const x = field(a), y = field(b); let s = 0; for (const g in x) s += x[g] * (y[g] || 0); return s; };
  const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };

  // ---------- titles ----------
  const LEVEL = /^(?:senior|junior|lead|head|chief|principal|staff|trainee|intern|working|student|assistant|associate|deputy|experienced|part-time|full-time|mini|freelance|temporary|apprentice|jr\.?|sr\.?|of|and|for|the|in|at|a|an|to|with|off|cycle|i|ii|iii)$/;
  const core = t => words(plain(t)).filter(w => !LEVEL.test(w)).map(W.key);
  // Different names for the same line of work, English and German
  const FAMILY = ['facility|building supervisor|building manager|caretaker|janitor|property|hausmeister', 'compliance|aml|kyc|financial crime|anti-money', 'lab|laboratory|research assistant|biolog|chemi|labor', 'warehouse|lager|picker|packer|storekeeper|stock clerk|logistics helper', 'housekeep|room attendant|maid|cleaner|reinigung', 'backend|frontend|full stack|software|developer|programmer|entwickler', 'controller|controlling|financial analyst|fp&a|finance analyst', 'credit|counterparty|risk|bank|treasury', 'investment|leveraged finance|m&a|corporate finance|transaction|equity|capital markets', 'operations|process|business operations|continuous improvement', 'procurement|purchas|buyer|sourcing|einkauf', 'hr |human resources|recruit|talent|people partner|personal', 'marketing|content|seo|social media|brand|campaign', 'customer service|call cent|support agent|customer support|customer care|helpdesk|kundenservice', 'nurse|nursing|pflege|carer|care assistant', 'teacher|educator|tutor|lehrer|erzieher|kindergarten', 'sales|account manager|business development|verkauf|verkäufer|retail|shop assistant|cashier', 'accountant|bookkeep|accounts payable|accounts receivable|payroll|buchhalt', 'driver|courier|delivery|fahrer|chauffeur', 'chef|cook|kitchen|koch|küche', 'waiter|waitress|server|barista|bartender|restaurant|kellner', 'office|administrat|secretary|assistant to|receptionist|sekretär|empfang', 'project manager|project coordinator|pmo|project assistant|projekt', 'data analyst|business intelligence|data scien|analytics|business analyst|reporting analyst', 'logistics|supply chain|dispatch|shipping|freight|export|import|disponent|spedition', 'mechanic|technician|mechatronic|maintenance|techniker|mechaniker', 'electric|elektr', 'design|ux|ui |graphic', 'lawyer|legal|paralegal|solicitor|jurist'].map(g => new RegExp('(?:^|[^\\p{L}])(?:' + g.replace(/&/g, '&') + ')', 'iu')), kin = (a, b) => FAMILY.some(f => f.test(a) && f.test(b));
  function titles(a, b) {                                    // 1: the same job, .6: the same field, 0: nothing in common
    const x = new Set(core(a)), y = new Set(core(b)); if (!x.size || !y.size) return 0; const both = [...x].filter(k => y.has(k)).length, j = both / Math.max(1, Math.min(x.size, y.size)) * (both / Math.max(x.size, y.size)) ** .35, p = Roles.match(a), q = Roles.match(b);
    return Math.max(j, p && p === q ? .9 : kin(plain(a), plain(b)) ? .62 : 0, p && q && p.group === q.group ? .4 : 0);
  }

  // ---------- years ----------
  const NUMS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, ten: 10, ein: 1, zwei: 2, drei: 3, fünf: 5 };
  function wants(lines) {
    let y = 0, from = ''; for (const { t, kind } of lines) { if (kind === 'off') continue; const m = t.match(/(?:at least |minimum (?:of )?|min\. ?|mindestens )?\b(\d{1,2}|one|two|three|four|five|six|seven|eight|ten|ein|zwei|drei|fünf)\s*\+?\s*(?:(?:-|–|to|bis)\s*\d{1,2}\s*)?\+?\s*(?:or more )?(?:years?|yrs?|jahre?n?)(?:'|’)?\b/i); if (!m || !/experience|erfahrung|in an?\b|working|work as|as an?\b|with\b/i.test(t) || /\b(?:old|age|holiday|contract|founded|history|for more than \d+ years (?:we|our))\b/i.test(t)) continue; const n = +m[1] || NUMS[m[1].toLowerCase()] || 0; if (n && n < 16 && n > y) { y = n; from = t; } }
    return { y, from };
  }
  const EARLY = /\b(?:intern|internship|working student|student assistant|trainee|apprentice|entry[- ]level|junior|graduate|werkstudent\w*|praktik\w*|ausbildung|azubi)\b/i, TOP = /\b(?:senior|lead|head of|principal|director|chief|manager of managers|vice president|vp)\b/i;

  // ---------- musts nobody can talk away ----------
  const PAPERS = [[/\b(?:driving|driver'?s?) licen[cs]e|führerschein|class [bc]e?\b(?= licen)/i, 'driving licence', /licen[cs]e|führerschein/i], [/\bforklift (?:licen[cs]e|certificate|truck licence)|staplerschein|gabelstapler\w*/i, 'forklift licence', /forklift|stapler/i], [/\b(?:nmc|registered nurse|nursing (?:degree|registration|licen[cs]e)|recogni[sz]ed nursing|nurse registration|\brn\b)/i, 'nursing registration', /nurs|pflege/i], [/\b(?:licen[cs]e to practi[cs]e|medical licen[cs]e|approbation)\b/i, 'licence to practise', /licen[cs]e|approbation|doctor|physician|dentist|vet/i], [/\b(?:qualified (?:teacher|lawyer|solicitor|electrician)|bar (?:exam|admission)|admitted to the bar|qts)\b/i, 'professional qualification', /teach|law|solicitor|attorney|electric|qualified|bar/i]];

  // ---------- the score ----------
  function score(d, A = A_.read(d.ad, d.job)) {
    const show = d.sections.filter(s => !s.hidden), jobs = show.filter(s => s.kind === 'work').flatMap(s => s.items).filter(i => i.role.trim() || i.text.trim()), other = show.filter(s => ['projects', 'volunteer'].includes(s.kind)).flatMap(s => s.items), all = R.text(d), role = plain(d.job?.role || ''), adText = A.real.map(l => l.t).join('\n');
    // 1. the kind of work: titles, and what both texts sound like. The latest job counts most.
    const near = jobs.map((j, i) => ({ j, s: titles(role, j.role) * (i ? i > 1 ? .8 : .92 : 1) })).sort((a, b) => b.s - a.s)[0], head = role ? titles(role, d.p.role) * .8 : 0, title = role ? Math.max(near?.s || 0, head) : 0;
    const va = sounds([[role, .8], [adText, 1]]), vb = sounds([...jobs.slice(0, 4).map((j, i) => [j.role + '\n' + j.text, [1, .6, .35, .2][i]]), [d.p.role + '\n' + d.summary, .4], [show.filter(s => s.kind === 'skills').map(s => s.text).join('\n'), .4], [other.map(i => i.role + '\n' + i.text).join('\n'), .3], [show.filter(s => s.kind === 'edu').flatMap(s => s.items).map(i => i.role + '\n' + i.text).join('\n'), .25]]), like = Math.max(dot(va, vb), .5 * same(va, vb) ** 2);
    const kind = role ? Math.max(title * .75 + like * .25, like * .8 + title * .2) : like;
    // 2. requirement by requirement
    const L = A_.map(d, A), count = { yes: 1, part: .55, no: 0 }; let got = 0, of = 0; for (const x of L) if (x.state !== 'soft') { const w = x.extra ? .5 : x.must ? 1.6 : 1; of += w; got += w * count[x.state]; } const lines = of ? (got + .8 * kind) / (of + .8) : kind * .7;
    // 3. the skills it names. Shown in a job counts fully, only listed counts a little less.
    const S = A_.score(d, A), doing = [...jobs, ...other].map(i => i.role + '\n' + i.text).join('\n').toLowerCase(), have = S.skills.filter(S.has), miss = S.skills.filter(k => !S.has(k)), depth = have.reduce((s, k) => s + (doing.includes(k.toLowerCase()) ? 1 : .8), 0), skills = S.skills.length ? (depth + 1.2 * kind) / (S.skills.length + 1.2) : null;
    // 4. enough experience
    const want = wants(A.lines), years = Improve.years(jobs.filter(j => !role || titles(role, j.role) >= .35 || dot(sounds([[adText, 1]]), sounds([[j.role + '\n' + j.text, 1]])) > .3)), whole = Improve.years(jobs), early = EARLY.test(role) || EARLY.test(adText.slice(0, 400)), eff = years + (whole - years) * .2, need = want.y || (TOP.test(role) ? 5 : early ? 0 : 1), exp = need ? clamp((eff + .5) / (need + .5)) : 1;
    // together
    const base = skills === null ? kind * .42 + lines * .43 + exp * .15 : kind * .36 + lines * .27 + skills * .24 + exp * .13; let raw = base; const why = [], caps = [];
    const cap = (v, t) => { if (raw > v) { raw = v; } caps.push(t); };
    // 5. musts
    const mustText = L.filter(x => x.must).map(x => x.need).join('\n') || adText; for (const [re, name, proof] of PAPERS) if (re.test(mustText) && !A_.map.optional?.test(mustText.match(re)?.[0] || '') && !proof.test(all)) cap(.62, name);
    const tongue = L.filter(x => x.at === 'Languages' && x.must || x.must && x.state === 'no' && /\b(?:English|German|French|Spanish|Italian|Dutch)\b/.test(x.need) && !x.by).filter(x => x.state !== 'yes'); if (tongue.some(x => x.state === 'no' || x.gap >= 2)) cap(.6, 'language'); else if (tongue.length) cap(.78, 'language');
    if (want.y >= 3 && eff < want.y * .4) cap(.58, 'years'); const shown = of ? got / of : 0; if (kind < .3) raw = Math.min(raw, .3 + kind * .5 + Math.max(0, shown - .35) * (early ? .8 : .5)); else if (kind < .45) raw = Math.min(raw, .62);
    return { pct: 0, raw, kind, title, like, lines, skills, exp, want: want.y, years, whole, have, miss, L, caps, near: near?.s >= .6 ? near.j : null, any: A.real.length > 0, enough: A.enough };
  }
  // ---------- in words ----------
  const VERDICT = [[75, 'Strong fit', 'You already do this kind of work and show most of what they ask for.'], [55, 'Good fit', 'Worth sending. Close the gaps below first, if they are true for you.'], [40, 'Possible, with clear gaps', 'You have part of it. Your letter has to explain the rest.'], [20, 'Weak fit', 'Only a small part of the ad is in this resume.'], [0, 'A different job', 'This resume tells about another kind of work.']];
  const verdict = p => VERDICT.find(v => p >= v[0]).slice(1), short = t => { t = plain(t).replace(/^(?:good|very good|excellent|solid|strong|proven|first|initial) /i, ''); return t.length > 46 ? t.slice(0, 43).replace(/\s\S*$/, '') + '…' : t; };
  // What a requirement needs, and what stands in the way
  function reasons(s) {
    const bar = [], cap = { language: ['The language level they ask for is above yours, or not on your resume', 60], years: [`They ask for ${s.want} years in this work. Your resume shows ${s.years ? 'about ' + s.years : 'none'}`, 58] }; for (const c of s.caps) bar.push(cap[c]?.[0] || `They need a ${c}, and it is not on your resume`);
    if (s.kind < .3) bar.push('Your jobs so far were in another field'); else if (!s.near && s.kind < .6) bar.push('You have not had this job title or a close one yet'); if (s.miss.length >= Math.max(2, s.have.length)) bar.push(`${s.miss.length} of ${s.miss.length + s.have.length} skills they name are not on your resume`); return bar.slice(0, 4);
  }
  const line = s => { const l = s.L.filter(x => x.state !== 'soft'), ok = l.filter(x => x.state === 'yes').length, part = l.filter(x => x.state === 'part').length, no = l.filter(x => x.state === 'no' && !x.extra); return [l.length ? `Shows ${ok} of ${l.length} points${part ? `, ${part} more in part` : ''}.` : '', no.length ? `Not shown: ${(s.miss.length ? s.miss.slice(0, 3).join(', ') : no.slice(0, 2).map(x => short(x.need)).join('; '))}.` : ''].filter(Boolean).join(' '); };
  const curve = x => Math.round(clamp((x - .1) * 117, 1, 98));      // 0 and 100 would claim too much
  const full = (d, A) => { const s = score(d, A); s.pct = curve(s.raw); return s; };
  return { score: full, verdict, reasons, line, titles };
})();
if (typeof module !== 'undefined') module.exports = Fit;

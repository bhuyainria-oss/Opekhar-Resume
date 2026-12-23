// Rewrites a work point by fixed rules: verb first, right tense, no filler, a place for a real number.
// It never adds facts: anything unknown becomes a [bracket], numbers are kept, and "helped" is not turned into "led".
const Improve = (() => {
  const IRR = 'come came,look looked,build built,buy bought,bring brought,choose chose,cut cut,deal dealt,do did,draw drew,drive drove,feed fed,find found,get got,give gave,grow grew,hold held,keep kept,lead led,leave left,make made,meet met,oversee oversaw,pay paid,put put,rebuild rebuilt,run ran,sell sold,send sent,set set,shoot shot,speak spoke,spend spent,take took,teach taught,tell told,think thought,understand understood,undertake undertook,win won,write wrote'.split(',').map(x => x.split(' '));
  const REG = 'join head strengthen respond remove change achieve act adapt add adjust administer advise analyse analyze answer apply approve arrange assemble assess assign assist audit automate bake balance book budget calculate care carry check clean close coach code collaborate collect communicate compile complete conduct configure consult contact control cook coordinate count create debug define deliver demonstrate deploy design develop direct discuss dispatch document edit educate enter ensure establish evaluate examine explain file fix follow handle help host identify implement improve increase inform inspect install integrate interview introduce investigate invoice launch learn list load log maintain manage market measure mentor migrate monitor motivate move negotiate observe offer open operate optimise optimize order organise organize pack participate perform pick plan prepare present process produce programme promote provide purchase raise receive reconcile record recruit reduce refactor repair replace reply report research resolve restock review schedule secure serve service solve sort stock streamline supervise supply support teach test track train transport translate treat tutor unload update upgrade use visit wash weigh welcome work accompany administrate align allocate attend award chair compare configure consolidate convert create decorate demonstrate detect diagnose direct distribute draft email encourage enforce engage execute expand explore facilitate finish forecast form format generate grade greet guide illustrate initiate inspire instruct invent label lower mount onboard outline paint photograph present prioritise prioritize program promote protect prune publish recommend redesign refill register reorganise reorganize represent review roast sample save scan screen seat share simplify sketch slice standardise standardize start study summarise summarize survey target tidy transfer troubleshoot validate verify'.split(' ');
  const DOUBLE = /^(plan|ship|stop|set|get|put|run|cut|win|log|debug|chat|program)$/;
  const past = v => IRR.find(x => x[0] === v)?.[1] || (/e$/.test(v) ? v + 'd' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ied' : DOUBLE.test(v) ? v + v.at(-1) + 'ed' : v + 'ed');
  const ing = v => /(ee|ye|oe)$/.test(v) ? v + 'ing' : /e$/.test(v) ? v.slice(0, -1) + 'ing' : DOUBLE.test(v) || v === 'cut' ? v + v.at(-1) + 'ing' : v + 'ing';
  const V = new Map(); for (const v of [...IRR.map(x => x[0]), ...REG]) for (const f of [v, past(v), ing(v), /(s|sh|ch|x|z)$/.test(v) ? v + 'es' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : v + 's']) if (!V.has(f)) V.set(f, v);
  // Everyday phrases and the one clear verb that says the same thing
  const SAY = 'deal,with,handle;look,into,investigate;come,up with,develop;find,out,identify;get,rid of,remove;make,sure(?: that)?,ensure;make,improvements to,improve;make,changes to,change;make,a plan for,plan;give,advice to,advise;give,training to,train;give,support to,support;give,help to,help;take,part in,join;take,care of,handle;put,together,prepare;put,in place,introduce;set,up,set up;talk,(?:to|with),speak with;have,contact with,contact;do,the cleaning of,clean;do,research (?:on|into),research;provide,support to,support;provide,training to,train;provide,assistance to,assist;perform,checks on,check;conduct,interviews with,interview;write,up,write;help,out with,help with'.split(';').map(x => x.split(','));
  const PLAIN = [[/\bin order to\b/gi, 'to'], [/\bdue to the fact that\b/gi, 'because'], [/\bwith the aim of (\w+ing)\b/gi, (m, g) => 'to ' + (V.get(g.toLowerCase()) || g)], [/\bon an? (daily|weekly|monthly|yearly) basis\b/gi, '$1'], [/\b(?:a )?(?:large|high|big|great|huge) (?:number|amount|variety|range) of\b/gi, 'many'], [/\ba (?:number|variety|range) of\b/gi, 'several'], [/\butili[sz](e|ed|ing)\b/gi, (m, e) => ({ e: 'use', ed: 'used', ing: 'using' })[e.toLowerCase()]], [/\bas well as\b/gi, 'and'], [/\bat all times\b/gi, ''], [/\bin a timely manner\b/gi, 'on time'], [/\bprior to\b/gi, 'before'], [/\bwas able to (\w+)\b/gi, (m, g) => V.get(g.toLowerCase()) === g.toLowerCase() ? past(g.toLowerCase()) : m], [/\bclients and customers\b/gi, 'customers']];
  const plain = t => {
    for (const [verb, tail, to] of SAY) t = t.replace(new RegExp(`\\b(${[verb, past(verb), ing(verb), verb + 's'].join('|')}) ${tail}\\b`, 'gi'), (m, f) => { f = f.toLowerCase(); const [h, ...r] = to.split(' '); return [f === past(verb) && f !== verb ? past(h) : f === ing(verb) ? ing(h) : h, ...r].join(' '); });
    for (const [a, b] of PLAIN) t = t.replace(a, b);
    return t;
  };
  // Swaps that keep the meaning, offered when a job starts several points with the same verb
  const SAME = { manage: ['oversee', 'coordinate'], create: ['build', 'develop'], handle: ['process', 'resolve'], make: ['prepare', 'produce'], help: ['support', 'assist'], organise: ['arrange', 'coordinate'], organize: ['arrange', 'coordinate'], develop: ['build', 'create'], lead: ['head', 'direct'], train: ['teach', 'coach'], prepare: ['compile', 'put together'], improve: ['strengthen', 'raise'], plan: ['schedule', 'organise'], check: ['inspect', 'review'], answer: ['respond to'], support: ['assist', 'help'], write: ['draft', 'prepare'], sell: ['market'], reduce: ['cut', 'lower'], increase: ['raise', 'grow'], work: ['collaborate'] };
  const cap = s => s && s[0].toUpperCase() + s.slice(1);
  const WEAK = /^(i\s+(was|am)\s+|was\s+|were\s+)?(responsible for|in charge of|tasked with|my (main )?(duties|tasks|job) (included?|was|were|is)( to)?|(main |primary |daily )?(duties|tasks|responsibilities) (included?|were|are)( to)?)\s*:?\s*/i;
  const FILL = /\s*\b(very|really|successfully|effectively|efficiently|various|numerous|several different|etc\.?|and so on|on a daily basis|in order(?= to))\b/gi;
  const SOFT = /^(helped|assisted|supported|worked|participated|involved|did|made|got|help|assist|support|work|participate|do|make|get)\b/i;
  const GERMAN = /\b(und|für|mit|der|die|das|von|bei|sowie|wurde|kunden)\b|[äöüß]/i;

  // Lists such as "answering phones, greeting guests and booking rooms" need every verb changed.
  const shift = (s, now) => {
    const conj = v => now ? v : past(v); let first = true;
    return s.replace(/(^|,\s+(?:and\s+)?|\s+and\s+)([a-z]+)\b/gi, (m, lead, w) => {
      const v = V.get(w.toLowerCase()), start = first; first = false;
      if (!v) return m;
      if (start) return lead + conj(v);
      return /ing$/i.test(w) || startedIng ? (/ing$/i.test(w) ? lead + conj(v) : m) : m;
    });
  };
  let startedIng = false;
  // Words that are also nouns ("report writing", "market research") count as verbs only before a word like "the" or a number.
  const BOTH = /^(report|design|market|record|stock|test|support|order|process|document|file|contact|research|work|care|help|set|log|schedule|book|audit|budget|control|supply|service|store|staff|plan|program|sample|form|format|label|study|survey|target|draft|email|load|list|measure|price|sort|track|transport|update|upgrade|use|visit|share|start|guide|grade|chair|award|cook|coach|host|mentor|tutor|display|paint)$/, AFTER = /^\w+\s+(the|a|an|our|all|new|up|with|for|to|on|and|in|my|their|his|her|its|daily|weekly|monthly|[\d[])/i;

  const SCOPE = [[/patient|resident/i, 'for up to [number] patients per shift'], [/pupil|student|class|lesson/i, 'for [number] classes of [number] pupils'], [/guest|table|drink|bar\b|coffee/i, 'for about [number] guests per shift'], [/customer|client|call|phone|email|complaint/i, 'about [number] a day'], [/order|parcel|deliver|pack|pick|stock|load/i, 'about [number] per shift'], [/event/i, '[number] a year'], [/train|staff|team|colleague|new hire/i, '[number] people in total'], [/invoice|report|document|account|payment|payroll/i, 'about [number] a month'], [/website|app\b|code|software|system|server|database/i, 'used by [number] people'], [/campaign|social|content|post|newsletter/i, 'reaching [number] people'], [/project|event|meeting/i, '[number] in [period]'], [/install|repair|machine|equipment|maint/i, 'at [number] sites']];
  // When the wording itself gives no hint, the job title decides what to ask for
  const JOB = {
    'Office administrator': ['for a team of [number]', 'saving [number] hours a [week or month]'], 'Sales assistant': ['for about [number] customers a day', 'raising sales by [number]%'], 'Customer service agent': ['about [number] cases a day', 'raising satisfaction to [number]%'],
    'Software developer': ['about [number] a [week or month]', 'cutting [load time or errors or costs] by [number]%'], Nurse: ['for up to [number] patients per shift', 'cutting [waiting times or errors] by [number]%'], Teacher: ['for [number] pupils', 'raising results by [number]%'],
    Accountant: ['for [number] clients', 'saving [number] hours a [week or month]'], 'Project manager': ['with a team of [number] and a budget of [amount]', 'finishing [number] weeks early'], 'Warehouse worker': ['about [number] items per shift', 'cutting mistakes by [number]%'],
    'Server or barista': ['for about [number] guests per shift', 'raising sales by [number]%'], Cook: ['for up to [number] guests a day', 'cutting food waste by [number]%'], Driver: ['about [number] stops a day', 'with [number]% on time'],
    'Marketing manager': ['reaching [number] people', 'bringing in [number] new enquiries a month'], Electrician: ['at [number] sites', 'cutting downtime by [number]%'], 'Student or first job': ['for [number] people', 'finishing [number] days early'] };
  const RESULT = [[/event|guest/i, 'with [good result, such as a review score]'], [/sale|sell|revenue|customer|client/i, 'raising [sales or satisfaction] by [number]%'], [/cost|budget|purchase|order|waste/i, 'saving [amount] a [month or year]'], [/time|schedule|plan|route|process|automat|system|file|filing/i, 'saving [number] hours a [week or month]'], [/error|quality|check|inspect|test|repair|stock/i, 'cutting [errors or faults] by [number]%'], [/train|teach|mentor|coach|pupil|student/i, 'so that [what they could do afterwards]']];
  const GROUP = { Office: ['about [number] a [week or month]', 'saving [number] hours a [week or month]'], Sales: ['for about [number] customers a day', 'raising sales by [number]%'], Service: ['for about [number] customers a day', 'cutting [complaints or waiting times] by [number]%'], Technology: ['for [number] users', 'cutting [errors or costs] by [number]%'], Creative: ['[number] a month', 'raising reach by [number]%'],
    Health: ['for up to [number] patients a day', 'cutting waiting times by [number] minutes'], Education: ['for [number] learners', 'raising results by [number]%'], Finance: ['for [number] accounts', 'saving [amount] a [month or year]'], Management: ['with a team of [number]', 'raising output by [number]%'], Logistics: ['about [number] per shift', 'cutting mistakes by [number]%'], Hospitality: ['for about [number] guests a day', 'cutting waste by [number]%'], Trades: ['at [number] sites', 'cutting repeat work by [number]%'] };
  const byJob = (role, n) => { const r = Roles.match(role); return r && (JOB[r.name] || GROUP[r.group])?.[n]; };
  const pick = (l, t, d) => (l.find(x => x[0].test(t)) || [0, d])[1];

  function point(raw, { now = false, role = '', used = [] } = {}) {
    const notes = [], src = raw.trim(); let t = src.replace(/\s+/g, ' ');
    if (GERMAN.test(t)) return { src, german: true, notes, options: [] };
    const weak = t.match(WEAK); if (weak) { t = t.slice(weak[0].length); notes.push('Starts with what you did'); }
    else { const u = t.replace(/^(i|we)\s+(have\s+|also\s+|was\s+|were\s+|am\s+)?/i, ''); if (u !== t) { t = u; notes.push('No "I" needed'); } }
    const y = plain(t); if (y !== t) { t = y; notes.push('Plainer words'); }
    const f = t.replace(FILL, ''); if (f !== t) { t = f.trim(); notes.push('Filler words removed'); }
    const w = (t.match(/^[a-z]+/i) || [''])[0].toLowerCase(), v0 = V.get(w), v = v0 && !weak && (w === v0 && BOTH.test(w) || /^(marketing|training|accounting|catering|engineering|programming)$/.test(w)) && !AFTER.test(t) ? undefined : v0;
    // "customer complaints" after "responsible for" is a thing, not an action
    const noun = weak && !/ing$/.test(w) && !/ to\s*:?\s*$/i.test(weak[0]);
    startedIng = /ing$/.test(w) && !!v;
    if (noun || !v && weak) t = (now ? 'handle ' : 'handled ') + t[0].toLowerCase() + t.slice(1);
    else if (v && w !== (now ? v : past(v))) { const n = shift(t, now); if (n.toLowerCase() !== t.toLowerCase() && !weak) notes.push(now ? 'Present tense for your current job' : 'Past tense for a past job'); t = n; }
    t = cap(t.replace(/\s+([,.])/g, '$1').replace(/[.;,\s]+$/, '').replace(/^\W+(?=\w)/, ''));
    const verb = V.has((t.match(/^[a-z]+/i) || [''])[0].toLowerCase()) && !(v0 && !v && !weak), has = /\d|\[/.test(t), soft = SOFT.test(t), long = t.split(' ').length > 28, ask = role + ' ' + t;
    if (!verb) notes.push('Try starting with a verb, such as Led, Planned or Built');
    if (soft) notes.push('Could be clearer: name your own part'); if (long) notes.push('Long: aim for one or two lines'); if (!has) notes.push('No number yet');
    const options = []; const add = (x, why) => { if (x && x !== src && !options.some(o => o.text === x)) options.push({ text: x, why }); };
    add(t, 'Tidied');
    if (!has && verb) add(/\bdaily\b/i.test(t) ? t.replace(/\s*\bdaily\b/i, '') + ', about [number] a day' : `${t}, ${pick(SCOPE, t, byJob(role, 0) || 'about [number] a [week or month]')}`, 'Shows how much');
    if (verb && !/\b(by|with|saving|cutting|raising|reducing|resulting|leading to|so that|which)\b/i.test(t)) add(`${t}, ${pick(RESULT, t, t.split(' ').length < 6 && byJob(role, 1) || 'which led to [result]')}`, 'Shows the result');
    const lead = V.get((t.match(/^[a-z]+/i) || [''])[0].toLowerCase()), again = lead && used.filter(x => x === lead).length > 1;
    if (again) { notes.push(`Several points start with "${cap(now ? lead : past(lead))}"`); for (const o of (SAME[lead] || []).filter(x => !used.includes(x)).slice(0, 2)) { const [h, ...r] = o.split(' '); add(cap([now ? h : past(h), ...r].join(' ')) + t.replace(/^[a-z]+/i, ''), 'Different verb'); } }
    if (!options.length && verb && !soft) notes.unshift('This one is already strong');
    return { src, notes, options, weak: !!weak || soft };
  }
  const leads = l => l.map(t => V.get((point(t).options[0]?.text || t).match(/^[a-z]+/i)?.[0].toLowerCase())).filter(Boolean);
  const tidy = (t, o) => { const p = point(t, o); return p.options.find(x => x.why === 'Tidied')?.text || p.src; };

  // ---------- profile from the resume's own facts ----------
  const MON = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
  const when = (s, end) => { s = s.trim().toLowerCase(); const d = new Date(); if (end && (!s || /present|now|today|current/.test(s))) return d.getFullYear() * 12 + d.getMonth(); const y = s.match(/(19|20)\d\d/); if (!y) return null; const m = MON.findIndex(x => s.includes(x)), n = s.match(/^(\d{1,2})[./]/); return +y[0] * 12 + (m >= 0 ? m : n ? Math.min(11, n[1] - 1) : end ? 0 : 0); };
  function years(jobs) {                                   // overlapping jobs count once
    const r = jobs.map(j => [when(j.from), when(j.to, true)]).filter(([a, b]) => a !== null && b !== null && b >= a).sort((a, b) => a[0] - b[0]); let sum = 0, end = -1;
    for (const [a, b] of r) { sum += Math.max(0, b - Math.max(a, end)); end = Math.max(end, b); }
    return Math.floor(sum / 12);
  }
  const list = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l[0] || '';
  const low = s => /^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
  const CLICHE = /\b(hard[- ]?working|team player|results?[- ](driven|oriented)|highly motivated|self[- ]?(motivated|starter)|dynamic|passionate|go[- ]getter|detail[- ]oriented|proven track record|think outside the box|enthusiastic)\b/gi;
  function profile(d) {
    const jobs = d.sections.filter(s => s.kind === 'work' && !s.hidden).flatMap(s => s.items).filter(i => i.role.trim()), role = d.p.role.trim() || jobs[0]?.role.trim() || '[Job title]', n = years(jobs);
    const skills = Resume.tags(d.sections.find(s => s.kind === 'skills' && !s.hidden)?.text || '').filter(x => !x.includes('[')).map(x => / /.test(x) ? low(x) : x), sk = skills.length ? skills : ['[skill]', '[skill]'];
    const edu = d.sections.find(s => s.kind === 'edu' && !s.hidden)?.items.find(i => i.role.trim())?.role.trim(), langs = d.sections.find(s => s.kind === 'langs' && !s.hidden)?.items.filter(i => i.name.trim() && !/a[12]|basic|beginner/i.test(i.level)).map(i => i.name.trim()) || [];
    const wins = jobs.flatMap(j => { const now = !j.to.trim() || /present|now|current/i.test(j.to); return Resume.lines(j.text).map(Resume.bare).filter(t => !t.includes('[') && !GERMAN.test(t)).map(t => ({ t: tidy(t, { now: false, role: j.role }), j, now })); }).filter(x => startsWithVerb(x.t)).sort((a, b) => /\d/.test(b.t) - /\d/.test(a.t));
    const exp = n >= 1 ? `with ${n} year${n > 1 ? 's' : ''} of experience` : jobs.length ? 'with first work experience' : 'looking for a first role', win = wins[0], two = wins.find(x => x !== win && x.j !== win?.j) || wins[1], at = x => x.j.org.trim() ? ` at ${x.j.org.trim()}` : '';
    const out = [], add = (why, ...p) => { const t = p.filter(Boolean).join(' '); if (!out.some(o => o.text === t)) out.push({ why, text: t }); };
    add('Balanced', `${cap(role)} ${exp}, skilled in ${list(sk.slice(0, 3))}.`, win && `${cap(low(win.t))}${at(win)}.`, 'Looking for [the kind of role or company you want].');
    add('Results first', win && `${cap(win.t)}${at(win)}.`, two && `${cap(two.t)}${two.j !== win.j ? at(two) : ''}.`, `${cap(role)} ${exp}${skills.length ? ` in ${list(skills.slice(0, 2))}` : ''}.`);
    add('Skills first', `${cap(role)} who brings ${list(sk.slice(0, 4))}.`, n >= 1 && `${n} year${n > 1 ? 's' : ''} of experience${jobs[0].org.trim() ? `, most recently at ${jobs[0].org.trim()}` : ''}.`, langs.length > 1 && `Speaks ${list(langs.slice(0, 4))}.`, n < 2 && edu && `${edu}.`);
    // Sentences made of empty phrases go; the rest is only said more plainly
    const mine = d.summary.trim(); if (mine && !GERMAN.test(mine)) {
      const t = mine.split(/(?<=[.!?])\s+/).filter(x => { const rest = x.replace(CLICHE, ' ').match(/[\p{L}\d]+/gu) || []; return !x.match(CLICHE) || rest.filter(w => w.length > 3 && !/^(with|have|very|who|that|person|individual|always|professional|worker|looking)$/i.test(w)).length > 2; }).map(x => cap(plain(x).replace(FILL, '').replace(/ {2,}/g, ' ').trim())).join(' ');
      if (t && t !== mine) out.unshift({ why: 'Mine, said more plainly', text: t });
    }
    return out;
  }
  const isWeak = t => WEAK.test(t) || /^(i|we)\s/i.test(t.trim());
  const startsWithVerb = t => { const w = (t.match(/^[a-z]+/i) || [''])[0].toLowerCase(), v = V.get(w); return !!v && !/ing$/.test(w) && !(w === v && BOTH.test(w) && !AFTER.test(t)); };
  return { point, leads, tidy, profile, years, isWeak, startsWithVerb };
})();

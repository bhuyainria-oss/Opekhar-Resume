// Rewrites a work point by fixed rules: verb first, right tense, no filler, a place for a real number.
// It never adds facts: anything unknown becomes a [bracket], numbers are kept, and "helped" is not turned into "led".
const Improve = (() => {
  const IRR = 'come came,look looked,build built,buy bought,bring brought,choose chose,cut cut,deal dealt,do did,draw drew,drive drove,feed fed,find found,get got,give gave,have had,grow grew,hold held,keep kept,lead led,leave left,make made,mean meant,meet met,quote quoted,read read,rewrite rewrote,proofread proofread,grind ground,split split,rise rose,see saw,sew sewed,show showed,stand stood,wear wore,weave wove,withdraw withdrew,begin began,break broke,bind bound,catch caught,dig dug,drink drank,eat ate,fall fell,fight fought,fly flew,forecast forecast,freeze froze,go went,hang hung,hear heard,hide hid,know knew,lay laid,let let,light lit,lose lost,outsource outsourced,ride rode,ring rang,shut shut,sit sat,spread spread,steer steered,strike struck,swim swam,throw threw,tear tore,oversee oversaw,pay paid,put put,rebuild rebuilt,run ran,sell sold,send sent,set set,shoot shot,speak spoke,speed sped,spend spent,take took,teach taught,tell told,think thought,understand understood,undertake undertook,win won,write wrote'.split(',').map(x => x.split(' '));
  const REG = 'join head strengthen respond remove change achieve act adapt add adjust administer advise analyse analyze answer apply approve arrange assemble assess assign assist audit automate bake balance book budget calculate care carry check clean close coach code collaborate collect communicate compile complete conduct configure consult contact control cook coordinate count create debug define deliver demonstrate deploy design develop direct discuss dispatch document edit educate enter ensure establish evaluate examine explain file fix follow handle help host identify implement improve increase inform inspect install integrate interview introduce investigate invoice launch learn list load log maintain manage market measure mentor migrate monitor motivate move negotiate observe offer open operate optimise optimize order organise organize pack participate perform pick plan prepare present process produce programme promote provide purchase raise receive reconcile record recruit reduce refactor repair replace reply report research resolve restock review schedule secure serve service solve sort stock streamline supervise supply support teach test track train transport translate treat tutor unload update upgrade use visit wash weigh welcome work accompany administrate align allocate attend award chair compare configure consolidate convert create decorate demonstrate detect diagnose direct distribute draft email encourage enforce engage execute expand explore facilitate finish forecast form format generate grade greet guide illustrate initiate inspire instruct invent label lower mount onboard outline paint photograph present prioritise prioritize program promote protect prune publish recommend redesign refill register reorganise reorganize represent review roast sample save scan screen seat share simplify sketch slice standardise standardize start study summarise summarize survey target tidy transfer troubleshoot validate verify accept acquire act advance aid alter anticipate appoint attract authorise authorize back bill block boost brew brief broaden calm calibrate calculate carry catalogue centralise centralize certify clarify classify clear collate combine commission compete compose conclude consult contribute correct counsel cover cultivate customise customize cycle dedicate delegate digitise digitize discover dismantle display double drill earn elect eliminate engineer enhance enrol equip estimate exceed exchange exhibit experiment export extend extract fabricate farm filter fit fold formulate frame free fulfil gather glaze harvest hire illustrate import incorporate influence inspect insure interpret issue justify knock lay leverage liaise license link lift localise localize machine master mediate mend mix modernise modernize moderate modify mould narrate nurse obtain optimise originate outline package partner patrol peel persuade pilot polish pour praise predict press prevent print procure promote prove question reach rebrand reassure regulate rehearse reinforce relocate renew renovate rent request rescue reserve respond restore restructure retain revamp revise reward rotate route safeguard satisfy screen search secure segment select separate settle shape shelve ship shorten simulate smooth spearhead speed sponsor stabilise stabilize stack staff steer stimulate strip structure substitute succeed suggest surpass synthesise tailor tile time trace trade transform trim triple tune type uncover unify unpack urge value vet visualise visualize volunteer warn weld wire wrap yield halve join look talk try walk listen watch call ask need want assure communicate interview sew bake chop fry grill plate peel iron vacuum mop sweep dust scrub sterilise sterilize disinfect nurse feed bathe dress vaccinate inject diagnose dispose mark propose settle liaise reconcile administer replenish enforce brief mediate reorder optimise propose prescribe dispense scan fill qualify subtitle rewrite decide place practise rebook specialise specialize split release roll connect stop colour color spot map pass plant mow admit reopen resell retrain borrow lend bill box crop curate decode denote deploy escort fasten film flag forward found glue greet hunt insulate invite kick level mill mould narrow notify nurture overhaul pave peer phone pilot plaster plough post pump rate refine reject remind remodel render replenish resize retouch ripen salvage scale score sculpt seal seed shadow shine shovel sign simplify sing skim solder spray sterilize stitch stretch summon surf suture swap symbolise tag tally tame tend thank toast tow transcribe type unload upload utilise utilize waterproof whip widen witness'.split(' ');
  const DOUBLE = /^(scan|spot|pin|plot|tap|slip|quit|blog|let|sit|dig|shut|swim|begin|refer|prefer|transfer|occur|fit|mop|chop|trim|strip|wrap|drop|step|swap|map|tag|rig|commit|submit|permit|admit|control|cancel|travel|model|label|counsel|enrol|fulfil|equip|plan|ship|stop|set|get|put|run|cut|win|log|debug|chat|program)$/;
  const past = v => IRR.find(x => x[0] === v)?.[1] || (/e$/.test(v) ? v + 'd' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ied' : DOUBLE.test(v) ? v + v.at(-1) + 'ed' : v + 'ed');
  const ing = v => /(ee|ye|oe)$/.test(v) ? v + 'ing' : /ie$/.test(v) ? v.slice(0, -2) + 'ying' : /e$/.test(v) ? v.slice(0, -1) + 'ing' : DOUBLE.test(v) ? v + v.at(-1) + 'ing' : v + 'ing';
  const V = new Map(); for (const v of new Set([...IRR.map(x => x[0]), ...REG])) for (const f of [v, past(v), ing(v), /(s|sh|ch|x|z)$/.test(v) ? v + 'es' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : v + 's']) if (!V.has(f)) V.set(f, v);
  // Everyday phrases and the one clear verb that says the same thing
  const SAY = 'deal,with,handle;look,into,investigate;come,up with,develop;find,out,identify;get,rid of,remove;make,sure(?: that)?,ensure;make,improvements to,improve;make,changes to,change;make,a plan for,plan;give,advice to,advise;give,training to,train;give,support to,support;give,help to,help;take,part in,join;take,care of,look after;put,together,prepare;put,in place,introduce;set,up,set up;talk,(?:to|with),speak with;have,(?:regular |daily |close |direct )?contact with,work with;do,the cleaning of,clean;do,research (?:on|into),research;provide,support to,support;provide,training to,train;provide,assistance to,assist;perform,checks on,check;conduct,interviews with,interview;write,up,write;help,out with,help with'.split(';').map(x => x.split(','));
  const PLAIN = [[/\bin order to\b/gi, 'to'], [/\bdue to the fact that\b/gi, 'because'], [/\bwith the aim of (\w+ing)\b/gi, (m, g) => 'to ' + (V.get(g.toLowerCase()) || g)], [/\bon an? (daily|weekly|monthly|yearly) basis\b/gi, '$1'], [/\b(?:a )?(?:large|high|big|great|huge|wide) (?:number|amount|variety|range) of\b(?! \d)/gi, 'many'], [/\ba (?:number|variety|range) of\b(?! \d)/gi, 'several'], [/\butili[sz](e|ed|ing)\b/gi, (m, e) => ({ e: 'use', ed: 'used', ing: 'using' })[e.toLowerCase()]], [/\bas well as\b/gi, 'and'], [/\bat all times\b/gi, ''], [/\bin a timely manner\b/gi, 'on time'], [/\bprior to\b/gi, 'before'], [/\bwas able to (\w+)\b/gi, (m, g) => V.get(g.toLowerCase()) === g.toLowerCase() ? past(g.toLowerCase()) : m], [/\bclients and customers\b/gi, 'customers']];
  const plain = t => {
    for (const [verb, tail, to] of SAY) t = t.replace(new RegExp(`\\b(${[verb, past(verb), ing(verb), verb + 's'].join('|')}) ${tail}\\b`, 'gi'), (m, f) => { f = f.toLowerCase(); const [h, ...r] = to.split(' '); return [f === past(verb) && f !== verb ? past(h) : f === ing(verb) ? ing(h) : h, ...r].join(' '); });
    for (const [a, b] of PLAIN) t = t.replace(a, b);
    return t;
  };
  // Swaps that keep the meaning, offered when a job starts several points with the same verb
  const SAME = { manage: ['oversee', 'coordinate'], lead: ['head', 'direct'], train: ['coach', 'teach'], check: ['inspect', 'review'], support: ['assist'], write: ['draft'], reduce: ['cut', 'lower'], increase: ['raise', 'grow'], introduce: ['launch', 'set up'], analyse: ['examine', 'evaluate'], advise: ['guide'], coordinate: ['organise'], maintain: ['service'], repair: ['fix', 'restore'], supervise: ['oversee', 'direct'], review: ['assess', 'check'], launch: ['introduce', 'start'], coach: ['mentor', 'train'], win: ['secure', 'gain'], monitor: ['track', 'check'], process: ['handle'], research: ['investigate', 'study'], cut: ['reduce', 'lower'], raise: ['increase', 'grow'], inspect: ['check', 'examine'], run: ['manage'] };
  const FITS = { handle: [[/complaint|problem|issue|question|claim/i, 'resolve'], [/order|invoice|application|payment|request|return|document/i, 'process']], answer: [[/^\S+ (?:about |over |up to )?(?:\d+ )?(?:customer |client )?(calls?|emails?|questions|requests|enquiries|messages)/i, 'respond to']], work: [[/^\S+ (?:closely )?with (?=[a-z])(?!children|patients|people|animals|customers|tools|machines|computers|software|wood|metal)/, 'collaborate']], make: [[/report|presentation|list|sandwich|meal|salad/i, 'prepare']],
    create: [[/report|invoice|list|offer|document|presentation|schedule|contract|quote/i, 'prepare'], [/app|website|system|concept|strateg|tool|programme|campaign|course|brand|design|plan/i, 'develop'], [/app|website|system|tool|dashboard/i, 'build']], build: [[/app|website|system|tool|software|api|feature/i, 'develop'], [/team|programme|course|network/i, 'set up']], develop: [[/app|website|system|tool|software|api|feature|dashboard/i, 'build'], [/recipe|course|concept|strateg|campaign|product|programme|plan|material/i, 'create']],
    plan: [[/event|trip|meeting|campaign|project|tour|part(y|ies)|trade fair|concert|exhibition/i, 'organise'], [/shift|appointment|meeting/i, 'schedule']], organise: [[/event|meeting|trip|tour|part(y|ies)/i, 'arrange'], [/event|trade fair|work|team|project|transport/i, 'coordinate']], prepare: [[/report|list|document|data|overview|statistic/i, 'compile'], [/presentation|offer|document|contract|report|letter/i, 'draft']], improve: [[/satisf|result|score|rating|rate/i, 'raise'], [/process|system|workflow|procedure/i, 'streamline']], start: [[/project|club|programme|campaign|course|shop|service/i, 'launch'], [/project|club|programme|course|service/i, 'set up']], buy: [[/./, 'purchase']], design: [[/system|concept|course|programme|product|part/i, 'develop']], update: [[/document|price|list|manual|guide|plan/i, 'revise']], schedule: [[/shift|appointment|meeting|staff/i, 'plan']], test: [[/./, 'check']], present: [[/result|report|finding|idea|concept/i, 'explain']] };
  const cap = s => s && s[0].toUpperCase() + s.slice(1);
  const WEAK = /^((i|we)\s+(was|were|am|are|have been|had been)\s+(also\s+)?|was\s+(also\s+)?|were\s+)?((also |fully |solely |mainly |partly |jointly )?(responsible for|in charge of|tasked with|charged with|accountable for|entrusted with|concerned with|occupied with)|((i|we) had |i have )?(my |the |our )?(main |primary |daily |key |other )?(duties|duty|tasks|task|responsibilities|responsibility|job|role|work|activities) (there |here )?(included?|includes|was|were|is|are|consist(?:ed|s)? of|involved)( to)?|(duties|tasks|responsibilities|activities)\s*:|(had |have |took |taken |with )?(full |overall |sole )?responsibility for|responsible to(?= [a-z]+ (?:the|a|our|all)))\s*:?\s*/i;
  const SETTING = /,?\s+in (?:a|an|our|this|the) (?:very )?(?:fast[- ]paced|dynamic|busy|challenging|international and dynamic|fast[- ]moving)(?: and \w+)? (?:environment|setting|workplace|atmosphere)/gi;
  const FILL = /\s*\b(very(?! (?:first|different|same))|really|successfully|effectively|efficiently|various|numerous|several different|etc\.?|and so on|in order(?= to))\b/gi;
  const SOFT = /^(helped|assisted|supported|worked|participated|involved|did|made|got|help|assist|support|work|participate|do|make|get)\b/i;
  const GERMAN = /\b(und|für|mit|der|die|das|von|bei|sowie|wurde|kunden)\b|[äöüß]/i;

  // Lists such as "answering phones, greeting guests and booking rooms" need every verb changed.
  const shift = (s, now) => {
    const conj = v => now ? v : past(v); let first = true;
    return s.replace(/(^|,\s+(?:and\s+)?|\s+and\s+)([a-z]+)\b/gi, (m, lead, w, at) => {
      if (at && /^,/.test(lead) && !/and/.test(lead) && /^(cutting|raising|saving|reducing|improving|halving|doubling|increasing|shortening|lowering)$/i.test(w)) return m;
      const v = V.get(w.toLowerCase()), start = first; first = false;
      if (!v || !start && /\b(with|by|in|for|of|about|like|before|after|while|when)\s+\w+ing(?:\s+\w+)?$/i.test(s.slice(0, at))) return m;
      if (start) return lead + conj(v);
      return /ing$/i.test(w) || startedIng ? (/ing$/i.test(w) ? lead + conj(v) : m) : m;
    });
  };
  let startedIng = false;
  // Words that are also nouns ("report writing", "market research") count as verbs only before a word like "the" or a number.
  const BOTH = /^(report|design|market|record|stock|test|support|order|process|document|file|contact|research|work|care|help|set|log|schedule|book|audit|budget|control|supply|service|store|staff|plan|program|sample|form|format|label|study|survey|target|draft|email|load|list|measure|price|sort|track|transport|update|upgrade|use|visit|share|start|guide|grade|chair|award|cook|coach|host|mentor|tutor|display|paint|nurse|post|cover|film|flag|place|pump|scale|score|shape|staff|store|tile|time|trade|water|wire|drill|frame|filter|mix|model|move|patrol|phone|print|quote|rate|rent|reward|route|screen|search|sponsor|sweep|trace|type|value|mop|trim|wrap|fold|knock|plate|peel|iron|cycle|farm|light|show|stand|repair|check|clean|display|answer|call|visit|deal|start|change|answer|purchase|lead|cook)$/, AFTER = /^\w+\s+(the|a|an|our|all|new|up|with|for|to|on|and|in|my|their|his|her|its|daily|weekly|monthly|[\d[])/i;

  const SCOPE = [[/website|web ?site|\bapps?\b|web shop/i, 'used by [number] people'], [/machine|equipment/i, 'across [number] machines'], [/install|repair/i, 'about [number] a [week or month]'], [/patient|resident/i, 'for up to [number] patients per shift'], [/pupil|student|class|lesson/i, 'for [number] classes of [number] pupils'], [/guest|table|drink|bar\b|coffee/i, 'for about [number] guests per shift'], [/customers|clients|calls?\b|phones?\b|emails?\b|complaints/i, 'about [number] a day'], [/order|parcel|deliver|pack|pick|stock|load/i, 'about [number] per shift'], [/event/i, '[number] a year'], [/train|staff|team|colleague|new hire/i, '[number] people in total'], [/invoice|report|document|account|payment|payroll/i, 'about [number] a month'], [/website|app\b|code|software|system|server|database/i, 'used by [number] people'], [/campaign|social|content|post|newsletter/i, 'reaching [number] people'], [/project|event|meeting/i, '[number] in [period]'], [/install|repair|machine|equipment|maint/i, 'at [number] sites']];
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

  // Finished achievements stay in the past even in a current job; everyday duties go into the present.
  const DONE = /^(raise|cut|reduce|increase|introduce|launch|build|rebuild|win|create|set|move|save|find|design|redesign|write|rewrite|complete|implement|start|open|publish|establish|found|halve|double|shorten|lower|improve|deliver|develop|convert|migrate|renew|merge|renovate|earn|close|fill|restructure|negotiate|settle|catalogue|wire|install|fit|help)$/;
  const ROUTINE = /^(answer|handle|manage|serve|process|maintain|coordinate|assist|advise|monitor|check|clean|help|look|care|organise|organize|schedule|welcome|greet|pack|pick|cook|wash|operate|supervise|oversee|sort|stock|talk|speak|respond|assure|communicate|work)$/, OFTEN = /\b(a|per|every|each) (day|week|month|year|shift|night|evening|morning|quarter)\b|\b(daily|weekly|monthly|regularly|at a time)\b/i;
  const LISTS = /(^|,\s+(?:and\s+)?|\s+and\s+)([a-z]+)\b(?=(\s+\S+)?)/gi;
  // "Analyse, design and implement ...": three verbs with one object
  const three = (t, now) => { const m = !now && t.match(/^([a-z]+), ([a-z]+),? and ([a-z]+) (?=\S)/i), v = m && m.slice(1).map(x => V.get(x.toLowerCase())); return v && v.every((x, i) => x && x === m[i + 1].toLowerCase()) ? t.replace(m[0], `${past(v[0])}, ${past(v[1])} and ${past(v[2])} `) : ''; };
  const tense = (t, now) => { const x = three(t, now) || tense0(t, now); return /^[A-Z]/.test(t) ? cap(x) : x; };
  function tense0(t, now) {
    const w = (t.match(/^[a-z]+/i) || [''])[0].toLowerCase(), v = V.get(w); if (!v) return t;
    startedIng = /ing$/.test(w); if (startedIng) return shift(t, now);
    const third = w !== v && w !== past(v), base = w === v && past(v) !== v, was = w === past(v) && w !== v;
    if (was && (!now || !(ROUTINE.test(v) && (!/\d/.test(t) || OFTEN.test(t))))) return t;
    if (base && now) return t; if (!third && !base && !was) return t;
    let n = 0; return t.replace(LISTS, (m, lead, x, next) => { const u = V.get(x.toLowerCase()), l = x.toLowerCase(); if (!n++) return lead + (now ? v : past(v)); if (!u || /ing$/.test(l) || third && (l === u || l === past(u)) || base && l !== u || was && (l === u || l !== past(u))) return m; if (base && BOTH.test(l) && !AFTER.test(l + (next || '') + ' ') && !/[^s]s$/i.test(next || '')) return m; return lead + (now ? u : past(u)); });
  }

  // A point can open with a bold theme ("**Inventory control:** ..."). The theme stays, only the sentence is rewritten.
  // Several sentences in one point are read one by one.
  function point(raw, o = {}) {
    const { lead, text } = Meaning.split(raw.trim()), pre = lead ? `**${lead}:** ` : '', S = text.replace(/\*\*/g, '').split(/(?<=[a-z\d%)][.!])\s+(?=[A-Z])/).map(x => x.trim()).filter(x => x.split(' ').length > 2);
    if (S.length > 1 && !GERMAN.test(text)) {
      const l = S.map(x => { const p = point1(x, { ...o, plain: true }), best = p.options.find(q => q.why === 'Professional') || p.options.find(q => q.why === 'Tidied'); return { p, t: best?.text || cap(x.replace(/[.!]+$/, '')) }; });
      return { src: raw.trim(), notes: [`${S.length} sentences: clearer as separate points`], options: [{ text: l.map((x, i) => (i ? '' : pre) + x.t).join('\n'), why: `Professional, as ${S.length} points` }], weak: true, theme: l[0].p.theme, strength: Rewrite.strength(text) };
    }
    const p = point1(text, o); if (lead) { p.src = raw.trim(); p.options = p.options.filter(x => x.text !== text).map(x => x.idea ? x : { ...x, text: pre + x.text }); } p.lead = lead;
    if (o.heads && !lead && p.theme) p.options = p.options.map(x => x.idea ? x : { ...x, text: `**${x.theme || p.theme}:** ${x.text}` });
    return p;
  }
  function point1(raw, { now = false, role = '', used = [], have = [], plain: solo } = {}) {
    const notes = [], src = raw.trim(), note = x => { if (x && !notes.includes(x)) notes.push(x); }; let t = src.replace(/\s+/g, ' ');
    if (GERMAN.test(t)) return { src, german: true, notes, options: [] };
    const bold = /\*\*/.test(t); t = t.replace(/\*\*/g, '');
    t = Meaning.before(t); const ok = Rewrite.correct(t); if (ok !== t) { t = ok; note('Spelling or grammar corrected'); }
    const hu = Meaning.human(t); if (hu !== t) { t = cap(hu); note('Stiff, machine-like words replaced'); }
    const isWeakNow = WEAK.test(t), s = Rewrite.shape(t, now); let set = false, stuck = false;
    if (s) { t = s.t; note(s.why); set = !s.part; }
    const f = t.replace(SETTING, '').replace(/^(provid|deliver|offer)(e|ed|ing|es|s)? (?:\w+ )?(?:and \w+ )?(?:customer |client |guest )?service to (?:all |our |the )*(?=[a-z\d])/i, (m, a, b) => ({ e: 'serve ', ed: 'served ', ing: 'serving ', es: 'serves ', s: 'serves ' })[(b || (a.toLowerCase() === 'provid' ? 'e' : 'e')).toLowerCase()]).replace(FILL, '').replace(/^\s+/, ''); if (f !== t) { t = f.trim(); note('Filler words removed'); }
    const y = plain(t); if (y !== t) { t = y; note('Plainer words'); }
    const w = (t.match(/^[a-z]+/i) || [''])[0].toLowerCase(), v0 = V.get(w), nounish = v0 && (w === v0 && BOTH.test(w) || /^(marketing|training|accounting|catering|engineering|programming)$/.test(w)) && !AFTER.test(t);
    if (!set) {
      // "customer complaints" after "responsible for" is a thing, not an action
      if (s?.duty && (!v0 || nounish || !/ing$/.test(w)) && !(v0 && / to\s*:?\s*$/i.test((ok.match(WEAK) || [''])[0]))) t = `${Rewrite.owned(t, now)} ${/^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t}`;
      else if (v0 && !nounish) { const n = tense(t, now); if (n.toLowerCase() !== t.toLowerCase()) { if (!s) note(now ? 'Present tense for your current job' : 'Past tense for a past job'); t = n; } }
      else stuck = true;
    }
    const dr = Rewrite.direct(t); if (dr !== t) { t = dr; note('Says the result directly'); }
    t = cap(t.replace(/\s+([,.])/g, '$1').replace(/[.;,\s]+$/, '').replace(/^\W+(?=\w)/, '').replace(/\s+/g, ' '));
    const lead = V.get((t.match(/^[a-z]+/i) || [''])[0].toLowerCase()), verb = !!lead && !(stuck && nounish), has = /\d|\[/.test(t), soft = SOFT.test(t), long = t.split(' ').length > 28, ask = role + ' ' + t;
    if (/^(?:i am|i'm|i was|am|was)\s+(?:an?\s|very|good|always|really|highly|the kind|someone)/i.test(ok) && !isWeakNow && !(lead && lead !== 'be')) { notes.length = 0; note('This says who you are, not what you did. It fits better in your profile, or write what you did instead'); return { src, notes, options: Rewrite.ideas(t, role, [...have, src]).map(text => ({ text, why: 'Idea from the job library, only if true', idea: true })), weak: true, strength: { n: 1, miss: ['say what you did'] } }; }
    if (!verb && t.split(' ').length < 5) note('This reads like a skill. Put it in your skills list, or write what you did with it');
    else if (!verb) note('Try starting with a verb, such as Led, Planned or Built');
    if (soft) note('Could be clearer: name your own part'); if (long) note('Long: aim for one or two lines'); if (!has) note('No number yet');
    const options = [], add = (x, why, more) => { if (x && x !== src && options.length < 8 && !options.some(o => o.text === x)) options.push({ text: x, why, ...more }); };
    const pro = verb ? Meaning.professional(t, { now: now && !!lead && t.toLowerCase().startsWith(lead) }) : null, theme = pro?.theme || Meaning.themeOf(t), good = pro && pro.ok && pro.changed && pro.text !== t, top = good ? pro.text : t;
    if (good) add(pro.text, 'Professional');
    if (!bold || t !== cap(src.replace(/\*\*/g, ''))) add(t, 'Tidied');
    const ask4 = Meaning.ASK[pro?.last || theme], RES = /\b(by \w+ing|saving|cutting|raising|reducing|improving|halving|doubling|shortening|lowering|so that|which|to increase|to keep|to avoid|without|with no)\b/i;
    if (verb && ask4 && !solo && !ONCE.test(top)) {          // the same point with the number and the result this kind of work is judged by
      const how = !/\d|\[|\b(?:which|that|who|so)\b/.test(top) && !/^(introduce|launch|implement|redesign|found|establish|start|rebuild|move|reorganise|reorganize)$/.test(lead) && !(/every|daily|weekly|monthly|per /i.test(top) && / a (day|month|week)|every|per shift/.test(ask4[0])) ? ask4[0] : '', res = !RES.test(top) && !(GOOD.test(lead) && /\d/.test(top)) ? ask4[1] : '';
      // "led the team" wants its size, and nobody needs "machines on 5 machines"
      const crew = /\b(?:the|a) (?:whole )?team$/i.test(top) && /with \[number\] people/.test(how), again4 = how && (how.match(/[a-z]{4,}/g) || []).some(w => !/about|with|worth|from|people|week|month|shift/.test(w) && new RegExp('\\b' + w.replace(/s$/, ''), 'i').test(top));
      if (crew) add(top.replace(/\b(?:the|a) (?:whole )?team$/i, 'a team of [number] people') + (res ? ', ' + res : ''), 'Strongest: add your numbers');
      else if (how || res) add(top + (how && !again4 ? (/^(about|\[|up to|covering|producing)/.test(how) ? ', ' : ' ') + how : '') + (res ? ', ' + res : ''), 'Strongest: add your numbers');
    }
    if (verb) {
      const two = Rewrite.split(t); if (two) add(two, 'As two points');
      add(Rewrite.shorter(t), 'Shorter');
      for (const x of Rewrite.flips(t)) add(x.text, x.why);
      if (!has) { const once = /^(introduce|launch|implement|redesign|found|establish|open|develop|build|create|set|design|move|start|rebuild|write)$/.test(lead), daily = /\s(daily|every day)$/i, often = /\b(daily|weekly|monthly|yearly|every (?:day|week|month|year)|regularly)\b/i.test(t), q = pick(SCOPE, t, !/^(use|work|help|learn|communicate|collaborate|assist|join|ensure)$/.test(lead) && byJob(role, 0) || (/ (?:\w+ )*\w{2,}[^s\W]s\b/i.test(t.replace(/\b(this|always|across|business|process|access)\b/gi, '')) ? 'about [number] a [week or month]' : '')); if (!ONCE.test(t) && !options.some(x => /^Strongest/.test(x.why) && !options.some(y => y.why === 'x'))) add(daily.test(t) ? t.replace(daily, '') + ', about [number] a day' : q && !(often && / a (day|\[)/.test(q)) && !(once && /per shift| a day/.test(q)) ? `${t}, ${q}` : often ? `${t} for [number] people` : '', 'Shows how much'); }
      if (!options.some(x => /^Strongest/.test(x.why)) && !/\b(by|with|saving|cutting|raising|reducing|improving|halving|doubling|shortening|lowering|resulting|leading to|so that|which)\b/i.test(t) && !((GOOD.test(lead) || /^(generate|win|reach|sell|earn|exceed|achieve)$/.test(lead)) && /\d/.test(t)) && !ONCE.test(t)) add(`${t}, ${pick(RESULT, t, t.split(' ').length < 6 && byJob(role, 1) || 'which led to [result]')}`, 'Shows the result');
      else if (GOOD.test(lead) && !/\b(by|with|through|thanks to)\b/i.test(t.replace(/\bby (?:about |over |around |more than |almost |nearly )?[\d€$£[]/gi, ''))) add(`${t} by [what you did]`, 'Shows how');
      const again = used.filter(x => x === lead).length > 1; if (again) note(`Several points start with "${cap(now ? lead : past(lead))}"`);
      const is = (t.match(/^[a-z]+/i) || [''])[0].toLowerCase() === lead && past(lead) !== lead;
      for (const o of [...(SAME[lead] || []), ...(FITS[lead] || []).filter(x => x[0].test(t)).map(x => x[1])].filter(x => !used.includes(x) && !new RegExp(`\\b(${x}|${past(x)})\\b`, 'i').test(t)).slice(0, again ? 2 : 1)) { const [h, ...r] = o.split(' '); add(cap([is ? h : past(h), ...r].join(' ')) + t.replace(/^[a-z]+/i, ''), again ? 'Different verb' : 'Another verb'); }
    }
    for (const x of Rewrite.ideas(t, role, [...have, src], 2, now)) add(x, 'Idea from the job library, only if true', { idea: true });
    if (!options.some(o => !o.idea) && verb && !soft) notes.unshift('This one is already strong');
    return { src, notes, options, theme, pro: good, weak: isWeakNow || soft, strength: Rewrite.strength(src.replace(/\*\*/g, '')) };
  }
  const ONCE = /^(promoted|named|learned|learnt|won .*(award|prize|month|year)|completed (an? )?(apprenticeship|training|course|internship)|attended|joined|passed|graduated|chosen|selected)\b/i;
  const GOOD = /^(cut|reduce|raise|increase|improve|save|halve|double|triple|shorten|lower|grow|speed|boost)$/;
  const leads = l => l.map(t => V.get(body(tidy(t)).match(/^[a-z]+/i)?.[0].toLowerCase())).filter(Boolean);
  const tidy = (t, o) => { const p = point(t, o); return p.options.find(x => x.why === 'Tidied')?.text || p.src; };
  const body = t => Meaning.split(t).text.replace(/\*\*/g, '');
  // Every point of a resume at once. Points that are already good stay as they are.
  function whole(d, { heads = false } = {}) {
    const out = [];
    for (const s of d.sections) if (['work', 'projects', 'volunteer'].includes(s.kind) && !s.hidden) for (const it of s.items) {
      const l = Resume.lines(it.text), now = !it.to.trim() || /present|now|today|current/i.test(it.to);
      l.forEach((t, n) => {
        const p = point(t, { now, role: it.role, heads: heads && l.length > 1 }); if (p.german || !p.strength) return; const text = body(t), rough = p.weak || !startsWithVerb(text) || p.notes.some(x => /corrected|Stiff|Filler|Plainer|directly/.test(x)) || p.strength.n < 4 && !p.lead;
        const best = p.options.find(x => /^Professional/.test(x.why)) && rough ? p.options.find(x => /^Professional/.test(x.why)) : p.options.find(x => x.why === 'Tidied'), after = best?.text || (heads && l.length > 1 && !p.lead && p.theme ? `**${p.theme}:** ${t}` : '');
        if (after && after !== t) out.push({ it: it.id, n, before: t, after, why: heads && !p.lead && Resume.bare(after).endsWith(Resume.bare(t)) ? 'Bold heading' : best?.why === 'Tidied' ? 'Clearer' : 'Professional' });
      });
    }
    return out;
  }

  // ---------- profile from the resume's own facts ----------
  const MON = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
  const when = (s, end) => { s = s.trim().toLowerCase(); const d = new Date(); if (end && (!s || /present|now|today|current/.test(s))) return d.getFullYear() * 12 + d.getMonth(); const y = s.match(/(19|20)\d\d/); if (!y) return null; const m = MON.findIndex(x => s.includes(x)), n = s.match(/^(\d{1,2})[./]/); return +y[0] * 12 + (m >= 0 ? m : n ? Math.min(11, n[1] - 1) : end ? 0 : 0); };
  function years(jobs) {                                   // overlapping jobs count once
    const r = jobs.map(j => [when(j.from), when(j.to, true)]).filter(([a, b]) => a !== null && b !== null && b >= a).sort((a, b) => a[0] - b[0]); let sum = 0, end = -1;
    for (const [a, b] of r) { sum += Math.max(0, b - Math.max(a, end)); end = Math.max(end, b); }
    return Math.floor(sum / 12);
  }
  // Clashes and gaps a recruiter would ask about. Only dates with a month count, a year alone says too little.
  function timeline(d) {
    const exact = x => !x.trim() || /present|now|today|current/i.test(x) || /[a-z]{3}|^\d{1,2}[./]/i.test(x.trim()) && /\d{4}/.test(x), land = i => (i.place || '').split(',').at(-1).trim().toLowerCase(), EASY = /part[- ]time|student|intern|trainee|remote|freelance|self[- ]employed|volunt|alongside|seasonal|mini|weekend|evening|board/i;
    const l = d.sections.filter(s => !s.hidden && ['work', 'edu', 'volunteer', 'projects'].includes(s.kind)).flatMap(s => s.items.filter(i => i.from.trim() && exact(i.from) && exact(i.to)).map(i => ({ i, kind: s.kind, a: when(i.from), b: when(i.to, true), t: i.role.trim() || i.org.trim() }))).filter(x => x.a !== null && x.b !== null && x.b >= x.a && x.t).sort((x, y) => x.a - y.a); let clash = '', hole = null, end = l[0]?.b;
    const w = l.filter(x => ['work', 'edu'].includes(x.kind)); for (let m = 0; m < w.length && !clash; m++) for (let n = m + 1; n < w.length; n++) { const x = w[m], y = w[n], both = Math.min(x.b, y.b) - y.a, far = land(x.i) && land(y.i) && land(x.i) !== land(y.i); if (both > 2 && !EASY.test([x.i.role, x.i.org, x.i.place, y.i.role, y.i.org, y.i.place].join(' ')) && (x.kind === 'work' && y.kind === 'work' || x.kind !== y.kind && far)) { clash = `"${x.t}" and "${y.t}"`; break; } }
    for (const x of l.slice(1)) { if (x.a - end > 4 && !hole) hole = { n: x.a - end - 1, t: x.t }; end = Math.max(end, x.b); }
    return { clash, hole };
  }
  const list = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l[0] || '';
  // Lower case inside a sentence, except for names of languages and programs
  const PROPER = /^(German|English|French|Spanish|Italian|Polish|Turkish|Arabic|Russian|Dutch|Portuguese|Chinese|European|Excel|Word|Outlook|Python|Java|Linux|Windows|Figma|Shopify|Revit|Unity|Swift|Kotlin|Flutter|React|Angular|Vue|Ruby|Cisco|Docker|Kubernetes|Terraform|Git|Adobe|After Effects|Premiere|Procreate|Lightroom|Photoshop|Illustrator|Canva|Google|Microsoft|Oracle|Spark|Airflow|Selenium|Tableau|Power|Active Directory|Salesforce|Jira|Instagram|Facebook|Azure|Scrum|Kanban|Agile|Node|HubSpot)\b/;
  const soft = s => /^[A-Z][a-z]/.test(s) && !/^[A-Z][a-z]+-?[A-Z]/.test(s) && !PROPER.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
  const low = s => /^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
  const CLICHE = /\b(hard[- ]?working|team player|results?[- ](driven|oriented)|highly motivated|self[- ]?(motivated|starter)|dynamic|passionate|go[- ]getter|detail[- ]oriented|proven track record|think outside the box|enthusiastic)\b/gi;
  function profile(d) {
    const jobs = d.sections.filter(s => s.kind === 'work' && !s.hidden).flatMap(s => s.items).filter(i => i.role.trim()), role = d.p.role.trim() || jobs[0]?.role.trim() || '[Job title]', n = years(jobs);
    const skills = Resume.tags(d.sections.find(s => s.kind === 'skills' && !s.hidden)?.text || '').filter(x => !x.includes('[')).map(soft), sk = skills.length ? skills : ['[skill]', '[skill]'];
    const edu = d.sections.find(s => s.kind === 'edu' && !s.hidden)?.items.find(i => i.role.trim())?.role.trim(), langs = d.sections.find(s => s.kind === 'langs' && !s.hidden)?.items.filter(i => i.name.trim() && !/a[12]|basic|beginner/i.test(i.level)).map(i => i.name.trim()) || [];
    const wins = jobs.flatMap(j => { const now = !j.to.trim() || /present|now|current/i.test(j.to); return Resume.lines(j.text).map(body).filter(t => !t.includes('[') && !GERMAN.test(t)).map(t => ({ t: tidy(t, { now: false, role: j.role }), j, now })); }).filter(x => startsWithVerb(x.t)).sort((a, b) => /\d/.test(b.t) - /\d/.test(a.t));
    const exp = n >= 1 ? `with ${n} year${n > 1 ? 's' : ''} of experience` : jobs.length ? 'with first work experience' : 'looking for a first role', win = wins[0], two = wins.find(x => x !== win && x.j !== win?.j) || wins[1], at = x => x.j.org.trim() ? ` at ${x.j.org.trim()}` : '';
    const out = [], add = (why, ...p) => { const t = p.filter(Boolean).join(' '); if (!out.some(o => o.text === t)) out.push({ why, text: t }); };
    if (jobs.length) add('Proof first, then your aim', `${cap(role)} ${exp}${skills.length ? ` in ${list(skills.slice(0, 3))}` : ''}.`, win && `${win.j.org.trim() ? `At ${win.j.org.trim()}, ` : ''}${win.j.org.trim() ? low(win.t) : cap(win.t)}.`, 'Now looking for [the kind of work the ad describes].');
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
  const isWeak = t => { t = body(t).trim(); return WEAK.test(t) || /^(i|we)\s/i.test(t); };
  const startsWithVerb = t => { t = body(t); const w = (t.match(/^[a-z]+/i) || [''])[0].toLowerCase(), v = V.get(w); return !!v && !/ing$/.test(w) && !(w === v && BOTH.test(w) && !AFTER.test(t)); };
  return { point, whole, body, leads, tidy, tense, soft, profile, years, timeline, isWeak, startsWithVerb, V, past, ing, cap, WEAK, SOFT, BOTH, AFTER };
})();

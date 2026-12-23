// Rewrites a work point by fixed rules: verb first, right tense, no filler, a place for a real number.
// It never adds facts: anything unknown becomes a [bracket], numbers are kept, and "helped" is not turned into "led".
const Improve = (() => {
  const IRR = 'build built,buy bought,bring brought,choose chose,cut cut,deal dealt,do did,draw drew,drive drove,feed fed,find found,get got,give gave,grow grew,hold held,keep kept,lead led,leave left,make made,meet met,oversee oversaw,pay paid,put put,rebuild rebuilt,run ran,sell sold,send sent,set set,shoot shot,speak spoke,spend spent,take took,teach taught,tell told,think thought,understand understood,undertake undertook,win won,write wrote'.split(',').map(x => x.split(' '));
  const REG = 'achieve act adapt add adjust administer advise analyse analyze answer apply approve arrange assemble assess assign assist audit automate bake balance book budget calculate care carry check clean close coach code collaborate collect communicate compile complete conduct configure consult contact control cook coordinate count create debug define deliver demonstrate deploy design develop direct discuss dispatch document edit educate enter ensure establish evaluate examine explain file fix follow handle help host identify implement improve increase inform inspect install integrate interview introduce investigate invoice launch learn list load log maintain manage market measure mentor migrate monitor motivate move negotiate observe offer open operate optimise optimize order organise organize pack participate perform pick plan prepare present process produce programme promote provide purchase raise receive reconcile record recruit reduce refactor repair replace reply report research resolve restock review schedule secure serve service solve sort stock streamline supervise supply support teach test track train transport translate treat tutor unload update upgrade use visit wash weigh welcome work accompany administrate align allocate attend award chair compare configure consolidate convert create decorate demonstrate detect diagnose direct distribute draft email encourage enforce engage execute expand explore facilitate finish forecast form format generate grade greet guide illustrate initiate inspire instruct invent label lower mount onboard outline paint photograph present prioritise prioritize program promote protect prune publish recommend redesign refill register reorganise reorganize represent review roast sample save scan screen seat share simplify sketch slice standardise standardize start study summarise summarize survey target tidy transfer troubleshoot validate verify'.split(' ');
  const DOUBLE = /^(plan|ship|stop|set|get|put|run|cut|win|log|debug|chat|program)$/;
  const past = v => IRR.find(x => x[0] === v)?.[1] || (/e$/.test(v) ? v + 'd' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ied' : DOUBLE.test(v) ? v + v.at(-1) + 'ed' : v + 'ed');
  const ing = v => /(ee|ye|oe)$/.test(v) ? v + 'ing' : /e$/.test(v) ? v.slice(0, -1) + 'ing' : DOUBLE.test(v) || v === 'cut' ? v + v.at(-1) + 'ing' : v + 'ing';
  const V = new Map(); for (const v of [...IRR.map(x => x[0]), ...REG]) for (const f of [v, past(v), ing(v), /(s|sh|ch|x|z)$/.test(v) ? v + 'es' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : v + 's']) if (!V.has(f)) V.set(f, v);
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
  const RESULT = [[/event|guest/i, 'with [good result, such as a review score]'], [/sale|sell|revenue|customer|client/i, 'raising [sales or satisfaction] by [number]%'], [/cost|budget|purchase|order|waste/i, 'saving [amount] a [month or year]'], [/time|schedule|plan|route|process|automat|system|file|filing/i, 'saving [number] hours a [week or month]'], [/error|quality|check|inspect|test|repair|stock/i, 'cutting [errors or faults] by [number]%'], [/train|teach|mentor|coach|pupil|student/i, 'so that [what they could do afterwards]']];
  const pick = (l, t, d) => (l.find(x => x[0].test(t)) || [0, d])[1];

  function point(raw, { now = false, role = '' } = {}) {
    const notes = [], src = raw.trim(); let t = src.replace(/\s+/g, ' ');
    if (GERMAN.test(t)) return { src, german: true, notes, options: [] };
    const weak = t.match(WEAK); if (weak) { t = t.slice(weak[0].length); notes.push('Starts with what you did'); }
    else { const u = t.replace(/^(i|we)\s+(have\s+|also\s+|was\s+|were\s+|am\s+)?/i, ''); if (u !== t) { t = u; notes.push('No "I" needed'); } }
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
    if (!has && verb) add(`${t}, ${pick(SCOPE, t, pick(SCOPE, ask, 'about [number] a [week or month]'))}`, 'Shows how much');
    if (verb && !/\b(by|with|saving|cutting|raising|reducing|resulting|leading to|so that|which)\b/i.test(t)) add(`${t}, ${pick(RESULT, t, 'which led to [result]')}`, 'Shows the result');
    if (!options.length && verb && !soft) notes.unshift('This one is already strong');
    return { src, notes, options, weak: !!weak || soft };
  }
  const isWeak = t => WEAK.test(t) || /^(i|we)\s/i.test(t.trim());
  const startsWithVerb = t => { const w = (t.match(/^[a-z]+/i) || [''])[0].toLowerCase(), v = V.get(w); return !!v && !/ing$/.test(w) && !(w === v && BOTH.test(w) && !AFTER.test(t)); };
  return { point, isWeak, startsWithVerb };
})();

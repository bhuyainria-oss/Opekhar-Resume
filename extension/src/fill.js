// Finds the fields of an application form and fills them in. Runs only after a click on the extension.
// It never presses "Submit", never ticks a consent box and never overwrites what is already there.
globalThis.OpekharFill = (() => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), low = s => String(s || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ß/g, 'ss').replace(/\s+/g, ' ').trim();
  const tidy = s => String(s || '').replace(/\((?:required|optional|erforderlich|pflichtfeld)\)/gi, ' ').replace(/[*✱•]/g, ' ').replace(/\s+/g, ' ').trim();
  // Personal matters the law protects, and anything secret: always left to the person
  const PRIVATE = /password|passwort|kennwort|captcha|\bpin\b|\bssn\b|social security|sozialversicherung|steuer-?id|tax id|\biban\b|bank|credit card|kreditkarte|gender|geschlecht|\bsex\b|sexual|pronoun|\brace\b|ethnic|hispanic|latin[oax]|veteran|disab|behinder|schwerbehind|religio|konfession|pregnan|marital|familienstand|birth|geburt|\bage\b|\balter\b|nationalit|citizen|staatsang|criminal|vorstrafe|health|gesundheit|trade union|gewerkschaft/;
  const AGREE = /ich willige|einwillig|einverstanden|consent to|i (?:hereby )?(?:agree|consent|confirm|accept)|privacy (?:policy|notice)|datenschutz|talent.?pool/, CONSENT = /consent|einwillig|einverstand|datenschutz|privacy|terms|agree|zustimm|newsletter|talent pool|marketing|keep me|remember me/;

  // ---------- walking the page, also inside open shadow roots ----------
  function* deep(root) { const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT); let n = w.currentNode; while (n) { if (n.nodeType === 1) { yield n; if (n.shadowRoot) yield* deep(n.shadowRoot); } n = w.nextNode(); } }
  // Some forms contain fields that only robots see, to catch them. They stay empty.
  const boxed = e => { for (let p = e.parentElement, i = 0; p && i < 5; p = p.parentElement, i++) { const b = p.getBoundingClientRect(); if ((b.width <= 1 || b.height <= 1) && getComputedStyle(p).overflow !== 'visible') return true; } return false; };
  const seen = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.right + scrollX > 0 && r.bottom + scrollY > 0 && (e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : getComputedStyle(e).visibility !== 'hidden') && !boxed(e) && !e.closest('[aria-hidden=true],[inert]'); };
  const up = e => e.parentElement || e.getRootNode().host || null, words = e => { if (!e) return ''; const c = e.cloneNode(true); c.querySelectorAll('input,select,textarea,button,script,style,[role=listbox],[role=option],[aria-live]').forEach(x => x.remove()); return tidy(c.textContent); };
  const byId = (e, ids) => (ids || '').split(/\s+/).map(i => i && e.getRootNode().getElementById?.(i)).filter(Boolean).map(words).join(' ');
  function label(e) {
    const own = [...(e.labels || [])].map(words).filter(Boolean).join(' ') || tidy(e.getAttribute('aria-label')) || byId(e, e.getAttribute('aria-labelledby')); if (own && !/^(?:start typing|type here|select|search|choose|suchen|auswahlen|auswählen)\b[ .…]*$/i.test(own)) return own.slice(0, 400);
    for (let p = up(e), n = 0; p && n < 4 && p !== document.body; p = up(p), n++) { if (p.querySelectorAll('input:not([type=hidden]),select,textarea').length > 1) break; const t = words(p); if (t && t.length < 300) return t; }
    return tidy(e.placeholder || e.title || '');
  }
  function around(e) { const l = []; for (let p = up(e), n = 0; p && n < 7 && p !== document.body; p = up(p), n++) { if (p.matches('fieldset,[role=group],[role=radiogroup]')) { const t = tidy(p.querySelector(':scope > legend,:scope > label')?.textContent) || tidy(p.getAttribute('aria-label')) || byId(p, p.getAttribute('aria-labelledby')); if (t && t.length < 300) l.push(t); } const k = p.dataset?.automationId; if (k) l.push(k.replace(/([a-z])([A-Z])/g, '$1 $2')); } return l.join(' | '); }
  const code = e => [e.name, e.id, e.getAttribute('data-automation-id'), e.getAttribute('data-qa'), e.getAttribute('data-ui'), e.getAttribute('data-testid')].filter(Boolean).join(' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_\-.[\]:]+/g, ' ');
  // Is this field part of a job or a school? And the how manyth one?
  const WORK = /\b(work|job|employment|professional|berufs|arbeits)\s*(experience|history|erfahrung)|berufserfahrung|werdegang|previous (job|position|employ)|\bexperience\b|employment/, EDU = /education|ausbildung|studium|bildung|schul|academic/;
  function part(e) {
    for (let p = up(e), n = 0; p && n < 12 && p !== document.body; p = up(p), n++) {
      const own = low([p.id, p.dataset?.automationId, p.dataset?.section, p.getAttribute('name'), p.getAttribute('aria-label'), typeof p.className === 'string' ? p.className : '', p.matches('fieldset') ? p.querySelector('legend')?.textContent : ''].join(' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ')), head = low([...p.children].slice(0, 3).filter(c => /^H[1-6]$|LEGEND/.test(c.tagName) || c.matches('[role=heading],p') && c.textContent.length < 40).map(c => c.textContent).join(' ')), t = own.slice(0, 200) + ' ' + head;
      if (EDU.test(t)) return 'edu'; if (WORK.test(t)) return 'work';
    }
    return '';
  }

  // ---------- which question is it? ----------
  const RULES = [
    ['first', /^(?:legal |preferred )?(?:first|given)(?: name)?s?\b|^vorname|\bfirst ?name\b|given-name|\bfname\b/], ['last', /^(?:legal )?(?:last|family)(?: name)?\b|^nachname|^familienname|\bsurname\b|\blast ?name\b|family-name|\blname\b/],
    ['email', /e-?mail/], ['dial', /country code|landervorwahl|phone.*country|country phone|dial code|vorwahl/], ['phone', /phone|telefon|mobile?\b|handy|\btel\b|rufnummer/],
    ['linkedin', /linked ?in/], ['xing', /\bxing\b/], ['github', /git ?hub|git ?lab/], ['site', /website|webseite|portfolio|homepage|personal (?:page|site)|other (?:link|url)|\burl\b/],
    ['sponsor', /sponsor|visa support|visum.*(?:brauch|benotig)/], ['permit', /authori[sz]ed to work|work authori[sz]ation|right to work|legally (?:allowed|entitled|eligible)|eligible to work|work permit|arbeitserlaubnis|arbeitsgenehmigung|aufenthaltstitel|allowance to work|\bvisa\b|blue ?card/],
    ['relocate', /relocat|umzieh|umzuzieh|umzug|live in.*location of this role/], ['salary', /salary|gehalt|compensation|vergutung|\bpay\b|lohn|gehaltswunsch/], ['notice', /notice period|kundigungsfrist/], ['start', /(?:earliest|possible|available|availability|desired|preferred).{0,20}(?:start|from|date|join)|start date|when (?:can|could|would|will) you.{0,20}(?:start|join|begin)|ab wann|verfugbar|eintritt|fruhest|startdatum|available from|availability/],
    ['street', /street|strasse|address line ?1|\baddress1\b|^address$|anschrift|street-address/], ['zip', /\bzip\b|post(?:al)? ?code|\bplz\b|postleitzahl/], ['country', /^country|which country|in welchem land|\bland\b|country of residence|wohnsitzland/], ['city', /\bcity\b|\bstadt\b|wohnort|\bort\b|^location|current location|where (?:are you|do you) (?:based|live|located)|town|address-level2/],
    ['heard', /how did you (?:hear|find|learn)|wie (?:bist|sind|hast|haben).{0,30}(?:aufmerksam|erfahren|gefunden)|\bsource\b|quelle/], ['salutation', /^anrede|^salutation|^title$|^titel$/],
    ['letter', /cover letter|anschreiben|motivation(?:sschreiben| letter)|message to (?:the )?(?:hiring|recruit|us)|nachricht an|covering letter/], ['org', /current (?:company|employer)|aktuelle[rs]? (?:arbeitgeber|firma)|^org\b/], ['role', /current (?:title|position|role|job)|aktuelle position/],
    ['tongues', /(?:what|which) languages|welche sprachen|languages? (?:spoken|you speak)|^sprachkenntnisse|^languages?$/], ['level', /highest.{0,30}(?:qualification|degree|education)|(?:hochster|hoechster).{0,20}abschluss/], ['skills', /^(?:key |your )?skills\b|kenntnisse|fahigkeiten/], ['about', /about (?:you|yourself|me)|^summary|professional summary|kurzprofil|uber (?:dich|sie|mich)|tell us about yourself/], ['full', /^(?:your |full |complete |legal )*name$|full ?name|vollstandiger name|vor- und (?:nach|zu)name|name und vorname|^name \(|candidate name|applicant name/]
  ];
  const IN = { work: [['now', /current(?:ly)?.{0,20}(?:work|job|employ|position|role)|i work here|aktuell|bis heute|present\b/], ['text', /descri|responsib|duties|beschreib|aufgaben|summary|details/], ['role', /title|position|role|stelle|tatigkeit|beruf/], ['org', /company|employer|organi[sz]ation|firma|arbeitgeber|unternehmen/], ['place', /location|city|\bort\b/], ['from', /from|start|beginn|\bvon\b/], ['to', /\bto\b|end|ende\b|\bbis\b/]],
    edu: [['now', /current(?:ly)?.{0,20}(?:stud|enrol|attend)|bis heute/], ['org', /school|universit|institution|hochschule|college|schule/], ['degree', /degree|abschluss|qualification|level/], ['field', /discipline|field|major|studienfach|fachrichtung|subject|course|studiengang/], ['from', /from|start|beginn|\bvon\b/], ['to', /\bto\b|end|ende\b|\bbis\b|graduat/], ['text', /descri|beschreib|details/]] };
  function ask(e) {
    const lb = low(label(e)), c = low(code(e)), g = low(around(e)), all = [lb, c, g].join(' | '), type = (e.type || '').toLowerCase(), auto = low(e.getAttribute('autocomplete'));
    if (type === 'password' || PRIVATE.test(lb) || PRIVATE.test(c) || lb.length < 40 && PRIVATE.test(g)) return { key: 'private', lb }; const sec = part(e);
    if (sec) { for (const t of [lb, c, g]) for (const [k, re] of IN[sec]) if (re.test(t)) return { key: k, sec, lb, g: g + ' ' + c }; if (/^(?:month|monat|year|jahr|mm|yyyy|jjjj)\b/.test(lb)) return { key: /end|to\b|bis/.test(g + ' ' + c) ? 'to' : 'from', sec, lb, g: g + ' ' + c }; return { key: '', sec, lb }; }
    if (auto) for (const [k, re] of [['first', /given-name/], ['last', /family-name/], ['full', /^name$/], ['email', /email/], ['phone', /^tel/], ['street', /street-address|address-line1/], ['zip', /postal-code/], ['city', /address-level2/], ['country', /^country/]]) if (re.test(auto)) return { key: k, lb, g };
    if (/phone|telefon/.test(g) && /country|land|code|vorwahl/.test(lb)) return { key: 'dial', lb }; if (/^name\b/.test(g) && /^(?:first|last|vor|nach)/.test(lb)) return { key: /^(?:first|vor)/.test(lb) ? 'first' : 'last', lb };
    if (type === 'email') return { key: 'email', lb }; if (type === 'tel') return { key: 'phone', lb };
    if (/\b(?:preferred|nick|middle|former|maiden)\b.*name|rufname|zweiter vorname/.test(lb)) return { key: '', lb };
    if (/refer(?:ence|red|ral)|emergency|notfall|recruiter.?s|manager.?s|friend|empfehl/.test(lb)) return { key: '', lb };
    const long = lb.length > 90; for (const t of [lb, lb.length > 2 ? '' : g, lb.length > 25 ? '' : c]) if (t) for (const [k, re] of RULES) if (re.test(t) && !(long && !['sponsor', 'permit', 'relocate'].includes(k))) return { key: k, lb, all };
    return { key: '', lb };
  }

  // ---------- putting values in, the way typing would ----------
  const setter = e => Object.getOwnPropertyDescriptor(e instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : e instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype, 'value').set, fire = (e, ...t) => t.forEach(x => e.dispatchEvent(x === 'input' ? new InputEvent('input', { bubbles: true, composed: true, inputType: 'insertText' }) : new Event(x, { bubbles: true, composed: true })));
  const mark = e => { (e.closest('[class*=select__control],[class*=-control]') || e).setAttribute('data-opekhar', 'filled'); };
  function type(e, v) { if (e.maxLength > 0) v = v.slice(0, e.maxLength); e.focus({ preventScroll: true }); setter(e).call(e, v); fire(e, 'input', 'change'); e.blur(); return e.value !== ''; }
  const DEG = [[/\bph\.?d\b|\bdoctor|doktor|promotion/, /ph\.?d|doctor|doktor|promotion/], [/\bmaster|\bm\.? ?(?:a|sc|eng|b\.?a)\b|\bmba\b|magister|diplom\b/, /master|diplom|\bmba\b|graduate degree/], [/\bbachelor|\bb\.? ?(?:a|sc|eng|b\.? ?a)\b|\bbba\b/, /bachelor|undergrad/], [/abitur|high school|secondary|fachhochschulreife|\bhsc\b|a-levels?/, /high school|abitur|secondary|hochschulreife/], [/apprentice|vocational|training|lehre|berufsausbildung/, /vocational|ausbildung|apprentice|associate/]];
  function choose(l, want) {                                  // the option that means the same, or none
    const W = want.filter(Boolean).map(low), O = l.map(t => low(t)); for (const w of W) { const i = O.findIndex(o => o === w); if (i >= 0) return i; }
    for (const w of W) { if (/^(?:yes|no)$/.test(w)) { const i = O.findIndex(o => (w === 'yes' ? /^(?:yes|ja)\b/ : /^(?:no|nein)\b/).test(o)); if (i >= 0) return i; continue; } if (w.length < 3) continue; let i = O.findIndex(o => o.startsWith(w) || o.length > 3 && w.startsWith(o)); if (i < 0) i = O.findIndex(o => o.length > 3 && new RegExp(`(?:^|\\W)${w.replace(/[^\w ]/g, '\\$&')}(?:\\W|$)`).test(o)); if (i >= 0) return i; } return -1;
  }
  const PH = /^(?:-+|select|choose|please|bitte|auswahl|wahle|none selected)/i;
  function pickSelect(e, want, re) { const o = [...e.options], names = o.map(x => x.text); let i = re ? names.findIndex(t => re.test(low(t))) : choose(names.map(t => PH.test(t.trim()) ? '' : t), want); if (i < 0 && !re) i = choose(o.map(x => x.value), want.filter(w => w && w.length > 1)); if (i < 0 || !o[i].value && !o[i].text) return false; setter(e).call(e, o[i].value); fire(e, 'input', 'change'); e.blur(); return true; }
  const press = e => { for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) e.dispatchEvent(new (t.startsWith('p') ? PointerEvent : MouseEvent)(t, { bubbles: true, cancelable: true, composed: true, view: window, button: 0 })); };
  const optionsOf = e => { const id = e.getAttribute('aria-controls') || e.getAttribute('aria-owns'), box = id && e.getRootNode().getElementById?.(id), l = [...(box || document).querySelectorAll('[role=option]')].filter(seen); return l.filter(o => !/^(?:no options|loading|keine)/i.test(o.textContent.trim())); };
  async function pickCombo(e, want, re, search = want[0]) { // drop-downs that sites draw themselves (react-select, Workday, Radix ...)
    const input = e.tagName === 'INPUT', find = () => { const l = optionsOf(e), i = re ? l.findIndex(o => re.test(low(o.textContent))) : choose(l.map(o => o.textContent), want); return l[i]; };
    e.focus({ preventScroll: true }); press(input ? e.closest('[class*=control]') || e : e); await wait(120); let o = find();
    if (!o && input && search) { setter(e).call(e, search); fire(e, 'input'); for (let n = 0; n < 12 && !o; n++) { await wait(150); o = find(); } }
    if (o) { o.scrollIntoView?.({ block: 'nearest' }); press(o); await wait(90); return true; }
    if (input && e.value) { setter(e).call(e, ''); fire(e, 'input'); } e.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true })); e.blur(); return false;
  }
  const combo = e => e.getAttribute('role') === 'combobox' && e.tagName !== 'SELECT' || e.tagName === 'BUTTON' && e.getAttribute('aria-haspopup') === 'listbox';
  const shown = e => { const box = e.closest('[class*=control]') || up(e); return e.tagName === 'BUTTON' ? low(e.textContent) : low([...(box?.querySelectorAll('[class*=singleValue],[class*=single-value],[class*=multiValue]') || [])].map(x => x.textContent).join(' ')) || (e.value || '').trim(); };
  const MONTHS = [['january', 'jan', 'januar'], ['february', 'feb', 'februar'], ['march', 'mar', 'marz'], ['april', 'apr'], ['may', 'mai'], ['june', 'jun', 'juni'], ['july', 'jul', 'juli'], ['august', 'aug'], ['september', 'sep'], ['october', 'oct', 'oktober'], ['november', 'nov'], ['december', 'dec', 'dezember']];
  function dated(e, q, d) {                                   // a month and a year, in the shape this field wants
    const hint = low([e.placeholder, q.lb, e.getAttribute('aria-label')].join(' ')), g = low(q.g || ''), two = String(d.m || 1).padStart(2, '0'); const own = low([e.id, e.name, e.dataset?.automationId, e.getAttribute('aria-label'), label(e)].join(' '));
    if (e.type === 'date') return `${d.y}-${two}-01`; if (e.type === 'month') return `${d.y}-${two}`;
    if (/month|monat/.test(own) && !/year|jahr/.test(own)) return d.m ? { list: [...MONTHS[d.m - 1], two, String(d.m)], v: two } : null; if (/year|jahr|yyyy|jjjj/.test(own) && !/mm|month|monat/.test(own)) return { list: [String(d.y)], v: String(d.y) };
    if (/mm\s*\/\s*dd/.test(hint)) return `${two}/01/${d.y}`; if (/(?:dd|tt)\s*\.\s*mm/.test(hint)) return `01.${two}.${d.y}`; if (/(?:dd|tt)\s*\/\s*mm/.test(hint)) return `01/${two}/${d.y}`; if (/yyyy-mm-dd/.test(hint)) return `${d.y}-${two}-01`; if (/yyyy-mm/.test(hint)) return `${d.y}-${two}`; if (/mm\s*\.\s*(?:yyyy|jjjj)/.test(hint)) return `${two}.${d.y}`;
    return d.m ? `${two}/${d.y}` : String(d.y);
  }

  // ---------- the run ----------
  async function run({ r, a = {}, files = {}, learned = [] }) {
    if (!document.getElementById('opekhar-mark')) { const s = document.createElement('style'); s.id = 'opekhar-mark'; s.textContent = '[data-opekhar=filled]{outline:3px solid #ffc42e!important;outline-offset:1px!important}'; document.head?.append(s); }
    const done = [], left = [], touched = new Set(), y = scrollY, spot = {}, P = r.p, name = (q, e) => (tidy(label(e)) || q.lb || 'Field').slice(0, 90);
    const DIAL = { 49: 'Germany', 43: 'Austria', 41: 'Switzerland', 44: 'United Kingdom', 1: 'United States', 33: 'France', 31: 'Netherlands', 34: 'Spain', 39: 'Italy', 48: 'Poland', 880: 'Bangladesh', 91: 'India', 90: 'Turkey', 32: 'Belgium', 45: 'Denmark', 46: 'Sweden', 351: 'Portugal', 30: 'Greece', 380: 'Ukraine', 40: 'Romania', 420: 'Czech', 92: 'Pakistan', 353: 'Ireland', 358: 'Finland', 47: 'Norway', 36: 'Hungary', 385: 'Croatia' }, num = P.phone.replace(/^00/, '+'), dc = num[0] === '+' ? Object.keys(DIAL).sort((x, z) => z.length - x.length).find(k => num.replace(/\D/g, '').startsWith(k)) : '';
    const country = a.country || P.country, LANDS = { deutschland: 'Germany', germany: 'Deutschland', osterreich: 'Austria', austria: 'Österreich', schweiz: 'Switzerland', switzerland: 'Schweiz' }, lands = [country, LANDS[low(country)], P.code].filter(Boolean);
    const V = { first: P.first, last: P.last, full: P.full, email: P.email, phone: P.phone, linkedin: P.linkedin, xing: P.xing, github: P.github, site: P.site, city: P.city, street: a.street, zip: a.zip, country, salary: a.salary, notice: a.notice, start: a.start, heard: a.heard, salutation: a.salutation, letter: r.letterBody, org: r.work[0]?.org, role: r.work[0]?.role || r.role, skills: r.skills.join(', '), about: r.about, level: r.edu[0]?.role, tongues: r.langs.map(l => l.level ? `${l.name} (${l.level})` : l.name).join(', ') };
    const YN = { permit: a.permit, sponsor: a.sponsor, relocate: a.relocate };
    const known = lb => { const w = new Set(low(lb).split(/\W+/).filter(x => x.length > 2)); if (!w.size) return null; let best = null, top = .79; for (const l of learned) { const z = new Set(low(l.q).split(/\W+/).filter(x => x.length > 2)), s = [...w].filter(x => z.has(x)).length / new Set([...w, ...z]).size; if (s > top) { top = s; best = l; } } return best; };
    const lang = q => { const m = r.langs.filter(l => new RegExp(`\\b(?:${low(l.name)}${{ german: '|deutsch\\w*', english: '|englisch\\w*', french: '|franzosisch\\w*' }[low(l.name)] || ''})\\b`).test(q)); return m.length === 1 && /level|niveau|proficien|sprach|language|how well|kenntnis|speak|fluen/.test(q) ? m[0] : null; };
    const LEVEL = [[/native|mother|mutter/, 'native|mother|mutter|c2'], [/c2/, 'c2|native|mutter'], [/c1|fluent|fliess/, 'c1|fluent|fliess|advanced|proficient|verhandlung'], [/b2/, 'b2|upper|advanced|good|gut'], [/b1/, 'b1|intermediate|gut|good'], [/a[12]|basic|grund/, 'a2|a1|basic|beginner|grund|elementary']];

    async function one(e) {
      if (e.disabled || e.readOnly && !combo(e)) return; const q = ask(e), isSel = e.tagName === 'SELECT', isCom = combo(e); if (['checkbox', 'radio', 'file', 'hidden', 'submit', 'button', 'image', 'range', 'color', 'search'].includes(e.type) && !(e.type === 'button' && isCom)) return; if (!seen(e) && !isCom) return;
      // Which job or school: the next one begins where a question comes up for the second time
      let n = 0; if (q.sec && q.key) { const own = low(code(e) + ' ' + label(e)), slot = q.key + (['from', 'to'].includes(q.key) ? /year|jahr|yyyy/.test(own) && !/month|monat|mm/.test(own) ? 'y' : 'm' : ''), c = spot[q.sec] ||= { n: 0, had: new Set() }; if (c.had.has(slot)) { c.n++; c.had.clear(); } c.had.add(slot); n = c.n; }
      if (touched.has(e)) return; touched.add(e); if (AGREE.test(q.lb)) { left.push(e); return; } let v = '', want = null, re = null, search;
      if (q.sec) {
        if (q.key === 'now') return; const x = r[q.sec][n]; if (!x || !q.key) { if (x) left.push(e); return; }
        if (q.key === 'from' || q.key === 'to') { if (!x[q.key]) return; const d = dated(e, q, x[q.key]); if (!d) return; if (typeof d === 'object') { want = d.list; v = d.v; } else v = d; }
        else if (q.key === 'degree' || q.key === 'field') { const m = DEG.find(z => z[0].test(low(x.role))); if (q.key === 'degree' && (isSel || isCom)) { if (!m) { left.push(e); return; } re = m[1]; search = ['PhD', 'Master', 'Bachelor', 'High School', 'Ausbildung'][DEG.indexOf(m)]; want = [search]; v = search; } else v = q.key === 'field' ? x.role.replace(/^.*?\b(?:in|of|Arts|Science|B\.?A\.?|M\.?A\.?|B\.?Sc\.?|M\.?Sc\.?|B\.?B\.?A\.?|MBA)\b[.:,]?\s*(?:in |of )?/i, '') || x.role : x.role; }
        else v = x[q.key];
      } else if (q.key === 'private') { if (e.type !== 'password' && !/captcha/.test(q.lb)) left.push(e); return; }
      else if (/(?:device|phone|telefon) ?(?:type|art)\b/.test(q.lb)) { want = ['Mobile', 'Mobil', 'Handy', 'Cell']; v = search = 'Mobile'; }
      else if (q.key === 'dial') { if (!dc) return; const c = low(DIAL[dc]), de = low(LANDS[c] || c); re = new RegExp(`(?:^|\\W)(?:${c}|${de})(?:\\W|$)|\\+${dc}(?!\\d)`); search = DIAL[dc]; v = '+' + dc; }
      else if (YN[q.key] !== undefined && q.key in YN) { v = YN[q.key]; if (!v) { left.push(e); return; } if (!isSel && !isCom) v = v === 'yes' ? 'Yes' : 'No'; }
      else { const L = lang(q.lb); v = L ? L.level : V[q.key] || ''; if (q.key === 'salary' && /hour|stunde/.test(q.lb) && +(String(v).replace(/[.,](?=\d{3}\b)/g, '').match(/\d+/) || [0])[0] > 300) v = ''; if (L && (isSel || isCom)) { const z = LEVEL.find(k => k[0].test(low(L.level))); if (z) re = new RegExp(z[1]); } if (q.key === 'level' && (isSel || isCom)) { const m = DEG.find(z => z[0].test(low(v))); if (m) re = m[1]; } if (q.key === 'country') { want = lands; search = country; } if (q.key === 'street' && isCom) { const all = [a.street, P.city].filter(Boolean).join(', '); want = [a.street, all, P.city].filter(Boolean); search = all; v = v || P.city; } if (q.key === 'tongues' && (isSel || isCom)) v = ''; }
      if (!v && q.key !== 'private') { const k = known(label(e)); if (k) v = k.a; }
      const filled = isCom ? (s => s && !PH.test(s))(shown(e)) : isSel ? e.selectedIndex > 0 && !PH.test(e.options[e.selectedIndex].text.trim()) : (e.value || '').trim() !== ''; if (filled) return; if (!v) { left.push(e); return; }
      let ok = false; if (isSel) ok = pickSelect(e, want || [v], re); else if (isCom) ok = await pickCombo(e, want || [v], re, search || v);
      else { if (e.type === 'number') v = (String(v).replace(/[.,](?=\d{3}\b)/g, '').match(/\d+(?:[.,]\d+)?/) || [''])[0]; if (e.type === 'date' && !/^\d{4}-/.test(v)) { const m = String(v).match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/); v = m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : ''; } if (e.type === 'url' && v && !/^https?:/.test(v)) v = 'https://' + v; if (e.tagName === 'INPUT') v = String(v).replace(/\s*\n\s*/g, ' '); ok = v && type(e, String(v)); }
      if (ok) { mark(e); done.push(name(q, e)); } else left.push(e);
    }
    // Yes and no: round buttons, or two real buttons side by side
    const questionOf = els => { let p = up(els[0]); while (p && !els.every(x => p.contains(x))) p = up(p); for (let n = 0; p && n < 4 && p !== document.body; p = up(p), n++) { const own = p.matches('fieldset,[role=radiogroup],[role=group]') ? tidy(p.querySelector('legend')?.textContent) || tidy(p.getAttribute('aria-label')) || byId(p, p.getAttribute('aria-labelledby')) : ''; if (own) return { p, t: own }; const c = p.cloneNode(true); c.querySelectorAll('input,button').forEach(x => (x.closest('label') || x).remove()); c.querySelectorAll('label').forEach(x => { if (els.some(z => z.id && x.htmlFor === z.id)) x.remove(); }); const t = tidy(c.textContent); if (t.length > 3 && t.length < 400) return { p, t }; } return null; };
    function answer(t) { const l = low(t); if (PRIVATE.test(l) || CONSENT.test(l)) return ''; const k = RULES.slice(9, 12).find(z => z[1].test(l)); return k ? YN[k[0]] || '' : known(t)?.a || ''; }
    function choices(all) {
      const groups = new Map(); for (const e of all) if (e.type === 'radio' && e.name && !e.disabled) groups.set(e.name, [...(groups.get(e.name) || []), e]);
      for (const l of groups.values()) { if (l.some(e => e.checked) || touched.has(l[0])) continue; l.forEach(e => touched.add(e)); const q = questionOf(l); if (!q) continue; const v = answer(q.t), i = v ? choose(l.map(e => label(e) || e.value), [v]) : -1; if (i >= 0) { l[i].click(); if (l[i].checked) { mark(l[i]); done.push(q.t.slice(0, 90)); continue; } } left.push(l[0]); }
      for (const b of all) { if (b.tagName !== 'BUTTON' || touched.has(b) || !/^(?:yes|ja)$/i.test(b.textContent.trim())) continue; const no = [...(up(b)?.querySelectorAll('button') || [])].find(x => /^(?:no|nein)$/i.test(x.textContent.trim())); touched.add(b); if (!no || b.getAttribute('aria-pressed') === 'true' || no.getAttribute('aria-pressed') === 'true') continue; const q = questionOf([b, no]); if (!q) continue; const v = low(answer(q.t)); if (/^yes|^ja/.test(v)) b.click(); else if (/^no|^nein/.test(v)) no.click(); else { left.push(b); continue; } mark(v[0] === 'y' || v[0] === 'j' ? b : no); done.push(q.t.slice(0, 90)); }
    }
    function current(all) { let n = 0; for (const e of all) if (e.type === 'checkbox' && !touched.has(e) && part(e) === 'work' && IN.work[0][1].test(low(label(e)))) { touched.add(e); const x = r.work[n++]; if (x?.now && !e.checked) { e.click(); mark(e); done.push(name({}, e)); } } }
    // "Which languages do you speak fluently?" as a list of boxes
    function tongues(all) {
      const boxes = all.filter(e => e.type === 'checkbox' && !e.disabled && !touched.has(e)), by = new Map(); for (const e of boxes) { const g = e.closest('fieldset,[role=group]'); if (g) by.set(g, [...(by.get(g) || []), e]); }
      for (const [g, l] of by) { const q = low(tidy(g.querySelector(':scope > legend,:scope > label')?.textContent) || tidy(g.getAttribute('aria-label')) || byId(g, g.getAttribute('aria-labelledby')) || tidy(g.firstElementChild?.textContent)); if (l.length < 2 || !/language|sprache/.test(q)) continue; const strict = /fluen|fliess|native|business/.test(q); let n = 0;
        for (const e of l) { touched.add(e); const o = low(label(e)), m = r.langs.find(x => { const y = low(x.name); return o === y || { german: 'deutsch', english: 'englisch', french: 'franzosisch', spanish: 'spanisch', italian: 'italienisch', arabic: 'arabisch', deutsch: 'german', englisch: 'english' }[y] === o; }); if (m && (!strict || /native|mother|mutter|c1|c2|fluent|fliess/.test(low(m.level))) && !e.checked) { e.click(); mark(e); n++; } } if (n) done.push(q.slice(0, 90)); else if (!l.some(e => e.checked)) left.push(l[0]); }
    }
    function attach(all) {
      const l = all.filter(e => e.type === 'file' && !e.disabled && !touched.has(e)), text = e => { let t = [label(e), code(e), around(e)].join(' '); for (let p = up(e), n = 0; p && n < 5 && t.length < 260; p = up(p), n++) { if (p.querySelectorAll('input[type=file]').length > 1) break; t += ' ' + words(p).slice(0, 200); } return low(t); };
      for (const e of l) {
        touched.add(e); if (e.files.length) continue; const t = text(e); if (l.length > 1 && /autofill|auto-fill|automatisch ausf|prefill|parse/.test(t)) continue; const kind = /cover|anschreiben|motivation/.test(t) && !/lebenslauf|resume|\bcv\b/.test(t) ? 'letter' : /resume|\bcv\b|lebenslauf|curriculum/.test(t) ? 'resume' : l.length === 1 && !/photo|foto|picture|bild|image|zeugnis|certificate/.test(t) ? 'resume' : ''; const f = kind && files[kind]; if (!f) { if (kind) left.push(e); continue; }
        if (e.accept && !/pdf|\*/i.test(e.accept)) { left.push(e); continue; } const b = Uint8Array.from(atob(f.data), c => c.charCodeAt(0)), dt = new DataTransfer(); dt.items.add(new File([b], f.name, { type: 'application/pdf' })); e.files = dt.files; fire(e, 'input', 'change'); done.push(kind === 'letter' ? 'Cover letter (PDF attached)' : 'Resume (PDF attached)');
        if (kind === 'resume') files = { ...files, resume: null };                     // once is enough
      }
    }
    for (let pass = 0; pass < 2; pass++) {
      const all = [...deep(document.body)].filter(e => /^(?:INPUT|SELECT|TEXTAREA|BUTTON)$/.test(e.tagName) || e.getAttribute('role') === 'combobox'); if (!pass) attach(all), await wait(all.some(e => e.type === 'file') ? 700 : 0);
      current(all); tongues(all); choices(all); for (const e of all) if (e.isConnected && (e.tagName !== 'BUTTON' || combo(e))) { try { await one(e); } catch (x) { console.debug('Opekhar', x.message); } }
      await wait(350); for (const k of Object.keys(spot)) delete spot[k];
    }
    scrollTo({ top: y, behavior: 'instant' });
    const need = [...new Set(left)].filter(e => e.isConnected && (seen(e) || e.type === 'file' || e.type === 'radio' && e.parentElement && seen(e.parentElement)) && !(e.value && e.type !== 'radio' && e.tagName !== 'BUTTON')).map(e => { const q = e.type === 'radio' || e.tagName === 'BUTTON' && !combo(e) ? questionOf(e.type === 'radio' && e.name ? [...e.getRootNode().querySelectorAll('input[type=radio]')].filter(x => x.name === e.name && x.form === e.form) : [e])?.t || label(e) : label(e); return { t: tidy(q).slice(0, 110) || 'A field without a name', must: e.required || e.getAttribute('aria-required') === 'true' || /\*/.test([...(e.labels || [])].map(l => l.textContent).join('')) }; }).filter(x => x.t && !CONSENT.test(low(x.t)));
    const frames = [...document.querySelectorAll('iframe')].filter(f => { const b = f.getBoundingClientRect(); return b.width > 260 && b.height > 220 && /^https:/.test(f.src) && new URL(f.src).origin !== location.origin && !/youtube|vimeo|maps|recaptcha|hcaptcha|consent|analytics/i.test(f.src); }).map(f => new URL(f.src).origin);
    if (done.length) globalThis.OpekharFilled = globalThis.OpekharNew = true; return { top: top === self, job: jobOf(), done, need: need.filter((x, i) => need.findIndex(z => z.t === x.t) === i), frames: [...new Set(frames)], title: document.title, host: location.host };
  }

  // Which job is this? From the data many sites give to search engines, or from the heading and the title.
  function jobOf() {
    const clip = s => tidy(s).slice(0, 200), low2 = s => clip(s).toLowerCase(); let role = '', org = '';
    for (const s of document.querySelectorAll('script[type="application/ld+json"]')) { try { const o = JSON.parse(s.textContent), l = [o, ...(Array.isArray(o) ? o : []), ...(o['@graph'] || [])], j = l.find(x => x && [].concat(x['@type']).includes('JobPosting')); if (j) { role = clip(j.title); org = clip(j.hiringOrganization?.name || (typeof j.hiringOrganization === 'string' ? j.hiringOrganization : '')); break; } } catch { /* not for us */ } }
    let t = clip(document.title); const m = t.match(/^(?:job )?application for (.+) at (.+)$/i) || t.match(/^bewerbung als (.+) bei (.+)$/i) || t.match(/^(.+?) @ (.+)$/); if (m) { role ||= m[1]; org ||= m[2]; }
    const h = [...document.querySelectorAll('h1,h2')].map(x => clip(x.textContent)).filter(x => x.length > 3 && x.length < 140 && !/^(?:apply|jetzt bewerben|bewerb|application|your application|deine bewerbung|ihre bewerbung|jobs?|careers?|karriere|open positions|submit|personal|basic info)/i.test(x)); if (!role) role = h.find(x => low2(t).includes(x.toLowerCase())) || h[0] || t.split(/\s+[|–·]\s+|\s+-\s+/)[0] || t;
    if (/^(?:apply|jobs?|careers?|karriere|bewerb\w*|application|online.?bewerbung|job application)?$/i.test(role)) role = clip(decodeURIComponent(location.pathname.split('/').filter(x => /[a-z]{4}/i.test(x) && /[-_]/.test(x) && !/^(?:apply|en-us|de-de)/i.test(x) && !/^[\da-f-]{30,}$/i.test(x)).at(-1) || '').replace(/_[A-Z]*-?\d+(?:-\d+)?$/, '').replace(/^\d+-/, '').replace(/[-_]+/g, ' ')) || t;
    if (!org) { let rest = t; const i = low2(t).indexOf(role.toLowerCase()); if (i >= 0) rest = t.slice(0, i) + ' | ' + t.slice(i + role.length); org = rest.split(/\s*[|–·@]\s*|\s+-\s+/).map(x => clip(x).replace(/^[-–\s]+|[-–\s]+$/g, '').replace(/^(?:jobs?|careers?|karriere|stellen(?:angebote)?|working)\s+(?:at|bei|with|@)\s+/i, '').replace(/\s+(?:careers?|jobs?|karriere|stellenangebote)$/i, '')).filter(x => x.length > 1 && !/^(?:apply|jobs?|careers?|karriere|bewerb\w*|application|job application|home|stellenangebot\w*|online.?bewerbung)$/i.test(x)).at(-1) || ''; }
    if (!org) { const s = document.querySelector('meta[property="og:site_name"]')?.content || '', p = location.hostname.split('.'), one = /(?:greenhouse\.io|lever\.co|ashbyhq\.com|workable\.com|smartrecruiters\.com|join\.com)$/.test(location.hostname) ? location.pathname.split('/').filter(Boolean)[0] : p[0] === 'www' ? p[1] : p[0]; org = clip(s) || String(one || '').replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()); }
    let url = location.href; try { const u = new URL(url); for (const k of [...u.searchParams.keys()]) if (/^utm_|^gh_src$|^source$|^src$|^ref$|^referrer$|^lever-|token|session|^language$/i.test(k)) u.searchParams.delete(k); u.hash = ''; u.pathname = u.pathname.replace(/\/(?:apply|application|applications\/new|bewerben)\/?$/i, ''); url = u.href; } catch { /* keep as it is */ }
    return { role: clip(role), org: clip(org), url: url.slice(0, 900) };
  }

  // Answers the person typed by hand, to use again next time. Private matters and consent are left out.
  function learn(mine) {
    const out = [], add = (t, v) => { t = tidy(t).slice(0, 300); v = tidy(v).slice(0, 2000); const l = low(t); if (t.length > 3 && v && !PRIVATE.test(l) && !CONSENT.test(l) && !mine.includes(v) && !out.some(x => x.q === t)) out.push({ q: t, a: v }); };
    for (const e of deep(document.body)) { if (e.hasAttribute('data-opekhar') || e.closest('[data-opekhar]')) continue; const c = combo(e); if (!/^(?:INPUT|SELECT|TEXTAREA)$/.test(e.tagName) && !c) continue; if (['hidden', 'password', 'file', 'checkbox', 'submit', 'search'].includes(e.type)) continue;
      if (e.type === 'radio') { if (e.checked) { const l = [...document.getElementsByName(e.name)]; let p = up(e); while (p && !l.every(x => p.contains(x))) p = up(p); const f = e.closest('fieldset,[role=radiogroup],[role=group]'); add(tidy(f?.querySelector('legend')?.textContent) || tidy(f?.getAttribute('aria-label')) || (f && byId(f, f.getAttribute('aria-labelledby'))) || '', label(e) || e.value); } continue; }
      const q = ask(e); if (q.key && !['permit', 'sponsor', 'relocate', 'salary', 'notice', 'start', 'heard'].includes(q.key) || q.sec) continue; if (e.tagName === 'SELECT') { if (e.selectedIndex > 0 && !PH.test(e.options[e.selectedIndex].text)) add(label(e), e.options[e.selectedIndex].text); } else if (c) { const s = e.closest('[class*=control]')?.querySelector('[class*=singleValue],[class*=single-value]')?.textContent || (e.tagName === 'BUTTON' && !PH.test(e.textContent.trim()) ? e.textContent : ''); add(label(e), s); } else if (seen(e)) add(label(e), e.value); }
    return out;
  }
  return { run, learn, jobOf };
})();

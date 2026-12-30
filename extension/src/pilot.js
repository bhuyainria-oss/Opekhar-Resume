// Reads one page of an application for the autopilot: which page is this, what is still missing, which button leads on?
// It presses "Next" and "Apply" on the job ad, and nothing else. Buttons that send, agree, pay, sign in or delete are left to the person.
globalThis.OpekharPilot ||= (() => {
  const T = () => globalThis.OpekharFill.tools, clip = (s, n = 80) => T().tidy(s).slice(0, n);

  // ---------- buttons ----------
  const NEXT = /^(?:(?:save|speichern) ?(?:and|&|und|\+) ?)?(?:next(?: step| page| section)?|continue|proceed|go on|weiter|fortfahren|(?:zum )?nachste[rn]? (?:schritt|seite)|suivant|continuer|etape suivante|siguiente|continuar|volgende|verder|avanti|continua|dalej|nasta|neste|seguinte|review(?: (?:my |your )?application)?|preview(?: application)?|uberprufen|zur (?:ubersicht|zusammenfassung|prufung))(?:(?: to|:| zu| zur| zum| -| with| mit)? .{1,40})?[ >›»→]*$/;
  const LEAVE = /submit|\bsend|absend|abschick|einreich|ubermitt|bewerb|\bapply\b|finish|complete|abschlie|fertig|agree|accept|zustimm|akzept|einverstand|\bpay|kauf|bezahl|delete|losch|remove|cancel|abbrech|withdraw|sign|log ?in|anmeld|registr|account|konto|passwor|linked ?in|google|facebook|apple|indeed|xing|seek|microsoft|github|e-?mail|shopping|reading|weiterlesen|month|monat|year|jahr|\bjobs?\b|stelle|slide|image|bild|article|video|later|spater|without|ohne|search|suche/;
  const SEND = /^(?:submit|send|apply|absenden|senden|abschicken|einreichen|bewerben|finish|envoyer|postuler|enviar|versturen|invia|wyslij|skicka)$|submit (?:my |your |the )?(?:application|form|profile|candidature)|(?:application|bewerbung|formular).{0,14}(?:submit|absenden|senden|abschicken|einreichen|abschlie)|send (?:my |your |the )?application|(?:complete|finish) (?:my |your |the )?application|apply (?:now|for (?:this|the) (?:job|position|role))|(?:jetzt|kostenpflichtig|verbindlich) (?:bewerben|absenden|senden)|continue (?:to|and) submit|(?:save|agree|accept) (?:and|&) (?:submit|send|apply)|submit$/;
  const APPLY = /^(?:apply(?: now| here| online| today| manually| to (?:this |the )?(?:job|position|role)| for (?:this|the) (?:job|position|role|vacancy)(?: now)?)?|(?:start|begin) (?:your |my |the )?application|i(?:'|’)?m interested|(?:jetzt |hier |online |direkt |gleich )*bewerben|(?:jetzt |hier )?online[- ]?bewerb(?:en|ung)(?: starten)?|(?:zur|zum) (?:online-?)?bewerbung(?:sformular)?|bewerbung starten|auf (?:diese )?stelle bewerben|postuler(?: maintenant)?|solliciteer(?: nu| direct)?|inscribirme|candidatar-me|aplikuj)[ >›»→!]*$/;
  // One click there can send at once with a stored profile, so it is never pressed for the person
  const QUICK = /quick|easy|1[- ]?click|one[- ]click|schnell|express|whats ?app|mit (?:linkedin|xing|indeed|google)|with (?:linkedin|xing|indeed|google|seek|facebook)|last application|letzte bewerbung/;
  const BOARD = /(?:^|\.)(?:linkedin|indeed|xing|stepstone|glassdoor|monster|ziprecruiter|seek|reed|totaljobs|jobware|hokify|truffls|instaffo|wellfound|dice|joinhandshake|welcometothejungle|careerbuilder|simplyhired|naukri|bdjobs|jobs)\.(?:[a-z]{2,3}|co\.\w\w|com\.\w\w)$/;
  const name = e => T().tidy((e.tagName === 'INPUT' ? e.value : e.innerText) || e.getAttribute('aria-label') || e.title || ''), low = s => T().low(s);
  const inert = e => !!e.closest('nav,header,[role=navigation],[role=banner],[class*=calendar i],[class*=datepicker i],[class*=date-picker i],[class*=carousel i],[class*=slider i],[class*=swiper i],[class*=pagination i],[id*=cookie i],[class*=cookie i],[id*=onetrust i],[id*=usercentrics i],[id*=consent-b i],[role=listbox],#opekhar-panel');
  const off = e => e.disabled || e.getAttribute('aria-disabled') === 'true' || e.classList.contains('disabled');
  function buttons() {
    const l = []; for (const e of T().deep(document.body)) {
      const b = e.tagName === 'BUTTON' || e.tagName === 'INPUT' && /^(?:submit|button|image)$/.test(e.type) || e.getAttribute('role') === 'button', a = e.tagName === 'A' && e.hasAttribute('href'); if (!b && !a || !T().seen(e) || inert(e)) continue;
      const t = name(e); if (t && t.length < 70) l.push({ e, t, l: low(t), a: a && !b, off: off(e) });
    } return l;
  }
  // Text beside the button that turns "Next" into a promise: "By clicking Continue you agree to ..."
  const BINDS = /(?:by |mit (?:dem |einem )?|durch |wenn du |if you )(?:click|press|select|choos|continu|proceed|klick|druck|anklick|weiter)[^.!?]{0,90}(?:agree|accept|submit|send|consent|acknowledg|certif|confirm|zustimm|einverstand|akzeptier|absend|ubermittel|bestatig|willig)/;

  // ---------- fields ----------
  const fields = () => [...T().deep(document.body)].filter(e => (/^(?:INPUT|SELECT|TEXTAREA)$/.test(e.tagName) && !['hidden', 'submit', 'button', 'image', 'reset', 'search'].includes(e.type) || T().combo(e)) && !e.disabled && !e.closest('[role=search],form[action*=search i],nav,header,footer [class*=newsletter i],#opekhar-panel,[id*=cookie i],[class*=cookie i],[id*=onetrust i]') && (T().seen(e) || e.type === 'file' || /^(?:radio|checkbox)$/.test(e.type) && T().up(e) && T().seen(T().up(e))));
  const starred = t => /[*✱]|\((?:required|erforderlich|pflichtfeld)\)/i.test(t || '');
  const near = e => { let t = [...(e.labels || [])].map(l => l.textContent).join(' ') + ' ' + (e.getAttribute('aria-label') || ''); if (!t.trim()) for (let p = T().up(e), n = 0; p && n < 4 && p !== document.body; p = T().up(p), n++) { if (p.querySelectorAll('input:not([type=hidden]),select,textarea').length > 1) break; if (p.textContent.trim()) { t = p.textContent; break; } } return t.slice(0, 500); };
  const group = e => e.closest('fieldset,[role=radiogroup],[role=group]'), head = g => g ? (g.querySelector('legend')?.textContent || '') + ' ' + (g.getAttribute('aria-label') || '') + ' ' + (g.getAttribute('aria-labelledby') || '').split(/\s+/).map(i => i && document.getElementById(i)?.textContent || '').join(' ') : '';
  const must = e => e.required || e.getAttribute('aria-required') === 'true' || starred(near(e));
  // One entry for the list in the panel. The same numbering as in fill.js, so "show me" and "put it in" work for both.
  function item(e, t, k = 'field') { const L = globalThis.OpekharLeft ||= [], q = clip(t, 400), open = k === 'field' && (e.tagName === 'TEXTAREA' || e.tagName === 'INPUT' && ['text', ''].includes(e.type) && !T().combo(e) && (q.length > 34 || /^(?:why|describe|tell|explain|what (?:makes|interests|motivates|attracts|excites|are your)|how do)\b/i.test(q))); let i = L.indexOf(e); if (i < 0) i = L.push(e) - 1; return { t: q.slice(0, 120) || 'A field without a name', q: open ? q : '', max: e.maxLength > 0 ? e.maxLength : 0, i, k }; }
  function missing(l = core()) {
    const out = [], had = new Set(), PH = T().PH;
    for (const e of l) {
      if (had.has(e)) continue;
      if (e.type === 'radio') { const r = T().radios(e); r.forEach(x => had.add(x)); if (r.some(x => x.checked) || !(r.some(x => x.required || x.getAttribute('aria-required') === 'true') || group(e)?.getAttribute('aria-required') === 'true' || starred(head(group(e))) || starred(T().questionOf(r)?.p?.textContent.slice(0, 300)))) continue; out.push(item(e, T().questionOf(r)?.t || T().label(e))); continue; }
      if (e.type === 'checkbox') { const g = group(e), many = g ? l.filter(x => x.type === 'checkbox' && group(x) === g) : [e]; if (many.length > 1 && !e.required) { many.forEach(x => had.add(x)); if ((starred(head(g)) || g.getAttribute('aria-required') === 'true') && !many.some(x => x.checked)) out.push(item(e, head(g))); else for (const x of many) if (!x.checked && must(x)) out.push(item(x, T().label(x), 'tick')); continue; } if (!e.checked && must(e)) out.push(item(e, T().label(e), 'tick')); continue; }
      if (e.type === 'file') { if (e.required && !e.files.length && !/\.(?:pdf|docx?|odt|rtf)\b/i.test(T().up(e)?.parentElement?.textContent || '')) out.push(item(e, T().label(e) || 'A file', 'file')); continue; }
      const v = T().combo(e) ? T().shown(e) : e.tagName === 'SELECT' ? (e.selectedIndex >= 0 && e.value !== '' && !PH.test(e.options[e.selectedIndex].text.trim()) ? 'x' : '') : e.value.trim(); if (v && !(T().combo(e) && PH.test(v)) || !must(e)) continue;
      if (T().combo(e) && e.parentElement?.closest('[role=combobox]')) continue; out.push(item(e, T().label(e), e.type === 'password' ? 'secret' : 'field'));
    }
    for (const b of T().deep(document.body)) if (b.tagName === 'BUTTON' && /^(?:yes|ja)$/i.test(b.textContent.trim()) && b.hasAttribute('aria-pressed') && T().seen(b)) { const no = [...(T().up(b)?.querySelectorAll('button') || [])].find(x => /^(?:no|nein)$/i.test(x.textContent.trim())); if (!no || b.getAttribute('aria-pressed') === 'true' || no.getAttribute('aria-pressed') === 'true') continue; const q = T().questionOf([b, no]); if (q && starred(q.p.textContent)) out.push(item(b, q.t)); }
    // The "I'm not a robot" box: only the person may tick it
    for (const f of document.querySelectorAll('iframe[src*="recaptcha"][src*="anchor"],iframe[src*="hcaptcha.com"],iframe[src*="challenges.cloudflare.com"]')) { const b = f.getBoundingClientRect(); if (b.width < 200 || b.height < 50 || /size=invisible/.test(f.src)) continue; if ([...document.querySelectorAll('[name=g-recaptcha-response],[name=h-captcha-response],[name=cf-turnstile-response]')].some(x => x.value)) continue; out.push(item(f, 'The "I am not a robot" check', 'robot')); break; }
    return out.filter((x, i) => out.findIndex(y => y.i === x.i) === i);
  }
  const errors = () => [...new Set([...T().deep(document.body)].filter(e => (e.matches('[role=alert],[aria-live=assertive]') || /(?:^|[\s_-])(?:error|invalid-feedback|fehler)/i.test(typeof e.className === 'string' ? e.className : '')) && !e.closest('#opekhar-panel,#opekhar-note') && !e.querySelector('input,select,textarea') && T().seen(e)).map(e => clip(e.innerText, 140)).filter(t => t.length > 3))].slice(0, 5);
  // "Step 2 of 5", or the marked entry in a row of steps
  function step() {
    for (const e of T().deep(document.body)) { if (e.childElementCount > 3 || e.closest?.('#opekhar-panel')) continue; const t = e.textContent; if (!t || t.length > 60) continue; const m = t.match(/(?:step|schritt|page|seite|etape|paso)\s*(\d{1,2})\s*(?:\/|of|von|de|sur)\s*(\d{1,2})/i); if (m && +m[1] <= +m[2] && +m[2] < 20 && T().seen(e)) return { n: +m[1], of: +m[2], t: '' }; }
    const c = [...document.querySelectorAll('[aria-current=step],[aria-current=true]')].find(e => T().seen(e) && e.closest('ol,ul,[role=list],[class*=step i],[class*=progress i]')); if (!c) return null; const li = c.closest('li,[role=listitem]') || c, all = [...(li.parentElement?.children || [])].filter(x => x.tagName === li.tagName); return all.length > 1 && all.length < 20 ? { n: all.indexOf(li) + 1, of: all.length, t: clip(li.innerText.replace(/^\s*\d+\s*/, ''), 40) } : null;
  }
  const sig = (l = core()) => location.href + '#' + JSON.stringify(step()) + l.map(e => (e.id || e.name || '') + e.type + T().label(e).slice(0, 24)).join('|') + '#' + (l.length ? '' : clip(document.body.innerText, 400));

  // A page can hold more than one form, such as a newsletter below. The one with the most fields is the application.
  function core() { const l = fields(), n = new Map(); for (const e of l) if (e.form) n.set(e.form, (n.get(e.form) || 0) + 1); if (n.size < 2) return l; const free = l.filter(e => !e.form).length, top = [...n].sort((a, b) => b[1] - a[1])[0]; return top[1] >= free ? l.filter(e => !e.form || e.form === top[0]) : l; }
  function find() {
    const l = core(), home = l.find(e => e.form)?.form, B = buttons().filter(b => { const f = b.e.form || b.e.closest('form'); return !f || !home || f === home || !fields().some(e => e.form === f); }), last = l.at(-1), after = b => !last || !!(last.compareDocumentPosition(b.e) & 4) || last.contains(b.e) || !!b.e.closest('form')?.contains(last);
    const next = B.filter(b => NEXT.test(b.l) && !LEAVE.test(b.l) && (!b.a || !/^(?:https?:)?\/\//.test(b.e.getAttribute('href')) || b.e.host === location.host) && (after(b) || !l.length)), send = B.filter(b => !b.a && SEND.test(b.l) && (!NEXT.test(b.l) || LEAVE.test(b.l)) && !QUICK.test(b.l) && after(b));
    const apply = B.filter(b => APPLY.test(b.l) && !QUICK.test(b.l) && !b.off); return { B, l, next: next.filter(b => !b.off).at(-1) || null, nextOff: next.some(b => b.off), send: send.at(-1) || null, apply: apply.find(b => /manuel|manual/.test(b.l)) || apply[0] || null };
  }
  function look() {
    if (!globalThis.OpekharFill?.tools || !document.body) return null; const { l, next, nextOff, send, apply } = find(), text = e => low([e.type, e.name, e.id, e.autocomplete, T().label(e)].join(' ')), has = re => l.some(e => re.test(text(e)));
    const file = l.some(e => e.type === 'file'), secret = l.some(e => e.type === 'password'), form = l.length >= 3 && has(/e-?mail/) && (file || has(/first.?name|vorname|given|full.?name|last.?name|nachname|phone|telefon/)) || l.length >= 2 && file && !!(send || next);
    const box = (next?.e || send?.e)?.closest('form,section,main,[role=main],[role=dialog]') || document.body, b = next && BINDS.test(low(box.innerText).slice(-6000));
    const ad = [...document.querySelectorAll('script[type="application/ld+json"]')].some(s => /JobPosting/.test(s.textContent)) || globalThis.OpekharFill.adOf().length > 500 || /\b(?:job|career|karriere|stelle|vacanc|position)/i.test(location.pathname + document.title);
    const frames = [...document.querySelectorAll('iframe')].filter(f => { const r = f.getBoundingClientRect(); return r.width > 260 && r.height > 220 && /^https?:/.test(f.src) && new URL(f.src).origin !== location.origin && !/youtube|vimeo|maps|recaptcha|hcaptcha|cloudflare|consent|analytics|doubleclick/i.test(f.src); }).map(f => new URL(f.src).origin);
    return { top: top === self, sig: sig(l), n: l.length, form, secret: secret && l.length < 8, next: next?.t || '', nextOff: !next && nextOff, send: send?.t || '', binds: !!b, apply: ad && apply && !BOARD.test(location.hostname) ? apply.t : '', board: ad && !!apply && BOARD.test(location.hostname), missing: missing(l), errors: errors(), step: step(), title: clip([...document.querySelectorAll('h1,h2,h3,[role=heading]')].filter(e => T().seen(e) && !e.closest('#opekhar-panel')).map(e => e.innerText).find(t => t.trim().length > 2 && t.length < 60) || '', 50), frames: [...new Set(frames)] };
  }
  function press(kind) {
    const b = find()[kind === 'apply' ? 'apply' : 'next']; if (!b) return null; const { e } = b; e.scrollIntoView({ block: 'center', behavior: 'instant' });
    if (b.a && /^https?:/.test(e.href) && !e.href.startsWith(location.href.split('#')[0] + '#') && !e.getAttribute('onclick')) return { t: b.t, href: e.href };       // a link opens in the same tab, so nothing is blocked as a pop-up
    for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup']) e.dispatchEvent(new (t[0] === 'p' ? PointerEvent : MouseEvent)(t, { bubbles: true, cancelable: true, composed: true, view: window, button: 0 })); e.click(); return { t: b.t };
  }
  // Scrolls to a field and lets it glow for a moment
  function go(e) { if (!e?.isConnected) return false; const box = T().seen(e) ? e : T().up(e) || e; box.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' }); if (T().seen(e)) e.focus?.({ preventScroll: true }); const was = box.style.boxShadow; box.style.boxShadow = '0 0 0 4px #c9301c,0 0 0 10px #c9301c44'; setTimeout(() => { box.style.boxShadow = was; }, 1800); return true; }
  const show = (i, made) => go((made ? globalThis.OpekharMade : globalThis.OpekharLeft)?.[i]), showSend = () => go(find().send?.e);

  // ---------- waiting for the person ----------
  const tell = m => { try { chrome.runtime.sendMessage(m)?.catch?.(() => {}); } catch { /* the extension was updated */ } }; let timer = 0, phase = '', base = '', steady = '', calm = 0, touched = 0, hands = false;
  addEventListener('input', e => { if (e.isTrusted) touched = Date.now(); }, true); addEventListener('change', e => { if (e.isTrusted) touched = Date.now(); }, true);
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, e => { if (!e.isTrusted || e.target?.id === 'opekhar-panel') return; touched = Date.now(); if (!hands && phase) { hands = true; tell({ do: 'pilot-hands' }); } }, true);
  function guard(p) {
    phase = p; clearInterval(timer); if (!['you', 'login', 'lost', 'agree', 'stuck', 'ready'].includes(p)) return; base = steady = sig(); calm = 0; let left = p === 'you' ? missing().length : 0; if (p !== 'you') hands = false;
    timer = setInterval(() => {
      if (!globalThis.OpekharFill?.tools) return; const s = sig(); if (s !== base) { calm = s === steady ? calm + 1 : 0; steady = s; if (calm >= 2 && !(p === 'ready' && !fields().length)) { clearInterval(timer); tell({ do: 'pilot-change' }); } return; }
      if (p === 'you' && Date.now() - touched > 900) { const n = missing().length; if (n && n !== left) { left = n; tell({ do: 'pilot-less' }); } }
      if (p === 'you' && Date.now() - touched > 1300 && touched && !missing().length && !fields().some(e => e === document.activeElement && e.tagName === 'TEXTAREA' && Date.now() - touched < 4000)) { clearInterval(timer); tell({ do: 'pilot-full' }); }
    }, 700);
  }
  return { look, press, guard, show, showSend, missing, find, RE: { NEXT, LEAVE, SEND, APPLY, QUICK, BINDS, BOARD } };
})();

// Turns a resume into the answers an application form asks for. Used by the copy list in the builder and sent to the browser extension.
const Fields = (() => {
  const R = Resume, NAMES = [['jan', 'januar'], ['feb', 'februar'], ['mar', 'mär', 'märz', 'mrz'], ['apr'], ['may', 'mai'], ['jun', 'juni'], ['jul', 'juli'], ['aug'], ['sep', 'sept'], ['oct', 'okt'], ['nov'], ['dec', 'dez']], PARTICLE = /^(?:von|van|de|der|den|del|della|di|da|dos|du|la|le|zu|zur|vom|al|el|bin|ibn|ten|ter)$/i;
  const LAND = { germany: 'DE', deutschland: 'DE', austria: 'AT', österreich: 'AT', switzerland: 'CH', schweiz: 'CH', 'united kingdom': 'GB', uk: 'GB', england: 'GB', 'united states': 'US', usa: 'US', france: 'FR', netherlands: 'NL', spain: 'ES', italy: 'IT', poland: 'PL', bangladesh: 'BD', india: 'IN' };
  // "Mar 2022", "03/2022", "2022-03", "März 2022", "2019"
  function when(t) {
    const s = String(t || '').trim().toLowerCase(), y = +(s.match(/(?:19|20)\d\d/) || [])[0] || 0; if (!y) return null; let m = +(s.match(/^(\d{1,2})[./-](?:19|20)\d\d/) || s.match(/^(?:\d{1,2})[./-](\d{1,2})[./-](?:19|20)\d\d/) || s.match(/(?:19|20)\d\d[./-](\d{1,2})\b/) || [])[1] || 0;
    if (!m) { const w = (s.match(/\p{L}{3,}/u) || [''])[0]; m = NAMES.findIndex(l => l.some(n => w.startsWith(n))) + 1; } return { y, m: m >= 1 && m <= 12 ? m : 0 };
  }
  const open = i => !!(i.from.trim() || i.role.trim()) && (!i.to.trim() || /present|now|today|current|heute|jetzt|aktuell/i.test(i.to));
  function name(full) { const w = full.replace(/^(?:(?:dr|prof|mr|mrs|ms|herr|frau)\.?\s+)+/i, '').trim().split(/\s+/).filter(Boolean); if (w.length < 2) return { first: w[0] || '', last: '' }; let i = w.length - 1; while (i > 1 && PARTICLE.test(w[i - 1])) i--; return { first: w.slice(0, i).join(' '), last: w.slice(i).join(' ') }; }
  const web = u => u.trim() && !/^https?:/i.test(u.trim()) ? 'https://' + u.trim() : u.trim(), say = t => R.lines(t).map(l => R.bare(l)).filter(Boolean);
  function of(d) {
    const p = d.p, links = [p.link1, p.link2].map(x => web(x || '')).filter(Boolean), pick = re => links.find(l => re.test(l)) || '', [city, ...rest] = p.city.split(',').map(x => x.trim()), land = rest.at(-1) || '', show = d.sections.filter(s => !s.hidden), of_ = k => show.filter(s => s.kind === k).flatMap(s => s.items);
    const entry = i => ({ role: i.role.trim(), org: i.org.trim(), place: i.place.trim(), from: when(i.from), to: open(i) ? null : when(i.to), now: open(i), text: say(i.text).map(l => '• ' + l).join('\n') });
    const L = d.letter || {}, letter = (L.body || '').trim() ? R.letterText(d).trim() : '';
    return { v: 1, id: d.id, title: d.title, lang: d.lang, p: { full: p.name.trim(), ...name(p.name), email: p.email.trim(), phone: p.phone.trim(), city: city || '', country: land, code: LAND[land.toLowerCase()] || '', place: p.city.trim(), linkedin: pick(/linkedin\./i), github: pick(/github\.|gitlab\./i), xing: pick(/xing\./i), site: links.find(l => !/linkedin\.|github\.|gitlab\.|xing\./i.test(l)) || '' },
      role: p.role.trim(), about: say(d.summary).join(' '), work: of_('work').filter(i => i.role.trim() || i.org.trim()).map(entry), edu: of_('edu').filter(i => i.role.trim() || i.org.trim()).map(entry), skills: show.filter(s => s.kind === 'skills').flatMap(s => R.tags(R.lines(s.text).map(l => l.replace(/^[^,:|]{2,45}:\s+/, '')).join(', '))), langs: of_('langs').filter(i => i.name.trim()).map(i => ({ name: i.name.trim(), level: i.level.trim() })), letter, letterBody: (L.body || '').trim(), job: { role: d.job?.role || '', org: d.job?.org || '', url: d.job?.url || '' } };
  }
  const span = i => [i.from, i.to].map(x => x ? (x.m ? String(x.m).padStart(2, '0') + '/' : '') + x.y : '').filter(Boolean).join(' – ') + (i.now ? ' – today' : '');
  // Everything to copy, in the order forms usually ask
  function sheet(d) {
    const x = of(d), row = l => l.filter(r => r[1]);
    return [['You', row([['First name', x.p.first], ['Last name', x.p.last], ['Full name', x.p.full], ['Email', x.p.email], ['Phone', x.p.phone], ['City', x.p.city], ['Country', x.p.country], ['LinkedIn', x.p.linkedin], ['XING', x.p.xing], ['GitHub', x.p.github], ['Website', x.p.site]])],
      ...x.work.map(i => [i.org || i.role, row([['Job title', i.role], ['Company', i.org], ['Place', i.place], ['Dates', span(i)], ['What you did', i.text]])]), ...x.edu.map(i => [i.org || i.role, row([['Degree', i.role], ['School', i.org], ['Place', i.place], ['Dates', span(i)], ['Details', i.text]])]),
      ['More', row([['Skills', x.skills.join(', ')], ['Languages', x.langs.map(l => [l.name, l.level].filter(Boolean).join(': ')).join(', ')], ['About you', x.about], ['Cover letter', x.letterBody]])]].filter(g => g[1].length);
  }
  return { of, sheet, when, name };
})();

// ---------- the link to the browser extension: messages inside this page only, nothing goes to a server ----------
const Helper = (() => {
  let on = false, version = '', have = {}, src = null, timer = 0, busy = false, again = false; const post = m => window.postMessage({ opekhar: 'page', ...m }, location.origin), hears = []; let onSent = null, onJob = null;
  const hash = s => { let a = 5381; for (let i = 0; i < s.length; i++) a = (a * 33 ^ s.charCodeAt(i)) >>> 0; return a.toString(36) + s.length.toString(36); };
  const b64 = async b => { const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
  const file = (d, k) => (d.p.name || 'Resume').replace(/[^\p{L}\p{M}\p{N} ._-]/gu, '').trim().replace(/\s+/g, '_') + (k ? '_Cover_letter.pdf' : '_Resume.pdf');
  async function sync() {
    if (!on || !src) return; if (busy) { again = true; return; } busy = true;
    try {
      const l = src().map(d => ({ d, stamp: hash(JSON.stringify(d)) })); post({ type: 'profiles', list: l.map(x => ({ ...Fields.of(x.d), stamp: x.stamp })) });
      for (const { d, stamp } of l.slice(0, 40)) { if (have[d.id] === stamp || !src().includes(d)) continue; try { const resume = { name: file(d), data: await b64(await Pdf.make(d)) }, letter = d.letter?.body?.trim() ? { name: file(d, 1), data: await b64(await Pdf.make(d, 'letter')) } : null; post({ type: 'files', id: d.id, stamp, resume, letter }); have[d.id] = stamp; } catch (e) { console.warn('extension file', e.message); } }
    } finally { busy = false; if (again) { again = false; soon(); } }
  }
  const soon = (ms = 3000) => { clearTimeout(timer); timer = setTimeout(sync, ms); };
  addEventListener('message', e => { if (e.source !== window || e.origin !== location.origin || e.data?.opekhar !== 'extension') return; if (e.data.type === 'sent' && Array.isArray(e.data.list)) onSent?.(e.data.list.slice(0, 200)); if (e.data.type === 'job' && e.data.job) { const j = e.data.job, t = (k, n) => String(j[k] || '').slice(0, n); post({ type: 'job-ok' }); onJob?.({ role: t('role', 200), org: t('org', 200), url: /^https?:\/\//i.test(j.url) ? t('url', 1000) : '', ad: t('ad', 20000) }); } if (e.data.type !== 'hello') return; on = true; version = String(e.data.version || ''); have = e.data.have && typeof e.data.have === 'object' ? e.data.have : {}; hears.forEach(f => f()); soon(300); });
  const old = () => { const n = v => String(v).split('.').reduce((a, x) => a * 1000 + (parseInt(x) || 0), 0); return on && typeof EXTENSION === 'string' && n(version) < n(EXTENSION); };      // an extension installed by hand does not update itself
  return { start(f, sent, job) { src = f; onSent = sent; onJob = job; post({ type: 'ping' }); }, old, thanks: ids => post({ type: 'sent-ok', ids }), soon, on: () => on, version: () => version, hear: f => hears.push(f) };
})();
if (typeof module !== 'undefined') module.exports = { Fields };

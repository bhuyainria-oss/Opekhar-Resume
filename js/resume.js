// Shared resume engine: data model, templates, page splitting. Used by the home page and the editor.
const Resume = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 9);

  // side: which column short sections go to. head: where the name sits.
  const TEMPLATES = [
    { id: 'clear', name: 'Clear', note: 'One quiet column. Safest for screening software.', font: 'Source Sans', color: '#1f5f8b' },
    { id: 'rhine', name: 'Rhine', note: 'Compact and formal, with a bold lead-in on every point.', font: 'Carlito', color: '#141414', plain: true },
    { id: 'awning', name: 'Awning', note: 'A bold colour field with a scalloped edge.', font: 'Figtree', color: '#b3321f' },
    { id: 'ledger', name: 'Ledger', note: 'Dates in the margin, easy to scan.', font: 'Source Serif', color: '#231a35' },
    { id: 'shoreline', name: 'Shoreline', note: 'Soft tinted column on the left.', font: 'Figtree', color: '#0f6e78', side: true },
    { id: 'lantern', name: 'Lantern', note: 'Solid column on the right, large photo.', font: 'Source Sans', color: '#4a2545', side: true },
    { id: 'column', name: 'Column', note: 'Centred and bookish.', font: 'Source Serif', color: '#7a4a12' },
    { id: 'kite', name: 'Kite', note: 'A folded corner of colour, plain below.', font: 'Figtree', color: '#0f6e78' },
    { id: 'poster', name: 'Poster', note: 'A very large name. Good for short resumes.', font: 'Gabarito', color: '#8c1d4f' },
    { id: 'tabs', name: 'Tabs', note: 'Section headings on coloured tabs.', font: 'Source Sans', color: '#34406e' },
    { id: 'fold', name: 'Fold', note: 'Two columns split by a fine line.', font: 'Source Serif', color: '#1f5f8b', side: true },
    { id: 'spine', name: 'Spine', note: 'A band of colour down the edge.', font: 'Figtree', color: '#4a2545' },
    { id: 'card', name: 'Card', note: 'Your name on a soft tinted card.', font: 'Figtree', color: '#0f6e78' },
    { id: 'signal', name: 'Signal', note: 'A thick coloured line, then plain text.', font: 'Gabarito', color: '#b3321f' },
    { id: 'gallery', name: 'Gallery', note: 'Section titles in their own narrow column.', font: 'Source Sans', color: '#231a35' },
    { id: 'harbour', name: 'Harbour', note: 'Solid column on the left, calm on the right.', font: 'Source Serif', color: '#1f5f8b', side: true },
    { id: 'compact', name: 'Compact', note: 'Fits a long career on fewer pages.', font: 'Source Sans', color: '#231a35' },
    { id: 'atelier', name: 'Atelier', note: 'Name on the left, contact on the right.', font: 'Figtree', color: '#231a35' },
    { id: 'marquee', name: 'Marquee', note: 'Solid header above two columns.', font: 'Source Sans', color: '#0f6e78', side: true, top: true },
    { id: 'timeline', name: 'Timeline', note: 'Your jobs along one line.', font: 'Figtree', color: '#b3321f' },
    { id: 'folio', name: 'Folio', note: 'Centred between fine rules, like a title page.', font: 'Source Serif', color: '#231a35' },
    { id: 'satchel', name: 'Satchel', note: 'Contact and skills on a rounded card.', font: 'Figtree', color: '#34406e', side: true },
    { id: 'ribbon', name: 'Ribbon', note: 'Contact details on a coloured ribbon.', font: 'Source Sans', color: '#8c1d4f' },
    { id: 'terrace', name: 'Terrace', note: 'Wide header, narrow column on the left.', font: 'Source Serif', color: '#0f6e78', side: true, top: true },
    { id: 'bars', name: 'Bars', note: 'Section titles on solid bars.', font: 'Source Sans', color: '#1f5f8b' },
    { id: 'monolith', name: 'Monolith', note: 'A dark block for the name, strict and calm.', font: 'Gabarito', color: '#231a35' },
    { id: 'avenue', name: 'Avenue', note: 'Two open columns, no colour fields.', font: 'Figtree', color: '#7a4a12', side: true, top: true },
    { id: 'underscore', name: 'Underscore', note: 'Short thick lines under the titles.', font: 'Figtree', color: '#0f6e78' },
    { id: 'frame', name: 'Frame', note: 'A thin border around every page.', font: 'Source Serif', color: '#7a4a12' },
    { id: 'beacon', name: 'Beacon', note: 'Clean header, solid column on the left.', font: 'Source Sans', color: '#34406e', side: true, top: true },
    { id: 'pillbox', name: 'Pillbox', note: 'Rounded titles, friendly look.', font: 'Gabarito', color: '#8c1d4f' },
    { id: 'starboard', name: 'Starboard', note: 'Name and contact on the right.', font: 'Source Sans', color: '#1f5f8b' },
    { id: 'mist', name: 'Mist', note: 'Titles on pale bands.', font: 'Figtree', color: '#4a2545' },
    { id: 'vellum', name: 'Vellum', note: 'Light serif with plenty of air.', font: 'Source Serif', color: '#8c1d4f' },
    { id: 'mezzanine', name: 'Mezzanine', note: 'Tinted header and column, one soft field.', font: 'Figtree', color: '#b3321f', side: true, top: true }
  ];
  const FONTS = ['Carlito', 'Source Sans', 'Source Serif', 'Figtree', 'Gabarito'];
  const COLORS = ['#231a35', '#1f5f8b', '#0f6e78', '#4a2545', '#b3321f', '#7a4a12', '#8c1d4f', '#34406e'];
  const PAPER = { a4: ['210mm', '297mm'], letter: ['215.9mm', '279.4mm'] };

  // form: entries | tags | levels | text
  const KINDS = {
    work: { form: 'entries', en: 'Experience', de: 'Berufserfahrung', f: ['Job title', 'Employer'] },
    edu: { form: 'entries', en: 'Education', de: 'Ausbildung', f: ['Degree or course', 'School'] },
    skills: { form: 'tags', en: 'Skills', de: 'Kenntnisse', side: true },
    langs: { form: 'levels', en: 'Languages', de: 'Sprachen', side: true },
    projects: { form: 'entries', en: 'Projects', de: 'Projekte', f: ['Project', 'Client or team'] },
    certs: { form: 'entries', en: 'Certificates', de: 'Zertifikate', f: ['Certificate', 'Issued by'] },
    volunteer: { form: 'entries', en: 'Volunteering', de: 'Ehrenamt', f: ['Role', 'Organisation'] },
    interests: { form: 'text', en: 'Interests', de: 'Interessen', side: true },
    refs: { form: 'text', en: 'References', de: 'Referenzen' },
    custom: { form: 'entries', en: 'More', de: 'Weiteres', f: ['Title', 'Subtitle'] }
  };
  const WORDS = { en: { summary: 'Profile', contact: 'Contact' }, de: { summary: 'Profil', contact: 'Kontakt' } };

  const item = (o = {}) => ({ id: uid(), role: '', org: '', place: '', from: '', to: '', text: '', name: '', level: '', ...o });
  const section = (kind, o = {}) => ({ id: uid(), kind, title: '', hidden: false, col: '', items: KINDS[kind].form === 'entries' || KINDS[kind].form === 'levels' ? [item()] : [], text: '', ...o });
  const blank = () => ({
    id: uid(), title: 'My resume', tpl: 'clear', color: '#1f5f8b', font: 'Source Sans', size: 1, lh: 1.42, paper: 'a4', lang: 'en', showPhoto: true, margin: 1, gap: 1, heads: 'auto', dates: 'typed',
    p: { name: '', role: '', email: '', phone: '', city: '', link1: '', link2: '', photo: '' }, summary: '',
    sections: ['work', 'edu', 'skills', 'langs'].map(k => section(k)),
    letter: { to: '', date: '', subject: '', body: '', close: '' }, ad: '', job: { role: '', org: '' }, prep: {}
  });
  const sample = () => ({ ...blank(), title: 'Example resume',
    p: { name: 'Mira Lindqvist', role: 'Operations coordinator', email: 'mira@example.com', phone: '+49 555 0142', city: 'Leipzig, Germany', link1: 'example.com/mira', link2: '', photo: '' },
    summary: 'Operations coordinator with six years in food logistics. I plan delivery routes, train warehouse teams and turn messy spreadsheets into schedules people follow.',
    sections: [
      section('work', { items: [
        item({ role: 'Operations coordinator', org: 'Kornblume Foods', place: 'Leipzig', from: 'Mar 2022', to: 'Present', text: 'Plan 40 daily delivery routes for three depots\nCut late deliveries from 9% to 4% by moving loading to the evening shift\nTrain new dispatch staff and wrote the depot handbook' }),
        item({ role: 'Warehouse team lead', org: 'Nordlicht Lager', place: 'Halle', from: 'Aug 2019', to: 'Feb 2022', text: 'Led a shift team of 12 people\nIntroduced barcode picking, which halved packing mistakes\nHandled stock counts and supplier returns' })] }),
      section('edu', { items: [item({ role: 'BA Logistics management', org: 'Saale College', place: 'Halle', from: '2016', to: '2019', text: 'Final project on cold-chain planning for small bakeries' })] }),
      section('skills', { text: 'Route planning, Excel, SAP, Shift scheduling, Forklift licence, Staff training' }),
      section('langs', { items: [item({ name: 'Swedish', level: 'Native' }), item({ name: 'German', level: 'C1' }), item({ name: 'English', level: 'C1' })] })],
    letter: { to: 'Hiring team\nBirkenhof Bakery Group\nDresden', date: '', subject: 'Application: Logistics planner', body: 'Dear hiring team,\n\nYour bakeries need bread on the shelf by six. For the past three years I have planned early routes for a food supplier, and I would like to do the same for you.\n\nAt Kornblume Foods I plan 40 routes a day. Moving loading to the evening shift cut our late deliveries by more than half. I also train new dispatch staff, so I know how to explain a plan as well as make one.\n\nI would be glad to talk through how your depots work today and where I could help first.', close: 'Kind regards' } });

  // Anything loaded from a file or storage is rebuilt field by field.
  const S = (v, n = 20000) => typeof v === 'string' ? v.slice(0, n) : '';
  const num = (v, a, b, d) => (v = Number(v), v >= a && v <= b ? v : d);
  const fix = (o, base) => Object.fromEntries(Object.keys(base).map(k => [k, S(o?.[k], k === 'photo' ? 2e6 : 20000)]));
  function clean(d) {
    const b = blank();
    if (!d || typeof d !== 'object') return b;
    const o = { ...b, id: /^\w{3,20}$/.test(d.id) ? d.id : b.id, title: S(d.title, 200) || b.title, summary: S(d.summary), ad: S(d.ad),
      tpl: TEMPLATES.some(t => t.id === d.tpl) ? d.tpl : 'clear', color: /^#[0-9a-f]{6}$/i.test(d.color) ? d.color : b.color,
      font: FONTS.includes(d.font) ? d.font : b.font, size: num(d.size, .8, 1.25, 1), lh: num(d.lh, 1.1, 1.8, 1.42),
      paper: PAPER[d.paper] ? d.paper : 'a4', lang: WORDS[d.lang] ? d.lang : 'en', showPhoto: d.showPhoto !== false, margin: num(d.margin, .6, 1.4, 1), gap: num(d.gap, .5, 1.6, 1), heads: ['auto', 'plain', 'line', 'bar', 'caps'].includes(d.heads) ? d.heads : 'auto', dates: ['typed', 'short', 'long', 'number'].includes(d.dates) ? d.dates : 'typed',
      p: fix(d.p, b.p), letter: fix(d.letter, b.letter), job: fix(d.job, b.job),
      prep: Object.fromEntries(Object.entries(d.prep && typeof d.prep === 'object' && !Array.isArray(d.prep) ? d.prep : {}).slice(0, 80).map(([k, v]) => [S(k, 300), S(v, 4000)]).filter(x => x[0] && x[1])) };
    if (!/^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(o.p.photo)) o.p.photo = '';
    o.sections = (Array.isArray(d.sections) ? d.sections : []).slice(0, 40).filter(s => s && Object.hasOwn(KINDS, s.kind)).map(s => ({
      id: uid(), kind: s.kind, title: S(s.title, 200), text: S(s.text), hidden: s.hidden === true, col: ['side', 'main'].includes(s.col) ? s.col : '',
      items: (Array.isArray(s.items) ? s.items : []).slice(0, 80).map(i => { const c = item(); return { ...fix(i, c), id: c.id }; }) }));
    return o;
  }

  // **bold** is the only formatting inside text. The rest is always escaped.
  const rich = t => esc(t).replace(/\*\*(\S(?:.*?\S)?)\*\*/g, '<b>$1</b>'), bare = t => t.replace(/\*\*(\S(?:.*?\S)?)\*\*/g, '$1');
  const at = (path, html, line) => `<div data-f="${path}"${line === undefined ? '' : ` data-l="${line}"`}>${html}</div>`;   // lets the editor jump from page to field
  const inSide = (d, s) => { const T = TEMPLATES.find(t => t.id === d.tpl); return !!T.side && (s.col || (KINDS[s.kind].side ? 'side' : 'main')) === 'side'; };
  const lines = t => S(t).split('\n').map(x => x.replace(/^\s*(?:[-•]|\*(?!\*))\s*/, '').trim()).filter(Boolean);
  // Skills can be a plain list or lines with a label, such as "MS Office: Excel, Word"
  const LABEL = /^\s*[-•*]?\s*([^,:\n|]{2,45}):\s+(?=\S)/, grouped = t => S(t).split('\n').some(l => LABEL.test(l));
  const tags = t => S(t).split('\n').map(l => l.replace(LABEL, '')).join('\n').split(grouped(t) ? /[,;](?![^(]*\))|\n|\s\|\s/ : /[,\n]/).map(x => x.trim()).filter(Boolean);
  const heading = (s, lang) => s.title.trim() || KINDS[s.kind][lang];
  // Rewrites dates such as "03/2022", "March 2022" or "2022-03" in one style. Anything it can't read stays as typed.
  const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'], MON_DE = { mär: 2, mrz: 2, mai: 4, okt: 9, dez: 11 };
  function date(s, style, lang) {
    s = s.trim(); if (style === 'typed' || !s) return s;
    const a = s.match(/^(\p{L}+)\.?\s+((?:19|20)\d\d)$/u), b = s.match(/^(\d{1,2})[./-]((?:19|20)\d\d)$/), c = s.match(/^((?:19|20)\d\d)-(\d{1,2})$/), k = a && a[1].toLowerCase().slice(0, 3);
    const m = a ? (MONTHS.indexOf(k) >= 0 ? MONTHS.indexOf(k) : MON_DE[k] ?? -1) : b ? b[1] - 1 : c ? c[2] - 1 : -1, y = a ? a[2] : b ? b[2] : c ? c[1] : '';
    if (m < 0 || m > 11) return s;
    return style === 'number' ? String(m + 1).padStart(2, '0') + '/' + y : new Date(+y, m, 15).toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB', { month: style, year: 'numeric' }).replace('Sept', 'Sep');
  }
  const dates = (i, style = 'typed', lang = 'en') => [i.from, i.to].map(x => date(x, style, lang)).filter(Boolean).join(' – ');
  const where = i => [i.org, i.place].map(x => x.trim()).filter(Boolean).join(', ');
  const full = i => i.role.trim() || i.org.trim() || i.text.trim() || dates(i);
  function link(t) {
    const u = /^https?:\/\//i.test(t) ? t : 'https://' + t;
    return `<a href="${esc(u)}">${esc(t.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''))}</a>`;
  }
  const contact = (p, T = {}) => T.plain ? [[esc(p.city), esc(p.phone)], [p.email && `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>`, p.link1 && link(p.link1), p.link2 && link(p.link2)]].map(l => l.filter(Boolean).join(' | ')).filter(Boolean).map(x => `<span>${x}</span>`).join('') : [p.email && `<a href="mailto:${esc(p.email)}">${esc(p.email).replace('@', '<wbr>@')}</a>`, esc(p.phone), esc(p.city), p.link1 && link(p.link1), p.link2 && link(p.link2)].filter(Boolean).map(x => `<span>${x}</span>`).join('');

  // A section becomes small blocks, so long jobs can run over a page break.
  function blocks(s, lang, narrow, k, style, T = {}) {
    const out = [], form = KINDS[s.kind].form;
    if (form === 'entries') for (const i of s.items.filter(full)) {
      const q = `${k}.items.${s.items.indexOf(i)}`, l = lines(i.text), li = l.map((x, n) => at(q + '.text', l.length > 1 ? `<ul><li>${rich(x)}</li></ul>` : `<p>${rich(x)}</p>`, n));
      out.push(['', `<div class="eh" data-f="${q}.role"><span class="r">${esc(i.role || i.org)}</span>${dates(i) ? `<span class="d">${esc(dates(i, style, lang))}</span>` : ''}${i.role && where(i) ? `<span class="o">${esc(T.plain ? [i.org, i.place].map(x => x.trim()).filter(Boolean).join(' | ') : where(i))}</span>` : ''}</div>${li[0] || ''}`]);
      li.slice(1).forEach(x => out.push(['c', x]));
    }
    else if (form === 'tags' && grouped(s.text)) lines(s.text).forEach((x, n) => out.push([n ? 'c' : '', at(k + '.text', `<p>${esc(x).replace(/^([^,:|]{2,45}):\s+/, '<span class="kl">$1:</span> ')}</p>`, n)]));
    else if (form === 'tags') { const t = tags(s.text); for (let n = 0, step = narrow ? 8 : 400; n < t.length; n += step) out.push([n ? 'c' : '', at(k + '.text', `<ul class="tg">${t.slice(n, n + step).map(x => `<li>${esc(x)}${narrow || t.at(-1) === x ? '' : ','}</li>`).join('')}</ul>`)]); }
    else if (form === 'levels' && T.plain) { const t = s.items.filter(i => i.name.trim()); if (t.length) out.push(['', `<p>${t.map(i => esc(i.name + (i.level ? ' – ' + i.level : ''))).join(' | ')}</p>`]); }
    else if (form === 'levels') { const t = s.items.filter(i => i.name.trim()); if (t.length) out.push(['', `<ul class="lv">${t.map(i => `<li data-f="${k}.items.${s.items.indexOf(i)}.name"><span>${esc(i.name)}</span> <i>${esc(i.level)}</i></li>`).join('')}</ul>`]); }
    else lines(s.text).forEach((x, n) => out.push([n ? 'c' : '', at(k + '.text', `<p>${rich(x)}</p>`, n)]));
    if (out.length) out[0] = ['s', `<h2 data-f="${k}.title">${esc(heading(s, lang))}</h2>${out[0][1]}`];
    return out;
  }

  // Returns an array of finished .sheet elements. What you see is exactly what prints.
  function pages(d, view = 'resume') {
    const T = TEMPLATES.find(t => t.id === d.tpl), W = WORDS[d.lang], p = d.p;
    const photo = d.showPhoto && p.photo ? `<img class="ph" alt="" src="${esc(p.photo)}">` : '';
    const name = `<h1 data-f="p.name">${esc(p.name || 'Your name')}</h1>${p.role ? `<p class="ro" data-f="p.role">${esc(p.role)}</p>` : ''}`;
    let main = [], side = [];
    if (T.side && !T.top) {
      main.push(['', name]);
      if (photo) side.push(['', photo]);
      if (contact(p)) side.push(['s', `<h2>${W.contact}</h2><div class="ct" data-f="p.email">${contact(p)}</div>`]);
    }
    if (view === 'letter') {
      const L = d.letter;
      if (L.to.trim()) main.push(['s', at('letter.to', L.to.trim().split('\n').map(x => `<p>${esc(x)}</p>`).join(''))]);
      if (L.date.trim()) main.push(['', at('letter.date', `<p>${esc(L.date)}</p>`)]);
      if (L.subject.trim()) main.push(['s', at('letter.subject', `<p class="sj">${esc(L.subject)}</p>`)]);
      L.body.split('\n').filter(x => x.trim()).forEach((x, n) => main.push(['', at('letter.body', `<p>${rich(x)}</p>`, n)]));
      if (L.close.trim()) main.push(['s', at('letter.close', `<p>${esc(L.close)}</p><p>${esc(p.name)}</p>`)]);
    } else {
      if (d.summary.trim()) lines(d.summary).forEach((x, n) => main.push(n ? ['c', at('summary', `<p>${rich(x)}</p>`, n)] : ['s', at('summary', `<h2>${W.summary}</h2><p>${rich(x)}</p>`, 0)]));
      d.sections.forEach((s, n) => { if (s.hidden) return; const narrow = inSide(d, s); (narrow ? side : main).push(...blocks(s, d.lang, narrow, 'sections.' + n, d.dates, T)); });
    }
    const stage = document.createElement('div');
    stage.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden';
    document.body.append(stage);
    const sheets = [];
    const sheet = n => {
      while (sheets.length <= n) {
        const e = document.createElement('div'), first = !sheets.length;
        e.className = `sheet t-${d.tpl} h-${d.heads}${T.top ? ' tp' : ''} v-${view}`;
        e.style.cssText = `--c:${d.color};--fs:${d.size};--lh:${d.lh};--m:${d.margin};--g:${d.gap};--ff:"${d.font}";--w:${PAPER[d.paper][0]};--h:${PAPER[d.paper][1]}`;
        e.innerHTML = `${first && (!T.side || T.top) ? `<header><div>${name}<div class="ct" data-f="p.email">${contact(p, T)}</div></div>${photo}</header>` : ''}<div class="cols"><div class="col main"></div>${T.side ? '<div class="col side"></div>' : ''}</div>`;
        stage.append(e); sheets.push(e);
      }
      return sheets[n];
    };
    const flow = (list, cls) => {
      let n = 0;
      for (const [c, html] of list) {
        const b = document.createElement('div'); b.className = 'b ' + c; b.innerHTML = html;
        let col = sheet(n).querySelector('.' + cls); col.append(b);
        const limit = () => col.getBoundingClientRect().bottom - parseFloat(getComputedStyle(col).paddingBottom) + 1;
        if (b.getBoundingClientRect().bottom > limit() && col.children.length > 1) { col = sheet(++n).querySelector('.' + cls); col.append(b); }
      }
    };
    sheet(0); flow(main, 'main'); if (T.side) flow(side, 'side');
    stage.remove();
    return sheets;
  }

  // Plain text version, also used for the checks and the keyword match.
  function text(d) {
    const W = WORDS[d.lang], p = d.p, o = [p.name, p.role, [p.email, p.phone, p.city, p.link1, p.link2].filter(Boolean).join(' | ')];
    if (d.summary.trim()) o.push('', W.summary.toUpperCase(), d.summary.trim());
    for (const s of d.sections) {
      if (s.hidden) continue;
      const f = KINDS[s.kind].form, r = [];
      if (f === 'entries') s.items.filter(full).forEach(i => r.push([i.role, where(i), dates(i, d.dates, d.lang)].filter(Boolean).join(' | '), ...lines(i.text).map(x => '- ' + x), ''));
      else if (f === 'tags' && grouped(s.text)) r.push(...lines(s.text));
      else if (f === 'tags') r.push(tags(s.text).join(', '));
      else if (f === 'levels') r.push(s.items.filter(i => i.name.trim()).map(i => i.name + (i.level ? ` (${i.level})` : '')).join(', '));
      else r.push(...lines(s.text));
      if (r.join('').trim()) o.push('', heading(s, d.lang).toUpperCase(), ...r);
    }
    return bare(o.join('\n')).replace(/\n{3,}/g, '\n\n').trim() + '\n';
  }
  // The text in the order it sits in the finished PDF, which is roughly what screening software receives.
  const readOrder = d => pages(d).map(s => [...s.querySelectorAll('h1,.ro,.ct>span,h2,.r,.d,.o,li,.b p')].map(e => (e.tagName === 'H2' ? '\n' : e.matches('li') && !e.closest('.tg,.lv') ? '- ' : '') + e.textContent.trim().replace(/\s+/g, ' ')).join('\n')).join('\n\n').trim();
  const letterText = d => bare([d.p.name, '', d.letter.to, '', d.letter.date, '', d.letter.subject, '', d.letter.body, '', d.letter.close, d.p.name].join('\n')).replace(/\n{3,}/g, '\n\n').trim() + '\n';

  // Loads the web fonts before measuring, otherwise page breaks land in the wrong place.
  const ready = () => Promise.all(FONTS.flatMap(f => [400, 700].map(w => document.fonts.load(`${w} 16px "${f}"`)))).catch(() => {});
  return { esc, uid, TEMPLATES, FONTS, COLORS, PAPER, KINDS, item, section, blank, sample, clean, lines, tags, grouped, heading, dates, where, full, rich, bare, inSide, readOrder, pages, text, letterText, ready };
})();

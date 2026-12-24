// A personal page made from a resume. The address is me/#name. "me/#preview" shows the draft from the builder on this device.
{
  const R = Resume, { esc } = R, $ = i => document.getElementById(i), slug = decodeURIComponent(location.hash.slice(1)).toLowerCase(), draft = slug === 'preview';
  const STYLES = ['paper', 'night', 'bold', 'cards'], url = u => /^https?:\/\//i.test(u) ? u : 'https://' + u, show = u => u.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
  const rich = t => R.rich(t), ul = t => { const l = R.lines(t); return l.length > 1 ? `<ul>${l.map(x => `<li>${rich(x)}</li>`).join('')}</ul>` : l.map(x => `<p>${rich(x)}</p>`).join(''); };
  let doc = null, look = {};

  function part(s) {
    const f = R.KINDS[s.kind].form, items = s.items.filter(i => R.full(i) || i.name.trim());
    if (f === 'entries') return items.length ? `<div class="${s.kind === 'projects' ? 'boxes' : 'list'}">${items.map(i => { const d = R.span(s, i, doc.dates === 'typed' ? 'short' : doc.dates, doc.lang), o = i.role.trim() ? R.where(i) : i.place.trim(); return `<article>${d ? `<p class="when">${esc(d)}</p>` : ''}<div><h3>${esc(i.role || i.org)}</h3>${o ? `<p class="org">${esc(o)}</p>` : ''}${ul(i.text)}</div></article>`; }).join('')}</div>` : '';
    if (f === 'tags') { const g = R.grouped(s.text), l = R.lines(s.text), chips = t => `<ul class="chips">${t.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`; return !l.length ? '' : g ? l.map(x => { const m = x.match(/^([^,:|]{2,45}):\s+(.*)$/); return m ? `<h3 class="small">${esc(m[1])}</h3>${chips(R.tags(m[2]))}` : chips(R.tags(x)); }).join('') : chips(R.tags(s.text)); }
    if (f === 'levels') return items.length ? `<ul class="langs">${items.map(i => `<li><b>${esc(i.name)}</b> <span>${esc(i.level)}</span></li>`).join('')}</ul>` : '';
    return R.lines(s.text).length ? ul(s.text) : '';
  }
  function draw() {
    const p = doc.p, first = p.name.trim().split(' ')[0], secs = doc.sections.filter(s => !s.hidden && !(look.skip || ['refs']).includes(s.kind)).map(s => [s, part(s)]).filter(x => x[1]), intro = (look.intro || '').trim(), about = doc.summary.trim();
    const links = [p.email && look.email && `<a class="main" href="mailto:${esc(p.email)}">Write to me</a>`, p.phone && look.phone && `<a href="tel:${esc(p.phone.replace(/[^\d+]/g, ''))}">${esc(p.phone)}</a>`, p.link1 && `<a href="${esc(url(p.link1))}" rel="noopener">${esc(show(p.link1))}</a>`, p.link2 && `<a href="${esc(url(p.link2))}" rel="noopener">${esc(show(p.link2))}</a>`, look.pdf !== false && '<button type="button" id="pdf">Resume as PDF</button>'].filter(Boolean).join('');
    document.documentElement.lang = doc.lang; document.title = [p.name, p.role].filter(Boolean).join(', ') || 'Personal page';
    document.body.className = 's-' + (STYLES.includes(look.style) ? look.style : 'paper'); document.body.style.cssText = `--c:${doc.color};--ink-c:${R.inkColor(doc.color)};--on:${R.onColor(doc.color)};--f:"${doc.font}";--h:"${doc.font2 || R.TEMPLATES.find(t => t.id === doc.tpl)?.k?.font2 || doc.font}"`;
    $('app').removeAttribute('role');
    $('app').innerHTML = `<header class="hero"><div class="wrap">${look.photo && p.photo ? `<img src="${esc(p.photo)}" alt="Portrait of ${esc(p.name)}">` : ''}<div><h1>${esc(p.name || 'Your name')}</h1>${p.role ? `<p class="role">${esc(p.role)}</p>` : ''}${intro ? `<p class="intro">${esc(intro)}</p>` : ''}${p.city && look.city ? `<p class="city">${esc(p.city)}</p>` : ''}<div class="links">${links}</div></div></div></header>
      ${secs.length > 2 ? `<nav aria-label="Parts of this page"><div class="wrap">${secs.map(([s], i) => `<a href="#p${i}" data-i="${i}">${esc(R.heading(s, doc.lang))}</a>`).join('')}</div></nav>` : ''}
      <main id="content" class="wrap">${about ? `<section class="about">${R.lines(about).map(x => `<p>${rich(x)}</p>`).join('')}</section>` : ''}${secs.map(([s, h], i) => `<section id="p${i}" class="k-${s.kind}"><h2 tabindex="-1">${esc(R.heading(s, doc.lang))}</h2><div>${h}</div></section>`).join('')}</main>
      <footer class="wrap"><p>${esc(p.name)}</p><a href="../index.html">Made with Opekhar Resume</a></footer>`;
    // the address after # is the page's name, so the menu scrolls by itself
    document.querySelectorAll('nav a').forEach(a => { a.onclick = e => { e.preventDefault(); const s = $('p' + a.dataset.i); s.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); s.querySelector('h2').focus({ preventScroll: true }); }; });
    document.querySelector('.skip').onclick = e => { e.preventDefault(); $('content').tabIndex = -1; $('content').focus(); };
    if ($('pdf')) $('pdf').onclick = savePdf;
    R.ready(doc);
  }
  const need = (tag, o) => new Promise((ok, no) => { const e = Object.assign(document.createElement(tag), o); e.onload = ok; e.onerror = no; document.head.append(e); });
  async function savePdf() {
    const b = $('pdf'), t = b.textContent; b.disabled = true; b.textContent = 'Making the PDF…';
    try {
      if (!window.PdfReady) { await Promise.all([need('link', { rel: 'stylesheet', href: '../css/resume.css?v=27' }), need('script', { src: '../js/pdf.js?v=27' })]); window.PdfReady = true; }
      const d = { ...doc, sections: doc.sections.filter(s => !(look.skip || ['refs']).includes(s.kind)), p: { ...doc.p, ...(look.photo ? {} : { photo: '' }), ...(look.email ? {} : { email: '' }), ...(look.phone ? {} : { phone: '' }), ...(look.city ? {} : { city: '' }) } };
      const u = URL.createObjectURL(await Pdf.make(d)), a = document.createElement('a'); a.href = u; a.download = (doc.p.name || 'Resume').replace(/[^\p{L}\p{M}\p{N} ._-]/gu, '').trim().replace(/\s+/g, '_') + '_Resume.pdf'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); b.textContent = t; if (!draft) count(true);
    } catch (x) { console.warn(x); b.textContent = 'That did not work'; }
    b.disabled = false;
  }
  const call = (fn, body) => fetch(`${CLOUD.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: CLOUD.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  // One number a day, nothing about the visitor. The owner's own browser is not counted.
  function count(saved = false) {
    try { if ((JSON.parse(localStorage.getItem('opekhar.mine')) || []).includes(slug)) return; const k = 'seen.' + slug + (saved ? '.pdf' : ''); if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch { /* storage blocked: count anyway */ }
    call('count_visit', { page: slug, saved }).catch(() => {});
  }
  const none = t => { $('app').innerHTML = `<p class="wait">${t}</p>`; };
  const fromDraft = () => { try { const o = JSON.parse(localStorage.getItem('opekhar.site')); doc = R.clean(o.data); look = o.look || {}; draw(); } catch { none('Open your website from the builder first.'); } };
  (async () => {
    if (draft) { fromDraft(); addEventListener('storage', e => { if (e.key === 'opekhar.site') { const y = scrollY; fromDraft(); scrollTo(0, y); } }); return; }
    if (!/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(slug)) return none('This address is not complete.');
    try { const r = await call('open_site', { page: slug }); if (!r.ok) throw 0; const d = await r.json(); if (!d) return none('There is no page at this address, or it was taken offline.'); doc = R.clean(d.data); look = d.look && typeof d.look === 'object' ? d.look : {}; draw(); count(); }
    catch { none('The page could not be loaded. Check your connection and try again.'); }
  })();
  addEventListener('hashchange', () => location.reload());
}

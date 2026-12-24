{
  // The example gallery. Pages are drawn only while they are near the screen, so 500 of them stay light.
  const $ = i => document.getElementById(i), R = Resume, E = Roles.EXAMPLES; let group = '', level = '', show = 24;
  const draw = s => { if (s.firstChild) return; const p = R.pages(Roles.example(+s.dataset.i))[0], b = document.createElement('span'), w = s.clientWidth, k = w / (210 * 96 / 25.4), h = 297 * 96 / 25.4 * k; b.className = 'pg'; b.style.cssText = `display:block;width:${w}px;height:${h}px`; s.style.height = h + 'px'; p.style.transform = `scale(${k})`; b.append(p); s.append(b); s.inert = true; };
  const see = new IntersectionObserver(l => l.forEach(e => e.isIntersecting ? draw(e.target) : e.target.replaceChildren()), { rootMargin: '500px' });
  const text = E.map(e => (e.r.name + ' ' + e.title + ' ' + e.label + ' ' + e.r.group + ' ' + e.r.words.join(' ') + ' ' + e.r.skills).toLowerCase());
  const found = () => { const q = $('q').value.trim().toLowerCase().split(/\s+/).filter(Boolean); return E.map((e, k) => k).filter(k => (!group || E[k].r.group === group) && (!level || E[k].label === level) && q.every(w => text[k].includes(w))).sort((a, b) => q.length ? rank(b, q) - rank(a, q) || a - b : 0); };
  const rank = (k, q) => { const n = (E[k].r.name + ' ' + E[k].title).toLowerCase(); return q.every(w => n.includes(w)) ? 1 : 0; };
  const list = () => {
    const hit = found(); see.disconnect();
    $('list').innerHTML = hit.slice(0, show).map(k => `<a href="builder.html#example-${E[k].id}"><span class="slot" data-i="${k}" aria-hidden="true"></span><h2>${R.esc(E[k].title)}</h2><p>${R.esc(E[k].label)}${E[k].title.toLowerCase() === E[k].r.name.toLowerCase() ? '' : ', ' + R.esc(E[k].r.name.toLowerCase())}</p></a>`).join('');
    $('n').textContent = hit.length ? `${hit.length} example${hit.length > 1 ? 's' : ''}` : 'No example for that yet. Try a broader word.'; $('more').hidden = hit.length <= show;
    $('list').querySelectorAll('.slot').forEach(s => { s.style.minHeight = s.clientWidth * 297 / 210 + 'px'; see.observe(s); });
  };
  const chips = () => { const c = (l, on) => l.map(([v, n]) => `<button type="button" data-g="${v}" aria-pressed="${v === on}">${n}</button>`).join(''); $('levels').innerHTML = c([['', 'Every level'], ...['Starting out', 'Experienced', 'Senior'].map(l => [l, l])], level); $('groups').innerHTML = c([['', 'All kinds of work'], ...[...new Set(E.map(e => e.r.group))].filter(g => g !== 'Starting out').map(g => [g, g])], group); };
  for (const id of ['groups', 'levels']) $(id).onclick = e => { const b = e.target.closest('button'); if (!b) return; id === 'groups' ? group = b.dataset.g : level = b.dataset.g; show = 24; chips(); $(id).querySelector('[aria-pressed=true]').focus(); list(); };
  $('more').onclick = () => { const n = show; show += 24; list(); $('list').children[n]?.focus(); };
  $('q').oninput = () => { show = 24; list(); }; chips(); R.ready(Roles.example(0)).then(list);
}

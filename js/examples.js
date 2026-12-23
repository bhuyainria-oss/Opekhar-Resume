{
  // The example gallery. Pages are drawn only when they scroll into view.
  const $ = i => document.getElementById(i), R = Resume, L = Roles.LIST, slug = s => s.toLowerCase().replace(/[^a-z]+/g, '-'); let group = '';
  const draw = s => { if (s.firstChild) return; const p = R.pages(Roles.example(+s.dataset.i))[0], b = document.createElement('span'), w = s.clientWidth, k = w / (210 * 96 / 25.4); b.className = 'pg'; b.style.cssText = `display:block;width:${w}px;height:${297 * 96 / 25.4 * k}px`; p.style.transform = `scale(${k})`; b.append(p); s.append(b); s.inert = true; };
  const see = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { see.unobserve(e.target); draw(e.target); } }), { rootMargin: '300px' });
  const list = () => {
    const q = $('q').value.trim().toLowerCase(), hit = L.map((r, i) => [r, i]).filter(([r]) => (!group || r.group === group) && (!q || (r.name + ' ' + r.words.join(' ') + ' ' + r.skills).toLowerCase().includes(q)));
    $('list').innerHTML = hit.map(([r, i]) => `<a href="builder.html#example-${slug(r.name)}"><span class="slot" data-i="${i}" aria-hidden="true"></span><h2>${R.esc(r.name)}</h2><p>${R.esc(r.group)}</p></a>`).join('');
    $('n').textContent = hit.length ? `${hit.length} example${hit.length > 1 ? 's' : ''}` : 'No example for that yet. Try a broader word.';
    $('list').querySelectorAll('.slot').forEach(s => see.observe(s));
  };
  const chips = () => { $('groups').innerHTML = ['', ...new Set(L.map(r => r.group))].map(g => `<button type="button" data-g="${g}" aria-pressed="${g === group}">${g || 'All'}</button>`).join(''); };
  $('groups').onclick = e => { const b = e.target.closest('button'); if (!b) return; group = b.dataset.g; chips(); $('groups').querySelector('[aria-pressed=true]').focus(); list(); };
  $('q').oninput = list; chips(); R.ready().then(list);
}

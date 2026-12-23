{
  // Every picture on the home page is a real resume drawn by the same engine as the builder.
  const R = Resume, base = R.sample(), MM = 96 / 25.4, W = 210 * MM, H = 297 * MM;
  const draw = (t, w) => {
    const s = R.pages({ ...base, tpl: t.id, color: t.color, font: t.font })[0], b = document.createElement('div');
    b.className = 'pg'; b.style.width = w + 'px'; b.style.height = w * H / W + 'px'; b.inert = true;
    s.style.transform = `scale(${w / W})`; b.append(s); return b;
  };
  const fan = document.getElementById('fan'), grid = document.getElementById('grid');
  grid.innerHTML = R.TEMPLATES.map(t => `<a href="builder.html#use-${t.id}"><div class="slot"></div><h3>${t.name}</h3><p>${t.note}</p></a>`).join('');
  const slots = [...grid.querySelectorAll('.slot')], see = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting && !e.target.firstChild) e.target.append(draw(R.TEMPLATES[slots.indexOf(e.target)], e.target.clientWidth)); }), { rootMargin: '400px' });
  const cards = [...grid.children]; cards.slice(12).forEach(c => { c.hidden = true; });
  document.getElementById('all').onclick = e => { cards.forEach(c => { c.hidden = false; }); e.target.parentNode.remove(); slots.forEach(s => { s.style.minHeight = s.clientWidth * H / W + 'px'; }); cards[12].focus(); };
  let last = 0;
  const paint = () => {
    if (innerWidth === last) return; last = innerWidth;
    const w = fan.clientWidth, pw = Math.min(w * .62, 430);
    fan.replaceChildren(...[['lantern', w - pw * .82, 60, 7], ['shoreline', 0, 70, -6], ['awning', (w - pw) / 2, 16, 0]].map(([id, x, y, r]) => {
      const p = draw(R.TEMPLATES.find(t => t.id === id), pw); p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.rotate = r + 'deg'; return p;
    }));
    grid.querySelectorAll('.slot').forEach(s => { s.replaceChildren(); s.style.minHeight = s.clientWidth * H / W + 'px'; see.unobserve(s); see.observe(s); });
  };
  R.ready().then(paint);
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(paint, 150); });
}

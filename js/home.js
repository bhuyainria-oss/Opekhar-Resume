{
  // Every picture on the home page is a real resume drawn by the same engine as the builder.
  const R = Resume, base = R.sample(), MM = 96 / 25.4, W = 210 * MM, H = 297 * MM, $ = i => document.getElementById(i), { esc } = R, T = id => R.TEMPLATES.find(t => t.id === id);
  let face = ''; const styled = (d, t) => ({ ...d, tpl: t.id, color: t.color, font: t.font, p: { ...d.p, photo: t.ph ? face : '' } });
  const page = (d, w) => { const s = R.pages(d)[0], b = document.createElement('div'); b.className = 'pg'; b.style.width = w + 'px'; b.style.height = w * H / W + 'px'; b.inert = true; s.style.transform = `scale(${w / W})`; b.append(s); return b; };

  // ---------- the film at the top: three plain sentences become three strong ones, then the design changes ----------
  // The sentences and the wording score are what the builder really gives for this resume.
  const DEMO = [['The queue was always long so I opened a second desk and people waited 5 minutes instead of 15', 'Opened a second desk, cutting waiting times from 15 to 5 minutes'], ['I made the shift plan for 12 people every week', 'Prepared the shift plan for 12 people a week'], ['I counted the stock and told the team lead if something was missing', 'Carried out stock counts and reported shortages to the team lead']], SCORE = [75, 83, 92, 100];
  const film = done => { const d = R.sample(); d.sections[0].items[0] = { ...d.sections[0].items[0], role: 'Warehouse shift lead', to: 'Nov 2025', text: DEMO.map((x, i) => x[i < done ? 1 : 0]).join('\n') }; d.p.role = 'Warehouse shift lead'; d.summary = 'Warehouse shift lead with six years in food logistics. I plan shifts, train teams and turn messy spreadsheets into schedules people follow.'; return d; };
  const LOOKS = ['clear', 'lagoon', 'alcove', 'runway'], stage = $('stage'), CAP = ['Written the way you would say it', 'The first point, rewritten', 'The second point, rewritten', 'All three, and no fact was made up', 'One tap changes the design', 'One tap changes the design', 'One tap changes the design'];
  const FRAMES = [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3]]; let at = 0, run = 0, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  async function frame(n) {
    const [done, l] = FRAMES[n], d = styled(film(done), T(LOOKS[l])); await R.ready(d); if (at !== n) return;
    const w = Math.min(stage.clientWidth - (innerWidth > 800 ? 40 : 0), 470), p = page(d, w); if (done && n < 4) p.querySelectorAll('[data-f="sections.0.items.0.text"]')[done - 1]?.classList.add('new'); if (!done) p.querySelectorAll('[data-f="sections.0.items.0.text"]').forEach(x => x.classList.add('old'));
    stage.replaceChildren(p); $('cap').textContent = CAP[n]; $('sc').textContent = SCORE[done] + '%'; $('scbar').style.width = SCORE[done] + '%';
  }
  const tickOn = () => { clearInterval(run); run = still ? 0 : setInterval(() => { if (document.hidden) return; at = (at + 1) % FRAMES.length; frame(at); }, 2600); $('play').textContent = still ? 'Play' : 'Pause'; $('play').setAttribute('aria-label', still ? 'Play the demo' : 'Pause the demo'); };
  $('play').onclick = () => { still = !still; tickOn(); }; if (still) at = 3;

  // ---------- templates ----------
  const grid = $('grid'); let filter = 'all', shown = 12;
  const see = new IntersectionObserver(l => l.forEach(e => { if (!e.isIntersecting) return; see.unobserve(e.target); const s = e.target, d = styled(base, T(s.dataset.t)); R.ready(d).then(() => { if (s.isConnected) s.replaceChildren(page(d, s.clientWidth)); }); }), { rootMargin: '300px' });
  const list = () => {
    const q = $('seek').value, l = R.find(q, R.TEMPLATES.filter(R.FILTERS.find(f => f.id === filter).has)); see.disconnect();
    grid.innerHTML = l.slice(0, shown).map(t => `<a href="builder.html#use-${t.id}"><div class="slot" data-t="${t.id}"></div><h3>${t.name}</h3><p>${t.note}</p></a>`).join('');
    $('tn').textContent = l.length ? `${l.length} template${l.length === 1 ? '' : 's'}` : `No template fits "${q}". Try a name such as Rhine, or a word such as blue, photo, simple or two columns.`; $('all').parentNode.hidden = l.length <= shown; $('all').textContent = `Show ${Math.min(24, l.length - shown)} more`;
    grid.querySelectorAll('.slot').forEach(s => { s.style.minHeight = s.clientWidth * H / W + 'px'; see.observe(s); });
  };
  $('kinds').innerHTML = R.FILTERS.map(f => `<button type="button" data-f="${f.id}" aria-pressed="${f.id === filter}">${f.name}</button>`).join('');
  $('kinds').onclick = e => { const b = e.target.closest('button'); if (!b) return; filter = b.dataset.f; shown = 12; $('seek').value = ''; $('kinds').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); list(); };
  $('seek').oninput = () => { filter = 'all'; shown = 12; $('kinds').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.f === 'all')); list(); };
  $('all').onclick = () => { const n = shown; shown += 24; list(); grid.children[n]?.focus(); };

  // ---------- try it: the real rewriter and the real job match, loaded when somebody gets near ----------
  let wait = null; const load = () => wait ||= ['roles-more', 'roles', 'improve', 'rewrite', 'meaning', 'human', 'odd', 'sense', 'craft', 'fix', 'words', 'phrases', 'book', 'answers', 'work', 'skills', 'adapt', 'fit'].reduce((p, f) => p.then(() => new Promise((ok, no) => { const s = document.createElement('script'); s.src = `js/${f}.js?v=34`; s.onload = ok; s.onerror = no; document.head.append(s); })), Promise.resolve()).then(() => { rewrite(); match(); }).catch(() => { $('out').textContent = 'This part could not be loaded. Check your connection.'; });
  new IntersectionObserver((l, o) => { if (l.some(e => e.isIntersecting)) { o.disconnect(); load(); } }, { rootMargin: '600px' }).observe($('try'));
  function rewrite() {
    const t = $('say').value.trim(); if (!t || !window.Improve && typeof Improve === 'undefined') { $('out').innerHTML = '<p>Your new sentence appears here.</p>'; return; }
    const p = Improve.point(t.slice(0, 400), { now: false, role: '' }), l = p.options.filter(o => !/^Idea/.test(o.why)).slice(0, 2);
    $('out').innerHTML = p.german ? '<p>The rewriter works in English so far.</p>' : l.length ? l.map((o, i) => `<p class="${i ? 'second' : 'first'}"><small>${esc(o.why)}</small>${esc(o.text).replace(/\[[^\]]+\]/g, '<mark>$&</mark>').replace(/\n/g, '<br>')}</p>`).join('') : '<p class="first"><small>Already good</small>This sentence can stay as it is.</p>';
  }
  $('say').oninput = () => { load(); if (typeof Improve !== 'undefined') rewrite(); };
  $('ex').onclick = e => { const b = e.target.closest('button'); if (b) { $('say').value = b.textContent; load().then(rewrite); } };
  function match() {
    const A = Adapt.read($('ad').value, { role: '', org: '' }); if (!A.enough) { $('mres').innerHTML = '<p>Paste a bit more of the ad.</p>'; return; }
    const s = Fit.score(base, A), l = Adapt.map(base, A), n = { yes: 'Shown', part: 'In part', no: 'Missing', soft: 'For the letter' };
    $('mres').innerHTML = `<p class="pct"><b>${s.pct}%</b> match with the example resume. ${Fit.verdict(s.pct)[0]}.</p><div class="bar"><i style="width:${s.pct}%"></i></div><ul class="need">${l.slice(0, 7).map(x => `<li class="${x.state}"><span>${n[x.state]}</span>${esc(x.need)}${x.by ? `<small>${esc(x.by)}</small>` : ''}</li>`).join('')}</ul>`;
  }
  $('ad').oninput = () => { if (typeof Adapt !== 'undefined') match(); };

  // ---------- drawing ----------
  let last = 0; const paint = () => { if (innerWidth === last) return; last = innerWidth; frame(at); list(); };
  fetch('icons/face.jpg').then(r => r.blob()).then(b => new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); })).then(u => { face = u.replace(/^data:[^;]*/, 'data:image/jpeg'); }).catch(() => {}).then(() => R.ready(base)).then(() => { paint(); tickOn(); });
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(paint, 150); });
}

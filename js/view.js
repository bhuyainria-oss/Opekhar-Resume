// Read-only page behind a share link. The secret part sits after the #, so it is never sent to the web host.
{
  const R = Resume, $ = i => document.getElementById(i), MM = 96 / 25.4, token = location.hash.slice(1);
  let doc;
  const draw = () => {
    const [w, h] = R.PAPER[doc.paper].map(x => parseFloat(x) * MM), room = Math.min($('view').clientWidth - 24, 860);
    $('paper').replaceChildren(...R.pages(doc).map(s => { const b = document.createElement('div'); b.className = 'pg'; b.style.width = room + 'px'; b.style.height = room * h / w + 'px'; s.style.transform = `scale(${room / w})`; b.append(s); return b; }));
  };
  (async () => {
    let msg = 'This link has been turned off or is not complete.';
    try {
      if (/^[0-9a-f-]{36}$/i.test(token)) {
        const r = await fetch(CLOUD.url + '/rest/v1/rpc/shared_resume', { method: 'POST', headers: { apikey: CLOUD.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ link: token }) });
        if (!r.ok) throw 0; const d = await r.json(); if (d) doc = R.clean(d);
      }
    } catch { msg = 'The resume could not be loaded. Check your connection and try again.'; }
    if (!doc) { $('info').textContent = msg; return; }
    document.title = (doc.p.name || 'Shared') + ' - resume'; $('info').textContent = ''; $('dl').hidden = false;
    await R.ready(); draw();
    document.head.appendChild(document.createElement('style')).textContent = `@page{size:${R.PAPER[doc.paper].join(' ')};margin:0}`;
    $('dl').onclick = async () => {
      const b = $('dl'); b.disabled = true;
      try { const url = URL.createObjectURL(await Pdf.make(doc)), a = document.createElement('a'); a.href = url; a.download = (doc.p.name || 'Resume').replace(/[^\p{L}\p{M}\p{N} ._-]/gu, '').trim().replace(/\s+/g, '_') + '_Resume.pdf'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); }
      catch { print(); }
      b.disabled = false;
    };
    let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; draw(); } });
  })();
  addEventListener('hashchange', () => location.reload());
}

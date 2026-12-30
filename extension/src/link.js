// Runs only on the Opekhar site. Takes over the resumes from the builder and keeps them in this browser.
(() => {
  const here = location.origin, post = m => window.postMessage({ opekhar: 'extension', ...m }, here), text = (v, n) => typeof v === 'string' && v.length <= n;
  const stamps = async () => { const { resumes = [] } = await chrome.storage.local.get('resumes'), f = await chrome.storage.local.get(resumes.map(r => 'file-' + r.id)); return Object.fromEntries(resumes.map(r => [r.id, f['file-' + r.id]?.stamp]).filter(x => x[1])); };
  const hello = async () => { post({ type: 'hello', version: chrome.runtime.getManifest().version, have: await stamps() }); await mine(); await sent(); await fit(); };
  const mine = async () => { const { answers, answersAt = 1 } = await chrome.storage.local.get(['answers', 'answersAt']); if (answers) post({ type: 'answers', a: answers, at: answersAt }); };      // saved here or in the builder, the newest counts
  const fit = async () => { const { fit: j } = await chrome.storage.local.get('fit'); if (j && Date.now() - j.at < 6e5) post({ type: 'job', job: j }); };      // the job the person wants a version for
  const sent = async () => { const { sent: l = [] } = await chrome.storage.local.get('sent'); if (l.length) post({ type: 'sent', list: l }); };      // applications the sites confirmed
  let line = Promise.resolve();
  addEventListener('message', e => {
    if (e.source !== window || e.origin !== here || e.data?.opekhar !== 'page') return; const m = e.data;
    line = line.then(async () => {
      if (m.type === 'ping') await hello();
      if (m.type === 'profiles' && Array.isArray(m.list)) {
        const list = m.list.filter(r => r && typeof r.id === 'string' && /^\w{3,20}$/.test(r.id) && r.p && JSON.stringify(r).length < 200000).slice(0, 100), keep = new Set(list.map(r => 'file-' + r.id)), all = await chrome.storage.local.get(null);
        await chrome.storage.local.remove(Object.keys(all).filter(k => k.startsWith('file-') && !keep.has(k))); await chrome.storage.local.set({ resumes: list }); if (!list.length) await chrome.storage.local.remove(['sent', 'used']);      // what was deleted there is deleted here
      }
      if (m.type === 'sent-ok' && Array.isArray(m.ids)) { const { sent: l = [] } = await chrome.storage.local.get('sent'); await chrome.storage.local.set({ sent: l.filter(x => !m.ids.includes(x.id)) }); }
      if (m.type === 'round' && Array.isArray(m.list)) await chrome.runtime.sendMessage({ do: 'round', list: m.list });
      if (m.type === 'answers' && m.a && Number.isFinite(m.at)) { const { answersAt = 0 } = await chrome.storage.local.get('answersAt'); if (m.at >= answersAt) await chrome.storage.local.set({ answers: Object.fromEntries(Object.entries(m.a).filter(([k, v]) => /^\w{2,12}$/.test(k) && text(v, 300)).slice(0, 40)), answersAt: m.at }); }
      if (m.type === 'job-ok') await chrome.storage.local.remove('fit');
      if (m.type === 'files' && /^\w{3,20}$/.test(m.id)) { const ok = f => f && text(f.name, 200) && text(f.data, 9e6) ? { name: f.name, data: f.data } : null; await chrome.storage.local.set({ ['file-' + m.id]: { stamp: String(m.stamp), resume: ok(m.resume), letter: ok(m.letter) } }); }
    }).catch(() => { /* the extension was updated or removed while this page was open */ });
  });
  chrome.storage.onChanged.addListener((c, area) => { if (area !== 'local') return; if (c.sent?.newValue?.length) sent().catch(() => {}); if (c.fit?.newValue) fit().catch(() => {}); if (c.answersAt) mine().catch(() => {}); });
  hello();
})();

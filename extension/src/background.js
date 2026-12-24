// Fills in the open page on request, and notes an application once the site confirms that it was sent. No server is involved.
if (typeof importScripts === 'function') importScripts('portals.js');      // Safari loads it from its manifest
const get = async k => (await chrome.storage.local.get(k))[k], put = o => chrome.storage.local.set(o), words = s => new Set(String(s || '').toLowerCase().match(/[\p{L}\d]{3,}/gu) || []);
const pend = async () => (await chrome.storage.session.get('pending')).pending || {}, day = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
let line = Promise.resolve(); const alone = f => { const r = line.then(f); line = r.catch(() => {}); return r; };      // one change after the other, so none gets lost
const setPend = (tab, change) => alone(async () => { const p = await pend(); if (change === null) delete p[tab]; else p[tab] = { ...p[tab], ...change }; await chrome.storage.session.set({ pending: p }); return p[tab]; });

// The version made for this job, if there is one. Otherwise the one used last.
async function best(tab) { const list = await get('resumes') || [], used = await get('used'), w = words(`${tab.title} ${tab.url}`), n = s => s.size ? [...s].filter(x => w.has(x)).length / s.size : 0, score = r => n(words(r.job?.org)) * 2 + n(words(r.job?.role)), top = [...list].sort((a, b) => score(b) - score(a))[0]; return (top && score(top) >= 1.5 ? top : list.find(r => r.id === used) || list[0])?.id || ''; }

async function fill(tabId, id, more = false) {
  const r = (await get('resumes') || []).find(x => x.id === id); if (!r) return { error: 'none' }; await put({ used: id });
  const f = await get('file-' + id) || {}, a = await get('answers') || {}, learned = await get('learned') || [], target = { tabId, allFrames: true }; let out;
  try { await chrome.scripting.executeScript({ target, files: ['page.js'], world: 'MAIN' }).catch(() => {}); await chrome.scripting.executeScript({ target, files: ['fill.js'] }); out = await chrome.scripting.executeScript({ target, func: x => globalThis.OpekharFill?.run(x), args: [{ r, a, learned, files: { resume: f.resume || null, letter: f.letter || null } }] }); } catch (e) { console.warn(e.message); return { error: 'closed' }; }
  const l = out.filter(x => x.result).map(x => ({ ...x.result, need: x.result.need.map(n => ({ ...n, f: x.frameId })) })), done = l.flatMap(x => x.done), job = l.find(x => x.top)?.job || l[0]?.job; const res = { done, need: l.flatMap(x => x.need), frames: [...new Set(l.flatMap(x => x.frames))], nofile: !f.resume, id, job, ad: l.map(x => x.ad || '').sort((x, y) => y.length - x.length)[0] || '' };
  const P0 = (await pend())[tabId]; if (more && P0) Object.assign(res, { job: { role: P0.role, org: P0.org, url: P0.url }, ad: res.ad.length > 300 ? res.ad : P0.ad || '' }); await chrome.storage.session.set({ last: { ...res, tab: tabId } });
  if (more && !done.length) return res;
  if (done.length && job) { const p = (await pend())[tabId]; await setPend(tabId, more && p ? { doc: id, at: Date.now(), clicked: false, moved: 0, ad: p.ad || res.ad } : { ...job, doc: id, at: Date.now(), clicked: false, moved: 0, host: l[0].host, ad: res.ad }); await watch(tabId); } return res;
}
const watch = tabId => chrome.scripting.executeScript({ target: { tabId, allFrames: true }, files: ['watch.js'] }).catch(() => { /* another site now, which we may not read */ });

// The next page of the same application: filled in as well, because the person asked for it on the first page
async function more(tabId) {
  const p = (await pend())[tabId]; if (!p || await get('steps') === false || Date.now() - p.at > 36e5) return null; await setPend(tabId, { moved: 0 }); const r = await fill(tabId, p.doc, true); return r.done?.length ? { done: r.done.length, need: r.need.length } : null;
}
async function sent(tabId) {
  const p = (await pend())[tabId]; if (!p) return; await setPend(tabId, null);
  await alone(async () => { const l = await get('sent') || []; if (!l.some(x => x.url === p.url && x.date === day())) await put({ sent: [...l, { id: Math.random().toString(36).slice(2, 10), role: p.role, org: p.org, url: p.url, doc: p.doc, date: day() }].slice(-200) }); });
  chrome.action.setBadgeBackgroundColor({ color: '#1d7a46', tabId }).catch(() => {}); chrome.action.setBadgeText({ text: '✓', tabId }).catch(() => {}); return { ok: true, role: p.role, org: p.org };
}
chrome.runtime.onMessage.addListener((m, from, answer) => {
  const ours = !!from.url?.startsWith(chrome.runtime.getURL('popup.html')), tab = ours ? undefined : from.tab?.id, run = { fill: () => fill(m.tab, m.id), offer: async () => tab ? fill(tab, await best(from.tab)) : null, best: async () => best(m.tab), clicked: () => tab && setPend(tab, { clicked: true }), moved: () => tab && setPend(tab, { moved: Date.now() }), more: () => tab ? more(tab) : null, sent: () => sent(tab ?? m.tab), forget: () => setPend(m.tab, null), pending: async () => (await pend())[m.tab] || null, mine: async () => (await pend())[tab] || null }[m.do];
  if (!run || from.id && from.id !== chrome.runtime.id || !tab && !ours) return; Promise.resolve(run()).then(x => answer(x ?? null)).catch(e => { console.warn(e.message); answer({ error: 'closed' }); }); return true;
});
chrome.tabs.onUpdated.addListener(async (tabId, c) => { if (c.status === 'complete' && (await pend())[tabId]) watch(tabId); });     // the confirmation is often a page of its own
chrome.tabs.onRemoved.addListener(tabId => setPend(tabId, null));

// The button on known application sites: only after the person switched it on
async function offer() { const want = await get('button'), all = want === 'all' && await chrome.permissions.contains({ origins: ['https://*/*'] }), on = all || !!want && await chrome.permissions.contains({ origins: PORTAL_MATCHES }), have = (await chrome.scripting.getRegisteredContentScripts({ ids: ['offer'] })).length; if (have) await chrome.scripting.unregisterContentScripts({ ids: ['offer'] }); if (on) await chrome.scripting.registerContentScripts([{ id: 'offer', matches: all ? ['https://*/*'] : PORTAL_MATCHES, ...(all ? { excludeMatches: NEVER } : {}), js: ['offer.js'], allFrames: true, runAt: 'document_idle' }]); }
const again = () => alone(offer).catch(e => console.warn(e.message));
chrome.runtime.onInstalled.addListener(again); chrome.runtime.onStartup.addListener(again); chrome.permissions.onRemoved.addListener(again); chrome.storage.onChanged.addListener((c, area) => { if (area === 'local' && c.button) again(); });

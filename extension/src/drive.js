// The autopilot: goes through all pages of an application, stops where only the person can answer, and always stops before sending.
// Uses fill() from background.js for each page and pilot.js to find out what comes next. Everything it knows about a tab is gone when the browser closes.
const pilots = async () => (await chrome.storage.session.get('pilots')).pilots || {}, pilot = async id => (await pilots())[id] || null, running = new Map(), nap = ms => new Promise(r => setTimeout(r, ms));
// A page that loads or freezes can keep a request waiting for ever. After this time it counts as unanswered
const within = (p, ms) => Promise.race([p, nap(ms).then(() => { throw new Error('no answer'); })]);
const WAITS = ['you', 'soon', 'login', 'lost', 'agree', 'stuck', 'ready', 'closed', 'frame'], never = url => { try { const h = new URL(url).hostname; return NEVER.some(m => { const d = m.slice(10, -2); return h === d || h.endsWith('.' + d); }); } catch { return false; } };
const steer = async (id, change) => { const S = await alone(async () => { const p = await pilots(); if (change === null) delete p[id]; else if (p[id] || change.on) p[id] = { ...p[id], ...change }; await chrome.storage.session.set({ pilots: p }); return p[id] || null; }); await paint(id, S); if (S && change?.phase) await inRound(id, S); return S; };

// ---------- the panel on the page ----------
async function paint(id, S) {
  const badge = { you: ['!', '#c9301c'], login: ['!', '#c9301c'], agree: ['!', '#c9301c'], stuck: ['!', '#c9301c'], closed: ['!', '#c9301c'], frame: ['!', '#c9301c'], lost: ['?', '#665c78'], ready: ['✓', '#1d7a46'], sent: ['✓', '#1d7a46'] }[S?.phase] || (S ? ['…', '#665c78'] : ['', '#665c78']);
  chrome.action.setBadgeBackgroundColor({ color: badge[1], tabId: id }).catch(() => {}); chrome.action.setBadgeText({ text: badge[0], tabId: id }).catch(() => {});
  const send = () => chrome.tabs.sendMessage(id, { panel: S }, { frameId: 0 }); try { await send(); } catch { if (!S) return; try { const [first] = await chrome.scripting.executeScript({ target: { tabId: id }, func: () => globalThis.OpekharCame ? false : globalThis.OpekharCame = true }); if (first?.result) await chrome.scripting.executeScript({ target: { tabId: id }, files: ['answers.js', 'panel.js'] }); else await nap(250); await send(); } catch { /* the page may not be read, or is loading */ } }
}

// ---------- reading the page, in all its frames ----------
async function look(id) {
  const target = { tabId: id, allFrames: true }, ask = () => chrome.scripting.executeScript({ target, func: () => globalThis.OpekharPilot && globalThis.OpekharFill?.tools ? globalThis.OpekharPilot.look() : 'none' }); let l;
  try { l = await within(ask(), 9000); if (l.some(x => x.result === 'none')) { await within(chrome.scripting.executeScript({ target, files: ['fill.js', 'pilot.js'] }), 9000); l = await within(ask(), 9000); } } catch { return null; }
  l = l.filter(x => x.result && x.result !== 'none').map(x => ({ f: x.frameId, ...x.result })); if (!l.length) return null; const top = l.find(x => x.f === 0) || l[0], main = [...l].sort((a, b) => b.form - a.form || b.n - a.n)[0], use = main.n ? main : top;
  return { ...use, sig: l.map(x => x.n || x.f === 0 ? x.sig : '').join('§'), n: l.reduce((s, x) => s + x.n, 0), form: l.some(x => x.form), secret: l.some(x => x.secret), missing: l.filter(x => x.n || x.missing.length).flatMap(x => x.missing.map(m => ({ ...m, f: x.f }))), errors: use.errors, step: use.step || top.step, title: use.title || top.title, apply: top.apply, frames: top.frames };
}
const guard = (id, phase) => chrome.scripting.executeScript({ target: { tabId: id, allFrames: true }, func: p => globalThis.OpekharPilot?.guard(p), args: [phase] }).catch(() => {});
const status = id => chrome.tabs.get(id).then(t => t.status, () => null);
// After a press: did another page come? True once it has settled, false if the old one stays
async function moved(id, was) {
  let last = '', calm = 0; for (let n = 0; n < 45; n++) {
    await nap(300); const s = await status(id); if (s === null) return false; if (s === 'loading') { last = ''; continue; } const v = await look(id); if (!v) { if (n > 12) return null; continue; }
    if (v.sig === was.sig) { if (v.errors.length && n > 4 || n > 26) return false; continue; } calm = v.sig === last ? calm + 1 : 0; last = v.sig; if (calm >= 1 && (v.n || v.next || v.send || calm > 6)) return true;
  } return false;
}

// ---------- the way through ----------
async function start(id, { doc, job = null, round = '' }) {
  const t = await chrome.tabs.get(id).catch(() => null); if (!t) return { error: 'closed' }; if (never(t.url || t.pendingUrl || '')) return { error: 'never' };
  if (!(await get('resumes') || []).some(r => r.id === doc)) return { error: 'none' }; let force = false; if (!round) { const v = await look(id); if (!v) return { error: 'closed' }; force = v.n > 1 && !v.apply; }      // started on the form itself
  await steer(id, { on: true, phase: 'look', doc, job, round, page: 0, filled: 0, made: [], need: [], opt: [], errors: [], saved: [], opened: 0, seen: '', force, hands: false, at: Date.now() }); drive(id); return { ok: true };
}
async function drive(id) {
  if (running.has(id)) return; const me = Symbol(); running.set(id, { me, at: Date.now() }); const stop = async (phase, more = {}) => { await steer(id, { phase, need: [], errors: [], ...more }); await guard(id, phase); };
  try {
    for (let turn = 0, idle = 0; turn < 60; turn++) {
      let S = await pilot(id); if (!S?.on || running.get(id)?.me !== me) return; running.get(id).at = Date.now(); const v = await look(id); if (!v) { if (await status(id) === null) return; if (idle++ < 25 && (await status(id) === 'loading' || idle < 6)) { await nap(400); continue; } return await stop('closed'); }
      const form = v.form || S.force || (S.page > 0 || S.filled > 0) && v.n > 0;
      if (!form && !v.secret) {
        if (!S.page && !S.filled && v.apply && S.opened < 3) { await steer(id, { phase: 'open', opened: S.opened + 1 }); const p = await pressIn(id, 0, 'apply'); if (p?.href) await chrome.tabs.update(id, { url: p.href }); if (await moved(id, v)) continue; S = await pilot(id); if (!S?.on || S.moved) return; continue; }
        if (S.page && v.send) return await stop('ready', { send: v.send, title: v.title }); if (!(S.page && v.next && !v.n) && idle++ < 7) { await nap(700); continue; }
        if (!(S.page && v.next)) return v.frames.length && !v.n ? await stop('frame', { hosts: v.frames }) : await stop('lost', { board: v.board });
      } idle = 0;
      if (v.n) {
        const again = S.seen === v.sig; S = await steer(id, { phase: 'fill', step: v.step, title: v.title }); const r = await within(fill(id, S.doc, S.page > 0 || S.filled > 0, { job: S.job, grow: !again }), 45000); if (r.error) return await stop('closed'); if (!(await pilot(id))?.on) return;
        const had = new Set(S.made.map(m => m.t + m.v)), made = [...S.made, ...r.made.filter(m => !had.has(m.t + m.v)).map(m => ({ ...m, page: S.page }))].slice(-150), now = await look(id); if (!now) continue; const need = now.missing, opt = r.need.filter(n => !need.some(m => m.f === n.f && m.i === n.i || m.t === n.t)).slice(0, 20);
        if (!r.done.length && !v.form && !S.page && v.frames.length) return await stop('frame', { hosts: v.frames });
        S = await steer(id, { force: false, filled: S.filled + r.made.length, made, opt, seen: now.sig, nofile: r.nofile, label: r.job }); if (now.secret || need.some(m => m.k === 'secret')) return await stop('login', { need: need.filter(m => m.k !== 'secret') }); if (need.length) return await stop('you', { need });
        Object.assign(v, now);
      }
      if (v.send && !(v.next && v.step && v.step.n < v.step.of)) return await stop('ready', { send: v.send }); if (!v.next) return await stop(v.nextOff ? 'stuck' : 'ready', { send: '', next: '' }); if (v.binds) return await stop('agree', { next: v.next });
      await keepTyped(id); if (!(await pilot(id))?.on) return; await steer(id, { phase: 'next', page: S.page + 1 }); await setPend(id, { moved: 0 }); await pressIn(id, v.f, 'next');
      const m = await moved(id, v); if (m === null) return await stop('closed'); if (!m) { const n = await look(id), ok = n && n.sig !== v.sig; if (ok) continue; await steer(id, { page: S.page }); return n?.missing.length || n?.errors.length ? await stop('you', { need: n.missing, errors: n.errors }) : await stop('stuck', { next: v.next }); }
    }
    await stop('lost');
  } catch (e) { console.warn('autopilot', e.message); await stop('stuck').catch(() => {}); } finally { if (running.get(id)?.me === me) running.delete(id); }
}
const pressIn = async (id, f, kind) => (await within(chrome.scripting.executeScript({ target: { tabId: id, frameIds: [f || 0] }, func: k => globalThis.OpekharPilot?.press(k), args: [kind] }), 6000).catch(() => []))[0]?.result;
// The panel and the list ask every few seconds. If the browser put this script to sleep in the middle, or a page swallowed an answer, it goes on from here
async function beat(id) { const S = await pilot(id), r = running.get(id); if (!S?.on || !['look', 'open', 'fill', 'next'].includes(S.phase) || r && Date.now() - r.at < 60000) return; running.delete(id); drive(id); }

// What the person typed on this page is kept for the next form, in this browser only. Long texts and anything with this company's name are not.
async function keepTyped(id) {
  if (await get('remember') === false) return; const S = await pilot(id), r = (await get('resumes') || []).find(x => x.id === S?.doc), a = await get('answers') || {}, mine = [...Object.values(r?.p || {}), ...Object.values(a), r?.about, r?.letterBody].filter(Boolean), org = S?.job?.org || S?.label?.org || ''; if (!S?.hands) return;
  const l = (await chrome.scripting.executeScript({ target: { tabId: id, allFrames: true }, func: m => globalThis.OpekharFill?.learn(m), args: [mine] }).catch(() => [])).flatMap(x => x.result || []).filter(x => x.a.length <= 160 && !(org && (x.a + x.q).toLowerCase().includes(org.toLowerCase()))); if (!l.length) return;
  await alone(async () => { const old = (await get('learned') || []).filter(o => !l.some(n => n.q === o.q)); await put({ learned: [...l.map(x => ({ ...x, org })), ...old].slice(0, 200) }); }); await steer(id, { saved: [...new Set([...S.saved, ...l.map(x => x.q)])] });
}

// ---------- several jobs in a row: each one is filled in up to the last page, then the next begins ----------
const roundOf = async () => await get('round') || null, setRound = f => alone(async () => { const R = await roundOf(); if (!R) return null; f(R); await put({ round: R }); return R; });
async function inRound(id, S) {
  if (!S.round) return; const state = { you: 'you', login: 'you', agree: 'you', stuck: 'you', frame: 'you', closed: 'you', lost: 'lost', ready: 'ready', sent: 'sent' }[S.phase]; const R = await setRound(R => { const x = R.list.find(y => y.id === S.round); if (!x) return; x.tab = id; x.state = state || 'run'; x.left = S.need?.length || 0; x.filled = S.filled; });
  if (R?.on && state && state !== 'sent' && !S.hands) nextJob(id);
}
let stepping = false;
async function nextJob(from) {
  if (stepping) return; stepping = true; try {
    const R = await roundOf(), x = R?.on && R.list.find(y => y.state === 'wait'); if (!R?.on) return; if (!x) { if (!R.list.some(y => y.state === 'run')) { await setRound(r => { r.on = false; }); const c = await chrome.tabs.get(R.home).catch(() => null); if (c) chrome.tabs.update(c.id, { active: true }); } return; }
    if (from !== undefined) await nap(900); const t = await chrome.tabs.create({ url: x.url, active: true, ...(R.window ? { windowId: R.window } : {}) }).catch(() => chrome.tabs.create({ url: x.url })); await setRound(r => { const y = r.list.find(z => z.id === x.id); y.state = 'run'; y.tab = t.id; y.since = Date.now(); });
    const s = await start(t.id, { doc: x.doc, job: { role: x.role, org: x.org, url: x.url }, round: x.id }); if (s.error) { await setRound(r => { const y = r.list.find(z => z.id === x.id); y.state = s.error === 'never' ? 'self' : 'lost'; }); stepping = false; return nextJob(); }
  } finally { stepping = false; }
}
// The next job that waits for the person: ready ones first
async function nextOpen(id) { const R = await roundOf(), S = await pilot(id); if (!R) return; const l = R.list.filter(x => x.id !== S?.round && x.tab), x = l.find(y => y.state === 'ready') || l.find(y => y.state === 'you' || y.state === 'lost'); if (x && await chrome.tabs.update(x.tab, { active: true }).then(() => true, () => false)) return; if (R.list.some(y => y.state === 'wait')) { await setRound(r => { r.on = true; }); return nextJob(); } if (R.home) await chrome.tabs.update(R.home, { active: true }).catch(() => {}); }

const PILOT = { beat: tab => beat(tab),
  start: (tab, m) => start(tab, { doc: m.id }), go: async tab => { const S = await pilot(tab); if (S) { await steer(tab, { on: true, phase: 'look' }); drive(tab); } }, full: async tab => { const S = await pilot(tab), v = S?.phase === 'you' && await look(tab); if (v) v.missing.length ? (await steer(tab, { need: v.missing }), guard(tab, 'you')) : (await steer(tab, { phase: 'soon', need: [], errors: [] }), guard(tab, 'soon')); },
  less: async tab => { const S = await pilot(tab), v = S?.phase === 'you' && await look(tab); if (v?.missing.length) await steer(tab, { need: v.missing, errors: [] }); },
  change: async tab => { const S = await pilot(tab); if (!S?.on) return; const p = (await pend())[tab]; if (S.phase === 'ready' && p?.clicked) return; if (S.phase === 'ready') { const v = await look(tab); if (!v?.n) return guard(tab, 'ready'); } await steer(tab, { phase: 'look', page: S.page + (S.filled && ['agree', 'stuck', 'ready'].includes(S.phase) ? 1 : 0) }); drive(tab); }, wait: async tab => { await steer(tab, { phase: 'you' }); }, pause: async tab => { await steer(tab, { on: false, phase: 'paused' }); guard(tab, ''); },
  stop: async tab => { const S = await pilot(tab); guard(tab, ''); if (S?.round) await setRound(R => { const x = R.list.find(y => y.id === S.round); if (x && x.state !== 'sent') x.state = 'skip'; }); await steer(tab, null); }, state: async tab => pilot(tab), hands: async tab => { const S = await pilot(tab); if (S && !S.hands) await steer(tab, { hands: true }); },
  show: (tab, m) => chrome.scripting.executeScript({ target: { tabId: tab, frameIds: [m.f || 0] }, func: (i, made) => i < 0 ? globalThis.OpekharPilot?.showSend() : globalThis.OpekharPilot?.show(i, made), args: [m.i, !!m.made] }).then(l => l[0]?.result, () => false),
  put: async (tab, m) => { const ok = (await chrome.scripting.executeScript({ target: { tabId: tab, frameIds: [m.f || 0] }, func: (i, t) => globalThis.OpekharFill?.put(i, t), args: [m.i, String(m.text).slice(0, 8000)] }).catch(() => []))[0]?.result; if (ok) { const S = await pilot(tab), v = await look(tab), org = S?.job?.org || S?.label?.org || ''; await alone(async () => { const old = (await get('learned') || []).filter(z => z.q !== m.q); await put({ learned: [{ q: m.q, a: String(m.text), org }, ...old].slice(0, 200) }); }); if (v && S) { await steer(tab, { need: v.missing, opt: S.opt.filter(o => o.t !== m.t) }); if (!v.missing.length && S.phase === 'you') { await steer(tab, { phase: 'soon' }); } guard(tab, v.missing.length ? 'you' : 'soon'); } } return !!ok; },
  forget: async tab => { const S = await pilot(tab); if (!S) return; await alone(async () => { await put({ learned: (await get('learned') || []).filter(x => !S.saved.includes(x.q)) }); }); await steer(tab, { saved: [] }); }, next: tab => nextOpen(tab), undo: async tab => { await chrome.scripting.executeScript({ target: { tabId: tab, allFrames: true }, func: () => globalThis.OpekharFill?.undo() || 0 }).catch(() => {}); await setPend(tab, null); await PILOT.stop(tab); },
  // The person pressed send, but the page says nothing we understand
  unsure: async tab => { const S = await pilot(tab); if (S?.phase === 'ready' && (await pend())[tab]?.clicked) await steer(tab, { asked: true }); }, yes: tab => sent(tab), notyet: async tab => { await setPend(tab, { clicked: false }); await steer(tab, { asked: false }); },
  sent: async tab => { const S = await pilot(tab); if (S) { const R = S.round && await roundOf(); await steer(tab, { phase: 'sent', on: false, need: [], opt: [], more: R ? R.list.filter(x => x.id !== S.round && ['ready', 'you', 'wait', 'lost'].includes(x.state)).length : 0 }); } }
};
// Another page in the same tab: sign-in done, a new step, or a site of its own for the form
async function arrived(id) { const S = await pilot(id); if (!S) return; await paint(id, S); if (S.on && ['login', 'lost', 'closed', 'agree', 'stuck', 'you', 'soon'].includes(S.phase)) { await steer(id, { phase: 'look', page: S.page + (S.filled && ['agree', 'stuck'].includes(S.phase) ? 1 : 0) }); drive(id); } }
chrome.tabs.onUpdated.addListener((id, c) => { if (c.status === 'complete') arrived(id).catch(() => {}); });
chrome.tabs.onRemoved.addListener(async id => { const S = await pilot(id); if (!S) return; if (S.round) await setRound(R => { const x = R.list.find(y => y.id === S.round); if (x && !['sent', 'skip'].includes(x.state)) x.state = 'skip'; }); await steer(id, null); if (S.round) nextJob(); });
// "Apply" opened a second tab: go on there
chrome.tabs.onCreated.addListener(async t => { const S = t.openerTabId && await pilot(t.openerTabId); if (!S?.on || !['open', 'lost'].includes(S.phase) || t.url?.startsWith('chrome')) return; await steer(t.openerTabId, { on: false, moved: true }); await steer(t.id, { ...S, phase: 'look', moved: false }); await steer(t.openerTabId, null); drive(t.id); });

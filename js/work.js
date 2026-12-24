// The official wording: 13,000 short job tasks and 28,000 job titles from the O*NET database (US Department of Labor, CC BY 4.0,
// shortened and adapted). A plain list, searched on this device. Loaded only when somebody asks for wording help.
const Work = (() => {
  let data = null, wait = null, idx = null, names = null; const { bag } = Rewrite, src = new URL('../data/work.json?v=23', document.currentScript?.src || 'http://localhost/js/work.js');
  const norm = t => ' ' + (t || '').toLowerCase().replace(/[^\p{L}\d]+/gu, ' ').trim() + ' ', one = t => t.replace(/([^s])s(?= )/g, '$1');
  const use = d => { data = d.l; names = new Map(); data.forEach((o, i) => { for (const t of [o[0], ...o[0].split(/,| and /), ...o[1].split('|')]) { const k = one(norm(t)); if (k.trim().length > 2 && !names.has(k)) names.set(k, i); } }); return true; };
  const load = () => data ? Promise.resolve(true) : wait ||= fetch(src).then(r => r.ok ? r.json() : Promise.reject()).then(use).catch(() => { wait = null; return false; });
  // The longest known title inside "Senior warehouse clerk (m/f/d)" wins
  function find(role) {
    if (!data) return null; const w = one(norm(role)).trim().split(' ').filter(Boolean); if (!w.length || !w[0]) return null;
    for (let n = Math.min(4, w.length); n; n--) for (let i = w.length - n; i >= 0; i--) { const k = ` ${w.slice(i, i + n).join(' ')} `; if (names.has(k) && (n > 1 || k.trim().length > 4 && !(w.length > 1 && /^ (?:assistant|agent|manager|officer|clerk|worker|leader|supervisor|analyst|technician|engineer|specialist|operator|director|coordinator|consultant|representative|trainer|student|intern|trainee|lead|head|owner|planner|designer|helper|attendant|associate|advisor|adviser|inspector|teacher|editor) $/.test(k)))) return data[names.get(k)]; }
    return null;
  }
  // Only the verbs that lead the sentence change: "Take pictures and process them", but "work with staff to plan and develop"
  const say = (t, now) => now ? t : t.replace(/^[A-Z][a-z]+/, w => Improve.cap(Improve.past(w.toLowerCase()))), plain = t => ![...t.matchAll(/(?:,| and|, and) ([a-z]+)\b/g)].some(m => Improve.V.get(m[1]) === m[1]);   // a second verb would need its own past form
  const duties = (role, n = 6, now = true) => { const o = find(role); return o ? o[2].filter(t => t.length < 100 && (now || plain(t))).slice(0, n).map(t => say(t, now)) : []; };
  function similar(text, role, now = true, max = 2, have = []) {
    if (!data) return []; if (!idx) { idx = []; const df = new Map(); data.forEach((o, i) => o[2].forEach(t => { const b = bag(t); idx.push([t, i, b]); for (const k of b) df.set(k, (df.get(k) || 0) + 1); })); idx.w = k => Math.log(idx.length / (1 + (df.get(k) || 0))); idx.forEach(x => { x.push(Math.sqrt([...x[2]].reduce((s, k) => s + idx.w(k) ** 2, 0))); }); }
    const q = bag(text), me = find(role), mine = me ? data.indexOf(me) : -1; if (q.size < 2) return []; const qn = Math.sqrt([...q].reduce((s, k) => s + idx.w(k) ** 2, 0));
    const top = idx.map(x => { let s = 0, n = 0; for (const k of x[2]) if (q.has(k)) { s += idx.w(k) ** 2; n++; } return [x[0], n > 1 ? s / (x[3] * qn) * (x[1] === mine ? 1.7 : me && data[x[1]][3] === me[3] ? 1.2 : me ? .6 : .9) : 0, x[2]]; }).filter(x => x[1] > .4 && (now || plain(x[0]))).sort((a, b) => b[1] - a[1]).slice(0, 25);
    const out = [], seen = have.map(t => bag(t)); for (const [t, , b] of top) { if (out.length >= max) break; const near = seen.some(s => [...b].filter(k => s.has(k)).length / Math.min(b.size, s.size || 1) > .85); if (!near) { out.push(say(t, now)); seen.push(b); } } return out;
  }
  return { load, find, duties, similar, use, get ready() { return !!data; } };
})();

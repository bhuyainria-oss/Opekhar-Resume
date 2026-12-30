// The application tracker: board with drag and drop, list, search and statistics. All of it runs on this device.
const Track = (() => {
  const { esc, uid } = Resume, STAGES = ['Saved', 'Applied', 'Interview', 'Offer', 'Closed'], ENDS = ['No answer', 'Rejected', 'I withdrew', 'Job was cancelled'], LATE = 14;
  const iso = (d = new Date()) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  const isDay = s => /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(new Date(s + 'T12:00')), noon = s => new Date(s + 'T12:00'), MON = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
  const dayOf = t => { const m = String(t).trim().match(/^(\d{1,2}) ([A-Za-z]{3})[a-z]* (\d{4})$/), k = m ? MON.indexOf(m[2].toLowerCase()) : -1; return k < 0 ? '' : `${m[3]}-${String(k + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`; };
  const between = (a, b) => Math.round((noon(b) - noon(a)) / 864e5), plus = (s, n) => { const d = noon(s); d.setDate(d.getDate() + n); return iso(d); };
  const nice = s => noon(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(s.slice(0, 4) === iso().slice(0, 4) ? {} : { year: 'numeric' }) }), many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

  // ---------- one job ----------
  // "log" says when a job reached which stage. An empty day means: it happened, but nobody noted when.
  function clean(j) {
    const t = (k, n = 300) => String(j?.[k] ?? '').slice(0, n), stage = STAGES.includes(j?.stage) ? j.stage : 'Saved', date = t('date', 40);
    let log = (Array.isArray(j?.log) ? j.log : []).filter(x => Array.isArray(x) && STAGES.includes(x[0])).slice(0, 5).map(x => [x[0], isDay(x[1]) ? x[1] : '']);
    log = log.filter((x, i) => log.findIndex(y => y[0] === x[0]) === i).sort((a, b) => STAGES.indexOf(a[0]) - STAGES.indexOf(b[0]));
    if (log.at(-1)?.[0] !== stage) { log = [['Saved', dayOf(date)]]; if (stage !== 'Saved') log.push(...(stage === 'Applied' ? [] : [['Applied', '']]), [stage, '']); }   // jobs from before the log existed
    return { id: typeof j?.id === 'string' && /^\w{3,20}$/.test(j.id) ? j.id : uid(), role: t('role'), org: t('org'), stage, date, url: /^https?:\/\//i.test(t('url', 1000)) ? t('url', 1000) : '', due: isDay(t('due')) ? t('due') : '', time: /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t('time', 5)) ? t('time', 5) : '', place: t('place', 160), pay: t('pay', 80), who: t('who', 200), note: t('note', 3000), doc: /^\w{3,20}$/.test(t('doc')) ? t('doc') : '', end: stage === 'Closed' && ENDS.includes(j?.end) ? j.end : '', log };
  }
  const at = (j, s) => j.log.find(x => x[0] === s)?.[1], has = (j, s) => j.log.some(x => x[0] === s);
  function move(j, stage, day = iso()) {
    if (j.stage === stage) return; const a = STAGES.indexOf(stage), seen = j.log.findIndex(x => x[0] === stage);
    if (a < STAGES.indexOf(j.stage) && seen >= 0) j.log = j.log.slice(0, seen + 1); else j.log = [...j.log.filter(x => STAGES.indexOf(x[0]) < a), [stage, day]];
    j.stage = stage; if (stage !== 'Closed') j.end = '';
  }

  // ---------- applications the browser extension saw being sent ----------
  const where = u => { try { const x = new URL(u), q = [...x.searchParams].filter(([k]) => !/^utm_|^gh_src$|^source$|^src$|^ref$|^referrer$|^lever-|token|session|^language$/i.test(k)).sort().join('&'); return x.hostname.replace(/^www\./, '') + x.pathname.replace(/\/(?:apply|application|applications\/new|bewerben)\/?$/i, '').replace(/\/$/, '') + (q && '?' + q); } catch { return ''; } };
  const bare = s => String(s).toLowerCase().normalize('NFKD').replace(/\((?:[mwfdxhi*]\s*[/|]\s*)+[mwfdxhi*]\)|\((?:all genders|gn)\)/g, '').replace(/[^\p{L}\d]+/gu, '');
  // Finds the job in the list or adds it. A job that is already further along stays where it is. Gives back what changed.
  function took(jobs, list, docs, today = iso()) {
    const out = []; for (const x of list) { if (!/^\w{3,20}$/.test(x?.id || '')) continue;
      const day = isDay(x?.date) && x.date <= today ? x.date : today, n = clean({ id: x?.id, role: String(x?.role || '').trim() || 'Application', org: String(x?.org || '').trim(), url: x?.url, doc: docs.has(x?.doc) ? x.doc : '', date: noon(day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }), stage: 'Saved' }), w = where(n.url); if (jobs.some(j => j.id === n.id)) continue;
      const j = jobs.find(j => w && where(j.url) === w) || jobs.find(j => bare(j.role) === bare(n.role) && bare(j.org) === bare(n.org) && n.org && (j.stage === 'Saved' || at(j, 'Applied') === day));
      if (j) { j.url ||= n.url; j.org ||= n.org; if (!docs.has(j.doc)) j.doc = n.doc; if (j.stage === 'Saved') { move(j, 'Applied', day); out.push(j); } } else { move(n, 'Applied', day); jobs.push(n); out.push(n); }
    } return out;
  }

  // ---------- the numbers ----------
  const met = j => has(j, 'Interview') || has(j, 'Offer'), sent = j => has(j, 'Applied') || met(j), sentOn = j => at(j, 'Applied') ?? at(j, 'Interview') ?? at(j, 'Offer') ?? '';
  const answered = j => met(j) || j.end === 'Rejected', answerOn = j => at(j, 'Interview') ?? at(j, 'Offer') ?? (j.end === 'Rejected' ? at(j, 'Closed') : '') ?? '';
  const last = j => j.log.map(x => x[1]).filter(Boolean).at(-1) || '', monday = s => { const d = noon(s); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return iso(d); };
  const SITES = { 'linkedin.com': 'LinkedIn', 'indeed.com': 'Indeed', 'stepstone.de': 'StepStone', 'xing.com': 'XING', 'glassdoor.com': 'Glassdoor', 'arbeitsagentur.de': 'Arbeitsagentur', 'monster.de': 'Monster' };
  const siteOf = j => { try { const h = new URL(j.url).hostname.replace(/^www\./, ''), k = Object.keys(SITES).find(s => h === s || h.endsWith('.' + s)); return k ? SITES[k] : h; } catch { return 'No link saved'; } };
  function stats(jobs, days = 0, titles = new Map(), today = iso()) {
    const from = days ? plus(today, 1 - days) : '', S = jobs.filter(j => sent(j) && (!from || sentOn(j) >= from)), n = f => S.filter(f).length;
    const waits = S.filter(j => at(j, 'Applied') && answerOn(j) && answerOn(j) >= at(j, 'Applied')).map(j => between(at(j, 'Applied'), answerOn(j))).sort((a, b) => a - b), mid = waits.length ? (waits[(waits.length - 1) >> 1] + waits[waits.length >> 1]) / 2 : null;
    const known = S.map(sentOn).filter(Boolean).sort(), span = days ? Math.ceil(days / 7) : known.length ? Math.floor(between(monday(known[0]), monday(today)) / 7) + 1 : 8, count = Math.max(6, Math.min(26, span)), start = plus(monday(today), -7 * (count - 1));
    const weeks = [...Array(count)].map((_, i) => { const a = plus(start, 7 * i), b = plus(a, 6), hit = d => d && d >= a && d <= b; return { from: a, to: b, sent: jobs.filter(j => sent(j) && hit(sentOn(j))).length, met: jobs.filter(j => met(j) && hit(at(j, 'Interview') ?? at(j, 'Offer'))).length }; });
    const by = f => { const m = new Map(); for (const j of S) { const k = f(j), r = m.get(k) || { name: k, sent: 0, met: 0 }; r.sent++; if (met(j)) r.met++; m.set(k, r); } return [...m.values()].sort((a, b) => b.sent - a.sent || b.met - a.met); };
    return { sent: S.length, answers: n(answered), met: n(met), offers: n(j => has(j, 'Offer')), silent: n(j => j.end === 'No answer'), wait: mid, waits: waits.length, weeks, week: weeks.at(-1).sent, undated: S.length - known.length, resumes: by(j => titles.get(j.doc) || 'No resume linked'), sites: by(siteOf) };
  }
  // What deserves attention today
  const todo = (jobs, today = iso()) => [
    ...jobs.filter(j => j.stage === 'Interview' && j.due > today && between(today, j.due) <= 3).map(j => ({ j, soon: true, t: `Interview ${between(today, j.due) === 1 ? 'tomorrow' : `in ${between(today, j.due)} days`}${j.time ? ' at ' + j.time : ''}` })),
    ...jobs.filter(j => j.due && j.due <= today && j.stage !== 'Closed').map(j => ({ j, t: j.due === today ? `${j.stage === 'Interview' ? 'Interview' : 'Next step'} is today${j.time ? ' at ' + j.time : ''}` : `Next step was on ${nice(j.due)}` })),
    ...jobs.filter(j => j.stage === 'Applied' && !j.due && at(j, 'Applied') && between(at(j, 'Applied'), today) >= LATE).map(j => ({ j, late: true, t: `No answer for ${between(at(j, 'Applied'), today)} days` })),
    ...jobs.filter(j => j.stage === 'Saved' && !j.due && at(j, 'Saved') && between(at(j, 'Saved'), today) >= 7).map(j => ({ j, t: `Saved ${between(at(j, 'Saved'), today)} days ago, not sent yet` }))];
  const cell = v => { v = String(v ?? ''); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return /[",;\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };   // the apostrophe stops a spreadsheet from running it as a formula
  const csv = (jobs, titles = new Map()) => '\ufeff' + [['Job title', 'Company', 'Stage', 'Saved on', 'Applied on', 'Interview from', 'Offer on', 'Closed on', 'Reason', 'Next step', 'Time', 'Place', 'Salary', 'Contact', 'Link', 'Resume', 'Notes'], ...jobs.map(j => [j.role, j.org, j.stage, ...STAGES.map(s => at(j, s)), j.end, j.due, j.time, j.place, j.pay, j.who, j.url, titles.get(j.doc), j.note])].map(r => r.map(cell).join(',')).join('\r\n');

  // ---------- a list from Excel or another tracker ----------
  const HEADS = { role: /^(?:job ?title|title|position|role|job|stelle|beruf|job name|position title)$/, org: /^(?:company|company name|employer|organi[sz]ation|firma|unternehmen|arbeitgeber)$/, stage: /^(?:stage|status|state|phase|progress|application status)$/, Saved: /^(?:saved on|date saved|added|date added|created|bookmarked)$/, Applied: /^(?:applied on|date applied|applied|application date|sent on|beworben am|datum|date)$/, Interview: /^(?:interview from|interview|interview date|interview on)$/, Offer: /^(?:offer on|offer date)$/, Closed: /^(?:closed on|date closed)$/, end: /^(?:reason|result|outcome)$/, due: /^(?:next step|next step on|follow[- ]?up|follow[- ]?up date|deadline|reminder|due|due date)$/, time: /^time$/, place: /^(?:place|location|city|ort)$/, pay: /^(?:salary|pay|salary range|max\.? salary|compensation|gehalt)$/, who: /^(?:contact|contact person|recruiter|contacts|hiring manager|ansprechpartner)$/, url: /^(?:link|url|job ?url|job link|posting|job posting url|website)$/, note: /^(?:notes?|comments?|remarks|notizen|description)$/ };
  function rows(text) {                                      // comma, semicolon or tab; quotes may hold line breaks
    text = text.replace(/^\ufeff/, '').replace(/^sep=(.)\r?\n/i, ''); const first = text.split(/\r?\n/)[0], sep = ['\t', ';', ','].sort((a, b) => first.split(b).length - first.split(a).length)[0], out = [[]]; let c = '', q = false;
    for (let i = 0; i < text.length; i++) { const x = text[i]; if (q) { if (x === '"') { if (text[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"' && !c.trim()) { q = true; c = ''; } else if (x === sep) { out.at(-1).push(c); c = ''; } else if (x === '\n') { out.at(-1).push(c); c = ''; out.push([]); } else if (x !== '\r') c += x; } out.at(-1).push(c); return out.filter(r => r.some(x => x.trim()));
  }
  function anyDay(v) {
    v = String(v || '').trim(); let m; if ((m = v.match(/^(\d{4})-(\d\d)-(\d\d)/))) return isDay(m[0]) ? m[0] : ''; if (dayOf(v)) return dayOf(v);
    if ((m = v.match(/^([A-Za-z]{3})[a-z]*\.? (\d{1,2}),? (\d{4})/))) return dayOf(`${m[2]} ${m[1]} ${m[3]}`); if ((m = v.match(/^(\d{1,2})([./-])(\d{1,2})\2(\d{2}|\d{4})\b/))) { let [d, k] = [+m[1], +m[3]]; if (k > 12 || m[2] === '/' && d <= 12 && k > 12) [d, k] = [k, d]; const y = m[4].length === 2 ? '20' + m[4] : m[4], x = `${y}-${String(k).padStart(2, '0')}-${String(d).padStart(2, '0')}`; return isDay(x) ? x : ''; } return '';
  }
  const stageOf = v => { v = String(v || '').toLowerCase(); return /reject|declin|closed|no answer|withdr|cancel|archiv|absage|ghost|not selected/.test(v) ? 'Closed' : /offer|accept|hired|zusage|angebot/.test(v) ? 'Offer' : /interview|screen|assessment|gespräch|test|round/.test(v) ? 'Interview' : /appl|sent|submitted|beworben|waiting|pending|review/.test(v) ? 'Applied' : 'Saved'; };
  // Gives back the new jobs and how many were there already
  function read(text, jobs = [], today = iso()) {
    const l = rows(text), h = (l[0] || []).map(x => { const k = x.trim().toLowerCase().replace(/[:*]/g, ''); return Object.keys(HEADS).find(n => HEADS[n].test(k)) || ''; }); if (!h.includes('role') && !h.includes('org')) return null; let twice = 0; const out = [];
    for (const r of l.slice(1, 1001)) { const v = {}; h.forEach((k, i) => { if (k && !v[k]) v[k] = String(r[i] || '').trim().replace(/^'(?=[=+\-@])/, ''); }); if (!v.role && !v.org) continue;
      const stage = v.stage ? stageOf(v.stage) : v.Closed ? 'Closed' : v.Offer ? 'Offer' : v.Interview ? 'Interview' : v.Applied ? 'Applied' : 'Saved', a = STAGES.indexOf(stage), log = STAGES.filter((s, i) => i === 0 || i === a || i < a && (i === 1 || v[s])).map(s => [s, anyDay(v[s])]), end = ENDS.find(e => e.toLowerCase() === (v.end || '').toLowerCase()) || (stage === 'Closed' ? /reject|declin|absage|not sel/i.test(v.stage + v.end) ? 'Rejected' : /withdr/i.test(v.stage + v.end) ? 'I withdrew' : /cancel/i.test(v.stage + v.end) ? 'Job was cancelled' : /answer|ghost/i.test(v.stage + v.end) ? 'No answer' : '' : '');
      if (!log[0][1] && log[1]?.[1]) log[0][1] = log[1][1]; const day = log[0][1] || today, n = clean({ role: v.role || 'Application', org: v.org, stage, date: noon(day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }), url: /^[\w-]+(?:\.[\w-]+)+\//.test(v.url || '') ? 'https://' + v.url : v.url, due: anyDay(v.due), time: v.time, place: v.place, pay: v.pay, who: v.who, note: v.note, end, log });
      if ([...jobs, ...out].some(j => bare(j.role) === bare(n.role) && bare(j.org) === bare(n.org) && (!where(n.url) || !where(j.url) || where(n.url) === where(j.url)))) { twice++; continue; } out.push(n); }
    return { jobs: out, twice };
  }

  // ---------- search ----------
  const FILTERS = [['all', 'All', () => true], ['due', 'Needs attention', (j, x) => x.late.has(j)], ['open', 'Waiting for an answer', j => j.stage === 'Applied'], ['talks', 'Interviews', j => j.stage === 'Interview'], ['noresume', 'No resume linked', (j, x) => !x.titles.has(j.doc)]];
  const plain = s => String(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ß/g, 'ss');
  function find(jobs, q, f, titles) { const w = plain(q).split(/\s+/).filter(Boolean), x = { titles, late: new Set(todo(jobs).map(t => t.j)) }, ok = FILTERS.find(y => y[0] === f)?.[2] || (() => true); return jobs.filter(j => ok(j, x) && (!w.length || (t => w.every(y => t.includes(y)))(plain([j.role, j.org, j.place, j.who, j.note, j.url, j.stage, j.end, titles.get(j.doc) || ''].join(' '))))); }

  // ---------- what you see ----------
  function make(E) {                                         // E: what the builder lends (jobs, resumes, dialogs, saving)
    const $ = i => document.getElementById(i), F = $('form'); let ui = { mode: 'board', q: '', f: 'all', sort: 'last', down: true, days: 90, goal: 10 }, before = null, hush = 0;
    try { const s = JSON.parse(localStorage.getItem('opekhar.track')) || {}; if (['board', 'list', 'stats'].includes(s.mode)) ui.mode = s.mode; if (s.goal >= 1 && s.goal <= 99) ui.goal = Math.round(s.goal); if ([30, 90, 0].includes(s.days)) ui.days = s.days; } catch { /* only comfort */ }
    const keep = () => { try { localStorage.setItem('opekhar.track', JSON.stringify({ mode: ui.mode, goal: ui.goal, days: ui.days })); } catch { /* only comfort */ } };
    const titles = () => new Map(E.docs().map(d => [d.id, d.title])), J = id => E.jobs().find(j => j.id === id), due = j => j.due ? `<small class="${j.due <= iso() && j.stage !== 'Closed' ? 'err' : ''}">${j.stage === 'Interview' ? 'Interview' : 'Next step'} ${nice(j.due)}${j.time ? ', ' + j.time : ''}</small>` : '';
    const card = (j, T) => `<div class="card" data-id="${j.id}"><button type="button" class="cname" data-t="open"><b>${esc(j.role)}</b>${j.org ? `<span>${esc(j.org)}</span>` : ''}</button><button type="button" class="ic hold" data-t="move" aria-label="Move ${esc(j.role)}, now in ${j.stage}. Arrow keys move it, Enter opens the list of stages">⠿</button><small>${j.stage === 'Closed' && j.end ? esc(j.end) + (last(j) ? ', ' + nice(last(j)) : '') : last(j) ? `${j.stage === 'Interview' ? 'Invited' : j.stage} ${nice(last(j))}` : `Added ${esc(j.date)}`}</small>${j.place || j.pay ? `<small class="cut">${esc([j.place, j.pay].filter(Boolean).join(' · '))}</small>` : ''}${due(j)}${j.note ? `<small class="cut">${esc(j.note)}</small>` : ''}${j.stage === 'Saved' && j.url ? '<button type="button" class="add" data-t="apply">Apply now</button>' : T.has(j.doc) ? `<button type="button" class="add" data-t="doc">Open resume</button>` : ''}</div>`;
    const board = (l, T) => `<div class="board" tabindex="0" role="region" aria-label="Applications by stage">${STAGES.map(s => { const c = l.filter(j => j.stage === s); return `<div class="lane" data-s="${s}"><h3>${s} <span>${c.length}</span></h3><div class="cards">${c.map(j => card(j, T)).join('')}</div></div>`; }).join('')}</div>`;
    const COLS = [['role', 'Job'], ['stage', 'Stage'], ['sent', 'Applied'], ['due', 'Next step'], ['last', 'Last change']], val = { role: j => plain(j.role), stage: j => STAGES.indexOf(j.stage), sent: j => at(j, 'Applied') || '', due: j => j.due, last };
    const table = (l) => { const v = val[ui.sort], s = [...l].sort((a, b) => { const x = v(a), y = v(b); if (x === '' || y === '') return x === y ? 0 : x === '' ? 1 : -1; return (x < y ? -1 : x > y ? 1 : 0) * (ui.down ? -1 : 1); }); return `<div class="tablebox" tabindex="0" role="region" aria-label="List of applications"><table class="jobs"><thead><tr>${COLS.map(([k, n]) => `<th scope="col" class="c-${k}" ${ui.sort === k ? `aria-sort="${ui.down ? 'descending' : 'ascending'}"` : ''}><button type="button" data-t="sort" data-k="${k}">${n}<span aria-hidden="true">${ui.sort === k ? ui.down ? ' ↓' : ' ↑' : ''}</span></button></th>`).join('')}</tr></thead><tbody>${s.map(j => `<tr data-id="${j.id}"><th scope="row"><button type="button" class="cname" data-t="open"><b>${esc(j.role)}</b>${j.org ? `<span>${esc(j.org)}</span>` : ''}</button></th><td><select data-t="stage" aria-label="Stage of ${esc(j.role)}">${STAGES.map(x => `<option ${x === j.stage ? 'selected' : ''}>${x}</option>`).join('')}</select></td><td class="c-sent">${at(j, 'Applied') ? nice(at(j, 'Applied')) : '–'}</td><td class="${j.due && j.due <= iso() && j.stage !== 'Closed' ? 'err' : ''}">${j.due ? nice(j.due) : '–'}</td><td class="c-last">${last(j) ? nice(last(j)) : '–'}</td></tr>`).join('')}</tbody></table></div>`; };
    const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '–';
    function chart(w, k, name, goal) {
      const top = Math.max(goal || 0, ...w.map(x => x[k]), k === 'met' ? 2 : 4), H = k === 'met' ? 64 : 150, best = w.reduce((b, x, i) => x[k] > 0 && x[k] >= (w[b]?.[k] || 0) ? i : b, -1), step = Math.ceil(w.length / 6);
      return `<figure class="viz"><figcaption>${name}</figcaption><div class="plot" style="height:${H}px">${goal ? `<span class="goal" style="bottom:${goal / top * 100}%"><i>Goal ${goal}</i></span>` : ''}${w.map((x, i) => `<button type="button" class="wk" data-tip="${nice(x.from)} to ${nice(x.to)}: ${many(x[k], k === 'met' ? 'interview' : 'application')}" aria-label="${nice(x.from)} to ${nice(x.to)}: ${many(x[k], k === 'met' ? 'interview' : 'application')}">${i === best || i === w.length - 1 && x[k] ? `<b style="bottom:${x[k] / top * 100}%">${x[k]}</b>` : ''}<i style="height:${x[k] / top * 100}%"></i></button>`).join('')}</div><div class="xs" aria-hidden="true">${w.map((x, i) => `<span>${(w.length - 1 - i) % step === 0 ? nice(x.from) : ''}</span>`).join('')}</div></figure>`;
    }
    const group = (t, h, l) => `<section><h3>${t}</h3><table class="nums"><thead><tr><th scope="col">${h}</th><th scope="col">Sent</th><th scope="col">Interviews</th></tr></thead><tbody>${l.slice(0, 8).map(r => `<tr><th scope="row">${esc(r.name)}</th><td>${r.sent}</td><td>${r.met} <small>${pct(r.met, r.sent)}</small></td></tr>`).join('')}</tbody></table></section>`;
    function numbers() {
      const T = titles(), s = stats(E.jobs(), ui.days, T), now = todo(E.jobs()).slice(0, 6), few = s.sent && s.sent < 10;
      const step = [['Sent', s.sent], ['Interview', s.met], ['Offer', s.offers]];
      return `<div class="chips small" role="group" aria-label="Time">${[[30, 'Last 30 days'], [90, 'Last 90 days'], [0, 'All time']].map(([d, n]) => `<button type="button" data-t="days" data-k="${d}" aria-pressed="${ui.days === d}">${n}</button>`).join('')}</div>
        ${now.length ? `<section class="now"><h3>To do now</h3><ul>${now.map(x => `<li data-id="${x.j.id}"><button type="button" class="cname" data-t="open"><b>${esc([x.j.role, x.j.org].filter(Boolean).join(', '))}</b><span>${x.t}</span></button>${x.late ? '<button type="button" class="add" data-t="nudge">Write a follow-up</button>' : x.soon && T.has(x.j.doc) ? '<button type="button" class="add" data-t="talk">Practise now</button>' : ''}</li>`).join('')}</ul></section>` : ''}
        <section class="week"><h3>This week</h3><p><b class="big">${s.week}</b> of ${ui.goal} applications</p><div class="bar"><i style="width:${Math.min(100, s.week / ui.goal * 100)}%"></i></div><div class="goalset"><span>Weekly goal</span><button type="button" class="ic" data-t="goal" data-k="-1" aria-label="Lower goal">−</button><output aria-live="polite">${ui.goal}</output><button type="button" class="ic" data-t="goal" data-k="1" aria-label="Higher goal">+</button></div></section>
        ${s.sent ? `<div class="tiles"><div><b>${s.sent}</b><span>Applications sent</span></div><div><b>${pct(s.answers, s.sent)}</b><span>Got an answer, ${s.answers} of ${s.sent}</span></div><div><b>${pct(s.met, s.sent)}</b><span>Led to an interview, ${s.met} of ${s.sent}</span></div><div><b>${s.wait === null ? '–' : s.wait % 1 ? s.wait.toFixed(1) : s.wait}</b><span>${s.wait === null ? 'Days until an answer. Not known yet' : `Days until an answer, typical of ${many(s.waits, 'answer')}`}</span></div></div>
        ${few ? '<p class="hint">With fewer than 10 applications, one answer changes the percentages a lot. Read them as a first sign only.</p>' : ''}
        <div class="figs">${chart(s.weeks, 'sent', 'Applications per week', ui.goal)}${chart(s.weeks, 'met', 'New interviews per week')}</div>
        <details class="proof"><summary>Show the weeks as a table ▾</summary><table class="nums"><thead><tr><th scope="col">Week from</th><th scope="col">Sent</th><th scope="col">Interviews</th></tr></thead><tbody>${s.weeks.map(w => `<tr><th scope="row">${nice(w.from)}</th><td>${w.sent}</td><td>${w.met}</td></tr>`).join('')}</tbody></table></details>
        <section><h3>From application to offer</h3><ol class="funnel">${step.map(([n, v], i) => `<li><span>${n}</span><div><i style="width:${v / s.sent * 100}%"></i></div><b>${v}${i ? ` <small>${pct(v, step[i - 1][1])} of ${step[i - 1][0] === 'Sent' ? 'sent' : 'interviews'}</small>` : ''}</b></li>`).join('')}</ol>${s.met ? `<p class="hint">${Math.round(s.sent / s.met) < 2 ? 'Almost every application led to an interview.' : `One interview for about every ${Math.round(s.sent / s.met)} applications.`}</p>` : ''}</section>
        <div class="two">${group('Which resume works best', 'Resume', s.resumes)}${group('Where you found the jobs', 'Site', s.sites)}</div>${s.undated && !ui.days ? `<p class="hint">${many(s.undated, 'job')} without a date ${s.undated > 1 ? 'are' : 'is'} counted in the totals, but not in the weeks. Open the job to add the date.</p>` : ''}`
        : `<p class="hint empty">${E.jobs().some(sent) ? 'No applications in this time. Choose a longer time above.' : 'Your numbers appear here as soon as a job moves to Applied.'}</p>`}
        <button type="button" class="btn alt" data-t="csv">Save as a table for Excel</button><button type="button" class="btn alt" data-t="cals">Save all dates to my calendar</button><button type="button" class="btn alt" data-t="load">Add jobs from a table (CSV)</button>`;
    }
    const inner = () => { const l = find(E.jobs(), ui.q, ui.f, titles()), all = E.jobs().length; return ui.mode === 'stats' ? numbers() : `${ui.q || ui.f !== 'all' ? `<p class="hint" role="status">${l.length ? `${l.length} of ${many(all, 'job')}` : 'Nothing found. Try another word or filter.'}</p>` : ''}${ui.mode === 'list' ? l.length ? table(l) : all ? '' : '<p class="hint empty">Add your first job above.</p>' : board(l, titles())}`; };
    const html = () => `<div class="thead"><h2>Applications</h2><div class="subs" role="group" aria-label="View">${[['board', 'Board'], ['list', 'List'], ['stats', 'Statistics']].map(([k, n]) => `<button type="button" data-t="mode" data-k="${k}" aria-pressed="${ui.mode === k}">${n}</button>`).join('')}</div><button type="button" class="btn alt adder" data-t="add" aria-expanded="false" ${ui.mode === 'stats' ? 'hidden' : ''}>+ Add job</button><button type="button" class="btn alt" data-t="forms">Fill in a form</button>${E.jobs().some(j => j.stage === 'Saved') ? '<button type="button" class="btn" data-t="round">Apply to saved jobs</button>' : ''}</div>
      ${ui.mode === 'stats' ? '' : `<form id="jobform" class="addjob"><label>Job title<input id="j-role" required maxlength="150"></label><label>Company<input id="j-org" maxlength="150"></label><button class="btn">Add job</button></form>
      <div class="tools"><label class="find"><span class="skip">Search your jobs</span><input type="search" id="t-q" placeholder="Search job, company or note" value="${esc(ui.q)}" autocomplete="off"></label><div class="chips small" role="group" aria-label="Show">${FILTERS.map(([k, n]) => `<button type="button" data-t="filter" data-k="${k}" aria-pressed="${ui.f === k}">${n}</button>`).join('')}</div></div>`}<div id="t-body">${inner()}</div>`;
    const again = () => { const b = $('t-body'); if (!b) return; const x = b.querySelector('.board')?.scrollLeft || 0; b.innerHTML = inner(); const n = b.querySelector('.board'); if (n) n.scrollLeft = x; };

    // ---------- moving, with a way back ----------
    function snack(t, buttons = []) {
      let s = $('snack'); if (!s) { s = document.createElement('div'); s.id = 'snack'; s.setAttribute('role', 'status'); document.body.append(s); }
      s.innerHTML = `<span>${esc(t)}</span><div>${buttons.map((b, i) => `<button type="button" data-i="${i}">${esc(b[0])}</button>`).join('')}<button type="button" data-i="x" aria-label="Close this note">×</button></div>`; s.hidden = false;
      clearTimeout(hush); const off = () => { s.hidden = true; }, soon = () => { clearTimeout(hush); hush = setTimeout(off, 12000); }; soon(); s.onpointerenter = s.onfocusin = () => clearTimeout(hush); s.onpointerleave = s.onfocusout = soon;
      s.onclick = e => { const b = e.target.closest('button'); if (!b) return; off(); buttons[b.dataset.i]?.[1](); };
    }
    const undo = () => { if (!before) return; E.setJobs(JSON.parse(before).map(clean)); before = null; E.persist(); again(); snack('Moved back'); };
    function put(id, stage, next = '') {                      // next: the card it lands in front of
      const l = [...E.jobs()], j = J(id); if (!j) return; const was = JSON.stringify(l), from = j.stage; move(j, stage);
      const i = l.indexOf(j); l.splice(i, 1); const k = next ? l.findIndex(x => x.id === next) : -1; k >= 0 ? l.splice(k, 0, j) : from === stage || next === '' ? l.push(j) : l.splice(i, 0, j);
      E.setJobs(l); if (JSON.stringify(l) === was) return again(); before = was; E.persist(); again(); if (from === stage) return;
      const back = ['Undo', undo];
      if (stage === 'Closed') snack('Closed. What happened?', [...ENDS.map(e => [e, () => { j.end = e; E.persist(); again(); }]), back]);
      else if (stage === 'Interview') snack('Moved to Interview', [['Set the date', () => open(j)], back]); else snack(`Moved to ${stage}`, [back]);
    }
    const focusOn = (id, t) => document.querySelector(`#t-body [data-id="${id}"] [data-t=${t}]`)?.focus();
    function chooser(j) {
      E.show(`<h2>Move to</h2><p>${esc([j.role, j.org].filter(Boolean).join(', '))}</p><div class="opts">${STAGES.map(s => `<button type="button" data-g="${s}" ${s === j.stage ? 'disabled' : ''}>${s}${s === j.stage ? '<small>It is here now</small>' : ''}</button>`).join('')}</div><button type="button" class="btn alt" data-d="close">Cancel</button>`);
      $('dbody').querySelectorAll('[data-g]').forEach(b => { b.onclick = () => { E.close(); put(j.id, b.dataset.g); focusOn(j.id, 'move'); }; });
    }

    // ---------- drag and drop: mouse at once, touch after a short hold, the handle always ----------
    let d = null; const stop = () => { clearTimeout(d?.timer); cancelAnimationFrame(d?.raf); d?.ghost?.remove(); d?.gap?.remove(); d?.el.classList.remove('lift'); document.body.classList.remove('dragging'); d = null; };
    function lift() {
      const r = d.el.getBoundingClientRect(); d.on = true; d.dx = d.x - r.left; d.dy = d.y - r.top; d.ghost = d.el.cloneNode(true); d.ghost.className = 'card ghost'; d.ghost.style.width = r.width + 'px'; d.ghost.setAttribute('aria-hidden', 'true'); d.ghost.inert = true; document.body.append(d.ghost);
      d.gap = document.createElement('div'); d.gap.className = 'gap'; d.gap.style.height = r.height + 'px'; d.el.after(d.gap); d.el.classList.add('lift'); document.body.classList.add('dragging'); getSelection()?.removeAllRanges(); if (d.touch) navigator.vibrate?.(12); tick();
    }
    function tick() {
      if (!d?.on) return; d.ghost.style.transform = `translate(${d.x - d.dx}px,${d.y - d.dy}px) rotate(1.500deg)`;
      const B = F.querySelector('.board'), b = B.getBoundingClientRect(), f = F.getBoundingClientRect(), pull = (v, lo, hi) => v < lo + 56 ? -Math.min(16, (lo + 56 - v) / 3.5) : v > hi - 56 ? Math.min(16, (v - hi + 56) / 3.5) : 0;
      B.scrollLeft += pull(d.x, Math.max(0, b.left), Math.min(innerWidth, b.right)); F.scrollTop += pull(d.y, f.top, Math.min(innerHeight, f.bottom));
      const cols = [...B.querySelectorAll('.lane')], c = cols.find(x => { const r = x.getBoundingClientRect(); return d.x >= r.left - 6 && d.x <= r.right + 6; });
      cols.forEach(x => x.classList.toggle('over', x === c));
      if (c) { const l = c.querySelector('.cards'), n = [...l.querySelectorAll('.card:not(.lift)')].find(x => { const r = x.getBoundingClientRect(); return d.y < r.top + r.height / 2; }) || null; if (d.gap.parentNode !== l || d.next !== n) { d.next = n; l.insertBefore(d.gap, n); } d.col = c.dataset.s; }
      d.raf = requestAnimationFrame(tick);
    }
    F.addEventListener('pointerdown', e => {
      const el = e.target.closest('.board .card'); if (!el || e.button || d) return; const hold = e.target.closest('.hold'), touch = e.pointerType !== 'mouse'; if (e.target.closest('a,select,.add')) return;
      d = { id: el.dataset.id, el, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, touch, hold: !!hold, pid: e.pointerId, col: el.closest('.lane').dataset.s, next: null };
      if (touch && !hold) d.timer = setTimeout(() => { if (d && !d.on) lift(); }, 280);
    });
    addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.pid) return; d.x = e.clientX; d.y = e.clientY; if (d.on) return; const far = Math.hypot(d.x - d.sx, d.y - d.sy);
      if (d.touch && !d.hold) { if (far > 9) stop(); } else if (far > 5) lift();
    });
    F.addEventListener('touchmove', e => { if (d?.on || d?.hold) e.preventDefault(); }, { passive: false });
    F.addEventListener('contextmenu', e => { if (d?.touch) e.preventDefault(); });
    let quiet = false; addEventListener('pointerup', e => { if (!d || e.pointerId !== d.pid) return; if (!d.on) return stop(); const { id, col, next } = d, n = next?.dataset.id || ''; stop(); quiet = true; setTimeout(() => { quiet = false; }, 0); put(id, col, n); });
    addEventListener('pointercancel', e => { if (d && e.pointerId === d.pid) { stop(); again(); } });
    addEventListener('keydown', e => { if (e.key === 'Escape' && d?.on) { stop(); again(); } });
    F.addEventListener('dragstart', e => { if (e.target.closest?.('.board')) e.preventDefault(); });

    // ---------- taps and keys ----------
    F.addEventListener('click', e => {
      const b = e.target.closest('[data-t]'); if (!b || !$('t-body')) return; if (quiet) { e.stopPropagation(); return; } const { t, k } = b.dataset, j = J(b.closest('[data-id]')?.dataset.id);
      if (t === 'add') { const f = $('jobform'), on = f.classList.toggle('open'); b.setAttribute('aria-expanded', on); if (on) $('j-role').focus(); }
      if (t === 'mode') { ui.mode = k; if ($('snack')) $('snack').hidden = true; keep(); E.redraw(); F.querySelector(`[data-t=mode][data-k=${k}]`)?.focus(); }
      if (t === 'filter') { ui.f = k; F.querySelectorAll('[data-t=filter]').forEach(x => x.setAttribute('aria-pressed', x === b)); again(); }
      if (t === 'days') { ui.days = +k; keep(); again(); F.querySelector(`[data-t=days][data-k="${k}"]`)?.focus(); }
      if (t === 'goal') { ui.goal = Math.max(1, Math.min(99, ui.goal + +k)); keep(); again(); F.querySelector(`[data-t=goal][data-k="${k}"]`)?.focus(); }
      if (t === 'sort') { ui.down = ui.sort === k ? !ui.down : k === 'last' || k === 'sent'; ui.sort = k; again(); F.querySelector(`[data-t=sort][data-k=${k}]`)?.focus(); }
      if (t === 'csv') E.save(new Blob([csv(E.jobs(), titles())], { type: 'text/csv;charset=utf-8' }), 'applications.csv');
      if (t === 'cals') { const l = E.jobs().filter(j => j.due && j.due >= iso() && j.stage !== 'Closed'); l.length ? E.calendar(l) : snack('No job has a date yet. Open a job and set "Next step on"'); }
      if (t === 'load') load(); if (t === 'talk' && j) E.talk(j);
      if (t === 'forms') E.forms(); if (t === 'round') E.round(); if (t === 'apply' && j) E.round(j.id); if (t === 'open' && j) open(j); if (t === 'move' && j) chooser(j); if (t === 'doc' && j) E.openDoc(j.doc); if (t === 'nudge' && j) E.message(j);
    });
    F.addEventListener('change', e => { if (e.target.dataset?.t === 'stage') { const id = e.target.closest('[data-id]').dataset.id; put(id, e.target.value); focusOn(id, 'stage'); } });
    let ts; F.addEventListener('input', e => { if (e.target.id === 't-q') { ui.q = e.target.value; clearTimeout(ts); ts = setTimeout(again, 90); } });
    F.addEventListener('keydown', e => {
      if (!e.target.classList?.contains('hold')) return; const id = e.target.closest('.card').dataset.id, j = J(id), dx = { ArrowRight: 1, ArrowLeft: -1 }[e.key], dy = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!dx && !dy) return; e.preventDefault();
      if (dx) { const s = STAGES[STAGES.indexOf(j.stage) + dx]; if (s) put(id, s); }
      else { const c = [...e.target.closest('.cards').children].map(x => x.dataset.id), i = c.indexOf(id), to = i + dy; if (to >= 0 && to < c.length) put(id, j.stage, dy < 0 ? c[to] : c[to + 1] || ''); }
      focusOn(id, 'move');
    });
    // Tips on the charts, by mouse, touch and keyboard
    const tip = b => { let t = $('tip'); if (!b) { if (t) t.hidden = true; return; } if (!t) { t = document.createElement('div'); t.id = 'tip'; t.setAttribute('aria-hidden', 'true'); document.body.append(t); } t.textContent = b.dataset.tip; t.hidden = false; const r = b.getBoundingClientRect(), w = t.offsetWidth; t.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; t.style.top = r.top - t.offsetHeight - 6 + 'px'; };
    F.addEventListener('pointerover', e => tip(e.target.closest?.('.wk'))); F.addEventListener('pointerleave', () => tip()); F.addEventListener('focusin', e => tip(e.target.closest?.('.wk'))); F.addEventListener('focusout', () => tip()); F.addEventListener('scroll', () => tip());

    function load() {
      const f = document.createElement('input'); f.type = 'file'; f.accept = '.csv,.tsv,.txt,text/csv'; f.onchange = async () => {
        const x = f.files[0]; if (!x) return; if (x.size > 3e6) return snack('This file is too large'); const r = read(await x.text(), E.jobs()); if (!r) return snack('This file needs a first line with names such as "Job title" and "Company"');
        if (!r.jobs.length) return snack(r.twice ? 'All of these jobs are in your list already' : 'No jobs found in this file'); before = JSON.stringify(E.jobs()); E.setJobs([...E.jobs(), ...r.jobs]); E.persist(); E.redraw(); snack(`Added ${many(r.jobs.length, 'job')}${r.twice ? `, ${r.twice} ${r.twice === 1 ? 'was' : 'were'} there already` : ''}`, [['Undo', () => { undo(); E.redraw(); }]]); }; f.click();
    }

    // ---------- one job in detail ----------
    function open(j) {
      const T = titles(), on = $('t-body'), hist = j.log.filter(x => x[0] !== 'Applied');
      E.show(`<h2>${esc(j.role)}</h2><form id="jobedit" class="st"><label>Job title<input id="k-role" value="${esc(j.role)}" maxlength="300" required></label><label>Company<input id="k-org" value="${esc(j.org)}" maxlength="300"></label><div class="row2"><label>Stage<select id="k-stage">${STAGES.map(s => `<option ${s === j.stage ? 'selected' : ''}>${s}</option>`).join('')}</select></label><label id="k-endl" ${j.stage === 'Closed' ? '' : 'hidden'}>What happened<select id="k-end"><option value="">Not said</option>${ENDS.map(s => `<option ${s === j.end ? 'selected' : ''}>${s}</option>`).join('')}</select></label></div>
        <label id="k-sentl" ${sent(j) ? '' : 'hidden'}>Applied on<input id="k-sent" type="date" max="${iso()}" value="${esc(at(j, 'Applied') || '')}"></label>${hist.some(x => x[1]) ? `<p class="hint" style="margin:0">${hist.filter(x => x[1]).map(x => `${x[0]} ${nice(x[1])}`).join(' · ')}</p>` : ''}
        <label>Resume you use<select id="k-doc"><option value="">None</option>${[...T].map(([id, t]) => `<option value="${id}" ${id === j.doc ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label><label>Link to the ad<input id="k-url" type="url" value="${esc(j.url)}" placeholder="https://"></label><div class="row2"><label>${j.stage === 'Interview' ? 'Interview on' : 'Next step on'}<input id="k-due" type="date" value="${esc(j.due)}"></label><label>Time<input id="k-time" type="time" value="${esc(j.time)}"></label></div><div class="row2"><label>Place<input id="k-place" value="${esc(j.place)}" maxlength="160" placeholder="Leipzig, or remote"></label><label>Salary<input id="k-pay" value="${esc(j.pay)}" maxlength="80"></label></div><label>Contact person<input id="k-who" value="${esc(j.who)}" maxlength="200" placeholder="Name, phone or email"></label><label>Notes<textarea id="k-note" rows="4" maxlength="3000">${esc(j.note)}</textarea></label><button class="btn">Save</button>${j.url ? `<a class="btn alt" href="${esc(j.url)}" target="_blank" rel="noopener noreferrer">Open the ad</a>` : ''}${T.has(j.doc) ? '<button type="button" class="btn alt" id="k-forms">Fill in the application form</button>' : ''}${j.due ? '<button type="button" class="btn alt" id="k-cal">Add to my calendar</button>' : ''}${T.has(j.doc) ? '<button type="button" class="btn alt" id="k-talk">Practise the interview</button><button type="button" class="btn alt" id="k-msg">Write a message</button>' : ''}<button type="button" class="btn alt" id="k-del">Remove from tracker</button></form>`);
      $('k-stage').onchange = e => { $('k-endl').hidden = e.target.value !== 'Closed'; $('k-sentl').hidden = e.target.value === 'Saved'; if (e.target.value !== 'Saved' && !$('k-sent').value && !sent(j)) $('k-sent').value = iso(); };
      const done = () => { E.close(); E.persist(); on?.isConnected ? again() : E.redraw(); };
      $('jobedit').onsubmit = e => {
        e.preventDefault(); let url = $('k-url').value.trim(); const s = $('k-stage').value; move(j, s); if (s !== 'Saved') { const v = $('k-sent').value, x = j.log.find(y => y[0] === 'Applied'); if (x) x[1] = isDay(v) ? v : ''; else if (isDay(v)) j.log.push(['Applied', v]); }
        Object.assign(j, clean({ ...j, role: $('k-role').value.trim(), org: $('k-org').value.trim(), url, due: $('k-due').value, time: $('k-time').value, place: $('k-place').value.trim(), pay: $('k-pay').value.trim(), who: $('k-who').value.trim(), note: $('k-note').value, doc: $('k-doc').value, end: $('k-end').value })); done();
      };
      if ($('k-cal')) $('k-cal').onclick = () => E.calendar(j); if ($('k-talk')) $('k-talk').onclick = () => E.talk(j); if ($('k-msg')) $('k-msg').onclick = () => E.message(j); if ($('k-forms')) $('k-forms').onclick = () => E.forms(j.doc);
      $('k-del').onclick = () => { before = JSON.stringify(E.jobs()); E.setJobs(E.jobs().filter(x => x !== j)); done(); snack('Removed', [['Undo', undo]]); };
    }
    return { html, open, again, snack };
  }
  const twin = (jobs, role, org) => jobs.find(j => bare(j.role) === bare(role) && bare(j.org) === bare(org) && j.stage !== 'Closed');
  return { STAGES, ENDS, clean, move, stats, todo, csv, read, twin, find, make, sent, iso, took };
})();
if (typeof module !== 'undefined') module.exports = Track;

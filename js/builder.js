{
  const R = Resume, R_ = Roles, { esc } = R, $ = i => document.getElementById(i), KEY = 'opekhar.v1', MM = 96 / 25.4;
  const TABS = [['content', 'Content', 'Content', 'custom'], ['design', 'Design', 'Design', 'skills'], ['letter', 'Cover letter', 'Letter', 'mail'], ['check', 'Check', 'Check', 'certs'], ['match', 'Job match', 'Match', 'work'], ['tracker', 'Tracker', 'Tracker', 'projects']];
  const PLAIN = { font2: '', ns: 1, hs: 1, ps: 1, sw: 1, ...Object.fromEntries(Object.entries(R.PICK).filter(([k]) => k !== 'dates' && k !== 'foot').map(([k, v]) => [k, v[0]])) };
  const styleOf = T => ({ tpl: T.id, color: T.color, font: T.font, ...PLAIN });          // everything a template brings along
  const STARTERS = ['Reduced [problem] by [number]% by [what you did]', 'Led a team of [number] to deliver [result]', 'Handled [number] [customers, orders or cases] a [day or week]', 'Trained [number] new colleagues in [topic]', 'Introduced [tool or process], saving [time or cost]', 'Planned and ran [event or project] for [audience]'];

  // ---------- storage ----------
  // at / gone / jobsAt: when each thing was last edited or deleted here. Syncing keeps the newest version.
  const cleanJob = Track.clean;
  const times = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => /^\w{3,20}$/.test(k) && Number.isFinite(v)));
  const fresh = () => ({ cur: '', docs: [], jobs: [], example: true, guide: null, keep: false, owner: '', at: {}, gone: {}, jobsAt: 0 });
  let store = fresh();
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.docs) && s.docs.length) store = { cur: s.cur, docs: s.docs.map(R.clean), example: s.example === true, owner: String(s.owner || ''), at: times(s.at), gone: times(s.gone), jobsAt: Number(s.jobsAt) || 0,
      guide: s.guide && /^\w{3,20}$/.test(s.guide.id) ? { id: s.guide.id, n: Math.max(0, Math.min(60, Number(s.guide.n) || 0)) } : null, keep: s.keep === true,
      jobs: (Array.isArray(s.jobs) ? s.jobs : []).map(cleanJob) };
  } catch { /* storage blocked or damaged: start fresh */ }
  if (!store.docs.length) store.docs = [R.sample()];
  let doc = store.docs.find(d => d.id === store.cur) || store.docs[0];
  let sub = 'tpl', filter = 'all', wish = null, face = '', tab = 'content', view = 'resume', past = [], future = [], base = JSON.stringify(doc), open = new Set(), count = 1;
  let seen = new Map(), seenJobs = '';
  const remember = () => { seen = new Map(store.docs.map(d => [d.id, JSON.stringify(d)])); seenJobs = JSON.stringify(store.jobs); };
  remember();
  let afterSave = () => {};
  const persist = () => {
    store.cur = doc.id;
    const now = Date.now(), left = new Set(seen.keys()); let edits = false;
    for (const d of store.docs) { left.delete(d.id); if (seen.get(d.id) !== JSON.stringify(d)) { store.at[d.id] = now; edits = true; } }
    for (const id of left) { store.gone[id] = now; delete store.at[id]; edits = true; }
    if (JSON.stringify(store.jobs) !== seenJobs) { store.jobsAt = now; edits = true; }
    remember();
    try { localStorage.setItem(KEY, JSON.stringify(store)); $('saved').textContent = 'Saved on this device'; }
    catch { $('saved').textContent = 'Not saved. Download a backup.'; }
    if (edits) { afterSave(); Helper.soon(); }
  };

  // ---------- changes, undo ----------
  let tRender, tCommit;
  const buttons = () => { $('undo').disabled = !past.length; $('redo').disabled = !future.length; $('fname').textContent = doc.title; };
  const commit = () => {
    clearTimeout(tCommit); const now = JSON.stringify(doc);
    if (now !== base) { past.push(base); if (past.length > 60) past.shift(); base = now; future = []; }
    persist(); buttons();
  };
  const changed = () => { clearTimeout(tRender); tRender = setTimeout(preview, 120); clearTimeout(tCommit); tCommit = setTimeout(commit, 600); };
  const step = (from, to) => {
    commit(); if (!from.length) return;
    to.push(base); base = from.pop(); const d = JSON.parse(base);
    store.docs[store.docs.indexOf(doc)] = d; doc = d; persist(); all();
  };
  const switchTo = d => { commit(); fitId = ''; doc = d; past = []; future = []; base = JSON.stringify(d); open.clear(); persist(); all(); };

  // ---------- preview ----------
  const wrap = (s, w, paper = doc.paper) => {
    const [pw, ph] = R.PAPER[paper].map(x => parseFloat(x) * MM), b = document.createElement('div');
    b.className = 'pg'; b.style.width = w + 'px'; b.style.height = w * ph / pw + 'px';
    s.style.transform = `scale(${w / pw})`; b.append(s); return b;
  };
  function preview() {
    clearTimeout(tRender); if (!R.has(doc) && !preview.wait) { preview.wait = true; R.ready(doc).then(() => { preview.wait = false; preview(); }); }
    const [full, ghost] = guiding() && !atEnd() && view === 'resume' ? R.filledUp(doc) : [doc, null], sheets = R.pages(full, view, ghost), room = $('view').clientWidth - ($('view').clientWidth > 500 ? 40 : 24);
    count = ghost?.size ? R.pages(doc).length : sheets.length;
    $('info').textContent = ghost?.size ? 'Pale text is only an example. It is not in your file.' : `${view === 'letter' ? 'Cover letter' : 'Resume'}, ${count} page${count > 1 ? 's' : ''}`;
    $('paper').replaceChildren(...sheets.map(s => wrap(s, Math.max(200, Math.min(room, 760)))));
    if (tab === 'check') { $('score').innerHTML = scoreHTML(); $('plain').textContent = R.readOrder(doc); }
    if ($('meter')) $('meter').innerHTML = meter();
  }

  // ---------- form ----------
  const get = p => p.split('.').reduce((o, k) => o[k], doc);
  const set = (p, v) => { const k = p.split('.'), l = k.pop(); k.reduce((o, x) => o[x], doc)[l] = v; };
  const inp = (label, path, o = {}) => `<label class="${o.w ? 'w' : ''}">${label}<input id="f-${path.replace(/\./g, '-')}" data-p="${path}" value="${esc(get(path))}" type="${o.type || 'text'}" placeholder="${esc(o.ph || '')}" autocomplete="${o.ac || 'off'}"></label>`;
  const area = (label, path, ph = '', rows = 5) => `<label class="w">${label}<textarea id="f-${path.replace(/\./g, '-')}" data-p="${path}" rows="${rows}" placeholder="${esc(ph)}">${esc(get(path))}</textarea></label>${texty(path) && !/^Separate/.test(label) ? `<button type="button" class="add w bold" data-a="bold" data-k="f-${path.replace(/\./g, '-')}"><b>B</b> Bold the selected words</button>` : ''}`;
  const texty = p => /\.text$|^summary$|^letter\.body$/.test(p);
  const act = (a, label, txt, x = '') => `<button type="button" class="ic" data-a="${a}" ${x} aria-label="${esc(label)}">${txt}</button>`;

  function secHTML(s, i) {
    const K = R.KINDS[s.kind], at = `sections.${i}`; let body = '';
    if (K.form === 'entries') body = s.items.map((it, n) => {
      const q = `${at}.items.${n}`, x = `data-s="${i}" data-i="${n}"`;
      return `<details class="it" data-id="${it.id}" ${open.has(it.id) ? 'open' : ''}><summary><b>${esc([it.role, it.org].filter(Boolean).join(', ') || 'New entry')}</b></summary><div class="f n">${inp(K.f[0], q + '.role')}${inp(K.f[1], q + '.org')}${inp('From', q + '.from', { ph: 'Mar 2022' })}${inp('To', q + '.to', { ph: doc.lang === 'de' ? 'heute' : 'Present' })}${inp('City', q + '.place', { w: 1 })}${area('What you did, one point per line', q + '.text')}${['work', 'projects', 'volunteer'].includes(s.kind) && R.look(doc).lead ? `<div class="w leadin"><p class="hint">Each point gets a fitting bold start in your resume. To choose your own, begin the line with it, such as "Inventory control: ".</p><button type="button" class="add" data-a="leadin" ${x}>Put the bold starts into my text</button></div>` : ''}${['work', 'projects', 'volunteer'].includes(s.kind) ? `<div class="w row2"><button type="button" class="btn alt" data-a="improve" ${x}>Improve my wording</button><button type="button" class="btn alt" data-a="wizard" ${x}>Write it for me</button></div>` : ''}<div class="w ends">${n ? `<button type="button" class="add" data-a="iup" ${x}>Move up</button>` : ''}<button type="button" class="add" data-a="idel" ${x}>Delete entry</button></div>${s.kind === 'work' ? `<div class="w"><p class="hint">${hintFor(it)}</p><div class="chips">${suggest(it).map((t, k) => `<button type="button" data-a="starter" ${x} data-k="${k}">${esc(t)}</button>`).join('')}</div></div>` : ''}</div></details>`;
    }).join('') + `<button type="button" class="add" data-a="iadd" data-s="${i}">+ Add entry</button>`;
    else if (K.form === 'levels') body = s.items.map((it, n) => `<div class="lvl"><input id="f-l-${i}-${n}" aria-label="Language" placeholder="Language" data-p="${at}.items.${n}.name" value="${esc(it.name)}"><input id="f-v-${i}-${n}" aria-label="Level" placeholder="Level, such as B2" data-p="${at}.items.${n}.level" value="${esc(it.level)}">${act('idel', 'Remove', '×', `data-s="${i}" data-i="${n}"`)}</div>`).join('') + `<button type="button" class="add" data-a="iadd" data-s="${i}">+ Add language</button>`;
    else body = area(K.form === 'tags' ? 'Separate with commas. Or one group per line, such as "MS Office: Excel, Word"' : 'Text', at + '.text', '', 3) + (s.kind === 'skills' && myRole() ? (l => l.length ? `<p class="hint" style="margin-top:10px">Common for ${esc(myRole().name.toLowerCase())}:</p><div class="chips">${l.map(x => `<button type="button" data-a="skill" data-s="${i}" data-k="${esc(x)}">+ ${esc(x)}</button>`).join('')}</div>` : '')(R.tags(myRole().skills).filter(x => !R.tags(s.text).some(y => y.toLowerCase() === x.toLowerCase()))) : '');
    return `<section class="sec ${s.hidden ? 'off' : ''}" data-n="${i}"><header>${act('grip', 'Drag to reorder', '⠿').replace('class="ic"', 'class="ic grip"')}<input id="f-t-${s.id}" aria-label="Section heading" data-p="${at}.title" value="${esc(s.title)}" placeholder="${esc(K[doc.lang])}">${i ? act('sup', 'Move section up', '↑', `data-s="${i}"`) : ''}${i < doc.sections.length - 1 ? act('sdown', 'Move section down', '↓', `data-s="${i}"`) : ''}${act('smenu', 'Section options', '⋯', `data-s="${i}"`)}</header>${s.hidden ? '<p class="hint">Hidden. It stays here but not on the page.</p>' : ''}${body}</section>`;
  }
  const newJob = (role, org, doc = '', url = '') => cleanJob({ role, org, doc, url, date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) });
  // New ideas while somebody is still typing in the form: only the ideas are drawn again
  // "Wind turbine technician" is no car mechanic: the own library only counts when the title shares a word with it
  const ownJob = role => { const r = R_.match(role); if (!r) return null; const w = role.toLowerCase().match(/\p{L}{4,}/gu) || [], near = [r.name, r.lead?.title || ''].join(' ').toLowerCase(); return w.some(x => near.includes(x.replace(/s$/, ''))) || !Work.find(role) ? r : null; };
  const hintFor = it => `${ownJob(it.role) ? 'Ideas for ' + ownJob(it.role).name.toLowerCase() : Work.find(it.role) ? 'Typical tasks: ' + esc(it.role.trim()) : 'Ideas (type a job title for better ones)'}. Tap one to add it, then replace the brackets. Keep only what is true.`;
  const ideasNow = () => $('form').querySelectorAll('details.it[data-id]').forEach(d => { const box = d.querySelector('.chips'), it = doc.sections.flatMap(s => s.items).find(i => i.id === d.dataset.id), b = box?.querySelector('[data-a=starter]'); if (!it || !b) return; const l = suggest(it), old = [...box.children].map(c => c.textContent).join('|'); if (l.join('|') === old) return; box.previousElementSibling.innerHTML = hintFor(it); box.innerHTML = l.map((t, k) => { const c = b.cloneNode(); c.dataset.k = k; c.textContent = t; return c.outerHTML; }).join(''); });
  // Jobs outside the own library get their ideas from the official task list
  const suggest = it => { const r = ownJob(it.role); if (!it.role.trim()) return STARTERS; if (!Work.ready && (!r || !it.role.toLowerCase().includes(r.name.toLowerCase().split(' ').at(-1)))) { Work.load().then(ok => ok && ideasNow()); return r?.points || STARTERS; } if (r) return r.points; const d = Work.duties(it.role, 6, isNow(it)); return d.length > 2 ? d : STARTERS; };
  const myRole = () => R_.match(doc.p.role) || doc.sections.filter(s => s.kind === 'work').flatMap(s => s.items).map(i => R_.match(i.role)).find(Boolean);
  let known = ['', null]; const rated = () => { const k = JSON.stringify(doc) + count + Spell.ready + Grammar.ready + Usual.ready; if (known[0] !== k) known = [k, Score.read(doc, { pages: count })]; return known[1]; };
  const meter = () => { const r = rated(), f = r.fixes[0]; return `<div class="meter"><b>Score ${r.score} of 100</b><div class="bar"><i style="width:${r.score}%"></i></div>${f ? `<button type="button" class="add next" data-a="goto" data-k="${f.at || ''}"><span class="gain">+${f.gain}</span> ${esc(f.title)}</button>` : '<span>Everything is in place.</span>'}</div>`; };
  // ---------- step by step: one part at a time for a new resume ----------
  const guiding = () => !!store.guide && store.guide.id === doc.id;
  const steps = () => [['me', 'Your details'], ...doc.sections.map((x, i) => [i, R.heading(x, 'en'), x]).filter(x => !x[2].hidden), ['profile', 'Profile'], ['end', 'Finish']], atEnd = () => guiding() && store.guide.n >= steps().length - 1;
  const TIP = { me: 'Start with these. A link to LinkedIn or your own page is a plus.', work: 'Latest job first. Write what you did the way you would say it, one point per line. Then tap "Improve my wording".', edu: 'Latest first. Once you have a degree or a training, you can leave out your school years.', skills: 'Six to twelve are plenty: programs, machines, licences, methods.', langs: 'Name the level honestly, such as B2 or fluent. They may switch language in the interview.', profile: 'This is easier at the end: tap the button and choose a version built from what you wrote.' };
  const nameBtn = n => { const s = R.site(doc.p['link' + n]); return s && !(doc.p['name' + n] || '').trim() ? `<button type="button" class="add" data-a="linkname" data-n="${n}">Show only "${s}" instead of the address</button> ` : ''; };
  const named = () => { $('linknames').innerHTML = nameBtn(1) + nameBtn(2); };
  const details = () => `<div class="f n">${inp('Full name', 'p.name', { ac: 'name' })}${inp('Job title', 'p.role')}${inp('Email', 'p.email', { type: 'email', ac: 'email' })}${inp('Phone', 'p.phone', { type: 'tel', ac: 'tel' })}${inp('City', 'p.city')}</div>
      <div class="f lk">${inp('Link', 'p.link1', { ph: 'linkedin.com/in/you' })}${inp('Text shown', 'p.name1', { ph: 'Such as LinkedIn' })}${inp('Second link', 'p.link2', { ph: 'your-website.com' })}${inp('Text shown', 'p.name2', { ph: 'Such as Portfolio' })}</div><div id="linknames">${nameBtn(1)}${nameBtn(2)}</div><p class="hint">Only the text is shown, and a click opens the link. Leave the text empty to show the address itself, which is better on paper.</p>
      <div class="photo" style="margin:14px 0 20px">${doc.p.photo ? `<img alt="Your photo" src="${esc(doc.p.photo)}">` : ''}<button type="button" class="btn alt" data-a="photo">${doc.p.photo ? 'Change photo' : 'Add photo'}</button>${doc.p.photo ? '<button type="button" class="add" data-a="nophoto">Remove</button>' : '<span class="hint" style="margin:0">Optional</span>'}</div>`;
  const profileBox = () => `${area('Profile: two or three sentences on what you do and what you are good at', 'summary')}<button type="button" class="btn alt" data-a="profile">Write my profile</button> <button type="button" class="add" data-a="humsum">Make it sound human</button>`;
  function guided() {
    const l = steps(), n = Math.min(store.guide.n, l.length - 1), [k, name, x] = l[n], kind = x ? x.kind : k, on = l[n + 1]?.[1];
    if (x && x.items[0] && ['entries'].includes(R.KINDS[x.kind].form) && !x.items.some(i => open.has(i.id))) open.add(x.items[0].id);
    const body = k === 'me' ? details() : k === 'profile' ? `<div class="sec">${profileBox()}</div>` : k === 'end' ? `<p class="hint">Read it once more in the preview. Then look at the list below: the first fix brings the most.</p><div id="score">${scoreHTML()}</div><div class="row2" style="margin-top:22px"><button type="button" class="btn" data-a="todl">Download</button><button type="button" class="btn alt" data-a="todesign">Change the design</button></div>` : secHTML(x, k);
    return `<div class="steps"><p class="hint" style="margin:0">Step ${n + 1} of ${l.length}</p><div class="dots">${l.map((q, i) => `<button type="button" data-a="step" data-k="${i}" class="${i < n ? 'was' : ''}" ${i === n ? 'aria-current="step"' : ''} aria-label="${esc(q[1])}" title="${esc(q[1])}"></button>`).join('')}</div></div><h2 id="step-h" tabindex="-1">${esc(name)}</h2>${TIP[kind] ? `<p class="hint">${TIP[kind]}</p>` : ''}<div class="guided">${body}</div><div class="nav">${n ? `<button type="button" class="btn alt" data-a="step" data-k="${n - 1}">Back</button>` : ''}${on ? `<button type="button" class="btn" data-a="step" data-k="${n + 1}">Next: ${esc(on)}</button>` : ''}</div><button type="button" class="add" data-a="guideoff">${on ? 'Show all parts at once' : 'Open the full editor'}</button>`;
  }
  const note = () => store.example && doc.title === 'Example resume' ? '<div class="note"><span>This is a made-up example.</span><button type="button" class="btn" data-a="start">Start mine</button></div>' : '';
  const FORM = {
    content: () => guiding() ? `${atEnd() ? '' : `<div id="meter">${meter()}</div>`}${guided()}` : `${note()}<div id="meter">${meter()}</div><div class="row2"><button type="button" class="btn alt" data-a="whole">Improve all wording</button><button type="button" class="btn alt" data-a="human">Make it sound human</button><button type="button" class="btn alt" data-a="spell">Check spelling and grammar</button><button type="button" class="add" data-a="old">Upload my old resume</button></div><h2>Your details</h2>${details()}
      <div class="sec">${profileBox()}</div>${doc.sections.map(secHTML).join('')}
      <div class="sec" id="addsec"><h3>Add a section</h3><div class="chips" style="margin-top:12px">${Object.entries(R.KINDS).map(([k, v]) => `<button type="button" data-a="sadd" data-k="${k}">+ ${k === 'custom' ? 'Your own' : v.en}</button>`).join('')}</div></div>`,
    design: () => `<div class="subs" role="group" aria-label="What to change">${[['tpl', 'Templates'], ['text', 'Colour and text'], ['layout', 'Layout'], ['parts', 'Details']].map(([k, n]) => `<button type="button" data-a="sub" data-k="${k}" aria-pressed="${k === sub}">${n}</button>`).join('')}</div>${LOOKS[sub]()}`,
    letter: () => `${note()}<h2>Cover letter</h2><p class="hint">It uses your name, contact details and design.</p><div class="linkrow" style="margin-bottom:16px"><label>Style<select id="l-style">${['Straight to the point', 'Personal', 'Answers the ad', 'Classic', 'Short', 'Formal', 'Point by point', 'New field'].map((x, i) => `<option value="${i}" ${i === Math.max(0, voice % 8) ? 'selected' : ''}>${x}</option>`).join('')}</select></label><button type="button" class="btn alt" data-a="draft">${doc.letter.body.trim() ? 'Write it again' : 'Draft from my resume'}</button><button type="button" class="btn alt" data-a="humlet">Make it sound human</button><button type="button" class="btn alt" data-a="spelllet">Check spelling and grammar</button></div><div class="f">${area('To', 'letter.to', 'Name\nCompany\nCity', 3)}${inp('Date', 'letter.date', { ph: new Date().toLocaleDateString(doc.lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) })}${inp('Subject', 'letter.subject')}${area('Letter', 'letter.body', 'Dear…', 15)}${inp('Closing', 'letter.close', { ph: 'Kind regards', w: 1 })}</div>`,
    check: () => `<h2>Resume check</h2><div id="score">${scoreHTML()}</div><h3>What screening software reads</h3><p class="hint">The text of your PDF in its real order. If something looks out of place here, try a one-column template.</p><pre id="plain" class="plain" tabindex="0">${esc(R.readOrder(doc))}</pre>`,
    match: () => `<h2>Job match</h2><p class="hint">Paste a job ad. You see how well each of your resumes fits it, what is missing, and which one to send.</p>${CLOUD.more ? `<form id="linkform" class="linkrow" novalidate><label>Link to the job ad<input id="f-job-url" data-p="job.url" type="url" inputmode="url" placeholder="https://" value="${esc(doc.job.url)}" autocomplete="off"></label><button class="btn alt" id="getad">Get the ad</button></form><p class="hint" id="admsg" role="status">Or paste the text below.</p>` : ''}<div class="f n">${inp('Job title', 'job.role')}${inp('Company', 'job.org')}${area('Job ad', 'ad', '', 8)}</div><div class="st" style="margin-top:14px"><button type="button" class="btn" data-a="adapt">Adapt my resume to this ad</button><button type="button" class="add" data-a="tailor">Only make a copy for this job</button></div><div id="match" style="margin-top:18px"></div><h3 style="margin-top:26px">Invited?</h3><p class="hint">Questions you can expect, from the ad and your own resume. Practise your answers here.</p><div class="row2"><button type="button" class="btn alt" data-a="talk">Practise the interview</button><button type="button" class="btn alt" data-a="openq">Answer a form question</button><button type="button" class="btn alt" data-a="humany">Check any text</button><button type="button" class="add" data-a="mail">Write a short message</button></div>`,
    tracker: () => track.html()
  };

  // ---------- design controls ----------
  const pick = (label, key, opts) => `<div class="pick w" role="group" aria-label="${label}"><span>${label}</span><div>${opts.map(([v, n]) => `<button type="button" data-a="set" data-k="${key}" data-v="${v}" aria-pressed="${doc[key] === v}">${n}</button>`).join('')}</div></div>`;
  const dial = (label, key, lo, hi, step, d = 1) => `<label>${label} <output>${Math.round(doc[key] / d * 100)}%</output><input type="range" id="f-${key}" data-p="${key}" data-num data-d="${d}" min="${lo}" max="${hi}" step="${step}" value="${doc[key]}"></label>`;
  let seek = ''; const seekBox = (id, v) => `<label class="seek">Search templates<input type="search" id="${id}" value="${esc(v)}" autocomplete="off" enterkeyhint="search" placeholder="Name, colour or style, such as Rhine or blue"></label>`, none = q => `<p class="hint">No template fits "${esc(q)}". Try a name such as Rhine, or a word such as blue, photo, simple or two columns.</p>`;
  const chipsOf = (on, a) => `<div class="chips tight" role="group" aria-label="Kinds of templates">${R.FILTERS.map(f => `<button type="button" data-${a}="${f.id}" aria-pressed="${f.id === on}">${f.name}</button>`).join('')}</div>`;
  const listOf = f => { const F = R.FILTERS.find(x => x.id === f); return R.TEMPLATES.filter(F.has); };
  const cards = (l, a) => l.map(t => `<button type="button" data-${a} data-k="${t.id}" aria-pressed="${t.id === doc.tpl}"><span class="slot" data-t="${t.id}"></span><b>${t.name}</b><small>${t.note}</small><span class="tagline">${t.colour || ''}${t.side ? 'Two columns' : 'One column'}${R.sameInWord(t) ? ' · same in Word' : ''}</span></button>`).join('');
  const countOf = n => `${n} template${n === 1 ? '' : 's'}`, T0 = () => R.TEMPLATES.find(t => t.id === doc.tpl);
  const LOOKS = {
    tpl: () => { const l = R.find(seek, listOf(filter)); return `<h2>Templates</h2>${seekBox('t-seek', seek)}${chipsOf(filter, 'f')}<label class="ck"><input type="checkbox" id="keep" ${store.keep ? 'checked' : ''}>Keep my colour, font and layout when I switch</label><p class="hint" id="tn" role="status">${countOf(l.length)}. Yours is ${T0().name}.</p><div class="tpls" id="tpls">${l.length ? cards(l, 'a="tpl"') : none(seek)}</div>`; },
    text: () => `<h2>Colour</h2><div class="sw">${R.COLORS.map(c => `<button type="button" data-a="color" data-k="${c}" style="background:${c}" aria-label="Colour ${c}" aria-pressed="${c === doc.color}"></button>`).join('')}<input type="color" id="f-color" data-p="color" value="${esc(doc.color)}" aria-label="Any colour"></div>
      <h3>Font</h3><div class="fonts" role="group" aria-label="Font">${R.FONTS.map(f => `<button type="button" data-a="set" data-k="font" data-v="${f}" aria-pressed="${f === doc.font}" style="font-family:'${f}',sans-serif">${f}</button>`).join('')}</div>
      <div class="f n" style="margin-top:18px"><label class="w">Font of your name and the headings<select id="f-font2" data-p="font2"><option value="">${T0().k?.font2 ? `As in the template (${T0().k.font2})` : 'Same as the text'}</option>${R.FONTS.map(f => `<option ${f === doc.font2 ? 'selected' : ''}>${f}</option>`).join('')}</select></label>
      ${dial('Text size', 'size', .85, 1.2, .025)}${dial('Name size', 'ns', .6, 1.5, .05)}${dial('Heading size', 'hs', .75, 1.5, .05)}${dial('Line spacing', 'lh', 1.2, 1.7, .02, 1.42)}</div>`,
    layout: () => `<h2>Layout</h2><div style="margin-bottom:22px"><button type="button" class="btn alt" data-a="fit">Fit on one page</button> <span id="fitmsg" class="hint" role="status"></span></div><div class="f n">
      ${pick('Columns', 'cols', [['auto', 'As in the template'], ['one', 'One'], ['left', 'Two, short facts left'], ['right', 'Two, short facts right'], ['mix', 'One, short facts side by side']])}
      ${pick('Name and contact', 'align', [['auto', 'As in the template'], ['left', 'Left'], ['center', 'Centred'], ['right', 'Right']])}
      ${pick('Dates of a job', 'when', [['auto', 'As in the template'], ['right', 'On the right'], ['left', 'On the left'], ['under', 'Under the title']])}
      ${pick('What comes first', 'first', [['auto', 'As in the template'], ['role', 'Job title'], ['org', 'Employer']])}
      ${dial('Margins', 'margin', .7, 1.3, .05)}${dial('Space between sections', 'gap', .6, 1.5, .05)}${R.look(doc).side ? dial('Width of the short column', 'sw', .75, 1.3, .05) : ''}
      <label>Paper<select id="f-paper" data-p="paper"><option value="a4" ${doc.paper === 'a4' ? 'selected' : ''}>A4</option><option value="letter" ${doc.paper === 'letter' ? 'selected' : ''}>US Letter</option></select></label></div><p class="hint" style="margin-top:14px">To change the order of the parts, drag them in the Content tab. In two columns, a part's menu (⋯) moves it to the other side.</p>`,
    parts: () => `<h2>Details</h2><div class="f n">
      ${pick('Section headings', 'heads', [['auto', 'As in the template'], ['plain', 'Plain'], ['line', 'Line below'], ['above', 'Line above'], ['short', 'Short line'], ['bar', 'Bar'], ['solid', 'Solid'], ['tint', 'Pale band'], ['pill', 'Rounded'], ['caps', 'Capitals']])}
      ${pick('Icons', 'icons', [['auto', 'As in the template'], ['none', 'None'], ['contact', 'Contact'], ['all', 'Contact and headings']])}
      ${pick('Skills', 'skills', [['auto', 'As in the template'], ['text', 'In a row'], ['chips', 'As labels'], ['grid', 'In columns']])}
      ${pick('Language levels', 'levels', [['auto', 'As in the template'], ['words', 'Words'], ['dots', 'Dots'], ['bars', 'Bars']])}
      ${pick('Bold start of each point', 'lead', [['auto', 'As in the template'], ['on', 'On'], ['off', 'Off']])}
      ${pick('Bottom of the page', 'foot', [['auto', 'As in the template'], ['none', 'Empty'], ['num', 'Page number'], ['name', 'Name and page number']])}
      ${pick('Photo', 'shape', [['auto', 'As in the template'], ['round', 'Round'], ['soft', 'Soft corners'], ['square', 'Square']])}${dial('Photo size', 'ps', .6, 1.6, .05)}
      <label class="ck" style="display:flex"><input type="checkbox" id="f-ph" data-p="showPhoto" ${doc.showPhoto ? 'checked' : ''}>Show photo</label>
      <label>Dates<select id="f-dates" data-p="dates">${[['typed', 'As I typed them'], ['short', 'Mar 2022'], ['long', 'March 2022'], ['number', '03/2022']].map(([v, n]) => `<option value="${v}" ${v === doc.dates ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label>Language of the headings<select id="f-lang" data-p="lang"><option value="en" ${doc.lang === 'en' ? 'selected' : ''}>English</option><option value="de" ${doc.lang === 'de' ? 'selected' : ''}>German</option></select></label></div><button type="button" class="add" data-a="plainlook" style="margin-top:14px">Put everything back to the template</button>`
  };

  // ---------- score: the most useful fix first ----------
  let tried = 0;
  function scoreHTML() {
    if (!Spell.ready || !Grammar.ready || !Usual.ready) { const had = `${Spell.ready}${Grammar.ready}`, show = ok => { if (ok && $('score') && had !== `${Spell.ready}${Grammar.ready}${Usual.ready}`) $('score').innerHTML = scoreHTML(); }; if (!Spell.ready || !Grammar.ready) Promise.all([Spell.load(), Grammar.load()]).then(([ok]) => show(ok)); else if (!tried) { tried = 1; Spell.all().then(() => { if (Usual.ready) show(1); }); } }
    const r = rated(), auto = Score.repairs(doc).length, mark = f => { const t = esc(Score.clip(f.quote)); return f.hit ? t.replace(new RegExp(f.hit.replace(/[^\w -]/g, '.'), 'i'), '<mark>$&</mark>') : t.replace(/\[[^\]]+\]/g, '<mark>$&</mark>'); };
    const btn = f => f.auto ? ['repair', '', 'Fix it for me'] : f.point ? ['point', `data-s="${f.point.at.split('.')[1]}" data-i="${f.point.at.split('.')[3]}" data-v="${f.point.n}"`, f.do] : f.act ? [f.act, '', f.do] : ['goto', `data-k="${f.at || ''}"`, 'Take me there'];
    return `<div class="score"><div class="ring" style="--p:${r.score}"><b>${r.score}</b></div><div><b class="big">${Score.word(r.score)}</b>${r.areas.map(a => `<div class="area"><span>${a.name}</span><div class="bar"><i style="width:${a.pct}%"></i></div><span>${a.pct}%</span></div>`).join('')}</div></div>${auto ? `<button type="button" class="btn" data-a="repair">Fix ${auto} thing${auto > 1 ? 's' : ''} for me</button><p class="hint">You see every change first and untick what you don't want.</p>` : ''}
      ${r.fixes.length ? `<h3 style="margin-top:20px">What brings the most</h3><ol class="fixes">${r.fixes.slice(0, 8).map(f => { const [a, x, n] = btn(f); return `<li><span class="gain">+${f.gain}</span><div><b>${esc(f.title)}</b>${f.why ? `<p>${esc(f.why)}</p>` : ''}${f.quote ? `<blockquote>${mark(f)}</blockquote>` : ''}${f.at || f.act || f.auto ? `<button type="button" class="add" data-a="${a}" ${x}>${n}</button>` : ''}</div></li>`; }).join('')}</ol>` : '<p class="ok-text" style="margin:16px 0">Nothing left to fix. Read it once more, then send it.</p>'}
      ${r.good.length ? `<details class="proof"><summary><b>Already good (${r.good.length})</b></summary><ul class="list">${r.good.map(g => `<li class="ok"><span>${esc(g)}</span></li>`).join('')}</ul></details>` : ''}<p class="hint">Fixed rules, checked on this device. They judge the document, not you, and can't tell how one employer will decide.${R.look(doc).side ? ' Some online forms misread two columns. For those, a one-column template is safest.' : ''}</p>`;
  }
  function repair() {
    commit(); const l = Score.repairs(doc), t = x => esc(R.bare(x)).replace(/\n/g, '<br>'); if (!l.length) return say('Nothing to repair', 'What is left needs your own facts.');
    show(`<h2>Fix it for me</h2><p>The facts and numbers stay yours. Untick what you don't want.</p><form id="plan">${l.map((x, i) => `<label class="chg"><input type="checkbox" value="${i}" checked><span><small>${esc(x.why)}</small><del>${t(x.before)}</del><ins>${t(x.after)}</ins></span></label>`).join('')}<div class="st" style="margin-top:14px"><button class="btn">Use the ticked ones</button><button type="button" class="btn alt" data-d="close">Cancel</button></div></form>`);
    $('plan').onsubmit = e => { e.preventDefault(); const was = rated().score; Score.apply(doc, [...$('plan').querySelectorAll(':checked')].map(x => l[x.value])); redraw(); const now = rated().score; say(now > was ? `Score went from ${was} to ${now}` : 'Done', 'Read the changed lines once more and check that every word is true.'); };
  }
  // Opens the field a hint or a line on the page belongs to
  function jump(p, line) {
    if (document.body.dataset.pane === 'view') $('flip').click(); if (D.open) D.close();
    if (p === 'fit' || p === 'size') { sub = p === 'fit' ? 'layout' : 'text'; return go('design'); }
    if (p === 'sections') { stopGuide(); go('content'); return $('addsec').scrollIntoView({ block: 'center' }); }
    const m = p.match(/^sections\.(\d+)(?:\.items\.(\d+))?/), letter = p.startsWith('letter'); if (m?.[2] !== undefined && doc.sections[m[1]]?.items[m[2]]) open.add(doc.sections[m[1]].items[m[2]].id);
    if (guiding() && !letter) { const i = steps().findIndex(x => m ? x[0] === +m[1] : p === 'summary' ? x[0] === 'profile' : x[0] === 'me'); if (i < 0) stopGuide(); else store.guide.n = i; }
    tab = letter ? 'letter' : 'content'; view = letter ? 'letter' : 'resume'; form(); preview();
    const t = $('form').querySelector(`[data-p="${p}"]`); if (!t) return;
    t.focus({ preventScroll: true }); t.scrollIntoView({ block: 'center' });
    if (line !== undefined && t.setSelectionRange) { let n = +line, at = 0; for (const l of t.value.split('\n')) { if (l.trim() && !n--) break; at += l.length + 1; } const end = t.value.indexOf('\n', at); t.setSelectionRange(at, end < 0 ? t.value.length : end); }
  }
  const stopGuide = () => { store.guide = null; persist(); };
  // ---------- job match: how each resume fits this ad ----------
  let fitId = '', fitAll = false, fitRun = 0; const fits = new Map(), hash = t => { let a = 5381; for (let i = 0; i < t.length; i++) a = (a * 33 ^ t.charCodeAt(i)) >>> 0; return a.toString(36) + t.length; };
  const forAd = d => ({ ...d, ad: doc.ad, job: doc.job }), fitOf = (d, A) => { const k = hash(JSON.stringify([d.p.role, d.summary, d.sections]) + doc.ad + doc.job.role + doc.job.org), c = fits.get(d.id); if (c?.k === k) return c.s; const s = Fit.score(forAd(d), A); fits.set(d.id, { k, s }); return s; };
  // Line by line: what they ask for, and which point of the resume shows it
  function proof(s) {
    const l = s.L; if (l.length < 2) return ''; const n = { yes: 'Shown', part: 'In part', no: 'Not shown', soft: 'Tell it in the letter' }, hard = l.filter(x => x.state === 'no' && x.must);
    return `<details class="proof" open><summary><b>What they ask for, line by line</b></summary>${hard.length ? `<p class="hint">${hard.length === 1 ? 'One requirement is' : hard.length + ' requirements are'} not shown yet. If you have it, add it. If not, say honestly in your letter how you would learn it.</p>` : ''}<ul>${l.map(x => `<li class="${x.state}"><span class="tag">${n[x.state]}${x.extra && x.state === 'no' ? ', only a plus' : ''}</span><span>${esc(x.need)}</span>${x.by ? `<small>${esc(x.by.length > 130 ? x.by.slice(0, 127).replace(/\s\S*$/, '') + '…' : x.by)}</small>` : ''}</li>`).join('')}</ul></details>`;
  }
  function match() {
    if (!doc.ad.trim()) return ''; const A = Adapt.read(doc.ad, doc.job); if (!A.enough) return '<p class="hint">Paste a bit more of the ad.</p>';
    if (fitId && !mine().some(d => d.id === fitId)) fitId = ''; const d = store.docs.find(x => x.id === fitId) || doc, own = d === doc, s = fitOf(d, A); if (!s.L.length && !s.have.length && !s.miss.length) return '<p class="hint">No clear requirements found in this text. Paste the part with the tasks and what they expect.</p>';
    const [v, say] = Fit.verdict(s.pct), bar = Fit.reasons(s), part = [['Same kind of work', s.kind], ['Points of the ad you show', s.lines], ...(s.skills === null ? [] : [['Skills they name', s.skills]]), ['Enough experience', s.exp]], S = Adapt.score(forAd(d), A), fr = S.freq.filter(w => !S.has(w)), yes = [...s.have, ...S.freq.filter(S.has)];
    clearTimeout(fitRun); if (mine().length > 1 || !own) fitRun = setTimeout(() => rank(A), 60);
    return `<section class="ranks" id="ranks" aria-live="polite">${mine().length > 1 ? '<h3>Your resumes for this job</h3><p class="hint" role="status">Comparing them with the ad…</p>' : ''}</section>
      <section id="fit-one"><h3 id="fit-h" tabindex="-1">${own ? 'This resume' : esc(d.title)}</h3><div class="fitcard"><div class="fitnum" data-l="${level(s.pct)}"><b>${s.pct}<small>%</small></b></div><div><b class="fitv">${v}</b><p>${say}</p></div></div>${own ? '' : `<div class="row2" style="margin:14px 0 4px"><button type="button" class="btn" data-a="fituse">Use this resume</button><button type="button" class="add" data-a="fitback">Back to the open one</button></div>`}
      <dl class="fitparts">${part.map(([n, x]) => `<div><dt>${n}</dt><dd><span class="bar"><i style="width:${Math.round(x * 100)}%"></i></span><span>${x >= .8 ? 'Yes' : x >= .55 ? 'Mostly' : x >= .3 ? 'Partly' : x >= .12 ? 'Little' : 'No'}</span></dd></div>`).join('')}</dl>
      ${bar.length ? `<div class="holds"><b>What holds it back</b><ul>${bar.map(t => `<li>${esc(t)}.</li>`).join('')}</ul></div>` : ''}${proof(s)}${s.miss.length ? `<p><b>Skills ${own ? 'you don\'t mention' : 'this resume doesn\'t mention'}</b></p>${own ? '<p class="hint">Tap one to add it to your skills, only if it\'s true.</p>' : ''}<div class="words">${s.miss.map(w => own ? `<button type="button" class="no" data-a="word" data-k="${esc(w)}">+ ${esc(w)}</button>` : `<span class="no">${esc(w)}</span>`).join('')}</div>` : ''}${fr.length ? `<p><b>Other things the ad names</b></p><p class="hint">If you have done something with them, say so in a point.</p><div class="words">${fr.map(w => `<span class="no">${esc(w)}</span>`).join('')}</div>` : ''}${yes.length ? `<p><b>Already there</b></p><div class="words">${yes.map(w => `<span>${esc(w)}</span>`).join('')}</div>` : ''}
      <details class="more"><summary>How the number is made</summary><p class="hint">Four things count: whether your jobs were this kind of work, how many points of the ad your resume shows, the skills it names, and years of experience. A missing must, such as a licence or a language level, sets a ceiling. No employer uses exactly this number. Above 75 is rare, and nobody shows every point.</p></details></section>`;
  }
  const level = p => p >= 55 ? 3 : p >= 40 ? 2 : 1;
  // Every resume against the same ad, a few at a time so the page stays quick
  async function rank(A) {
    const my = fitRun, l = mine(), out = []; for (const d of l) { if (my !== fitRun || !$('ranks')) return; out.push([d, fitOf(d, A)]); if (out.length % 4 === 0) await new Promise(r => setTimeout(r)); } if (my !== fitRun || !$('ranks')) return;
    out.sort((a, b) => b[1].pct - a[1].pct || b[1].raw - a[1].raw || (b[0] === doc) - (a[0] === doc)); const top = out[0], show = fitAll ? out : out.slice(0, 5), here = out.findIndex(x => x[0] === doc), sel = fitId || doc.id; if (!fitAll && here > 4) show.push(out[here]);
    const lead = top[0] === doc ? 'The open one fits best.' : top[1].pct - out[here]?.[1].pct < 4 ? 'They are close. The open one is as good as the best.' : `"${esc(top[0].title)}" fits best.`;
    $('ranks').innerHTML = `<h3>Your resumes for this job</h3><p class="hint">${top[1].pct < 40 ? 'None of them fits this ad well yet. Take the best one and adapt it, or look for a closer job.' : lead} Tap one to see why.</p><ol>${show.map(([d, s]) => `<li><button type="button" data-a="fitsee" data-k="${d.id}" aria-pressed="${d.id === sel}"><span class="fitnum small" data-l="${level(s.pct)}"><b>${s.pct}<small>%</small></b></span><span class="fitt"><b>${esc(d.title)}</b>${d === doc ? '<em>Open now</em>' : ''}<small>${esc(Fit.line(s))}</small></span></button></li>`).join('')}</ol>${out.length > show.length ? `<button type="button" class="add" data-a="fitall">Show all ${out.length}</button>` : ''}`;
  }
  // The chosen resume becomes the open one, with this ad. If it was made for another job, that version stays and a copy is used.
  function fitUse() {
    const src = doc, d = store.docs.find(x => x.id === fitId); if (!d) return; commit(); let to = d, copy = false; if (d.ad.trim() && d.ad !== src.ad || d.job.org.trim() && d.job.org !== src.job.org) { copy = true; to = { ...R.clean(JSON.parse(JSON.stringify(d))), id: R.uid(), title: [src.job.role, src.job.org].filter(x => x.trim()).join(', ') || d.title + ' copy' }; store.docs.push(to); }
    to.ad = src.ad; to.job = { ...src.job }; fitId = ''; tab = 'match'; switchTo(to); track.snack(copy ? `"${d.title}" was made for another job. It stays as it is, and this is a copy for the new one.` : `"${to.title}" is open now, with this job ad.`); $('fit-h')?.focus();
  }

  function form() {
    document.body.dataset.tab = tab;
    $('tabs').innerHTML = TABS.map(([k, n, sh, ic]) => `<button role="tab" id="tab-${k}" data-t="${k}" aria-selected="${k === tab}" aria-controls="form" tabindex="${k === tab ? 0 : -1}" aria-label="${n}"><svg viewBox="0 0 24 24" aria-hidden="true">${R.ICONS[ic].map(d => `<path fill-rule="evenodd" d="${d}"/>`).join('')}</svg><span class="l">${n}</span><span class="s">${sh}</span></button>`).join('');
    $('form').innerHTML = FORM[tab]() + '<p class="foot"><button type="button" class="add" data-c="feedback">Send feedback</button><a href="examples.html">Examples</a><a href="privacy.html">Privacy</a><a href="impressum.html">Impressum</a></p>';
    if (tab === 'design') thumbs();
    if (tab === 'match') $('match').innerHTML = match();
  }
  // Small pictures are drawn when they come into view, and again after a design change
  const eye = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting && e.target.isConnected) { eye.unobserve(e.target); const s = e.target, d = drawAs(R.TEMPLATES.find(t => t.id === s.dataset.t), s.dataset.x === '1'); R.ready(d).then(() => { if (s.isConnected) s.replaceChildren(wrap(R.pages(d)[0], s.clientWidth, d.paper)); }); } }), { rootMargin: '300px' });
  // A template picture: the person's own text, and example text wherever something is still missing
  const drawAs = (T, plain) => ({ ...R.filledUp(plain ? { ...R.blank(), paper: doc.paper } : doc, T.ph ? face : '')[0], ...(plain || !store.keep ? styleOf(T) : { tpl: T.id }) });
  const thumbs = (box = $('tpls'), plain = false) => { if (!box) return; eye.disconnect(); box.querySelectorAll('.slot').forEach(s => { s.inert = true; s.dataset.x = plain ? 1 : 0; if (!s.firstChild) s.style.minHeight = s.clientWidth * 1.414 + 'px'; eye.observe(s); }); };
  fetch('icons/face.jpg').then(r => r.blob()).then(b => new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); })).then(u => { face = u.replace(/^data:[^;]*/, 'data:image/jpeg'); if (sub === 'tpl' && tab === 'design') thumbs(); }).catch(() => {});
  const all = () => { form(); preview(); buttons(); };
  const go = t => { tab = t; view = t === 'letter' ? 'letter' : 'resume'; form(); preview(); $('form').scrollTop = 0; };

  // ---------- events ----------
  $('tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { go(b.dataset.t); $('tab-' + b.dataset.t).focus(); } };
  $('form').addEventListener('input', e => {
    if (e.target.id === 't-seek') { seek = e.target.value; filter = 'all'; const l = R.find(seek, listOf(filter)); $('tpls').innerHTML = l.length ? cards(l, 'a="tpl"') : none(seek); $('tn').textContent = `${countOf(l.length)}. Yours is ${T0().name}.`; $('form').querySelectorAll('.chips [data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === 'all')); thumbs(); return; }
    const t = e.target, p = t.dataset.p; if (!p) return;
    if (t.dataset.d) t.parentNode.querySelector('output').textContent = Math.round(t.value / t.dataset.d * 100) + '%';
    const lk = p.match(/^p\.(link|name)([12])$/), was = lk && R.site(doc.p['link' + lk[2]]);
    set(p, t.type === 'checkbox' ? t.checked : 'num' in t.dataset ? Number(t.value) : t.value);
    // A known site gives its name as the text, until the user writes another one
    if (lk) { const n = 'name' + lk[2], now = R.site(doc.p['link' + lk[2]]); if (lk[1] === 'link' && now !== was && [was, ''].includes((doc.p[n] || '').trim())) $('f-p-' + n).value = doc.p[n] = now; named(); }
    changed();
    if (/\.(role|org)$/.test(p)) { const d = t.closest('.it'), i = p.split('.'); if (d) { const it = doc.sections[i[1]].items[i[3]]; d.querySelector('summary b').textContent = [it.role, it.org].filter(Boolean).join(', ') || 'New entry'; } }
    if (/^(ad|job\.)/.test(p)) { if (p === 'ad' && !doc.job.role.trim()) { const g = Adapt.guess(doc.ad); if (g) { doc.job.role = g; $('f-job-role').value = g; } } $('match').innerHTML = match(); }
  });
  $('form').addEventListener('change', e => {
    if (/\.role$/.test(e.target.dataset.p || '')) ideasNow();
    const t = e.target;
    if (t.id === 'keep') { store.keep = t.checked; persist(); thumbs(); }
    else if (tab === 'design' && t.dataset.p) { commit(); if (t.dataset.p === 'font2') Pdf.warm(doc); if (t.dataset.p === 'color') $('form').querySelectorAll('.sw button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === doc.color)); }
  });
  $('form').addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'linkform') return getAd(); if (e.target.id !== 'jobform') return; const role = $('j-role').value.trim(), org = $('j-org').value.trim(); if (!role) return; const old = org && Track.twin(store.jobs, role, org); store.jobs.push(newJob(role, org)); persist(); form(); $('j-role').focus(); if (old) track.snack(`You already have this job, in ${old.stage}`, [['Open it', () => track.open(old)]]); });
  $('form').addEventListener('toggle', e => { const d = e.target; if (d.dataset.id) open[d.open ? 'add' : 'delete'](d.dataset.id); }, true);
  const swap = (l, a, b) => { [l[a], l[b]] = [l[b], l[a]]; };
  $('form').addEventListener('click', e => {
    const fl = e.target.closest('[data-f]'); if (fl && tab === 'design') { filter = fl.dataset.f; seek = ''; form(); $('form').querySelector(`[data-f=${filter}]`).focus(); return; }
    const b = e.target.closest('[data-a]'); if (!b) return;
    const { a, k } = b.dataset, s = +b.dataset.s, i = +b.dataset.i, S = doc.sections; let keep = $('form').scrollTop;
    if (b.closest('summary')) e.preventDefault();
    if (a === 'grip') return; commit();
    if (a === 'photo') return $('fphoto').click();
    if (a === 'start') return begin();
    if (a === 'sub') { sub = k; form(); $('form').querySelector(`[data-a=sub][data-k=${k}]`).focus(); return; }
    if (a === 'set') { doc[k] = b.dataset.v; commit(); if (k === 'font') Pdf.warm(doc); form(); preview(); $('form').scrollTop = keep; $('form').querySelector(`[data-a=set][data-k=${k}][data-v="${b.dataset.v}"]`)?.focus({ preventScroll: true }); return; }
    if (a === 'plainlook') { Object.assign(doc, PLAIN, { foot: 'auto' }); commit(); form(); preview(); return; }
    if (a === 'step') { store.guide.n = +k; persist(); form(); preview(); $('form').scrollTop = 0; $('step-h')?.focus({ preventScroll: true }); return; }
    if (a === 'guideoff') { stopGuide(); form(); preview(); $('form').scrollTop = 0; return; }
    if (a === 'goto') return jump(k);
    if (a === 'repair') return repair();
    if (a === 'point') return improve(S[s].items[i], +b.dataset.v);
    if (a === 'todl') return $('dl').click();
    if (a === 'todesign') return go('design');
    if (a === 'getad') return getAd();
    if (a === 'smenu') { const x = S[s], T = R.TEMPLATES.find(t => t.id === doc.tpl); return show(`<h2>${esc(R.heading(x, doc.lang))}</h2><div class="st"><button class="btn alt" data-m="hide" data-s="${s}">${x.hidden ? 'Show on the page' : 'Hide from the page'}</button>${T.side ? `<button class="btn alt" data-m="col" data-s="${s}">Move to the ${R.inSide(doc, x) ? 'main' : 'side'} column</button>` : ''}<button class="btn alt" data-m="del" data-s="${s}">Delete section</button><button class="btn alt" data-d="close">Cancel</button></div>`); }
    if (a === 'bold') return bold($(b.dataset.k));
    if (a === 'tailor') return tailor();
    if (a === 'adapt') return adapt();
    if (a === 'talk') return talk();
    if (a === 'mail') return messages();
    if (a === 'draft') { const mine = doc.letter.body.trim(); if (mine && mine !== drafted && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Replace my letter? Tap again'; return; } doc.letter = { ...doc.letter, ...Letter.draft(doc, voice = $('l-style') ? +$('l-style').value : voice + 1) }; drafted = doc.letter.body.trim(); commit(); form(); preview(); return; }
    if (a === 'fitsee') { fitId = k === doc.id ? '' : k; $('match').innerHTML = match(); $('fit-h').scrollIntoView({ block: 'start', behavior: 'smooth' }); $('fit-h').focus({ preventScroll: true }); return; }
    if (a === 'fitback') { fitId = ''; $('match').innerHTML = match(); $('fit-h').focus(); return; } if (a === 'fitall') { fitAll = true; rank(Adapt.read(doc.ad, doc.job)); return; } if (a === 'fituse') return fitUse();
    if (a === 'word') { addSkill(k); commit(); $('match').innerHTML = match(); preview(); return; }
    if (a === 'profile') return profile();
    if (a === 'leadin') { const it = S[s].items[i], t = R.points(doc, S[s], it, true).join('\n'); if (t === R.lines(it.text).join('\n')) return track.snack('Every point has its bold start already'); it.text = t; commit(); form(); preview(); $('form').scrollTop = keep; return track.snack('Done. You can change the bold words now.'); }
    if (a === 'improve') return improve(S[s].items[i]);
    if (a === 'wizard') return wizard(S[s].items[i]);
    if (a === 'openq') return openQ();
    if (a === 'whole') return whole();
    if (a === 'human') return human(parts());
    if (a === 'humsum') return human(parts().filter(x => x.kind === 'profile'), 'Write your profile first, or paste one. Then come back.');
    if (a === 'humlet') return human(parts().filter(x => x.kind === 'letter'), 'Write or paste your letter first. Then come back.');
    if (a === 'humany') return paste();
    if (a === 'spell') return proofread(parts());
    if (a === 'spelllet') return proofread(parts().filter(x => x.kind === 'letter'), 'Write or paste your letter first. Then come back.');
    if (a === 'old') return begin();
    if (a === 'nophoto') doc.p.photo = '';
    if (a === 'linkname') { const n = 'name' + b.dataset.n; doc.p[n] = R.site(doc.p['link' + b.dataset.n]); commit(); form(); preview(); $('form').scrollTop = keep; $('f-p-' + n).focus({ preventScroll: true }); return; }
    if (a === 'sup') swap(S, s, s - 1);
    if (a === 'sdown') swap(S, s, s + 1);
    if (a === 'sadd') { const n = R.section(k); S.push(n); n.items.forEach(x => open.add(x.id)); }
    if (a === 'iadd') { const n = R.item(); S[s].items.push(n); open.add(n.id); }
    if (a === 'idel') S[s].items.splice(i, 1);
    if (a === 'iup') swap(S[s].items, i, i - 1);
    if (a === 'starter') { const it = S[s].items[i]; it.text = (it.text.trim() ? it.text.trimEnd() + '\n' : '') + suggest(it)[k]; }
    if (a === 'skill') addSkill(k);
    if (a === 'fit') {
      const was = [doc.size, doc.lh]; let ok = false;
      for (let n = 0; n <= 12 && !ok; n++) { if (n) { doc.size = Math.max(.85, +(doc.size - .0125).toFixed(4)); doc.lh = Math.max(1.22, +(doc.lh - .017).toFixed(3)); } ok = R.pages(doc).length === 1; }
      if (!ok) [doc.size, doc.lh] = was;
      setTimeout(() => { $('fitmsg').textContent = ok ? 'It fits on one page.' : 'Too much text for one readable page. Shorten it, or try the Compact template.'; }, 0);
    }
    if (a === 'tpl') { const T = R.TEMPLATES.find(t => t.id === k); Object.assign(doc, store.keep ? { tpl: k } : styleOf(T)); Pdf.warm(doc); commit(); $('tn').textContent = `${countOf($('tpls').querySelectorAll('[data-k]').length)}. Yours is ${T.name}.`; $('tpls').querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-pressed', x === b)); preview(); return; }
    if (a === 'color') doc.color = k;
    commit(); form(); preview(); $('form').scrollTop = keep;
    if (a === 'sadd') $('form').querySelector(`[data-n="${S.length - 1}"]`).scrollIntoView({ block: 'center' });
  });
  $('tabs').addEventListener('keydown', e => {                 // arrow keys move between tabs, as screen reader users expect
    const n = { ArrowRight: 1, ArrowLeft: -1, Home: -99, End: 99 }[e.key]; if (!n) return; e.preventDefault();
    const i = TABS.findIndex(t => t[0] === tab), j = Math.abs(n) > 9 ? (n < 0 ? 0 : TABS.length - 1) : (i + n + TABS.length) % TABS.length; go(TABS[j][0]); $('tab-' + TABS[j][0]).focus();
  });
  // Drag sections by the grip. Pointer events, so it works by touch too.
  let from = -1, over = -1;
  $('form').addEventListener('pointerdown', e => { const g = e.target.closest('.grip'); if (!g) return; from = over = +g.closest('.sec').dataset.n; g.setPointerCapture(e.pointerId); g.closest('.sec').classList.add('drag'); });
  $('form').addEventListener('pointermove', e => {
    if (from < 0) return; const F = $('form'), r = F.getBoundingClientRect();
    if (e.clientY < r.top + 50) F.scrollTop -= 14; if (e.clientY > r.bottom - 50) F.scrollTop += 14;
    const l = [...F.querySelectorAll('.sec[data-n]')]; over = l.filter(x => { const q = x.getBoundingClientRect(); return e.clientY > q.top + q.height / 2; }).length;
    l.forEach((x, n) => x.classList.toggle('over', n === over));
  });
  const drop = ok => { if (from < 0) return; const f = from; from = -1; if (ok && over !== f && over !== f + 1) { const [m] = doc.sections.splice(f, 1); doc.sections.splice(over > f ? over - 1 : over, 0, m); commit(); preview(); } const y = $('form').scrollTop; form(); $('form').scrollTop = y; };
  addEventListener('pointerup', () => drop(true)); addEventListener('pointercancel', () => drop(false));

  // ---------- jump from the page to the field ----------
  $('paper').addEventListener('click', e => {
    const b = e.target.closest('[data-f]'); if (e.target.closest('a')) e.preventDefault(); if (!b || getSelection().toString()) return;
    if (b.closest('.gh')) return jump(b.dataset.f.replace(/\.title$/, '')); jump(b.dataset.f, b.dataset.l);
  });
  function bold(t) {
    let [a, b] = [t.selectionStart, t.selectionEnd]; const v = t.value;
    while (a < b && /\s/.test(v[a])) a++; while (b > a && /\s/.test(v[b - 1])) b--;
    t.focus(); if (a === b || v.slice(a, b).includes('\n')) return;
    const on = v.slice(a - 2, a) === '**' && v.slice(b, b + 2) === '**';
    on ? t.setRangeText(v.slice(a, b), a - 2, b + 2, 'select') : t.setRangeText('**' + v.slice(a, b) + '**', a, b, 'select');
    if (!on) t.setSelectionRange(a + 2, b + 2);
    t.dispatchEvent(new Event('input', { bubbles: true }));
  }
  $('form').addEventListener('pointerdown', e => { if (e.target.closest('.bold')) e.preventDefault(); });   // keeps the selection
  $('form').addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b' && e.target.matches('textarea') && texty(e.target.dataset.p)) { e.preventDefault(); bold(e.target); } });
  $('dlg').addEventListener('click', e => {
    const b = e.target.closest('[data-m]'); if (!b) return; const S = doc.sections, i = +b.dataset.s, y = $('form').scrollTop;
    if (b.dataset.m === 'hide') S[i].hidden = !S[i].hidden;
    if (b.dataset.m === 'col') S[i].col = R.inSide(doc, S[i]) ? 'main' : 'side';
    if (b.dataset.m === 'del') S.splice(i, 1);
    D.close(); commit(); form(); preview(); $('form').scrollTop = y;
  });

  // Fetches a job ad by its link. Our server opens the page once and sends back only the text of the ad.
  async function getAd() {
    const msg = t => { if ($('admsg')) $('admsg').textContent = t; }; let url = $('f-job-url').value.trim(); if (!url) { $('f-job-url').focus(); return msg('Paste the link first.'); }
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url; const b = $('getad'), me = doc; b.disabled = true; msg('Reading the ad…');
    const WHY = { blocked: 'This site does not let other programs read its ads. Open the ad, copy the text and paste it below.', empty: 'No job ad was found on that page. Open the ad, copy the text and paste it below.', gone: 'That page does not exist any more. The job may be filled.', bad_url: 'That is not a complete link. Copy it from the address bar.', busy: 'Too many links just now. Wait a minute, or paste the text below.' };
    try {
      const r = await fetch(CLOUD.url + '/functions/v1/job-ad', { method: 'POST', headers: { apikey: CLOUD.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) }), d = await r.json().catch(() => ({}));
      if (!r.ok) throw Error(d.error || 'net'); if (doc !== me) return;
      doc.ad = d.text; doc.job = { role: (d.title || Adapt.guess(d.text) || doc.job.role).slice(0, 200), org: (d.company || doc.job.org).slice(0, 200), url }; commit(); if (tab === 'match') { form(); msg(`Got it${d.company ? ' from ' + d.company : ''}. Check that the text below is complete.`); }
    } catch (x) { msg(WHY[x.message] || 'The ad could not be fetched. Check your connection, or paste the text below.'); }
    if (b.isConnected) b.disabled = false;
  }

  // ---------- one version per job ----------
  function copyFor() {                                      // the version for the job in "Job match", made now if it isn't this one already
    const role = doc.job.role.trim(), org = doc.job.org.trim(), title = [role, org].filter(Boolean).join(', ');
    if (!role) { $('f-job-role').focus(); say('Which job is it?', 'Fill in the job title first. The new version is named after it.'); return false; }
    if (store.example && doc.title === 'Example resume') { say('This is the example', 'Start your own resume first, then make versions of it.'); return false; }
    commit(); if (doc.title === title && store.jobs.some(j => j.doc === doc.id)) return true;
    const d = { ...R.clean(JSON.parse(JSON.stringify(doc))), id: R.uid(), title };
    d.letter.body = ''; d.letter.subject = ''; d.letter.to = org;
    store.docs.push(d); store.jobs.push(newJob(role, org, d.id, doc.job.url)); switchTo(d); return true;
  }
  const tailor = () => { if (copyFor()) say('Your version is ready', 'It has its own copy of your resume, so changes here leave the original alone. The job is in your tracker too. Next, add missing skills that are true, then draft the cover letter.'); };
  // Fits the version to the ad: a list of changes to tick, then short questions about what is missing
  let quiz = null, voice = -1, drafted = '';
  function adapt() {
    if (!Adapt.read(doc.ad, doc.job).enough) { $('f-ad').focus(); return say('Paste the job ad first', 'The whole text is best. Job title and company go in the two boxes above it.'); }
    if (!copyFor()) return; job = null; const p = Adapt.plan(doc), row = i => `<label class="chg"><input type="checkbox" value="${i.id}" ${i.on ? 'checked' : ''}><span><b>${esc(i.title)}</b><small>${esc(i.why)}</small>${i.lines ? `<ol>${i.lines.map(t => `<li>${esc(R.bare(t))}</li>`).join('')}</ol>` : `${i.before ? `<del>${esc(R.bare(i.before))}</del>` : ''}<ins>${esc(R.bare(i.after))}</ins>`}</span></label>`;
    p.from = Fit.score(doc, p.A).pct; if (!p.items.length) return questions(p.from);
    show(`<h2>Adapt to this job</h2><p>Your resume is at ${p.from}% for this job. These changes only use what you wrote yourself. Untick what you don't want.</p><form id="plan">${p.items.map(row).join('')}<div class="st" style="margin-top:14px"><button class="btn">Make these changes</button><button type="button" class="btn alt" data-d="close">Cancel</button></div></form>`);
    $('plan').onsubmit = e => { e.preventDefault(); Adapt.apply(doc, p, [...$('plan').querySelectorAll(':checked')].map(x => x.value)); redraw(); questions(p.from); };
  }
  function questions(from) { quiz = { from, l: Adapt.asks(doc), n: 0 }; nextQ(); }
  function nextQ() {
    const { l, n, from } = quiz, q = l[n], D1 = $('dlg');
    if (!q) { const to = Fit.score(doc).pct, left = R.text(doc).match(/\[[^\]]+\]/g)?.length || 0; quiz = null; return show(`<h2>${to > from ? `Match went from ${from}% to ${to}%` : `${to}% match`}</h2><p>This version is saved under "${esc(doc.title)}". Your other resume is unchanged.${left ? ` Replace the ${left} [bracket${left > 1 ? 's' : ''}] with your real facts.` : ''} Read it once more and check that every word is true.</p><div class="st"><button class="btn" id="q-letter">Draft the cover letter</button><button class="btn alt" data-d="close">Done</button></div>`), $('q-letter').onclick = () => { D1.close(); if (!doc.letter.body.trim()) doc.letter = { ...doc.letter, ...Letter.draft(doc) }; commit(); go('letter'); }; }
    show(`<h2>The ad asks for something you don't mention</h2><p class="hint">Question ${n + 1} of ${l.length}</p><p class="mine">${esc(Improve.cap(q.q))}</p><p>${q.kind === 'skill' ? 'Can you do this?' : 'Have you done this in a job?'} Say yes only if it's true: they will ask you about it.</p><div class="st"><button class="btn" id="q-yes">Yes${q.kind === 'skill' ? ', add it to my skills' : ''}</button><button class="btn alt" id="q-no">No</button><button class="add" id="q-end">Skip the rest</button></div>`); D1.scrollTop = 0;
    const on = () => { quiz.n++; nextQ(); }; $('q-no').onclick = on; $('q-end').onclick = () => { quiz.n = l.length; nextQ(); };
    $('q-yes').onclick = () => {
      if (q.kind === 'skill') { addSkill(q.text); redraw(); return on(); }
      const J = doc.sections.filter(s => s.kind === 'work' && !s.hidden).flatMap(s => s.items).filter(i => i.role.trim() || i.org.trim()), put = it => fill(Improve.tense(q.text, isNow(it)), t => { it.text = (it.text.trim() ? it.text.trimEnd() + '\n' : '') + t; redraw(); on(); }, 'Add your facts', nextQ);
      if (!J.length) return on(); if (J.length === 1) return put(J[0]);
      show(`<h2>In which job?</h2><div class="opts">${J.map((i, x) => `<button data-j="${x}">${esc([i.role, i.org].filter(Boolean).join(', '))}</button>`).join('')}</div>`); $('dbody').querySelectorAll('[data-j]').forEach(b => { b.onclick = () => put(J[b.dataset.j]); });
    };
  }
  // ---------- interview practice: questions from the ad and the resume, answers saved with this version ----------
  let tick = 0;
  function talk() {
    clearInterval(tick); const l = Interview.list(doc), done = l.filter(x => doc.prep[x.q]?.trim()).length, G = [...new Set(l.map(x => x.group))];
    show(`<h2>Interview practice</h2><p>${l.length} questions you can expect${doc.ad.trim() ? '' : '. Paste the job ad under Job match to get questions about that job'}.${done ? ` You have prepared ${done}.` : ''}</p>${G.map(g => `<h3>${g}</h3><div class="opts qs">${l.map((x, i) => x.group === g ? `<button type="button" data-q="${i}">${esc(x.q)}${doc.prep[x.q]?.trim() ? '<small>Prepared</small>' : ''}</button>` : '').join('')}</div>`).join('')}<div class="st" style="margin-top:18px">${done ? '<button type="button" class="btn alt" id="t-copy">Copy my answers</button>' : ''}<button type="button" class="btn alt" data-d="close">Done</button></div>`);
    $('dbody').querySelectorAll('[data-q]').forEach(b => { b.onclick = () => answer(l, +b.dataset.q); });
    if (done) $('t-copy').onclick = e => copyText(l.filter(x => doc.prep[x.q]?.trim()).map(x => x.q + '\n' + doc.prep[x.q].trim()).join('\n\n'), e.target);
  }
  function answer(l, n) {
    clearInterval(tick); const x = l[n]; let sec = 0;
    show(`<h2>${esc(x.q)}</h2><p class="hint">Question ${n + 1} of ${l.length}</p><p>${esc(x.why)}</p>${x.own ? `<p class="mine">${esc(x.own)}</p>` : ''}<p><b>How to answer.</b> ${esc(x.tip)}</p><label>Your answer, in key words or full sentences<textarea id="t-a" rows="7" maxlength="4000">${esc(doc.prep[x.q] || '')}</textarea></label><div id="t-fb" role="status"></div><div class="row2"><button type="button" class="btn" id="t-check">Check my answer</button><button type="button" class="btn alt" id="t-time">Say it out loud: start the clock</button></div><div class="row2" style="margin-top:14px"><button type="button" class="add" id="t-next">${n + 1 < l.length ? 'Next question' : 'Back to the start'}</button><button type="button" class="add" id="t-all">All questions</button></div>`); D.scrollTop = 0;
    const a = $('t-a'), keep = () => { const v = a.value; if (v.trim()) doc.prep[x.q] = v; else delete doc.prep[x.q]; commit(); };
    a.oninput = keep;
    $('t-check').onclick = () => { const f = Interview.check(a.value, x.q); $('t-fb').innerHTML = `<ul class="list">${f.length ? f.map(y => `<li class="${y.ok ? 'ok' : ''}"><span>${esc(y.t)}</span></li>`).join('') : '<li><span>Write your answer first. A few key words are enough to start</span></li>'}</ul>`; $('t-fb').scrollIntoView({ block: 'nearest' }); };
    $('t-time').onclick = e => { const b = e.currentTarget; if (tick && b.dataset.on) { clearInterval(tick); tick = 0; delete b.dataset.on; b.textContent = `${sec} seconds. ${sec < 30 ? 'A bit short' : sec > 130 ? 'Too long, stay under two minutes' : 'Good length'}. Try again`; return; } sec = 0; b.dataset.on = 1; b.textContent = 'Stop: 0:00'; clearInterval(tick); tick = setInterval(() => { if (!b.isConnected || !D.open) return clearInterval(tick); sec++; b.textContent = `Stop: ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; }, 1000); };
    $('t-next').onclick = () => answer(l, (n + 1) % l.length); $('t-all').onclick = talk;
  }
  const copyText = async (t, b) => { let ok = true; try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; D.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); } const was = b.textContent; b.textContent = ok ? 'Copied' : 'Copying was blocked'; setTimeout(() => { if (b.isConnected) b.textContent = was; }, 2000); };
  function messages(k = -1, who = doc) {
    const l = Interview.messages(who); if (k < 0) { show(`<h2>Write a short message</h2><p>Ready to send once you have filled in the [brackets].</p><div class="opts">${l.map((x, i) => `<button type="button" data-q="${i}">${x[0]}</button>`).join('')}</div><button type="button" class="btn alt" data-d="close">Cancel</button>`); $('dbody').querySelectorAll('[data-q]').forEach(b => { b.onclick = () => messages(+b.dataset.q, who); }); return; }
    const [t, subject, body] = l[k]; show(`<h2>${t}</h2><div class="st"><label>Subject<input id="g-s" value="${esc(subject)}"></label><label>Message<textarea id="g-b" rows="13">${esc(body)}</textarea></label></div><div class="row2" style="margin-top:14px"><button type="button" class="btn" id="g-copy">Copy</button><button type="button" class="btn alt" id="g-mail">Open in my mail app</button><button type="button" class="add" id="g-back">Other messages</button></div>`); D.scrollTop = 0;
    $('g-copy').onclick = e => copyText($('g-b').value, e.target); $('g-mail').onclick = () => { location.href = `mailto:?subject=${encodeURIComponent($('g-s').value)}&body=${encodeURIComponent($('g-b').value)}`; }; $('g-back').onclick = () => messages(-1, who);
  }
  // One next step, or all of them, as a calendar file. With a time: an hour, reminder two hours before. Without: a whole day, reminder the evening before
  function calendar(one) {
    const x = t => String(t).replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n'), fold = l => { const b = [...l], o = []; let c = '', n = 0; for (const ch of b) { const k = new TextEncoder().encode(ch).length; if (n + k > 73) { o.push(c); c = ' '; n = 1; } c += ch; n += k; } o.push(c); return o.join('\r\n'); };
    const list = Array.isArray(one) ? one : [one], stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), p2 = n => String(n).padStart(2, '0'), day = d => `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}`;
    const event = j => { const d = new Date(`${j.due}T${j.time || '12:00'}`), e = new Date(d), at = v => `${day(v)}T${p2(v.getHours())}${p2(v.getMinutes())}00`; j.time ? e.setHours(e.getHours() + 1) : e.setDate(e.getDate() + 1); const more = [j.who && `Contact: ${j.who}`, j.note, j.url].filter(Boolean).join('\n');
      return ['BEGIN:VEVENT', `UID:${j.id}-${day(d)}@opekhar-resume`, `DTSTAMP:${stamp}`, ...(j.time ? [`DTSTART:${at(d)}`, `DTEND:${at(e)}`] : [`DTSTART;VALUE=DATE:${day(d)}`, `DTEND;VALUE=DATE:${day(e)}`]), `SUMMARY:${x([j.stage === 'Interview' ? 'Interview' : 'Next step', j.role, j.org].filter(Boolean).join(', '))}`, ...(j.place ? [`LOCATION:${x(j.place)}`] : []), ...(more ? [`DESCRIPTION:${x(more)}`] : []), ...(j.url ? [`URL:${j.url}`] : []), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Reminder', `TRIGGER:-PT${j.time ? 2 : 6}H`, 'END:VALARM', 'END:VEVENT']; };
    save(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Opekhar Resume//EN', ...list.flatMap(event), 'END:VCALENDAR', ''].map(fold).join('\r\n')], { type: 'text/calendar' }), list.length > 1 ? 'job-dates.ics' : 'next-step.ics');
  }
  const isNow = it => !it.to.trim() || /present|now|today|current|heute/i.test(it.to);
  const addSkill = k => { let q = doc.sections.find(x => x.kind === 'skills'); if (!q) doc.sections.push(q = R.section('skills')); const l = R.tags(q.text); if (!l.some(x => x.toLowerCase() === k.toLowerCase())) q.text = R.grouped(q.text) ? q.text.trimEnd() + ', ' + k : [...l, k].join(', '); };
  const useDoc = j => { const d = store.docs.find(x => x.id === j.doc); D.close(); if (d && d !== doc) switchTo(d); if (!doc.job.role.trim()) Object.assign(doc.job, { role: j.role, org: j.org }); };
  const track = Track.make({ jobs: () => store.jobs, setJobs: l => { store.jobs = l; }, docs: () => mine(), persist: () => persist(), redraw: () => { if (tab === 'tracker') form(); }, show: h => show(h), close: () => D.close(), save: (b, n) => save(b, n), calendar,
    openDoc: id => { const d = store.docs.find(x => x.id === id); if (d) { tab = 'content'; view = 'resume'; switchTo(d); } }, talk: j => { useDoc(j); talk(); }, message: j => messages(-1, { ...(store.docs.find(x => x.id === j.doc) || doc), job: { role: j.role, org: j.org, url: j.url } }), forms: id => apply.kit(store.docs.find(d => d.id === id) || doc), round: id => apply.round(id) });

  // ---------- applications sent with the extension go into the tracker ----------
  // With an account the newest list is loaded first. Otherwise an old list on this device could replace a newer one from another device.
  let waiting = [];
  const sentIn = l => { waiting = l; if (!store.owner) takeIn(); else window.Editor.sync?.(); };
  function takeIn() {
    const l = waiting; waiting = []; if (!l.length) return; const got = Track.took(store.jobs, l, new Set(mine().map(d => d.id)));
    if (got.length) { persist(); if (tab === 'tracker') form(); track.snack(got.length === 1 ? `Added to your tracker: ${[got[0].role, got[0].org].filter(Boolean).join(', ')}` : `${got.length} sent applications added to your tracker`, tab === 'tracker' ? [] : [['Show', () => { tab = 'tracker'; all(); }]]); }
    Helper.thanks(l.map(x => String(x?.id)));
  }

  // "Fit my resume to this job" in the extension: a version for that job, with the ad already in place
  function jobIn(j) {
    if (store.example && doc.title === 'Example resume' || !j.role) return; commit(); const keep = { ad: doc.ad, job: { ...doc.job } };
    j.role = j.role.replace(/\s*\((?:[mwfdxhi*]\s*[/|]\s*)+[mwfdxhi*]\)|\s*\((?:all genders|gn)\)/gi, '').trim() || j.role;
    show(`<h2>Fit your resume to this job?</h2><p><b>${esc(j.role)}</b>${j.org ? '<br>' + esc(j.org) : ''}</p><p>${j.ad.length > 300 ? 'The job ad was on the page, so you don\'t have to paste it.' : 'The job ad was not on that page. Paste it in the next step, then the version fits better.'} Your resume "${esc(doc.title)}" stays as it is.</p><div class="st"><button class="btn" id="ji-go">Make a version for it</button><button class="btn alt" data-d="close">Not now</button></div>`);
    $('ji-go').onclick = () => { doc.job = { role: j.role, org: j.org, url: j.url }; doc.ad = j.ad; D.close(); tab = 'match'; if (Adapt.read(doc.ad, doc.job).enough) { const src = doc; adapt(); if (doc !== src) { Object.assign(src, keep); store.docs = store.docs.map(d => d.id === src.id ? src : d); persist(); } } else { commit(); all(); $('f-ad')?.focus(); } };
  }

  // ---------- application forms, all resumes, several applications in a row (js/apply.js) ----------
  const apply = Apply.make({ docs: () => store.docs, mine: () => mine(), current: () => doc, store: () => store, show: (h, c) => show(h, c), close: () => D.close(), persist: () => persist(), begin: () => begin(), page: (d, w) => wrap(R.pages(d)[0], w, d.paper), question: (q, d) => openQ(q, d),
    copy: async t => { try { await navigator.clipboard.writeText(t); return true; } catch { const a = document.createElement('textarea'); a.value = t; D.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } },
    pdf: async (d, k) => save(await Pdf.make(d, k), (d.p.name.trim() || d.title).replace(/[^\p{L}\p{M}\p{N} ._-]/gu, '').trim().replace(/\s+/g, '_') + (k === 'letter' ? '_Letter' : '_Resume') + '.pdf'),
    open: d => { tab = tab === 'tracker' ? 'content' : tab; switchTo(d); }, rename: (d, t) => { d.title = t; if (d === doc) { changed(); buttons(); } persist(); buttons(); },
    add: d => { commit(); const n = { ...R.clean(JSON.parse(JSON.stringify(d))), id: R.uid(), title: d.title + ' copy' }; store.docs.push(n); switchTo(n); },
    remove: d => { commit(); const i = store.docs.indexOf(d); store.docs.splice(i, 1); if (!store.docs.length) store.docs = [R.blank()]; if (d === doc) { clearTimeout(tCommit); doc = store.docs[0]; base = JSON.stringify(doc); switchTo(doc); } else persist(); return { d, i }; },
    restore: ({ d, i }) => { store.docs.splice(i, 0, d); delete store.gone[d.id]; persist(); } });
  const mine = () => store.docs.filter(d => !(store.example && d.title === 'Example resume'));

  // ---------- wording help: one point at a time, nothing changes without a tap ----------
  let job = null;
  const improve = (it, from) => {
    const n = from || 0, only = from !== undefined;
    commit(); const l = R.lines(it.text);
    if (!l.length) return say('Nothing to improve yet', 'Write what you did first, one point per line, in your own words. Or tap one of the ideas below.');
    job = { it, l, n, done: 0, now: isNow(it), only }; ask();
  };
  const onward = () => job.only ? (D.close(), redraw()) : ask();             // one point only, or through the whole job
  const ask = () => {
    const { l, n, it, now } = job;
    if (n >= l.length) { const left = l.join(' ').match(/\[[^\]]+\]/g)?.length || 0; return show(`<h2>${job.done ? job.done + ' point' + (job.done > 1 ? 's' : '') + ' improved' : 'All points kept as they were'}</h2><p>${left ? `Now replace the ${left} [bracket${left > 1 ? 's' : ''}] with your real facts. If you don't know a number, delete that part.` : 'Read them once more and check that every word is true.'}</p><button class="btn" data-d="close">Done</button>`); }
    const p = Improve.point(l[n], { now, role: it.role, used: Improve.leads(l), have: l, heads: l.filter(t => Meaning.split(t).lead).length > 0 });
    const g = p.strength, seen = Meaning.read(Improve.body(p.src)); show(`<h2>Point ${n + 1} of ${l.length}</h2><p class="mine">${esc(p.src)}</p>${p.german ? '<p>The wording help only works in English so far.</p>' : p.notes.length ? `<p class="hint">${p.notes.map(esc).join('. ')}.</p>` : ''}${p.theme || p.lead ? `<p class="hint">What I read: ${esc([p.lead || p.theme, ...seen].join(' · '))}</p>` : ''}${g ? `<p class="pow"><span aria-hidden="true">${'●'.repeat(g.n)}${'○'.repeat(5 - g.n)}</span> Strength ${g.n} of 5${g.miss.length ? `. To get further: ${g.miss.slice(0, 2).join(', ')}` : ''}</p>` : ''}${p.half && !p.german ? '<p class="spoken">This still sounds spoken, or it leaves out what exactly you did. Four short questions give you a better line. <button class="add" data-w="build">Build it with me</button></p>' : ''}<div class="opts">${p.options.map((o, i) => `<button data-w="${i}"><small>${o.idea ? 'Idea: add this too, only if true' : esc(o.why)}</small>${esc(o.text).replace(/\[[^\]]+\]/g, '<mark>$&</mark>').replace(/\n/g, '<br>')}</button>`).join('')}<button data-w="keep"><small>No change</small>Keep mine</button></div><div class="row2">${p.german ? '' : '<button class="add" data-w="build">Not quite right? Build it with me</button>'}${n || l.length < 2 ? '' : '<button class="add" data-w="all">Tidy all points at once</button>'}</div>`);
    job.p = p; const at = job;
    if (!p.german) Work.load().then(ok => {                  // two real task descriptions that mean something similar
      if (!ok || job !== at || job.p !== p || !$('dlg').open) return; const top = p.options.find(o => o.why === 'Professional')?.text || '', more = Work.similar(Improve.body(p.src) + ' ' + Improve.body(top), it.role, now, 2, [...l, ...p.options.map(o => o.text)]), keep = $('dbody').querySelector('[data-w=keep]'); if (!keep) return;
      for (const text of more) { p.options.push({ text, why: '', idea: true }); const b = document.createElement('button'); b.dataset.w = p.options.length - 1; b.innerHTML = `<small>Official task description, only if true</small>${esc(text)}`; keep.before(b); }
    });
  };
  // Four short questions, one strong line: for sentences no rule can guess
  function build() {
    const { it, l, n, now } = job, src = Improve.body(l[n]), r = Sense.read(src), o = { now, role: it.role };
    show(`<h2>Build it with me</h2><p class="mine" id="b-out" aria-live="polite"></p><form id="bform" class="st"><label>What did you do, and to what?<input id="b-what" value="${esc(r.text.replace(/^./, x => x.toLowerCase()))}" maxlength="200" autocomplete="off"></label><label>How many, or how often? <small class="near">such as 20 a day, or every week</small><input id="b-many" maxlength="60" autocomplete="off"></label><label>With which tool, for whom or where? <small class="near">such as Excel, or for new customers</small><input id="b-how" maxlength="80" autocomplete="off"></label><label>What came out of it?<select id="b-out2"><option value="">Nothing to add</option>${Object.entries(Sense.RESULT).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></label><label>How much, if you know it <small class="near">such as 20%, €500 or 2 hours a week</small><input id="b-size" maxlength="40" autocomplete="off"></label><p class="hint">Real facts only. Leave a box empty if you don't know.</p><button class="btn">Use this</button><button type="button" class="btn alt" id="b-back">Back</button></form>`);
    const made = () => Sense.build({ what: $('b-what').value, many: $('b-many').value, how: $('b-how').value, out: $('b-out2').value, size: $('b-size').value }, o), draw = () => { $('b-out').textContent = made() || 'Your new point appears here'; };
    draw(); $('bform').oninput = draw; $('b-back').onclick = ask;
    $('bform').onsubmit = e => { e.preventDefault(); const t = made(); if (!t) return; const { lead } = Meaning.split(job.l[job.n]); job.l[job.n] = (lead ? `**${lead}:** ` : '') + t; job.done++; job.it.text = job.l.join('\n'); redraw(); job.n++; onward(); D.scrollTop = 0; };
  }
  const redraw = () => { commit(); const y = $('form').scrollTop; form(); $('form').scrollTop = y; preview(); };
  $('dlg').addEventListener('click', e => {
    const b = e.target.closest('[data-w]'); if (!b || !job) return;
    if (b.dataset.w === 'build') return build();
    if (b.dataset.w === 'all') { job.l = job.l.map(t => { const x = Improve.tidy(t, { now: job.now, role: job.it.role }); if (x !== t) job.done++; return x; }); job.it.text = job.l.join('\n'); redraw(); job.n = job.l.length; return ask(); }
    const o = job.p.options[b.dataset.w], next = t => { if (t) { if (o.idea) job.l.splice(++job.n, 0, t); else job.l.splice(job.n, 1, ...t.split('\n')), job.n += t.split('\n').length - 1; job.done++; job.it.text = job.l.join('\n'); redraw(); } job.n++; onward(); $('dlg').scrollTop = 0; };
    if (!o) return next();
    fill(o.text, t => one(t, next), `Point ${job.n + 1}: add your facts`, ask);
  });
  // One question, only when the line has no number yet and a number would say more
  const PER = [['day', 'a day'], ['week', 'a week'], ['month', 'a month'], ['year', 'a year'], ['shift', 'a shift'], ['', 'in total']], isNum = x => /^(?:(?:about|around|over|almost|nearly|up to|more than) )?\d[\d.,]*\+?(?: ?(?:-|–|to) ?\d[\d.,]*)?$/i.test(x);
  const numRow = (q, i) => `<label for="o-n${i}">${esc(q.q)}</label><div class="numq"><input id="o-n${i}" inputmode="decimal" autocomplete="off" maxlength="24" placeholder="Such as 20">${q.per === null ? '' : `<select id="o-p${i}" aria-label="Per">${PER.map(([v, t]) => `<option value="${v}"${v === q.per ? ' selected' : ''}>${t}</option>`).join('')}</select>`}</div>`;
  const numOf = i => { const v = $('o-n' + i).value.trim().replace(/\s+/g, ' '); return isNum(v) ? v.replace(/^[A-Z]/, c => c.toLowerCase()) : ''; }, perOf = i => $('o-p' + i)?.value || '';
  function one(t, done) {
    const q = t && !/\n/.test(t) ? Book.ask(t) : null; if (!q) return done(t);
    show(`<h2>One question</h2><p class="mine" id="o-out" aria-live="polite">${esc(R.bare(t))}</p><form id="oneq" class="st">${numRow(q, 0)}<p class="err" id="o-err" role="alert"></p><p class="hint">A rough number is fine if it is honest.</p><button class="btn">Add the number</button><button type="button" class="btn alt" id="o-skip">I don't know</button></form>`);
    $('oneq').oninput = () => { const n = numOf(0); $('o-out').textContent = R.bare(n ? q.put(n, perOf(0)) : t); $('o-err').textContent = ''; };
    $('oneq').onsubmit = e => { e.preventDefault(); const n = numOf(0); if (!n) { $('o-err').textContent = 'Type a number such as 20, or tap "I don\'t know".'; return $('o-n0').focus(); } done(q.put(n, perOf(0))); }; $('o-skip').onclick = () => done(t); $('o-n0').focus();
  }
  // The same after "Improve all wording": up to five lines, all optional
  function some(items) {
    const l = items.flatMap(it => R.lines(it.text).map((t, n) => ({ it, n, t, q: Book.ask(t) }))).filter(x => x.q).slice(0, 5); if (!l.length) return false;
    show(`<h2>Do you know these numbers?</h2><p>Numbers make a point stronger. Leave empty what you don't know.</p><form id="someq" class="st">${l.map((x, i) => `<fieldset class="num"><legend id="o-l${i}">${esc(R.bare(x.t))}</legend>${numRow(x.q, i)}</fieldset>`).join('')}<button class="btn">Done</button></form>`); D.scrollTop = 0;
    const made = i => { const n = numOf(i); return n ? l[i].q.put(n, perOf(i)) : l[i].t; }; $('someq').oninput = () => l.forEach((x, i) => { $('o-l' + i).textContent = R.bare(made(i)); });
    $('someq').onsubmit = e => { e.preventDefault(); let k = 0; l.forEach((x, i) => { const t = made(i); if (t !== x.t) { const a = R.lines(x.it.text); a[x.n] = t; x.it.text = a.join('\n'); k++; } }); D.close(); if (k) redraw(); track.snack(k ? `${k} number${k > 1 ? 's' : ''} added` : 'Done'); };
    return true;
  }
  // The whole resume in one go: a list of before and after, nothing changes without a tick
  function whole(heads) {
    commit(); job = null; const styled = doc.sections.flatMap(s => s.items).some(i => /^\*\*[^*]+:\*\*/m.test(i.text)) ; heads ??= styled && !R.look(doc).lead;
    const l = Improve.whole(doc, { heads }), mark = t => esc(R.bare(t)).replace(/\n/g, '<br>');
    show(`<h2>Improve all wording</h2><label class="chg"><input type="checkbox" id="w-heads" ${heads ? 'checked' : ''}><span><b>Start each point with a bold theme</b><small>Such as "Inventory control:" or "Customer service:"</small></span></label>${l.length ? `<p>${l.length} point${l.length > 1 ? 's' : ''} can be better. The facts and numbers stay yours. Untick what you don't want.</p><form id="plan">${l.map((x, i) => `<label class="chg"><input type="checkbox" value="${i}" checked><span><small>${esc(x.why)}</small><del>${mark(x.before)}</del><ins>${mark(x.after)}</ins></span></label>`).join('')}<div class="st" style="margin-top:14px"><button class="btn">Use the ticked ones</button><button type="button" class="btn alt" data-d="close">Cancel</button></div></form>` : '<p>Your points already read well. To make them stronger, open a job, tap "Improve my wording" and add numbers and results.</p><button class="btn" data-d="close">Done</button>'}`);
    $('w-heads').onchange = e => whole(e.target.checked);
    if (l.length) $('plan').onsubmit = e => {
      e.preventDefault(); const on = [...$('plan').querySelectorAll(':checked')].map(x => l[x.value]), items = doc.sections.flatMap(s => s.items);
      for (const it of items) { const c = on.filter(x => x.it === it.id); if (c.length) { const t = R.lines(it.text); c.forEach(x => { t[x.n] = x.after; }); it.text = t.join('\n'); } }
      redraw(); if (some(items.filter(it => on.some(x => x.it === it.id)))) return; const bare = items.flatMap(i => R.lines(i.text)).filter(t => !/\d|\[/.test(t)).length;
      say(`${on.length} point${on.length === 1 ? '' : 's'} rewritten`, bare ? `Read them once more and check that every word is true. ${bare} point${bare > 1 ? 's have' : ' has'} no number yet: open the job and tap "Improve my wording" to add one.` : 'Read them once more and check that every word is true.');
    };
  }
  // ---------- plain and human: finds what sounds like a machine and shows a plain version next to it ----------
  // Fixed rules from js/human.js. Nothing changes without a tick.
  const parts = () => { commit(); return [{ at: 'Profile', kind: 'profile', text: doc.summary, put: t => { doc.summary = t; } }, ...doc.sections.filter(s => !s.hidden).flatMap(s => s.items).flatMap(it => R.lines(it.text).map((text, n) => ({ at: [it.role, it.org].filter(Boolean).join(', ') || 'Point', kind: 'point', text, put: t => { const l = R.lines(it.text); l[n] = t; it.text = l.join('\n'); } }))), { at: 'Cover letter', kind: 'letter', text: doc.letter.body, put: t => { doc.letter.body = t; } }].filter(x => x.text.trim()); };
  const LEVEL = ['Sounds like a person', 'Sounds like a person, almost everywhere', 'Sounds partly like a machine', 'Sounds like a machine'], foreign = t => (t.match(/\b(?:und|der|die|das|mit|für|ich|nicht|eine?|von|bei)\b/g) || []).length > Math.max(2, t.split(/\s+/).length / 12);
  function human(src, none = 'There is no text yet. Write or paste something first.', done = null, back = null) {
    job = null; const l = src.filter(x => !foreign(x.text)); if (!l.length) return say('Make it sound human', src.length ? 'This help works with English text only.' : none);
    const all = l.map(x => ({ ...x, r: Human.fix(x.text, x.kind) })), list = all.flatMap((x, a) => x.r.list.map(c => ({ ...c, a }))), tips = [...new Set(all.flatMap(x => Human.signs(x.text, x.kind).more))], calm = all.some(x => x.kind !== 'point' && x.kind !== 'profile');
    const meter = t => { let n = 0, w = 0; all.forEach((x, i) => { const s = Human.signs(t[i], x.kind); n += s.n; w += s.words; }); const per = w ? n / w * 100 : 0; return { n, level: !n ? 0 : per < 1.2 ? 1 : per < 3 ? 2 : 3 }; }, was = meter(all.map(x => x.text)), sign = n => `${n || 'no'} sign${n === 1 ? '' : 's'}`;
    const seen = {}, row = (c, i) => `${seen[c.a] ? '' : (seen[c.a] = 1, `<h3>${esc(all[c.a].at)}</h3>`)}<label class="chg"><input type="checkbox" value="${i}" checked><span><small>${esc(c.why.join(', '))}</small><del>${esc(R.bare(c.before))}</del><ins>${c.after ? esc(R.bare(c.after)) : '<i>Leave this sentence out</i>'}</ins></span></label>`;
    show(`<h2>Make it sound human</h2><div class="hum" data-l="${was.level}"><b>${LEVEL[was.level]}</b><span>${sign(was.n)} of machine wording</span><span id="hu-now" role="status"></span></div>${tips.map(t => `<p class="hint">${esc(t)}</p>`).join('')}${list.length ? `<p>Your facts, names and numbers stay. Untick what you want to keep.</p><form id="hum">${list.map(row).join('')}${calm ? '<label class="chg"><input type="checkbox" id="hu-calm"><span><b>Relaxed tone</b><small>I\'m and I\'ve instead of I am and I have. Leave it off for formal companies.</small></span></label>' : ''}<div class="st" style="margin-top:14px"><button class="btn">Use the ticked ones</button><button type="button" class="btn alt" ${back ? 'id="hu-back"' : 'data-d="close"'}>${back ? 'Back' : 'Cancel'}</button></div></form>` : `<p>Nothing to change. None of the usual signs were found.</p><button class="btn" ${back ? 'id="hu-back"' : 'data-d="close"'}>${back ? 'Back' : 'Done'}</button>`}<p class="hint">Read it once more and add one detail only you know. That helps more than any rule. No tool can promise what an AI detector will say.</p>`); D.scrollTop = 0;
    if (back) $('hu-back').onclick = back; if (!list.length) return;
    const made = () => { const on = all.map(() => new Set()); $('hum').querySelectorAll('input[value]:checked').forEach(b => { const c = list[b.value]; if (c) on[c.a].add(c.i); }); const calmer = $('hu-calm')?.checked; return all.map((x, i) => { const t = x.r.apply(on[i]); return calmer && x.kind !== 'point' && x.kind !== 'profile' ? Human.relax(t) : t; }); }, now = () => { const m = meter(made()); $('hu-now').textContent = `After the ticked changes: ${sign(m.n)}`; };
    now(); $('hum').onchange = now; $('hum').onsubmit = e => { e.preventDefault(); const t = made(), n = $('hum').querySelectorAll('input[value]:checked').length; if (done) return done(t[0]); let k = 0; all.forEach((x, i) => { if (t[i] !== x.text) { x.put(t[i]); k++; } }); D.close(); if (k) redraw(); track.snack(k ? `${n} change${n === 1 ? '' : 's'} made. Read it once more.` : 'Nothing changed'); };
  }
  // ---------- spelling and grammar: every sentence with a slip, and how it should be ----------
  async function proofread(src, none = 'There is no text yet. Write or paste something first.', done = null, back = null) {
    job = null; const l = src.filter(x => !foreign(x.text)); if (!l.length) return say('Check spelling and grammar', src.length ? 'This check works with English text only.' : none);
    show('<h2>Check spelling and grammar</h2><p role="status">Checking… The first time takes a few seconds.</p>'); const box = $('dbody').firstElementChild, ok = await Spell.all(1); if (!D.open || $('dbody').firstElementChild !== box) return; if (!ok) return say('That did not work', 'The word list could not be loaded. Check your connection and try again.');
    const keep = Score.names(doc), all = l.map(x => ({ ...x, r: Spell.sentences(x.text, keep) })), list = all.flatMap((x, a) => x.r.map(c => ({ ...c, a }))), seen = {}, cut = back ? 'id="pr-back"' : 'data-d="close"';
    const row = (c, i) => `${seen[c.a] ? '' : (seen[c.a] = 1, `<h3>${esc(all[c.a].at)}</h3>`)}<label class="chg"><input type="checkbox" value="${i}" checked><span><small>${esc(c.why.slice(0, 4).join(', '))}</small><del>${esc(R.bare(c.before))}</del><ins>${esc(R.bare(c.after))}</ins></span></label>`;
    show(`<h2>Check spelling and grammar</h2>${list.length ? `<p>${list.length} sentence${list.length > 1 ? 's' : ''} with something to correct. Untick what you want to keep.</p><form id="prf">${list.map(row).join('')}<div class="st" style="margin-top:14px"><button class="btn">Use the ticked ones</button><button type="button" class="btn alt" ${cut}>${back ? 'Back' : 'Cancel'}</button></div></form>` : `<p>No mistakes found.</p><button class="btn" ${cut}>${back ? 'Back' : 'Done'}</button>`}<p class="hint">It knows the most common mistakes, not all of them. Ask someone to read an important letter once more.</p>`); D.scrollTop = 0;
    if (back) $('pr-back').onclick = back; if (!list.length) return;
    $('prf').onsubmit = e => { e.preventDefault(); const on = [...$('prf').querySelectorAll('input:checked')].map(b => list[b.value]), t = all.map((x, a) => on.filter(c => c.a === a).sort((p, q) => q.at - p.at).reduce((s, c) => s.slice(0, c.at) + c.after + s.slice(c.at + c.before.length), x.text)); if (done) return done(t[0]); let k = 0; all.forEach((x, i) => { if (t[i] !== x.text) { x.put(t[i]); k++; } }); D.close(); if (k) redraw(); track.snack(k ? `${on.length} sentence${on.length === 1 ? '' : 's'} corrected` : 'Nothing changed'); };
  }
  // Any text, for example one from a chat window
  function paste(t0 = '') {
    show(`<h2>Check any text</h2><p>Paste a letter, an email or an answer. It stays on this device.</p><form id="hp" class="st"><label>Your text<textarea id="hp-t" rows="10" required maxlength="20000">${esc(t0)}</textarea></label><button class="btn" id="hp-g">Check spelling and grammar</button><button class="btn alt">Make it sound human</button><button type="button" class="btn alt" data-d="close">Cancel</button></form>`); $('hp-t').focus();
    $('hp').onsubmit = e => { e.preventDefault(); const t = $('hp-t').value; if (t.trim()) (e.submitter?.id === 'hp-g' ? proofread : human)([{ at: 'Your text', kind: t.split(/\s+/).length > 60 ? 'letter' : 'answer', text: t }], '', x => { show(`<h2>Your text</h2><label>Change what you like<textarea id="hp-o" rows="12">${esc(x)}</textarea></label><div class="st"><button type="button" class="btn" id="hp-c">Copy</button><button type="button" class="btn alt" id="hp-l">Use it as my cover letter</button><button type="button" class="btn alt" id="hp-n">Another text</button></div>`); $('hp-c').onclick = () => copyText($('hp-o').value, $('hp-c')); $('hp-n').onclick = () => paste(); $('hp-l').onclick = ev => { if (doc.letter.body.trim() && !ev.target.dataset.sure) { ev.target.dataset.sure = 1; ev.target.textContent = 'Replace my letter? Tap again'; return; } doc.letter.body = $('hp-o').value; D.close(); redraw(); track.snack('Your cover letter was changed'); }; }, () => paste(t)); };
  }

  // Turns each [bracket] into a question, so nobody has to edit brackets by hand
  function fill(text, done, title = 'Add your facts', back = profile, bare = Craft.bare) {
    const holes = text.match(/\[[^\]]+\]/g); if (!holes) return done(text);
    const parts = text.split(/\[[^\]]+\]/), ask1 = (h, i) => { const q = h.slice(1, -1), c = q.split(/, | or /), pickOne = / or /.test(q) && !/such as|you want|kind of/.test(q) && c.every(x => x.length < 16); const near = (parts[i].split(/[,.]/).at(-1) + '… ' + (parts[i + 1] || '').split(/[,.]/)[0]).trim().slice(-70);
      return `<label>${esc(cap1(pickOne ? 'choose one' : q))} <small class="near">${esc(near)}</small>${pickOne ? `<select id="h-${i}"><option value="">I don't know</option>${c.map(x => `<option>${esc(x)}</option>`).join('')}</select>` : `<input id="h-${i}" ${/^(number|amount)$/.test(q) ? 'inputmode="decimal"' : ''} autocomplete="off" maxlength="120">`}</label>`; };
    show(`<h2>${esc(title)}</h2><p class="mine" id="h-out"></p><form id="holes" class="st">${holes.map(ask1).join('')}<p class="hint">Use real facts only. What you leave empty stays in [brackets] for later.</p><button class="btn">Use this</button><button type="button" class="btn alt" id="h-bare">Leave out what I don't know</button><button type="button" class="btn alt" id="h-back">Back</button></form>`);
    const made = () => parts.reduce((s, x, i) => s + ($('h-' + (i - 1)).value.trim().replace(/[[\]]/g, '') || holes[i - 1]) + x), draw = () => { $('h-out').innerHTML = esc(made()).replace(/\[[^\]]+\]/g, '<mark>$&</mark>'); };
    draw(); $('holes').oninput = draw; $('holes').onsubmit = e => { e.preventDefault(); done(made()); }; $('h-bare').onclick = () => done(bare(made())); $('h-back').onclick = () => back();
    $('h-0').focus();
  }
  // ---------- a whole job from a list of tasks: tick what is true, add the numbers you know ----------
  // Written by people for each kind of job, plus the official task list. So nothing is made up: every line is one the person ticked.
  function wizard(it) {
    commit(); if (!it.role.trim()) { open.add(it.id); form(); return say('Which job was it?', 'Fill in the job title first. Then you get a list of typical tasks to tick.'); }
    const now = isNow(it), draw = () => {
      const r = ownJob(it.role), have = R.lines(it.text).map(Improve.body), A = Adapt.read(doc.ad, doc.job), same = (a, b) => { const x = Rewrite.bag(a), y = Rewrite.bag(b); return x.size && [...x].filter(k => y.has(k)).length / Math.min(x.size, y.size || 1) > .75; };
      const own = r ? [...r.points, ...(r.lead && /lead|manager|head|chief|senior/i.test(it.role) ? r.lead.points : [])].filter(t => !/holiday job|during (?:my )?training|internship|as a trainee|in the first year/i.test(t)).map(t => Improve.tense(t, now)).map(t => now && /\b(?:a|per|every) (?:day|week|month|shift|year)\b/i.test(t) ? t.replace(/^[A-Z][a-z]+/, w => { const v = Improve.V.get(w.toLowerCase()); return v ? Improve.cap(v) : w; }) : t) : [], all = [...own, ...Work.duties(it.role, 24, now)], list = all.filter((t, i) => !have.some(h => same(h, t)) && !all.slice(0, i).some(z => same(z, t)));
      if (A.enough) list.sort((a, b) => Adapt.relevance(b, A) - Adapt.relevance(a, A)); const near = A.enough ? new Set(list.slice(0, 6).filter(t => Adapt.relevance(t, A) > .5)) : new Set(); if (!list.length) return say('No list for this job yet', 'Write what you did in your own words, one point per line. Then tap "Improve my wording".');
      const say1 = t => esc(t).replace(/\[[^\]]+\]/g, '<mark>…</mark>'), row = (t, i) => `<label class="chg"><input type="checkbox" value="${i}"><span><div>${say1(t)}</div>${near.has(t) ? '<small>The job ad asks for this</small>' : ''}</span></label>`;
      show(`<h2>What did you do as ${esc(it.role.trim())}?</h2><p>Tick only what is true. Three to six points are right for most jobs. You add your numbers next.</p><form id="wiz">${list.slice(0, 9).map(row).join('')}${list.length > 9 ? `<details class="more"><summary>${list.length - 9} more tasks</summary>${list.slice(9).map((t, i) => row(t, i + 9)).join('')}</details>` : ''}<label style="margin-top:14px">Something else, in your own words<textarea id="wz-own" rows="2" placeholder="One point per line"></textarea></label><p class="err" id="wz-err" role="alert"></p><div class="st"><button class="btn" id="wz-go">Next</button><button type="button" class="btn alt" data-d="close">Cancel</button></div></form>`); D.scrollTop = 0;
      $('wiz').onchange = () => { const n = $('wiz').querySelectorAll(':checked').length; $('wz-go').textContent = n ? `Next with ${n} point${n > 1 ? 's' : ''}` : 'Next'; };
      $('wiz').onsubmit = e => { e.preventDefault(); const mine = R.lines($('wz-own').value).map(t => { const p = Improve.point(t, { now, role: it.role }); return p.options.find(o => o.why === 'Professional')?.text || p.options.find(o => o.why === 'Tidied')?.text || t; }), l = [...[...$('wiz').querySelectorAll(':checked')].map(x => list[x.value]), ...mine].flatMap(t => t.split('\n')); if (!l.length) { $('wz-err').textContent = 'Tick at least one task, or write one yourself.'; return; } numbers(it, l, now, draw); };
    };
    if (Work.ready) draw(); else { show('<h2>One moment</h2><p role="status">Loading the task list…</p>'); Work.load().then(() => { if (D.open) draw(); }); }
  }
  // One card per point: how much, and what came out of it. Everything is optional.
  function numbers(it, l, now, back) {
    const H = /\[[^\]]+\]/g, near = (t, k) => { const p = t.split(H); return `${p[k].split(/[,.]/).at(-1).trim().split(' ').slice(-4).join(' ')} … ${(p[k + 1] || '').split(/[,.]/)[0].trim().split(' ').slice(0, 4).join(' ')}`.trim(); }, plain = t => !H.test(t) && !/\d/.test(t);
    show(`<h2>Now your numbers</h2><p>Rough numbers are fine if they are honest. Leave empty what you don't know, it is then left out.</p><form id="nums">${l.map((t, i) => `<fieldset class="num"><legend id="n-out-${i}"></legend>${(t.match(H) || []).map((h, k) => `<label>${esc(cap1(h.slice(1, -1)))} <small class="near">${esc(near(t, k))}</small><input data-i="${i}" data-k="${k}" ${/number|amount/.test(h) ? 'inputmode="decimal"' : ''} autocomplete="off" maxlength="60"></label>`).join('')}${/\d/.test(t) || /\[/.test(t) ? '' : `<label>How many, or how often? <small class="near">such as 20 a day, or every week</small><input data-i="${i}" data-k="many" autocomplete="off" maxlength="60"></label>`}${/\[|\b(?:cutting|raising|saving|reducing|which|so that)\b/.test(t) ? '' : `<label>What came out of it?<select data-i="${i}" data-k="out"><option value="">Nothing to add</option>${Object.entries(Sense.RESULT).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></label><label hidden>How much, if you know it<input data-i="${i}" data-k="size" autocomplete="off" maxlength="40"></label>`}</fieldset>`).join('')}<div class="st" style="margin-top:14px"><button class="btn">Put ${l.length > 1 ? `these ${l.length} points` : 'this point'} in my resume</button><button type="button" class="btn alt" id="n-back">Back</button></div></form>`); D.scrollTop = 0;
    const val = (i, k) => $('nums').querySelector(`[data-i="${i}"][data-k="${k}"]`)?.value.trim().replace(/[[\]]/g, '') || '', made = i => {
      let n = 0, t = Craft.bare(l[i].replace(H, h => val(i, n++) || h)); const many = Sense.type(val(i, 'many')).replace(/[.,\s]+$/, ''), out = val(i, 'out'); if (many) t = /^\d[\d.,]*$/.test(many) ? t.replace(/^(\S+) (?:the |all )?/, `$1 ${many} `) : /^\d+ [a-z]+ (?:a|per|every) /i.test(many) || /^\d+ (?:a|per|every) /i.test(many) ? `${t}, about ${many}` : `${t} ${many.replace(/^[A-Z](?=[a-z])/, x => x.toLowerCase())}`; return t + (out ? Sense.RESULT[out][1](Sense.type(val(i, 'size'))) : '');
    }, draw = () => l.forEach((t, i) => { $('n-out-' + i).textContent = made(i); }); draw(); $('nums').oninput = $('nums').onchange = e => { if (e.target.dataset.k === 'out') { const s = $('nums').querySelector(`[data-i="${e.target.dataset.i}"][data-k="size"]`); if (s) s.closest('label').hidden = !e.target.value; } draw(); }; $('n-back').onclick = back;
    $('nums').onsubmit = e => { e.preventDefault(); const t = l.map((x, i) => made(i)).sort((a, b) => /\d/.test(b) - /\d/.test(a)); it.text = [...R.lines(it.text), ...t].join('\n'); open.add(it.id); D.close(); redraw(); track.snack(`${t.length} point${t.length > 1 ? 's' : ''} added. Read them once more: every word should be true.`); };
  }

  // ---------- open questions of application forms ----------
  function openQ(q0 = '', d = doc) {
    const r = Fields.of(d), src = d.ad || d.job.org ? d : doc, job = { role: src.job.role, org: src.job.org, ad: src.ad }; show(`<h2>Answer a form question</h2><p>Paste a question from the application form. You get drafts from your resume${job.org ? ' for ' + esc(job.org) : ''}.</p><label>The question<textarea id="q-in" rows="3" placeholder="Why do you want to work with us?">${esc(q0)}</textarea></label><div class="chips small" style="margin:10px 0">${['Why do you want to work with us?', 'Why are you a good fit for this role?', 'Tell us about yourself', 'What are you most proud of?', 'What is your greatest weakness?'].map(x => `<button type="button" data-q1>${x}</button>`).join('')}</div><div class="opts" id="q-out" aria-live="polite"></div><button type="button" class="add" data-d="close">Close</button>`);
    const box = $('q-out'), draw = () => { const q = $('q-in').value.trim(), l = q.length > 7 ? Answers.draft(q, r, job) : []; box.innerHTML = l.length ? l.map((o, i) => `<button type="button" data-o="${i}"><small>${esc(o.why)}</small>${esc(o.text).replace(/\[[^\]]+\]/g, '<mark>$&</mark>')}</button>`).join('') : q.length > 7 ? '<p class="hint">There is no draft for this question. It asks for something only you know. Answer it in two or three sentences, with one example.</p>' : ''; box.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => fill(l[b.dataset.o].text, t => final(t, q), 'Say it in your words', () => openQ(q, d), t => t.split(/(?<=[.!?])\s+/).filter(x => !/\[/.test(x)).join(' ')); }); };
    $('dbody').querySelectorAll('[data-q1]').forEach(b => { b.onclick = () => { $('q-in').value = b.textContent; draw(); }; }); $('q-in').oninput = draw; draw(); if (!q0) $('q-in').focus();
    const final = (t, q) => { show(`<h2>Your answer</h2><p class="hint">${esc(q)}</p><label>Change what you like<textarea id="q-t" rows="8">${esc(t)}</textarea></label><p class="hint" id="q-n"></p><div class="st"><button type="button" class="btn" id="q-copy">Copy</button><button type="button" class="btn alt" id="q-hum">Make it sound human</button><button type="button" class="btn alt" id="q-prf">Check spelling and grammar</button><button type="button" class="btn alt" id="q-again">Another question</button></div>`); $('q-hum').onclick = () => { const v = $('q-t').value; if (v.trim()) human([{ at: 'Your answer', kind: 'answer', text: v }], '', x => final(x, q), () => final(v, q)); }; $('q-prf').onclick = () => { const v = $('q-t').value; if (v.trim()) proofread([{ at: 'Your answer', kind: 'answer', text: v }], '', x => final(x, q), () => final(v, q)); }; const n = () => { const v = $('q-t').value; $('q-n').textContent = `${v.length} characters, ${v.split(/\s+/).filter(Boolean).length} words`; }; n(); $('q-t').oninput = n; $('q-copy').onclick = () => copyText($('q-t').value, $('q-copy')); $('q-again').onclick = () => openQ('', d); };
  }

  const cap1 = s => s[0].toUpperCase() + s.slice(1);
  function profile() {
    job = null; commit(); const l = Improve.profile(doc), role = myRole();
    if (!doc.sections.some(s => s.kind === 'work' && s.items.some(i => i.role.trim())) && role) l.push({ why: 'Typical for ' + role.name.toLowerCase(), text: role.profile });
    show(`<h2>Choose a profile</h2><p class="hint">Built only from what is in your resume. You can edit it afterwards.</p><div class="opts">${l.map((o, i) => `<button data-q="${i}"><small>${esc(o.why)}</small>${esc(o.text).replace(/\[[^\]]+\]/g, '<mark>$&</mark>')}</button>`).join('')}</div><button class="add" data-d="close">Cancel</button>`);
    $('dbody').querySelectorAll('[data-q]').forEach(b => { b.onclick = () => fill(l[b.dataset.q].text, t => { doc.summary = t; D.close(); redraw(); }, 'Add your facts', profile, t => t.split(/(?<=[.!?])\s+/).filter(x => !/\[/.test(x)).join(' ')); });
  }

  // ---------- starting a resume ----------
  // First the look, then how to begin. Nothing is created until the second choice.
  const fresh1 = () => store.example && doc.title === 'Example resume';
  function begin() {
    let f = 'all'; const draw = () => { const q = $('w-seek').value, l = R.find(q, listOf(f)); $('w-grid').innerHTML = l.length ? cards(l, 'wt') : none(q); $('w-n').textContent = countOf(l.length); $('dbody').querySelectorAll('[data-wf]').forEach(b => b.setAttribute('aria-pressed', b.dataset.wf === f)); thumbs($('w-grid'), true); D.scrollTop = 0; };
    show(`<div class="whead"><div><h2>Choose a template</h2><p class="hint" style="margin:0">You can switch at any time. Your text stays.</p></div><button type="button" class="btn alt" id="w-skip">Skip</button></div>${seekBox('w-seek', '')}${chipsOf(f, 'wf')}<p class="hint" id="w-n" role="status"></p><div class="tpls" id="w-grid"></div>`, 'wide'); draw();
    $('w-skip').onclick = () => { wish = null; how(); }; $('w-seek').oninput = () => { f = 'all'; draw(); };
    $('dbody').onclick = e => { const c = e.target.closest('[data-wf]'), t = e.target.closest('[data-wt]'); if (c) { f = c.dataset.wf; $('w-seek').value = ''; draw(); } else if (t && $('w-grid')) { wish = R.TEMPLATES.find(x => x.id === t.dataset.k); how(); } };
  }
  function how() {
    $('dbody').onclick = null; show(`<h2>How do you want to start?</h2>${wish ? `<div class="wish"><span class="slot" data-t="${wish.id}"></span><p>Your template: <b>${wish.name}</b><br><button type="button" class="add" data-d="new">Choose another</button></p></div>` : ''}<div class="ways"><button type="button" data-d="upload"><b>Upload my resume</b><span>PDF, Word, a scan or a photo. It is read on this device.</span></button><button type="button" data-d="guide"><b>Write it step by step</b><span>One part at a time, with help for the words.</span></button><button type="button" data-d="roles"><b>Start from a job example</b><span>Typical text for 176 jobs, ready to change.</span></button><button type="button" data-d="paste"><b>Paste it as text</b><span>From an old file, an email or LinkedIn.</span></button><button type="button" data-d="blank"><b>Open an empty form</b><span>Everything on one page, for people in a hurry.</span></button></div><button type="button" class="add" data-d="close">${fresh1() ? 'Look at the example first' : 'Cancel'}</button>`);
    if (wish) thumbs($('dbody').querySelector('.wish'), true); D.scrollTop = 0;
  }
  const use = d => { const i = store.docs.indexOf(doc); if (wish) { Object.assign(d, styleOf(wish)); wish = null; } if (fresh1()) { store.example = false; store.docs[i] = d; } else store.docs.push(d); store.guide = null; tab = 'content'; view = 'resume'; switchTo(d); $('form').scrollTop = 0; Pdf.warm(d); };
  const fromRole = r => { const d = R.blank(); d.title = r.name; d.p.role = r.name; d.summary = r.profile; d.sections = [R.section('work', { items: [R.item({ role: r.name, org: '[Employer]', from: '[Month Year]', to: 'Present', text: r.points.join('\n') })] }), R.section('edu'), R.section('skills', { text: r.skills }), R.section('langs')]; return d; };
  const WHAT = { empty: 'No readable text was found in it. A sharper picture, taken straight from above in good light, usually helps.', big: 'It is larger than 25 MB.', type: 'Use a PDF, a Word .docx, a picture (JPG or PNG) or a .txt file. Older .doc files need to be saved as .docx first.', ocr: 'The part that reads pictures could not be loaded. Check your connection and try again.' };
  // What was found, then the two things people want next: a new design and better wording
  function filled(d, scan, dim) {
    const n = k => d.sections.filter(s => s.kind === k).flatMap(s => s.kind === 'skills' ? R.tags(s.text) : s.items.filter(i => i.role.trim() || i.name.trim())).length, one = (x, a, b) => x ? `${x} ${x > 1 ? b : a}` : '', got = [one(n('work'), 'job', 'jobs'), one(n('edu'), 'school or degree', 'schools or degrees'), one(n('projects'), 'project', 'projects'), one(n('skills'), 'skill', 'skills'), one(n('langs'), 'language', 'languages'), d.p.photo && 'your photo'].filter(Boolean), miss = [['your name', d.p.name], ['email', d.p.email], ['phone', d.p.phone], ['job title', d.p.role]].filter(x => !x[1].trim()).map(x => x[0]);
    show(`<h2>Check what was filled in</h2><p>Found: ${esc(got.join(', ') || 'your text')}.${miss.length ? ` Still missing: ${esc(miss.join(', '))}.` : ''}</p>${dim ? '<p class="warn"><b>The picture is blurred or too dark, so many words will be wrong.</b> It is quicker to take it again: put the sheet flat in good light, hold the phone straight above it, tap the text so that it is sharp, and let the page fill the picture.</p><p><button type="button" class="btn alt" id="go-again">Upload a new picture</button></p>' : ''}${scan ? `<p><b>This was read from a picture, so single letters and digits can be wrong.</b> Check these first:<br>${[d.p.name, d.p.phone, d.p.email].filter(x => x.trim()).map(esc).join('<br>')}</p>` : ''}<p>Your text was sorted into the form automatically. Compare it with your old resume, because some parts may be in the wrong place.</p><div class="st"><button class="btn" id="go-check">See my score and what to fix</button><button class="btn alt" id="go-look">Choose a design</button><button class="btn alt" data-d="close">Check it myself first</button></div>`);
    if ($('go-again')) $('go-again').onclick = () => $('fcv').click(); $('go-look').onclick = () => { D.close(); go('design'); }; $('go-check').onclick = () => { D.close(); go('check'); };
  }
  async function takeFiles(list) {
    const l = [...list]; if (!l.length) return; show('<h2>Reading your resume…</h2><p id="step" role="status">This can take a few seconds.</p>');
    try { const d = await Importer.read(l, t => { if ($('step')) $('step').textContent = t; }); const scan = d.scanned, dim = d.clear < 78; delete d.scanned; delete d.clear; use(d); filled(d, scan, dim); }
    catch (x) { console.warn(x); say('That file could not be read', WHAT[x.message] || 'It may be damaged or protected with a password. Try saving it again as a PDF or .docx file, or upload a screenshot of it.'); }
  }
  $('fcv').onchange = e => { const l = [...e.target.files]; e.target.value = ''; takeFiles(l); };
  addEventListener('dragover', e => { if (e.dataTransfer?.types.includes('Files')) e.preventDefault(); });
  addEventListener('drop', e => { if (e.dataTransfer?.files.length) { e.preventDefault(); takeFiles(e.dataTransfer.files); } });
  function pasteText() {
    show(`<h2>Paste your resume</h2><p>Copy everything from your old resume, an email or your LinkedIn profile and paste it here.</p><form id="pform" class="st"><label>Text<textarea id="p-text" rows="10" required></textarea></label><button class="btn">Fill in the form</button><button type="button" class="btn alt" data-d="close">Cancel</button></form>`); $('p-text').focus();
    $('pform').onsubmit = e => { e.preventDefault(); const t = $('p-text').value; if (t.replace(/\s/g, '').length < 40) return say('That is very little text', 'Paste the whole resume, with every heading on its own line.'); const d = Importer.paste(t); use(d); filled(d); };
  }

  $('fphoto').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const m = await createImageBitmap(f), s = Math.min(m.width, m.height), c = document.createElement('canvas'); c.width = c.height = 480;
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 480, 480); g.drawImage(m, (m.width - s) / 2, (m.height - s) / 3, s, s, 0, 0, 480, 480);
      doc.p.photo = c.toDataURL('image/jpeg', .88); doc.showPhoto = true; commit(); form(); preview();
    } catch { say('That photo could not be read', 'Try a JPG or PNG file.'); }
  };

  // ---------- dialogs ----------
  const D = $('dlg'), show = (h, cls = '') => { D.className = cls; $('dbody').onclick = null; $('dbody').innerHTML = h + (/data-d="close"[^>]*class="ic|id="w-skip"/.test(h) ? '' : '<button type="button" class="ic dx" data-d="close" aria-label="Close">×</button>'); const t = $('dbody').querySelector('h2'); if (t) { t.id ||= 'dtitle'; D.setAttribute('aria-labelledby', t.id); } if (!D.open) D.showModal(); };
  const say = (t, p) => show(`<h2>${esc(t)}</h2><p>${esc(p)}</p><button class="btn" data-d="close">OK</button>`);
  D.addEventListener('click', e => { if (e.target === D) D.close(); });
  $('files').onclick = () => { commit(); apply.library(); };
  const way = (k, t, p, x = 'd') => `<button type="button" data-${x}="${k}"><b>${t}</b><small>${p}</small></button>`;
  $('dl').onclick = () => { commit(); const L = view === 'letter', w = R.sameInWord(T0()); show(`<h2>Download your ${L ? 'cover letter' : 'resume'}</h2><div class="dlbox"><span class="slot" id="dl-pic"></span><div class="dlways">${way('pdf', 'PDF', 'The one to send. Looks the same everywhere.')}${way('docx', 'Word', w ? 'Same look, every word can be changed.' : 'Every word can be changed. Without the shapes.')}${way('txt', 'Plain text', 'For forms with one big text box.')}${L ? '' : way('share', 'Share a link', 'A page only people with the link can open.', 'c')}${!L && CLOUD.more ? way('site', 'Personal website', 'Your resume as a page of its own.', 'c') : ''}${way('print', 'Print', 'Or save it with the print window.')}${way('kit', 'Fill in an application', 'Everything a form asks for, ready to use.')}</div></div>`, 'mid'); const p = $('dl-pic'); if (p.clientWidth) { p.replaceChildren(wrap(R.pages(doc, view)[0], p.clientWidth)); p.inert = true; } };
  const name = () => (doc.p.name.trim() || doc.title).replace(/[^\p{L}\p{M}\p{N} ._-]/gu, '').trim().replace(/\s+/g, '_') + (view === 'letter' ? '_Letter' : '_Resume');
  const save = (blob, n) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  const pageCSS = document.head.appendChild(document.createElement('style'));
  D.addEventListener('click', async e => {
    const b = e.target.closest('[data-d]'); if (!b) return; const a = b.dataset.d;
    if (a === 'new') return begin();
    if (a === 'roles') return show(`<h2>Choose a job</h2><p>You get typical text with [brackets] to replace. Delete what doesn't apply to you. To see finished ones, open the <a href="examples.html">examples</a>.</p><label>Find a job<input id="r-find" type="search" autocomplete="off" placeholder="Nurse, driver, designer…"></label><div id="r-list">${[...new Set(R_.LIST.map(r => r.group))].map(g => `<h3 style="margin:16px 0 8px">${esc(g)}</h3><div class="chips">${R_.LIST.map((r, i) => r.group === g ? `<button data-d="role" data-k="${i}">${esc(r.name)}</button>` : '').join('')}</div>`).join('')}</div>`), $('r-find').oninput = e => { const q = e.target.value.trim().toLowerCase(); $('r-list').querySelectorAll('button').forEach(b => { const r = R_.LIST[b.dataset.k]; b.hidden = !!q && !(r.name + ' ' + r.words.join(' ')).toLowerCase().includes(q); }); $('r-list').querySelectorAll('.chips').forEach(c => { c.hidden = c.previousElementSibling.hidden = ![...c.children].some(b => !b.hidden); }); };
    D.close();
    if (a === 'blank') { use(R.blank()); $('f-p-name')?.focus(); }
    if (a === 'guide') { const d = R.blank(); use(d); store.guide = { id: d.id, n: 0 }; persist(); form(); preview(); $('f-p-name')?.focus(); }
    if (a === 'upload') $('fcv').click();
    if (a === 'paste') pasteText();
    if (a === 'role') use(fromRole(R_.LIST[b.dataset.k]));
    if (a === 'open') switchTo(store.docs.find(d => d.id === b.dataset.k));
    if (a === 'backup') save(new Blob([JSON.stringify({ opekhar: 1, docs: store.docs, jobs: store.jobs, answers: Apply.answers.get().a }, null, 1)], { type: 'application/json' }), 'opekhar-backup.json');
    if (a === 'restore') $('fjson').click();
    if (a === 'kit') apply.kit(doc, 'copy');
    if (a === 'txt') save(new Blob([view === 'letter' ? R.letterText(doc) : R.text(doc)], { type: 'text/plain;charset=utf-8' }), name() + '.txt');
    if (a === 'docx') save(Docx.build(doc, view), name() + '.docx');
    if (a === 'pdf') {
      show('<h2 id="making">Making your PDF…</h2>'); let blob;
      try { blob = await Pdf.make(doc, view); }
      catch (x) { console.warn(x); return show(`<h2>One more step for this PDF</h2><p>${x.message === 'letters' ? `Your text uses letters our fonts don't have, such as "${esc(x.ch)}".` : 'The PDF could not be made directly.'} Use the print window instead and choose "Save as PDF".</p><div class="st"><button class="btn" data-d="print">Open print window</button><button class="btn alt" data-d="close">Cancel</button></div>`); }
      if (!D.open || !$('making')) return;
      const url = URL.createObjectURL(blob), file = name() + '.pdf';
      show(`<h2>Your PDF is ready</h2><p>${esc(file)}</p>${blob.left.length ? `<p class="hint">Small pictures such as ${esc(blob.left.slice(0, 3).join(' '))} are not in the PDF, because screening software can't read them.</p>` : ''}<div class="st"><a class="btn" href="${url}" download="${esc(file)}">Download again</a><a class="btn alt" href="${url}" target="_blank" rel="noopener">Open it</a><button class="btn alt" data-d="close">Done</button></div><p class="hint" style="margin:14px 0 0">Look in your Downloads. If nothing arrived, tap "Open it" and save it from there.</p>`);
      D.addEventListener('close', () => setTimeout(() => URL.revokeObjectURL(url), 60000), { once: true });
      const l = document.createElement('a'); l.href = url; l.download = file; document.body.append(l); l.click(); l.remove();
    }
    if (a === 'print') { preview(); pageCSS.textContent = `@page{size:${R.PAPER[doc.paper].join(' ')};margin:0}`; const t = document.title; document.title = name(); addEventListener('afterprint', () => { document.title = t; }, { once: true }); setTimeout(() => print(), 60); }
  });
  $('fjson').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const o = JSON.parse(await f.text()); if (!Array.isArray(o.docs) || !o.docs.length) throw 0;
      const l = o.docs.map(d => ({ ...R.clean(d), id: R.uid() })), ids = new Map(o.docs.map((d, i) => [d?.id, l[i].id])); store.docs.push(...l);
      (Array.isArray(o.jobs) ? o.jobs : []).forEach(j => store.jobs.push({ ...cleanJob({ ...j, doc: ids.get(j?.doc) || '' }), id: R.uid() }));   // jobs stay linked to their resume
      store.example = false; if (o.answers && typeof o.answers === 'object' && !Object.keys(Apply.answers.get().a).length) Apply.answers.set(o.answers); switchTo(l[0]);
    } catch { say('That file could not be opened', 'Choose a backup file saved from this site.'); }
  };
  $('undo').onclick = () => step(past, future); $('redo').onclick = () => step(future, past);
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !D.open) { e.preventDefault(); e.shiftKey ? step(future, past) : step(past, future); } });
  $('flip').onclick = () => { const v = document.body.dataset.pane === 'edit'; document.body.dataset.pane = v ? 'view' : 'edit'; $('flip').textContent = v ? 'Edit' : 'Preview'; if (v) preview(); };
  let tw, lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; clearTimeout(tw); tw = setTimeout(() => { preview(); if (tab === 'design') thumbs(); }, 150); });
  addEventListener('pagehide', commit);

  const h = location.hash.slice(1), T = R.TEMPLATES.find(t => 'use-' + t.id === h);
  if (T) {
    history.replaceState(null, '', location.pathname); wish = T;
    R.ready().then(() => { if (fresh1()) return how(); show(`<h2>Use ${T.name}</h2><div class="wish"><span class="slot" data-t="${T.id}"></span><p>${T.note}</p></div><div class="st"><button class="btn" id="u-this">For "${esc(doc.title)}"</button><button class="btn alt" id="u-new">For a new resume</button><button class="btn alt" data-d="close">Cancel</button></div>`); thumbs($('dbody').querySelector('.wish'), true); $('u-this').onclick = () => { D.close(); Object.assign(doc, styleOf(T)); wish = null; commit(); sub = 'tpl'; go('design'); }; $('u-new').onclick = how; });
  }
  if (TABS.some(t => t[0] === h)) go(h);
  if (h === 'upload') { history.replaceState(null, '', location.pathname); R.ready().then(() => how()); }
  if (h === 'new' || !h && fresh1() && !store.jobs.length) { if (h) history.replaceState(null, '', location.pathname); R.ready().then(() => { if (!D.open) begin(); }); }
  const ex = R_.EXAMPLES.findIndex(e => 'example-' + e.id === h);
  if (ex >= 0) { history.replaceState(null, '', location.pathname); const d = R_.example(ex); if (store.example && doc.title === 'Example resume') { store.docs[store.docs.indexOf(doc)] = d; store.example = false; } else store.docs.push(d); doc = d; base = JSON.stringify(d); persist(); }
  // What js/cloud.js needs from the editor.
  window.Editor = {
    show, close: () => D.close(), say, commit, current: () => doc, get store() { return store; },
    status: t => { $('saved').textContent = t; },
    onSave: f => { afterSave = f; }, synced: () => takeIn(),
    untouched: d => store.example && d.title === 'Example resume' && !store.at[d.id],
    // Puts versions from the account on this device without marking them as edited here.
    receive({ docs = [], remove = [], jobs, jobsAt }) {
      const cur = doc.id; let redraw = false;
      for (const [d, at] of docs) { const i = store.docs.findIndex(x => x.id === d.id); if (i < 0) store.docs.push(d); else store.docs[i] = d; store.at[d.id] = at; delete store.gone[d.id]; if (d.id === cur) redraw = true; }
      if (remove.length) { store.docs = store.docs.filter(d => !remove.includes(d.id)); remove.forEach(id => { delete store.at[id]; delete store.gone[id]; }); }
      if (!store.docs.length) store.docs = [R.blank()];
      if (jobs) { store.jobs = jobs.map(cleanJob); store.jobsAt = jobsAt; redraw ||= tab === 'tracker'; }
      const next = store.docs.find(d => d.id === cur) || store.docs[0];
      remember();
      if (docs.length && D.open && $('w-grid')) D.close();
      if (next.id !== cur || redraw) { doc = next; base = JSON.stringify(doc); past = []; future = []; persist(); all(); } else persist(); Helper.soon();
    },
    // Puts an earlier version in place of the current one. Undo brings the newer one back.
    replace(d) { commit(); const n = { ...R.clean(d), id: doc.id }; store.docs[store.docs.indexOf(doc)] = n; doc = n; commit(); all(); },
    // Empties this device, used when someone signs out.
    reset() { store = fresh(); store.docs = [R.sample()]; doc = store.docs[0]; base = JSON.stringify(doc); past = []; future = []; open.clear(); remember(); persist(); all(); Helper.soon(0); Apply.answers.clear(); }
  };
  R.ready(doc).then(() => { all(); Pdf.warm(doc); Helper.start(mine, sentIn, jobIn); });
}

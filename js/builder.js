{
  const R = Resume, R_ = Roles, { esc } = R, $ = i => document.getElementById(i), KEY = 'opekhar.v1', MM = 96 / 25.4;
  const TABS = [['content', 'Content'], ['design', 'Design'], ['letter', 'Cover letter'], ['check', 'Check'], ['match', 'Job match'], ['tracker', 'Tracker']];
  const STAGES = ['Saved', 'Applied', 'Interview', 'Offer', 'Closed'];
  const STARTERS = ['Reduced [problem] by [number]% by [what you did]', 'Led a team of [number] to deliver [result]', 'Handled [number] [customers, orders or cases] a [day or week]', 'Trained [number] new colleagues in [topic]', 'Introduced [tool or process], saving [time or cost]', 'Planned and ran [event or project] for [audience]'];

  // ---------- storage ----------
  // at / gone / jobsAt: when each thing was last edited or deleted here. Syncing keeps the newest version.
  const cleanJob = j => { const t = (k, n = 300) => String(j?.[k] ?? '').slice(0, n); return { id: R.uid(), role: t('role'), org: t('org'), stage: STAGES.includes(j?.stage) ? j.stage : 'Saved', date: t('date', 40), url: /^https?:\/\//i.test(t('url', 1000)) ? t('url', 1000) : '', due: /^\d{4}-\d\d-\d\d$/.test(t('due')) ? t('due') : '', note: t('note', 3000), doc: /^\w{3,20}$/.test(t('doc')) ? t('doc') : '' }; };
  const times = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => /^\w{3,20}$/.test(k) && Number.isFinite(v)));
  const fresh = () => ({ cur: '', docs: [], jobs: [], example: true, owner: '', at: {}, gone: {}, jobsAt: 0 });
  let store = fresh();
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.docs) && s.docs.length) store = { cur: s.cur, docs: s.docs.map(R.clean), example: s.example === true, owner: String(s.owner || ''), at: times(s.at), gone: times(s.gone), jobsAt: Number(s.jobsAt) || 0,
      jobs: (Array.isArray(s.jobs) ? s.jobs : []).map(cleanJob) };
  } catch { /* storage blocked or damaged: start fresh */ }
  if (!store.docs.length) store.docs = [R.sample()];
  let doc = store.docs.find(d => d.id === store.cur) || store.docs[0];
  let tab = 'content', view = 'resume', past = [], future = [], base = JSON.stringify(doc), open = new Set(), count = 1;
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
    if (edits) afterSave();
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
  const switchTo = d => { commit(); doc = d; past = []; future = []; base = JSON.stringify(d); open.clear(); persist(); all(); };

  // ---------- preview ----------
  const wrap = (s, w, paper = doc.paper) => {
    const [pw, ph] = R.PAPER[paper].map(x => parseFloat(x) * MM), b = document.createElement('div');
    b.className = 'pg'; b.style.width = w + 'px'; b.style.height = w * ph / pw + 'px';
    s.style.transform = `scale(${w / pw})`; b.append(s); return b;
  };
  function preview() {
    clearTimeout(tRender);
    const sheets = R.pages(doc, view), room = $('view').clientWidth - ($('view').clientWidth > 500 ? 40 : 24);
    count = sheets.length;
    $('info').textContent = `${view === 'letter' ? 'Cover letter' : 'Resume'}, ${count} page${count > 1 ? 's' : ''}`;
    $('paper').replaceChildren(...sheets.map(s => wrap(s, Math.max(200, Math.min(room, 760)))));
    if (tab === 'check') { $('checks').innerHTML = checks(); $('plain').textContent = R.readOrder(doc); }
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
      return `<details class="it" data-id="${it.id}" ${open.has(it.id) ? 'open' : ''}><summary><b>${esc([it.role, it.org].filter(Boolean).join(', ') || 'New entry')}</b></summary><div class="f n">${inp(K.f[0], q + '.role')}${inp(K.f[1], q + '.org')}${inp('From', q + '.from', { ph: 'Mar 2022' })}${inp('To', q + '.to', { ph: doc.lang === 'de' ? 'heute' : 'Present' })}${inp('City', q + '.place', { w: 1 })}${area('What you did, one point per line', q + '.text')}${['work', 'projects', 'volunteer'].includes(s.kind) ? `<div class="w"><button type="button" class="btn alt" data-a="improve" ${x}>Improve my wording</button></div>` : ''}<div class="w ends">${n ? `<button type="button" class="add" data-a="iup" ${x}>Move up</button>` : ''}<button type="button" class="add" data-a="idel" ${x}>Delete entry</button></div>${s.kind === 'work' ? `<div class="w"><p class="hint">${hintFor(it)}</p><div class="chips">${suggest(it).map((t, k) => `<button type="button" data-a="starter" ${x} data-k="${k}">${esc(t)}</button>`).join('')}</div></div>` : ''}</div></details>`;
    }).join('') + `<button type="button" class="add" data-a="iadd" data-s="${i}">+ Add entry</button>`;
    else if (K.form === 'levels') body = s.items.map((it, n) => `<div class="lvl"><input id="f-l-${i}-${n}" aria-label="Language" placeholder="Language" data-p="${at}.items.${n}.name" value="${esc(it.name)}"><input id="f-v-${i}-${n}" aria-label="Level" placeholder="Level, such as B2" data-p="${at}.items.${n}.level" value="${esc(it.level)}">${act('idel', 'Remove', '×', `data-s="${i}" data-i="${n}"`)}</div>`).join('') + `<button type="button" class="add" data-a="iadd" data-s="${i}">+ Add language</button>`;
    else body = area(K.form === 'tags' ? 'Separate with commas. Or one group per line, such as "MS Office: Excel, Word"' : 'Text', at + '.text', '', 3) + (s.kind === 'skills' && myRole() ? (l => l.length ? `<p class="hint" style="margin-top:10px">Common for ${esc(myRole().name.toLowerCase())}:</p><div class="chips">${l.map(x => `<button type="button" data-a="skill" data-s="${i}" data-k="${esc(x)}">+ ${esc(x)}</button>`).join('')}</div>` : '')(R.tags(myRole().skills).filter(x => !R.tags(s.text).some(y => y.toLowerCase() === x.toLowerCase()))) : '');
    return `<section class="sec ${s.hidden ? 'off' : ''}" data-n="${i}"><header>${act('grip', 'Drag to reorder', '⠿').replace('class="ic"', 'class="ic grip"')}<input id="f-t-${s.id}" aria-label="Section heading" data-p="${at}.title" value="${esc(s.title)}" placeholder="${esc(K[doc.lang])}">${i ? act('sup', 'Move section up', '↑', `data-s="${i}"`) : ''}${i < doc.sections.length - 1 ? act('sdown', 'Move section down', '↓', `data-s="${i}"`) : ''}${act('smenu', 'Section options', '⋯', `data-s="${i}"`)}</header>${s.hidden ? '<p class="hint">Hidden. It stays here but not on the page.</p>' : ''}${body}</section>`;
  }
  const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
  const nice = s => new Date(s + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const newJob = (role, org, doc = '') => cleanJob({ role, org, doc, date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) });
  // New ideas while somebody is still typing in the form: only the ideas are drawn again
  // "Wind turbine technician" is no car mechanic: the own library only counts when the title shares a word with it
  const ownJob = role => { const r = R_.match(role); if (!r) return null; const w = role.toLowerCase().match(/\p{L}{4,}/gu) || [], near = [r.name, r.lead?.title || ''].join(' ').toLowerCase(); return w.some(x => near.includes(x.replace(/s$/, ''))) || !Work.find(role) ? r : null; };
  const hintFor = it => `${ownJob(it.role) ? 'Ideas for ' + ownJob(it.role).name.toLowerCase() : Work.find(it.role) ? 'Typical tasks: ' + esc(it.role.trim()) : 'Ideas (type a job title for better ones)'}. Tap one to add it, then replace the brackets. Keep only what is true.`;
  const ideasNow = () => $('form').querySelectorAll('details.it[data-id]').forEach(d => { const box = d.querySelector('.chips'), it = doc.sections.flatMap(s => s.items).find(i => i.id === d.dataset.id), b = box?.querySelector('[data-a=starter]'); if (!it || !b) return; const l = suggest(it), old = [...box.children].map(c => c.textContent).join('|'); if (l.join('|') === old) return; box.previousElementSibling.innerHTML = hintFor(it); box.innerHTML = l.map((t, k) => { const c = b.cloneNode(); c.dataset.k = k; c.textContent = t; return c.outerHTML; }).join(''); });
  // Jobs outside the own library get their ideas from the official task list
  const suggest = it => { const r = ownJob(it.role); if (!it.role.trim()) return STARTERS; if (!Work.ready && (!r || !it.role.toLowerCase().includes(r.name.toLowerCase().split(' ').at(-1)))) { Work.load().then(ok => ok && ideasNow()); return r?.points || STARTERS; } if (r) return r.points; const d = Work.duties(it.role, 6, isNow(it)); return d.length > 2 ? d : STARTERS; };
  const myRole = () => R_.match(doc.p.role) || doc.sections.filter(s => s.kind === 'work').flatMap(s => s.items).map(i => R_.match(i.role)).find(Boolean);
  const meter = () => { const l = tests(), n = l.filter(t => t[0]).length, next = l.find(t => !t[0]); return `<div class="meter"><b>${Math.round(n / l.length * 100)}% complete</b><div class="bar"><i style="width:${n / l.length * 100}%"></i></div><span>${next ? 'Next: ' + next[2] : 'Everything on the checklist is done.'}</span></div>`; };
  const note = () => store.example && doc.title === 'Example resume' ? '<div class="note"><span>This is a made-up example.</span><button type="button" class="btn" data-a="start">Start mine</button></div>' : '';
  const FORM = {
    content: () => `${note()}<div id="meter">${meter()}</div><div class="row2"><button type="button" class="btn alt" data-a="whole">Improve all wording</button><button type="button" class="add" data-a="old">Upload my old resume</button></div><h2>Your details</h2><div class="f n">${inp('Full name', 'p.name', { ac: 'name' })}${inp('Job title', 'p.role')}${inp('Email', 'p.email', { type: 'email', ac: 'email' })}${inp('Phone', 'p.phone', { type: 'tel', ac: 'tel' })}${inp('City', 'p.city')}${inp('Link', 'p.link1', { ph: 'linkedin.com/in/you' })}${inp('Second link', 'p.link2', { w: 1 })}</div>
      <div class="photo" style="margin:14px 0 20px">${doc.p.photo ? `<img alt="Your photo" src="${esc(doc.p.photo)}">` : ''}<button type="button" class="btn alt" data-a="photo">${doc.p.photo ? 'Change photo' : 'Add photo'}</button>${doc.p.photo ? '<button type="button" class="add" data-a="nophoto">Remove</button>' : '<span class="hint" style="margin:0">Optional</span>'}</div>
      <div class="sec">${area('Profile: two or three sentences on what you do and what you are good at', 'summary')}<button type="button" class="btn alt" data-a="profile">Write my profile</button></div>${doc.sections.map(secHTML).join('')}
      <div class="sec"><h3>Add a section</h3><div class="chips" style="margin-top:12px">${Object.entries(R.KINDS).map(([k, v]) => `<button type="button" data-a="sadd" data-k="${k}">+ ${k === 'custom' ? 'Your own' : v.en}</button>`).join('')}</div></div>`,
    design: () => `<h2>Template</h2><div class="tpls" id="tpls">${R.TEMPLATES.map(t => `<button type="button" data-a="tpl" data-k="${t.id}" aria-pressed="${t.id === doc.tpl}"><span class="slot"></span>${t.name}</button>`).join('')}</div>
      <div style="margin-bottom:22px"><button type="button" class="btn alt" data-a="fit">Fit on one page</button> <span id="fitmsg" class="hint" role="status"></span></div><h3>Colour</h3><div class="sw">${R.COLORS.map(c => `<button type="button" data-a="color" data-k="${c}" style="background:${c}" aria-label="Colour ${c}" aria-pressed="${c === doc.color}"></button>`).join('')}<input type="color" id="f-color" data-p="color" value="${esc(doc.color)}" aria-label="Any colour"></div>
      <div class="f n"><label>Font<select id="f-font" data-p="font">${R.FONTS.map(f => `<option ${f === doc.font ? 'selected' : ''}>${f}</option>`).join('')}</select></label>
      <label>Paper<select id="f-paper" data-p="paper"><option value="a4" ${doc.paper === 'a4' ? 'selected' : ''}>A4</option><option value="letter" ${doc.paper === 'letter' ? 'selected' : ''}>US Letter</option></select></label>
      <label>Text size<input type="range" id="f-size" data-p="size" data-num min=".85" max="1.2" step=".025" value="${doc.size}"></label><label>Line spacing<input type="range" id="f-lh" data-p="lh" data-num min="1.2" max="1.7" step=".02" value="${doc.lh}"></label>
      <label>Margins<input type="range" id="f-margin" data-p="margin" data-num min=".7" max="1.3" step=".05" value="${doc.margin}"></label><label>Space between sections<input type="range" id="f-gap" data-p="gap" data-num min=".6" max="1.5" step=".05" value="${doc.gap}"></label>
      <label>Heading style<select id="f-heads" data-p="heads">${[['auto', 'As in the template'], ['plain', 'Plain'], ['line', 'Line below'], ['bar', 'Bar on the left'], ['caps', 'Capitals']].map(([v, n]) => `<option value="${v}" ${v === doc.heads ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label>Dates<select id="f-dates" data-p="dates">${[['typed', 'As I typed them'], ['short', 'Mar 2022'], ['long', 'March 2022'], ['number', '03/2022']].map(([v, n]) => `<option value="${v}" ${v === doc.dates ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label>Section headings<select id="f-lang" data-p="lang"><option value="en" ${doc.lang === 'en' ? 'selected' : ''}>English</option><option value="de" ${doc.lang === 'de' ? 'selected' : ''}>German</option></select></label>
      <label class="ck" style="display:flex"><input type="checkbox" id="f-ph" data-p="showPhoto" ${doc.showPhoto ? 'checked' : ''}>Show photo</label></div>`,
    letter: () => `${note()}<h2>Cover letter</h2><p class="hint">It uses your name, contact details and design.</p><div style="margin-bottom:16px"><button type="button" class="btn alt" data-a="draft">${doc.letter.body.trim() ? 'Write it differently' : 'Draft from my resume'}</button></div><div class="f">${area('To', 'letter.to', 'Name\nCompany\nCity', 3)}${inp('Date', 'letter.date', { ph: new Date().toLocaleDateString(doc.lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) })}${inp('Subject', 'letter.subject')}${area('Letter', 'letter.body', 'Dear…', 15)}${inp('Closing', 'letter.close', { ph: 'Kind regards', w: 1 })}</div>`,
    check: () => `<h2>Resume check</h2><p class="hint">Simple rules, checked in your browser. It doesn't predict how an employer will judge you.</p><ul class="list" id="checks"></ul><h3>What screening software reads</h3><p class="hint">The text of your PDF in its real order. If something looks out of place here, try a one-column template.</p><pre id="plain" class="plain" tabindex="0">${esc(R.readOrder(doc))}</pre>`,
    match: () => `<h2>Job match</h2><p class="hint">Paste a job ad. You see what your resume leaves out, and the builder can fit your resume to it.</p><div class="f n">${inp('Job title', 'job.role')}${inp('Company', 'job.org')}${area('Job ad', 'ad', '', 8)}</div><div class="st" style="margin-top:14px"><button type="button" class="btn" data-a="adapt">Adapt my resume to this ad</button><button type="button" class="add" data-a="tailor">Only make a copy for this job</button></div><div id="match" style="margin-top:18px"></div><h3 style="margin-top:26px">Invited?</h3><p class="hint">Questions you can expect, from the ad and your own resume. Practise your answers here.</p><div class="row2"><button type="button" class="btn alt" data-a="talk">Practise the interview</button><button type="button" class="add" data-a="mail">Write a short message</button></div>`,
    tracker: () => `<h2>Applications</h2><form id="jobform" class="f n" style="max-width:760px;align-items:end"><label>Job title<input id="j-role" required maxlength="150"></label><label>Company<input id="j-org" maxlength="150"></label><button class="btn w" style="justify-self:start">Add job</button></form>
      <div class="board" tabindex="0" role="region" aria-label="Applications by stage">${STAGES.map(s => { const l = store.jobs.filter(j => j.stage === s); return `<div><h3>${s} (${l.length})</h3>${l.map(j => `<div class="card"><b>${esc(j.role)}</b>${j.org ? `<span>${esc(j.org)}</span>` : ''}<small>Added ${esc(j.date)}</small>${j.due ? `<small class="${j.due <= today() && s !== 'Closed' ? 'err' : ''}">Next step ${nice(j.due)}</small>` : ''}${j.note ? `<small class="cut">${esc(j.note)}</small>` : ''}${store.docs.some(d => d.id === j.doc) ? `<button type="button" class="add" data-a="jdoc" data-k="${j.doc}">Open resume</button>` : ''}<select id="j-${j.id}" data-job="${j.id}" aria-label="Stage">${STAGES.map(x => `<option ${x === s ? 'selected' : ''}>${x}</option>`).join('')}</select><button type="button" class="add" data-a="jedit" data-k="${j.id}">Details</button></div>`).join('')}</div>`; }).join('')}</div>`
  };

  const checks = () => tests().map(([ok, a, b]) => `<li class="${ok ? 'ok' : ''}"><span>${ok ? a : b}</span></li>`).join('');
  function tests() {
    const w = doc.sections.filter(s => s.kind === 'work').flatMap(s => s.items.filter(R.full)), pts = w.flatMap(i => R.lines(i.text)), n = doc.summary.trim().length, nums = pts.filter(t => /\d/.test(t)).length, sk = doc.sections.filter(s => s.kind === 'skills').flatMap(s => R.tags(s.text)).length;
    const twin = w.map(i => R.lines(i.text).map(t => Meaning.split(t).lead).filter((t, x, a) => t && a.findIndex(y => y?.toLowerCase() === t.toLowerCase()) < x)[0]).find(Boolean), { clash, hole } = Improve.timeline(doc);
    const pages = view === 'resume' ? count : R.pages(doc).length, side = R.TEMPLATES.find(t => t.id === doc.tpl).side;
    return [
      [doc.p.name.trim() && doc.p.role.trim(), 'Name and job title are filled in', 'Add your name and job title'],
      [/^\S+@\S+\.\S+$/.test(doc.p.email.trim()) && doc.p.phone.trim(), 'Email and phone are there', 'Add a working email address and a phone number'],
      [n >= 80 && n <= 600, 'Your profile is a good length', n < 80 ? 'Write a profile of two or three sentences' : 'Shorten your profile to about four lines'],
      [w.length && w.every(i => R.lines(i.text).length >= 2), 'Every job has at least two points', 'Give each job at least two points on what you did'],
      [w.length && w.every(i => i.from.trim()), 'Every job has dates', 'Add dates to each job'],
      [doc.dates !== 'typed' || new Set(w.flatMap(i => [i.from, i.to]).map(x => x.trim()).filter(x => /\d/.test(x)).map(x => /^\p{L}{3,4}\.?\s/u.test(x) ? 'short' : /^\p{L}/u.test(x) ? 'long' : /^\d{4}$/.test(x) ? 'year' : 'number')).size <= 1, 'Your dates are written the same way', 'Your dates are written in different ways. Choose one style under Design'],
      [nums >= 2, 'Your points include numbers', 'Add numbers to at least two points, such as team size, volume or time saved'],
      [!pts.some(Improve.isWeak), 'Your points start with what you did', 'Tap "Improve my wording" in your jobs: some points start with "I" or "Responsible for"'],
      [!twin, 'Every bold heading is different', `You use the heading "${esc(twin || '')}" more than once in one job. Give each point its own`],
      [!clash, 'No jobs or studies clash', `${esc(clash || '')} overlap. If both are true, add "part-time" or "remote" so nobody has to guess`],
      [!hole, 'No long gaps between dates', `There is a gap of ${hole?.n || 0} months before "${esc(hole?.t || '')}". One plain line explains it, such as a language course or parental leave`],
      [sk >= 5, 'You list five or more skills', 'List at least five skills'],
      [!/\[[^\]]+\]/.test(R.text(doc)), 'No unfinished placeholders', 'Replace the text still in [brackets]'],
      [pages <= 2, `It fits on ${pages} page${pages > 1 ? 's' : ''}`, `It runs to ${pages} pages. Two is a sensible limit for most jobs`],
      [!side, 'One-column template, safest for online systems', 'Applying through an online form? Consider a one-column template such as Clear']
    ];
  }
  // Line by line: what they ask for, and which point of the resume shows it
  function proof(A) {
    const l = Adapt.map(doc, A); if (l.length < 2) return ''; const n = { yes: 'Shown', part: 'Close', no: 'Not shown', soft: 'Tell it in the letter' }, hard = l.filter(x => x.state === 'no' && x.must);
    return `<details class="proof" open><summary><b>What they ask for, line by line</b></summary>${hard.length ? `<p class="hint">${hard.length === 1 ? 'One requirement is' : hard.length + ' requirements are'} not shown yet. If you have it, add it. If not, say honestly in your letter how you would learn it.</p>` : ''}<ul>${l.map(x => `<li class="${x.state}"><span class="tag">${n[x.state]}${x.extra && x.state === 'no' ? ', only a plus' : ''}</span><span>${esc(x.need)}</span>${x.by ? `<small>${esc(x.by.length > 130 ? x.by.slice(0, 127).replace(/\s\S*$/, '') + '…' : x.by)}</small>` : ''}</li>`).join('')}</ul></details>`;
  }
  function match() {
    if (!doc.ad.trim()) return ''; const A = Adapt.read(doc.ad, doc.job); if (!A.enough) return '<p class="hint">Paste a bit more of the ad.</p>';
    const { pct, skills, freq, has, any } = Adapt.score(doc, A); if (!any) return '<p class="hint">No clear skills or repeated words found in this ad.</p>';
    const yes = [...skills, ...freq].filter(has), sk = skills.filter(w => !has(w)), fr = freq.filter(w => !has(w));
    return `<h3>${pct}% match</h3><div class="bar"><i style="width:${pct}%"></i></div><p class="hint">Skills count three times as much as repeated words. It's a guide, not an employer's score.</p>
      ${proof(A)}${sk.length ? `<p><b>Skills you don't mention</b></p><p class="hint">Tap one to add it to your skills, only if it's true.</p><div class="words">${sk.map(w => `<button type="button" class="no" data-a="word" data-k="${esc(w)}">+ ${esc(w)}</button>`).join('')}</div>` : ''}${fr.length ? `<p><b>Words the ad repeats</b></p><p class="hint">Work these into your points where they fit.</p><div class="words">${fr.map(w => `<span class="no">${esc(w)}</span>`).join('')}</div>` : ''}${yes.length ? `<p><b>Already there</b></p><div class="words">${yes.map(w => `<span>${esc(w)}</span>`).join('')}</div>` : ''}`;
  }

  function form() {
    document.body.dataset.tab = tab;
    $('tabs').innerHTML = TABS.map(([k, n]) => `<button role="tab" id="tab-${k}" data-t="${k}" aria-selected="${k === tab}" aria-controls="form" tabindex="${k === tab ? 0 : -1}">${n}</button>`).join('');
    $('form').innerHTML = FORM[tab]() + '<p class="foot"><button type="button" class="add" data-c="feedback">Send feedback</button><a href="examples.html">Examples</a><a href="privacy.html">Privacy</a><a href="impressum.html">Impressum</a></p>';
    if (tab === 'design') thumbs();
    if (tab === 'check') $('checks').innerHTML = checks();
    if (tab === 'match') $('match').innerHTML = match();
  }
  // Small pictures are drawn when they come into view, and again after a design change
  const eye = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting && e.target.isConnected) { eye.unobserve(e.target); const s = e.target; s.replaceChildren(wrap(R.pages({ ...doc, tpl: s.dataset.k })[0], s.clientWidth)); } }), { rootMargin: '300px' });
  const thumbs = () => { eye.disconnect(); $('tpls').querySelectorAll('.slot').forEach((s, i) => { s.style.display = 'block'; s.dataset.k = R.TEMPLATES[i].id; s.inert = true; if (!s.firstChild) s.style.minHeight = s.clientWidth * 1.414 + 6 + 'px'; eye.observe(s); }); };
  const all = () => { form(); preview(); buttons(); };
  const go = t => { tab = t; view = t === 'letter' ? 'letter' : 'resume'; form(); preview(); $('form').scrollTop = 0; };

  // ---------- events ----------
  $('tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { go(b.dataset.t); $('tab-' + b.dataset.t).focus(); } };
  $('form').addEventListener('input', e => {
    const t = e.target, p = t.dataset.p; if (!p) return;
    set(p, t.type === 'checkbox' ? t.checked : 'num' in t.dataset ? Number(t.value) : t.value); changed();
    if (/\.(role|org)$/.test(p)) { const d = t.closest('.it'), i = p.split('.'); if (d) { const it = doc.sections[i[1]].items[i[3]]; d.querySelector('summary b').textContent = [it.role, it.org].filter(Boolean).join(', ') || 'New entry'; } }
    if (/^(ad|job\.)/.test(p)) { if (p === 'ad' && !doc.job.role.trim()) { const g = Adapt.guess(doc.ad); if (g) { doc.job.role = g; $('f-job-role').value = g; } } $('match').innerHTML = match(); }
  });
  $('form').addEventListener('change', e => {
    if (/\.role$/.test(e.target.dataset.p || '')) ideasNow();
    const t = e.target;
    if (t.dataset.job) { store.jobs.find(j => j.id === t.dataset.job).stage = t.value; persist(); form(); }
    else if (tab === 'design' && t.dataset.p) { commit(); thumbs(); if (t.dataset.p === 'color') $('form').querySelectorAll('.sw button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === doc.color)); }
  });
  $('form').addEventListener('submit', e => { e.preventDefault(); const role = $('j-role').value.trim(); if (!role) return; store.jobs.push(newJob(role, $('j-org').value.trim())); persist(); form(); $('j-role').focus(); });
  $('form').addEventListener('toggle', e => { const d = e.target; if (d.dataset.id) open[d.open ? 'add' : 'delete'](d.dataset.id); }, true);
  const swap = (l, a, b) => { [l[a], l[b]] = [l[b], l[a]]; };
  $('form').addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const { a, k } = b.dataset, s = +b.dataset.s, i = +b.dataset.i, S = doc.sections; let keep = $('form').scrollTop;
    if (b.closest('summary')) e.preventDefault();
    if (a === 'grip') return; commit();
    if (a === 'photo') return $('fphoto').click();
    if (a === 'start') return begin();
    if (a === 'smenu') { const x = S[s], T = R.TEMPLATES.find(t => t.id === doc.tpl); return show(`<h2>${esc(R.heading(x, doc.lang))}</h2><div class="st"><button class="btn alt" data-m="hide" data-s="${s}">${x.hidden ? 'Show on the page' : 'Hide from the page'}</button>${T.side ? `<button class="btn alt" data-m="col" data-s="${s}">Move to the ${R.inSide(doc, x) ? 'main' : 'side'} column</button>` : ''}<button class="btn alt" data-m="del" data-s="${s}">Delete section</button><button class="btn alt" data-d="close">Cancel</button></div>`); }
    if (a === 'jedit') return jobCard(store.jobs.find(j => j.id === k));
    if (a === 'jdoc') { const d = store.docs.find(x => x.id === k); if (d) { tab = 'content'; view = 'resume'; switchTo(d); } return; }
    if (a === 'bold') return bold($(b.dataset.k));
    if (a === 'tailor') return tailor();
    if (a === 'adapt') return adapt();
    if (a === 'talk') return talk();
    if (a === 'mail') return messages();
    if (a === 'draft') { const mine = doc.letter.body.trim(); if (mine && mine !== drafted && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Replace my letter? Tap again'; return; } doc.letter = { ...doc.letter, ...Letter.draft(doc, ++voice) }; drafted = doc.letter.body.trim(); commit(); form(); preview(); return; }
    if (a === 'word') { addSkill(k); commit(); $('match').innerHTML = match(); preview(); return; }
    if (a === 'profile') return profile();
    if (a === 'improve') return improve(S[s].items[i]);
    if (a === 'whole') return whole();
    if (a === 'old') return begin();
    if (a === 'nophoto') doc.p.photo = '';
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
    if (a === 'tpl') doc.tpl = k;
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
    const p = b.dataset.f, want = p.startsWith('letter') ? 'letter' : 'content', m = p.match(/^sections\.(\d+)\.items\.(\d+)/);
    if (m) open.add(doc.sections[m[1]].items[m[2]].id);
    if (document.body.dataset.pane === 'view') $('flip').click();
    tab = want; form();
    const t = $('form').querySelector(`[data-p="${p}"]`); if (!t) return;
    t.focus({ preventScroll: true }); t.scrollIntoView({ block: 'center' });
    if (b.dataset.l && t.setSelectionRange) { let n = +b.dataset.l, at = 0; for (const l of t.value.split('\n')) { if (l.trim() && !n--) break; at += l.length + 1; } const end = t.value.indexOf('\n', at); t.setSelectionRange(at, end < 0 ? t.value.length : end); }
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

  // ---------- one version per job ----------
  function copyFor() {                                      // the version for the job in "Job match", made now if it isn't this one already
    const role = doc.job.role.trim(), org = doc.job.org.trim(), title = [role, org].filter(Boolean).join(', ');
    if (!role) { $('f-job-role').focus(); say('Which job is it?', 'Fill in the job title first. The new version is named after it.'); return false; }
    if (store.example && doc.title === 'Example resume') { say('This is the example', 'Start your own resume first, then make versions of it.'); return false; }
    commit(); if (doc.title === title && store.jobs.some(j => j.doc === doc.id)) return true;
    const d = { ...R.clean(JSON.parse(JSON.stringify(doc))), id: R.uid(), title };
    d.letter.body = ''; d.letter.subject = ''; d.letter.to = org;
    store.docs.push(d); store.jobs.push(newJob(role, org, d.id)); switchTo(d); return true;
  }
  const tailor = () => { if (copyFor()) say('Your version is ready', 'It has its own copy of your resume, so changes here leave the original alone. The job is in your tracker too. Next, add missing skills that are true, then draft the cover letter.'); };
  // Fits the version to the ad: a list of changes to tick, then short questions about what is missing
  let quiz = null, voice = -1, drafted = '';
  function adapt() {
    if (!Adapt.read(doc.ad, doc.job).enough) { $('f-ad').focus(); return say('Paste the job ad first', 'The whole text is best. Job title and company go in the two boxes above it.'); }
    if (!copyFor()) return; job = null; const p = Adapt.plan(doc), row = i => `<label class="chg"><input type="checkbox" value="${i.id}" ${i.on ? 'checked' : ''}><span><b>${esc(i.title)}</b><small>${esc(i.why)}</small>${i.lines ? `<ol>${i.lines.map(t => `<li>${esc(R.bare(t))}</li>`).join('')}</ol>` : `${i.before ? `<del>${esc(R.bare(i.before))}</del>` : ''}<ins>${esc(R.bare(i.after))}</ins>`}</span></label>`;
    if (!p.items.length) return questions(p.from);
    show(`<h2>Adapt to this job</h2><p>Your resume matches ${p.from}% of what the ad asks for. These changes only use what you wrote yourself. Untick what you don't want.</p><form id="plan">${p.items.map(row).join('')}<div class="st" style="margin-top:14px"><button class="btn">Make these changes</button><button type="button" class="btn alt" data-d="close">Cancel</button></div></form>`);
    $('plan').onsubmit = e => { e.preventDefault(); Adapt.apply(doc, p, [...$('plan').querySelectorAll(':checked')].map(x => x.value)); redraw(); questions(p.from); };
  }
  function questions(from) { quiz = { from, l: Adapt.asks(doc), n: 0 }; nextQ(); }
  function nextQ() {
    const { l, n, from } = quiz, q = l[n], D1 = $('dlg');
    if (!q) { const to = Adapt.score(doc).pct, left = R.text(doc).match(/\[[^\]]+\]/g)?.length || 0; quiz = null; return show(`<h2>${to > from ? `Match went from ${from}% to ${to}%` : `${to}% match`}</h2><p>This version is saved under "${esc(doc.title)}". Your other resume is unchanged.${left ? ` Replace the ${left} [bracket${left > 1 ? 's' : ''}] with your real facts.` : ''} Read it once more and check that every word is true.</p><div class="st"><button class="btn" id="q-letter">Draft the cover letter</button><button class="btn alt" data-d="close">Done</button></div>`), $('q-letter').onclick = () => { D1.close(); if (!doc.letter.body.trim()) doc.letter = { ...doc.letter, ...Letter.draft(doc) }; commit(); go('letter'); }; }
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
  function messages(k = -1) {
    const l = Interview.messages(doc); if (k < 0) { show(`<h2>Write a short message</h2><p>Ready to send once you have filled in the [brackets].</p><div class="opts">${l.map((x, i) => `<button type="button" data-q="${i}">${x[0]}</button>`).join('')}</div><button type="button" class="btn alt" data-d="close">Cancel</button>`); $('dbody').querySelectorAll('[data-q]').forEach(b => { b.onclick = () => messages(+b.dataset.q); }); return; }
    const [t, subject, body] = l[k]; show(`<h2>${t}</h2><div class="st"><label>Subject<input id="g-s" value="${esc(subject)}"></label><label>Message<textarea id="g-b" rows="13">${esc(body)}</textarea></label></div><div class="row2" style="margin-top:14px"><button type="button" class="btn" id="g-copy">Copy</button><button type="button" class="btn alt" id="g-mail">Open in my mail app</button><button type="button" class="add" id="g-back">Other messages</button></div>`); D.scrollTop = 0;
    $('g-copy').onclick = e => copyText($('g-b').value, e.target); $('g-mail').onclick = () => { location.href = `mailto:?subject=${encodeURIComponent($('g-s').value)}&body=${encodeURIComponent($('g-b').value)}`; }; $('g-back').onclick = () => messages();
  }
  // The next step as a calendar file, with a reminder the evening before
  function calendar(j) {
    const x = s => String(s).replace(/([\\,;])/g, '\\$1').replace(/\r?\n/g, '\\n'), day = j.due.replace(/-/g, ''), n = new Date(j.due + 'T12:00'); n.setDate(n.getDate() + 1); const next = `${n.getFullYear()}${String(n.getMonth() + 1).padStart(2, '0')}${String(n.getDate()).padStart(2, '0')}`, fold = l => l.replace(/(.{60})(?=.)/gu, '$1\r\n ');
    save(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Opekhar Resume//EN', 'BEGIN:VEVENT', `UID:${j.id}-${day}@opekhar-resume`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${next}`, `SUMMARY:${x([j.stage === 'Interview' ? 'Interview' : 'Next step', j.role, j.org].filter(Boolean).join(', '))}`, ...(j.note ? [`DESCRIPTION:${x(j.note)}`] : []), ...(j.url ? [`URL:${j.url}`] : []), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Reminder', 'TRIGGER:-PT6H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].map(fold).join('\r\n')], { type: 'text/calendar' }), 'next-step.ics');
  }
  const isNow = it => !it.to.trim() || /present|now|today|current|heute/i.test(it.to);
  const addSkill = k => { let q = doc.sections.find(x => x.kind === 'skills'); if (!q) doc.sections.push(q = R.section('skills')); const l = R.tags(q.text); if (!l.some(x => x.toLowerCase() === k.toLowerCase())) q.text = R.grouped(q.text) ? q.text.trimEnd() + ', ' + k : [...l, k].join(', '); };
  function jobCard(j) {
    show(`<h2>${esc(j.role)}</h2><form id="jobedit" class="st"><label>Job title<input id="k-role" value="${esc(j.role)}" maxlength="300" required></label><label>Company<input id="k-org" value="${esc(j.org)}" maxlength="300"></label><label>Link to the ad<input id="k-url" type="url" value="${esc(j.url)}" placeholder="https://"></label><label>Next step on<input id="k-due" type="date" value="${esc(j.due)}"></label><label>Notes<textarea id="k-note" rows="4" maxlength="3000">${esc(j.note)}</textarea></label><button class="btn">Save</button>${j.url ? `<a class="btn alt" href="${esc(j.url)}" target="_blank" rel="noopener noreferrer">Open the ad</a>` : ''}${j.due ? '<button type="button" class="btn alt" id="k-cal">Add to my calendar</button>' : ''}${store.docs.some(d => d.id === j.doc) ? '<button type="button" class="btn alt" id="k-talk">Practise the interview</button>' : ''}<button type="button" class="btn alt" id="k-del">Remove from tracker</button></form>`);
    $('jobedit').onsubmit = e => { e.preventDefault(); Object.assign(j, { ...cleanJob({ ...j, role: $('k-role').value.trim(), org: $('k-org').value.trim(), url: $('k-url').value.trim(), due: $('k-due').value, note: $('k-note').value }), id: j.id }); D.close(); persist(); form(); };
    if ($('k-cal')) $('k-cal').onclick = () => calendar(j);
    if ($('k-talk')) $('k-talk').onclick = () => { const d = store.docs.find(x => x.id === j.doc); D.close(); if (d !== doc) switchTo(d); if (!doc.job.role.trim()) Object.assign(doc.job, { role: j.role, org: j.org }); talk(); };
    $('k-del').onclick = () => { store.jobs = store.jobs.filter(x => x !== j); D.close(); persist(); form(); };
  }

  // ---------- wording help: one point at a time, nothing changes without a tap ----------
  let job = null;
  const improve = it => {
    commit(); const l = R.lines(it.text);
    if (!l.length) return say('Nothing to improve yet', 'Write what you did first, one point per line, in your own words. Or tap one of the ideas below.');
    job = { it, l, n: 0, done: 0, now: isNow(it) }; ask();
  };
  const ask = () => {
    const { l, n, it, now } = job;
    if (n >= l.length) { const left = l.join(' ').match(/\[[^\]]+\]/g)?.length || 0; return show(`<h2>${job.done ? job.done + ' point' + (job.done > 1 ? 's' : '') + ' improved' : 'All points kept as they were'}</h2><p>${left ? `Now replace the ${left} [bracket${left > 1 ? 's' : ''}] with your real facts. If you don't know a number, delete that part.` : 'Read them once more and check that every word is true.'}</p><button class="btn" data-d="close">Done</button>`); }
    const p = Improve.point(l[n], { now, role: it.role, used: Improve.leads(l), have: l, heads: l.filter(t => Meaning.split(t).lead).length > 0 });
    const g = p.strength, seen = Meaning.read(Improve.body(p.src)); show(`<h2>Point ${n + 1} of ${l.length}</h2><p class="mine">${esc(p.src)}</p>${p.german ? '<p>The wording help only works in English so far.</p>' : p.notes.length ? `<p class="hint">${p.notes.map(esc).join('. ')}.</p>` : ''}${p.theme || p.lead ? `<p class="hint">What I read: ${esc([p.lead || p.theme, ...seen].join(' · '))}</p>` : ''}${g ? `<p class="pow"><span aria-hidden="true">${'●'.repeat(g.n)}${'○'.repeat(5 - g.n)}</span> Strength ${g.n} of 5${g.miss.length ? `. To get further: ${g.miss.slice(0, 2).join(', ')}` : ''}</p>` : ''}<div class="opts">${p.options.map((o, i) => `<button data-w="${i}"><small>${o.idea ? 'Idea: add this too, only if true' : esc(o.why)}</small>${esc(o.text).replace(/\[[^\]]+\]/g, '<mark>$&</mark>').replace(/\n/g, '<br>')}</button>`).join('')}<button data-w="keep"><small>No change</small>Keep mine</button></div><div class="row2">${p.german ? '' : '<button class="add" data-w="build">Not quite right? Build it with me</button>'}${n || l.length < 2 ? '' : '<button class="add" data-w="all">Tidy all points at once</button>'}</div>`);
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
    $('bform').onsubmit = e => { e.preventDefault(); const t = made(); if (!t) return; const { lead } = Meaning.split(job.l[job.n]); job.l[job.n] = (lead ? `**${lead}:** ` : '') + t; job.done++; job.it.text = job.l.join('\n'); redraw(); job.n++; ask(); D.scrollTop = 0; };
  }
  const redraw = () => { commit(); const y = $('form').scrollTop; form(); $('form').scrollTop = y; preview(); };
  $('dlg').addEventListener('click', e => {
    const b = e.target.closest('[data-w]'); if (!b || !job) return;
    if (b.dataset.w === 'build') return build();
    if (b.dataset.w === 'all') { job.l = job.l.map(t => { const x = Improve.tidy(t, { now: job.now, role: job.it.role }); if (x !== t) job.done++; return x; }); job.it.text = job.l.join('\n'); redraw(); job.n = job.l.length; return ask(); }
    const o = job.p.options[b.dataset.w], next = t => { if (t) { if (o.idea) job.l.splice(++job.n, 0, t); else job.l.splice(job.n, 1, ...t.split('\n')), job.n += t.split('\n').length - 1; job.done++; job.it.text = job.l.join('\n'); redraw(); } job.n++; ask(); $('dlg').scrollTop = 0; };
    if (!o) return next();
    fill(o.text, next, `Point ${job.n + 1}: add your facts`, ask);
  });
  // The whole resume in one go: a list of before and after, nothing changes without a tick
  function whole(heads) {
    commit(); job = null; const styled = doc.sections.flatMap(s => s.items).some(i => /^\*\*[^*]+:\*\*/m.test(i.text)) || doc.tpl === 'rhine'; heads ??= styled;
    const l = Improve.whole(doc, { heads }), mark = t => esc(R.bare(t)).replace(/\n/g, '<br>');
    show(`<h2>Improve all wording</h2><label class="chg"><input type="checkbox" id="w-heads" ${heads ? 'checked' : ''}><span><b>Start each point with a bold theme</b><small>Such as "Inventory control:" or "Customer service:"</small></span></label>${l.length ? `<p>${l.length} point${l.length > 1 ? 's' : ''} can be better. The facts and numbers stay yours. Untick what you don't want.</p><form id="plan">${l.map((x, i) => `<label class="chg"><input type="checkbox" value="${i}" checked><span><small>${esc(x.why)}</small><del>${mark(x.before)}</del><ins>${mark(x.after)}</ins></span></label>`).join('')}<div class="st" style="margin-top:14px"><button class="btn">Use the ticked ones</button><button type="button" class="btn alt" data-d="close">Cancel</button></div></form>` : '<p>Your points already read well. To make them stronger, open a job, tap "Improve my wording" and add numbers and results.</p><button class="btn" data-d="close">Done</button>'}`);
    $('w-heads').onchange = e => whole(e.target.checked);
    if (l.length) $('plan').onsubmit = e => {
      e.preventDefault(); const on = [...$('plan').querySelectorAll(':checked')].map(x => l[x.value]), items = doc.sections.flatMap(s => s.items);
      for (const it of items) { const c = on.filter(x => x.it === it.id); if (c.length) { const t = R.lines(it.text); c.forEach(x => { t[x.n] = x.after; }); it.text = t.join('\n'); } }
      redraw(); const bare = items.flatMap(i => R.lines(i.text)).filter(t => !/\d|\[/.test(t)).length;
      say(`${on.length} point${on.length === 1 ? '' : 's'} rewritten`, bare ? `Read them once more and check that every word is true. ${bare} point${bare > 1 ? 's have' : ' has'} no number yet: open the job and tap "Improve my wording" to add one.` : 'Read them once more and check that every word is true.');
    };
  }
  // Turns each [bracket] into a question, so nobody has to edit brackets by hand
  function fill(text, done, title = 'Add your facts', back = profile) {
    const holes = text.match(/\[[^\]]+\]/g); if (!holes) return done(text);
    const parts = text.split(/\[[^\]]+\]/), ask1 = (h, i) => { const q = h.slice(1, -1), c = q.split(/, | or /), pickOne = / or /.test(q) && !/such as|you want|kind of/.test(q) && c.every(x => x.length < 16); const near = (parts[i].split(/[,.]/).at(-1) + '… ' + (parts[i + 1] || '').split(/[,.]/)[0]).trim().slice(-70);
      return `<label>${esc(cap1(pickOne ? 'choose one' : q))} <small class="near">${esc(near)}</small>${pickOne ? `<select id="h-${i}">${c.map(x => `<option>${esc(x)}</option>`).join('')}</select>` : `<input id="h-${i}" ${/^(number|amount)$/.test(q) ? 'inputmode="decimal"' : ''} autocomplete="off" maxlength="120">`}</label>`; };
    show(`<h2>${esc(title)}</h2><p class="mine" id="h-out"></p><form id="holes" class="st">${holes.map(ask1).join('')}<p class="hint">Use real facts only. What you leave empty stays in [brackets] for later.</p><button class="btn">Use this</button><button type="button" class="btn alt" id="h-back">Back</button></form>`);
    const made = () => parts.reduce((s, x, i) => s + ($('h-' + (i - 1)).value.trim().replace(/[[\]]/g, '') || holes[i - 1]) + x), draw = () => { $('h-out').innerHTML = esc(made()).replace(/\[[^\]]+\]/g, '<mark>$&</mark>'); };
    draw(); $('holes').oninput = draw; $('holes').onsubmit = e => { e.preventDefault(); done(made()); }; $('h-back').onclick = () => back();
    $('h-0').focus();
  }
  const cap1 = s => s[0].toUpperCase() + s.slice(1);
  function profile() {
    job = null; commit(); const l = Improve.profile(doc), role = myRole();
    if (!doc.sections.some(s => s.kind === 'work' && s.items.some(i => i.role.trim())) && role) l.push({ why: 'Typical for ' + role.name.toLowerCase(), text: role.profile });
    show(`<h2>Choose a profile</h2><p class="hint">Built only from what is in your resume. You can edit it afterwards.</p><div class="opts">${l.map((o, i) => `<button data-q="${i}"><small>${esc(o.why)}</small>${esc(o.text).replace(/\[[^\]]+\]/g, '<mark>$&</mark>')}</button>`).join('')}</div><button class="add" data-d="close">Cancel</button>`);
    $('dbody').querySelectorAll('[data-q]').forEach(b => { b.onclick = () => fill(l[b.dataset.q].text, t => { doc.summary = t; D.close(); redraw(); }); });
  }

  // ---------- starting a resume ----------
  const begin = () => show(`<h2>Start a resume</h2><div class="st"><button class="btn" data-d="upload">I have a resume: upload it</button><button class="btn alt" data-d="paste">Paste it as text</button><button class="btn alt" data-d="blank">Start empty</button><button class="btn alt" data-d="roles">Start from a job example</button><button class="btn alt" data-d="close">Cancel</button></div><p class="hint" style="margin:14px 0 0">Any design works: PDF, Word (.docx), a scan, a photo or a screenshot. It is read on this device and not sent anywhere.</p>`);
  const use = d => { const i = store.docs.indexOf(doc), ex = store.example && doc.title === 'Example resume'; if (ex) { store.example = false; store.docs[i] = d; } else store.docs.push(d); tab = 'content'; view = 'resume'; switchTo(d); $('form').scrollTop = 0; };
  const fromRole = r => { const d = R.blank(); d.title = r.name; d.p.role = r.name; d.summary = r.profile; d.sections = [R.section('work', { items: [R.item({ role: r.name, org: '[Employer]', from: '[Month Year]', to: 'Present', text: r.points.join('\n') })] }), R.section('edu'), R.section('skills', { text: r.skills }), R.section('langs')]; return d; };
  const WHAT = { empty: 'No readable text was found in it. A sharper picture, taken straight from above in good light, usually helps.', big: 'It is larger than 25 MB.', type: 'Use a PDF, a Word .docx, a picture (JPG or PNG) or a .txt file. Older .doc files need to be saved as .docx first.', ocr: 'The part that reads pictures could not be loaded. Check your connection and try again.' };
  // What was found, then the two things people want next: a new design and better wording
  function filled(d, scan) {
    const n = k => d.sections.filter(s => s.kind === k).flatMap(s => s.kind === 'skills' ? R.tags(s.text) : s.items.filter(i => i.role.trim() || i.name.trim())).length, one = (x, a, b) => x ? `${x} ${x > 1 ? b : a}` : '', got = [one(n('work'), 'job', 'jobs'), one(n('edu'), 'school or degree', 'schools or degrees'), one(n('projects'), 'project', 'projects'), one(n('skills'), 'skill', 'skills'), one(n('langs'), 'language', 'languages'), d.p.photo && 'your photo'].filter(Boolean), miss = [['your name', d.p.name], ['email', d.p.email], ['phone', d.p.phone], ['job title', d.p.role]].filter(x => !x[1].trim()).map(x => x[0]);
    show(`<h2>Check what was filled in</h2><p>Found: ${esc(got.join(', ') || 'your text')}.${miss.length ? ` Still missing: ${esc(miss.join(', '))}.` : ''}</p>${scan ? `<p><b>This was read from a picture, so single letters and digits can be wrong.</b> Check these first:<br>${[d.p.name, d.p.phone, d.p.email].filter(x => x.trim()).map(esc).join('<br>')}</p>` : ''}<p>Your text was sorted into the form automatically. Compare it with your old resume, because some parts may be in the wrong place.</p><div class="st"><button class="btn" id="go-look">Choose a new design</button><button class="btn alt" id="go-words">Improve all wording</button><button class="btn alt" data-d="close">Check it myself first</button></div>`);
    $('go-look').onclick = () => { D.close(); go('design'); }; $('go-words').onclick = () => whole();
  }
  async function takeFiles(list) {
    const l = [...list]; if (!l.length) return; show('<h2>Reading your resume…</h2><p id="step" role="status">This can take a few seconds.</p>');
    try { const d = await Importer.read(l, t => { if ($('step')) $('step').textContent = t; }); const scan = d.scanned; delete d.scanned; use(d); filled(d, scan); }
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
  const D = $('dlg'), show = h => { $('dbody').innerHTML = h; const t = $('dbody').querySelector('h2'); if (t) { t.id ||= 'dtitle'; D.setAttribute('aria-labelledby', t.id); } if (!D.open) D.showModal(); };
  const say = (t, p) => show(`<h2>${esc(t)}</h2><p>${esc(p)}</p><button class="btn" data-d="close">OK</button>`);
  D.addEventListener('click', e => { if (e.target === D) D.close(); });
  $('files').onclick = () => { commit(); show(`<h2>Your resumes</h2><div class="docs">${store.docs.map(d => `<button data-d="open" data-k="${d.id}" aria-current="${d === doc}"><span class="slot"></span><span>${esc(d.title)}</span></button>`).join('')}</div><label>Name of this one<input id="f-title" value="${esc(doc.title)}" maxlength="120"></label><div class="st" style="margin-top:14px"><button class="btn" data-d="new">New resume</button><button class="btn alt" data-d="copy">Copy this one</button><button class="btn alt" data-c="versions">Earlier versions</button><button class="btn alt" data-d="backup">Save a backup file</button><button class="btn alt" data-d="restore">Open a backup file</button><button class="btn alt" data-d="del">Delete this one</button><button class="btn alt" data-d="close">Done</button></div>`); $('dbody').querySelectorAll('.docs .slot').forEach((s, i) => { if (i < 24) { s.replaceChildren(wrap(R.pages(store.docs[i])[0], s.clientWidth, store.docs[i].paper)); s.inert = true; } }); };
  $('dl').onclick = () => { commit(); show(`<h2>Download your ${view === 'letter' ? 'cover letter' : 'resume'}</h2><div class="st"><button class="btn" data-d="pdf">PDF</button><button class="btn alt" data-d="docx">Word (.docx), simple layout</button><button class="btn alt" data-d="txt">Plain text (.txt)</button>${view === 'resume' ? '<button class="btn alt" data-c="share">Share a link</button>' : ''}<button class="btn alt" data-d="print">Print</button></div>`); };
  const name = () => (doc.p.name.trim() || doc.title).replace(/[^\p{L}\p{M}\p{N} ._-]/gu, '').trim().replace(/\s+/g, '_') + (view === 'letter' ? '_Letter' : '_Resume');
  const save = (blob, n) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  const pageCSS = document.head.appendChild(document.createElement('style'));
  D.addEventListener('input', e => { if (e.target.id === 'f-title') { doc.title = e.target.value.trim() || 'Untitled'; changed(); buttons(); } });
  D.addEventListener('click', async e => {
    const b = e.target.closest('[data-d]'); if (!b) return; const a = b.dataset.d;
    if (a === 'del') return show(`<h2>Delete "${esc(doc.title)}"?</h2><p>This can't be undone.</p><div class="st"><button class="btn" data-d="yes">Delete</button><button class="btn alt" data-d="close">Keep it</button></div>`);
    if (a === 'new') return begin();
    if (a === 'roles') return show(`<h2>Choose a job</h2><p>You get typical text with [brackets] to replace. Delete what doesn't apply to you. To see finished ones, open the <a href="examples.html">examples</a>.</p><label>Find a job<input id="r-find" type="search" autocomplete="off" placeholder="Nurse, driver, designer…"></label><div id="r-list">${[...new Set(R_.LIST.map(r => r.group))].map(g => `<h3 style="margin:16px 0 8px">${esc(g)}</h3><div class="chips">${R_.LIST.map((r, i) => r.group === g ? `<button data-d="role" data-k="${i}">${esc(r.name)}</button>` : '').join('')}</div>`).join('')}</div>`), $('r-find').oninput = e => { const q = e.target.value.trim().toLowerCase(); $('r-list').querySelectorAll('button').forEach(b => { const r = R_.LIST[b.dataset.k]; b.hidden = !!q && !(r.name + ' ' + r.words.join(' ')).toLowerCase().includes(q); }); $('r-list').querySelectorAll('.chips').forEach(c => { c.hidden = c.previousElementSibling.hidden = ![...c.children].some(b => !b.hidden); }); };
    D.close();
    if (a === 'blank') { use(R.blank()); $('f-p-name')?.focus(); }
    if (a === 'upload') $('fcv').click();
    if (a === 'paste') pasteText();
    if (a === 'role') use(fromRole(R_.LIST[b.dataset.k]));
    if (a === 'open') switchTo(store.docs.find(d => d.id === b.dataset.k));
    if (a === 'copy') { const d = { ...R.clean(JSON.parse(JSON.stringify(doc))), id: R.uid(), title: doc.title + ' copy' }; store.docs.push(d); switchTo(d); }
    if (a === 'yes') { store.docs = store.docs.filter(d => d !== doc); if (!store.docs.length) store.docs = [R.blank()]; const d = store.docs[0]; clearTimeout(tCommit); doc = d; base = JSON.stringify(d); switchTo(d); }
    if (a === 'backup') save(new Blob([JSON.stringify({ opekhar: 1, docs: store.docs, jobs: store.jobs }, null, 1)], { type: 'application/json' }), 'opekhar-backup.json');
    if (a === 'restore') $('fjson').click();
    if (a === 'txt') save(new Blob([view === 'letter' ? R.letterText(doc) : R.text(doc)], { type: 'text/plain;charset=utf-8' }), name() + '.txt');
    if (a === 'docx') save(Docx.build(doc, view), name() + '.docx');
    if (a === 'pdf') {
      show('<h2 id="making">Making your PDF…</h2>'); let blob;
      try { blob = await Pdf.make(doc, view); }
      catch (x) { console.warn(x); return show(`<h2>One more step for this PDF</h2><p>${x.message === 'letters' ? `Your text uses letters our fonts don't have, such as "${esc(x.ch)}".` : 'The PDF could not be made directly.'} Use the print window instead and choose "Save as PDF".</p><div class="st"><button class="btn" data-d="print">Open print window</button><button class="btn alt" data-d="close">Cancel</button></div>`); }
      if (!D.open || !$('making')) return;
      const url = URL.createObjectURL(blob), file = name() + '.pdf';
      show(`<h2>Your PDF is ready</h2><p>${esc(file)}</p><div class="st"><a class="btn" href="${url}" download="${esc(file)}">Download again</a><a class="btn alt" href="${url}" target="_blank" rel="noopener">Open it</a><button class="btn alt" data-d="close">Done</button></div><p class="hint" style="margin:14px 0 0">Look in your Downloads. If nothing arrived, tap "Open it" and save it from there.</p>`);
      D.addEventListener('close', () => setTimeout(() => URL.revokeObjectURL(url), 60000), { once: true });
      const l = document.createElement('a'); l.href = url; l.download = file; document.body.append(l); l.click(); l.remove();
    }
    if (a === 'print') { preview(); pageCSS.textContent = `@page{size:${R.PAPER[doc.paper].join(' ')};margin:0}`; const t = document.title; document.title = name(); addEventListener('afterprint', () => { document.title = t; }, { once: true }); setTimeout(() => print(), 60); }
  });
  $('fjson').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const o = JSON.parse(await f.text()); if (!Array.isArray(o.docs) || !o.docs.length) throw 0;
      const l = o.docs.map(d => ({ ...R.clean(d), id: R.uid() })); store.docs.push(...l);
      (Array.isArray(o.jobs) ? o.jobs : []).forEach(j => store.jobs.push(cleanJob(j)));
      store.example = false; switchTo(l[0]);
    } catch { say('That file could not be opened', 'Choose a backup file saved from this site.'); }
  };
  $('undo').onclick = () => step(past, future); $('redo').onclick = () => step(future, past);
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !D.open) { e.preventDefault(); e.shiftKey ? step(future, past) : step(past, future); } });
  $('flip').onclick = () => { const v = document.body.dataset.pane === 'edit'; document.body.dataset.pane = v ? 'view' : 'edit'; $('flip').textContent = v ? 'Edit' : 'Preview'; if (v) preview(); };
  let tw, lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; clearTimeout(tw); tw = setTimeout(() => { preview(); if (tab === 'design') thumbs(); }, 150); });
  addEventListener('pagehide', commit);

  const h = location.hash.slice(1), T = R.TEMPLATES.find(t => 'use-' + t.id === h);
  if (T) { doc.tpl = T.id; doc.color = T.color; doc.font = T.font; commit(); history.replaceState(null, '', 'builder.html'); }
  if (TABS.some(t => t[0] === h)) go(h);
  if (h === 'upload') { history.replaceState(null, '', location.pathname); R.ready().then(() => begin()); }
  const ex = R_.EXAMPLES.findIndex(e => 'example-' + e.id === h);
  if (ex >= 0) { history.replaceState(null, '', location.pathname); const d = R_.example(ex); if (store.example && doc.title === 'Example resume') { store.docs[store.docs.indexOf(doc)] = d; store.example = false; } else store.docs.push(d); doc = d; base = JSON.stringify(d); persist(); }
  // What js/cloud.js needs from the editor.
  window.Editor = {
    show, close: () => D.close(), say, commit, current: () => doc, get store() { return store; },
    status: t => { $('saved').textContent = t; },
    onSave: f => { afterSave = f; },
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
      if (next.id !== cur || redraw) { doc = next; base = JSON.stringify(doc); past = []; future = []; persist(); all(); } else persist();
    },
    // Puts an earlier version in place of the current one. Undo brings the newer one back.
    replace(d) { commit(); const n = { ...R.clean(d), id: doc.id }; store.docs[store.docs.indexOf(doc)] = n; doc = n; commit(); all(); },
    // Empties this device, used when someone signs out.
    reset() { store = fresh(); store.docs = [R.sample()]; doc = store.docs[0]; base = JSON.stringify(doc); past = []; future = []; open.clear(); remember(); persist(); all(); }
  };
  R.ready().then(all);
}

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
      return `<details class="it" data-id="${it.id}" ${open.has(it.id) ? 'open' : ''}><summary><b>${esc([it.role, it.org].filter(Boolean).join(', ') || 'New entry')}</b></summary><div class="f n">${inp(K.f[0], q + '.role')}${inp(K.f[1], q + '.org')}${inp('From', q + '.from', { ph: 'Mar 2022' })}${inp('To', q + '.to', { ph: doc.lang === 'de' ? 'heute' : 'Present' })}${inp('City', q + '.place', { w: 1 })}${area('What you did, one point per line', q + '.text')}${['work', 'projects', 'volunteer'].includes(s.kind) ? `<div class="w"><button type="button" class="btn alt" data-a="improve" ${x}>Improve my wording</button></div>` : ''}<div class="w ends">${n ? `<button type="button" class="add" data-a="iup" ${x}>Move up</button>` : ''}<button type="button" class="add" data-a="idel" ${x}>Delete entry</button></div>${s.kind === 'work' ? `<div class="w"><p class="hint">${R_.match(it.role) ? 'Ideas for ' + R_.match(it.role).name.toLowerCase() : 'Ideas (type a job title for better ones)'}. Tap one to add it, then replace the brackets. Keep only what is true.</p><div class="chips">${suggest(it).map((t, k) => `<button type="button" data-a="starter" ${x} data-k="${k}">${esc(t)}</button>`).join('')}</div></div>` : ''}</div></details>`;
    }).join('') + `<button type="button" class="add" data-a="iadd" data-s="${i}">+ Add entry</button>`;
    else if (K.form === 'levels') body = s.items.map((it, n) => `<div class="lvl"><input id="f-l-${i}-${n}" aria-label="Language" placeholder="Language" data-p="${at}.items.${n}.name" value="${esc(it.name)}"><input id="f-v-${i}-${n}" aria-label="Level" placeholder="Level, such as B2" data-p="${at}.items.${n}.level" value="${esc(it.level)}">${act('idel', 'Remove', '×', `data-s="${i}" data-i="${n}"`)}</div>`).join('') + `<button type="button" class="add" data-a="iadd" data-s="${i}">+ Add language</button>`;
    else body = area(K.form === 'tags' ? 'Separate with commas' : 'Text', at + '.text', '', 3) + (s.kind === 'skills' && myRole() ? (l => l.length ? `<p class="hint" style="margin-top:10px">Common for ${esc(myRole().name.toLowerCase())}:</p><div class="chips">${l.map(x => `<button type="button" data-a="skill" data-s="${i}" data-k="${esc(x)}">+ ${esc(x)}</button>`).join('')}</div>` : '')(R.tags(myRole().skills).filter(x => !R.tags(s.text).some(y => y.toLowerCase() === x.toLowerCase()))) : '');
    return `<section class="sec ${s.hidden ? 'off' : ''}" data-n="${i}"><header>${act('grip', 'Drag to reorder', '⠿').replace('class="ic"', 'class="ic grip"')}<input id="f-t-${s.id}" aria-label="Section heading" data-p="${at}.title" value="${esc(s.title)}" placeholder="${esc(K[doc.lang])}">${i ? act('sup', 'Move section up', '↑', `data-s="${i}"`) : ''}${i < doc.sections.length - 1 ? act('sdown', 'Move section down', '↓', `data-s="${i}"`) : ''}${act('smenu', 'Section options', '⋯', `data-s="${i}"`)}</header>${s.hidden ? '<p class="hint">Hidden. It stays here but not on the page.</p>' : ''}${body}</section>`;
  }
  const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
  const nice = s => new Date(s + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const newJob = (role, org, doc = '') => cleanJob({ role, org, doc, date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) });
  const suggest = it => R_.match(it.role)?.points || STARTERS;
  const myRole = () => R_.match(doc.p.role) || doc.sections.filter(s => s.kind === 'work').flatMap(s => s.items).map(i => R_.match(i.role)).find(Boolean);
  const meter = () => { const l = tests(), n = l.filter(t => t[0]).length, next = l.find(t => !t[0]); return `<div class="meter"><b>${Math.round(n / l.length * 100)}% complete</b><div class="bar"><i style="width:${n / l.length * 100}%"></i></div><span>${next ? 'Next: ' + next[2] : 'Everything on the checklist is done.'}</span></div>`; };
  const note = () => store.example && doc.title === 'Example resume' ? '<div class="note"><span>This is a made-up example.</span><button type="button" class="btn" data-a="start">Start mine</button></div>' : '';
  const FORM = {
    content: () => `${note()}<div id="meter">${meter()}</div><h2>Your details</h2><div class="f n">${inp('Full name', 'p.name', { ac: 'name' })}${inp('Job title', 'p.role')}${inp('Email', 'p.email', { type: 'email', ac: 'email' })}${inp('Phone', 'p.phone', { type: 'tel', ac: 'tel' })}${inp('City', 'p.city')}${inp('Link', 'p.link1', { ph: 'linkedin.com/in/you' })}${inp('Second link', 'p.link2', { w: 1 })}</div>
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
    letter: () => `${note()}<h2>Cover letter</h2><p class="hint">It uses your name, contact details and design.</p><div style="margin-bottom:16px"><button type="button" class="btn alt" data-a="draft">Draft from my resume</button></div><div class="f">${area('To', 'letter.to', 'Name\nCompany\nCity', 3)}${inp('Date', 'letter.date', { ph: new Date().toLocaleDateString(doc.lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) })}${inp('Subject', 'letter.subject')}${area('Letter', 'letter.body', 'Dear…', 15)}${inp('Closing', 'letter.close', { ph: 'Kind regards', w: 1 })}</div>`,
    check: () => `<h2>Resume check</h2><p class="hint">Simple rules, checked in your browser. It doesn't predict how an employer will judge you.</p><ul class="list" id="checks"></ul><h3>What screening software reads</h3><p class="hint">The text of your PDF in its real order. If something looks out of place here, try a one-column template.</p><pre id="plain" class="plain" tabindex="0">${esc(R.readOrder(doc))}</pre>`,
    match: () => `<h2>Job match</h2><p class="hint">Paste a job ad to see which skills and frequent words your resume leaves out.</p><div class="f n">${inp('Job title', 'job.role')}${inp('Company', 'job.org')}${area('Job ad', 'ad', '', 8)}</div><div style="margin-top:14px"><button type="button" class="btn" data-a="tailor">Make a version for this job</button></div><div id="match" style="margin-top:18px"></div>`,
    tracker: () => `<h2>Applications</h2><form id="jobform" class="f n" style="max-width:760px;align-items:end"><label>Job title<input id="j-role" required maxlength="150"></label><label>Company<input id="j-org" maxlength="150"></label><button class="btn w" style="justify-self:start">Add job</button></form>
      <div class="board" tabindex="0" role="region" aria-label="Applications by stage">${STAGES.map(s => { const l = store.jobs.filter(j => j.stage === s); return `<div><h3>${s} (${l.length})</h3>${l.map(j => `<div class="card"><b>${esc(j.role)}</b>${j.org ? `<span>${esc(j.org)}</span>` : ''}<small>Added ${esc(j.date)}</small>${j.due ? `<small class="${j.due <= today() && s !== 'Closed' ? 'err' : ''}">Next step ${nice(j.due)}</small>` : ''}${j.note ? `<small class="cut">${esc(j.note)}</small>` : ''}${store.docs.some(d => d.id === j.doc) ? `<button type="button" class="add" data-a="jdoc" data-k="${j.doc}">Open resume</button>` : ''}<select id="j-${j.id}" data-job="${j.id}" aria-label="Stage">${STAGES.map(x => `<option ${x === s ? 'selected' : ''}>${x}</option>`).join('')}</select><button type="button" class="add" data-a="jedit" data-k="${j.id}">Details</button></div>`).join('')}</div>`; }).join('')}</div>`
  };

  const checks = () => tests().map(([ok, a, b]) => `<li class="${ok ? 'ok' : ''}"><span>${ok ? a : b}</span></li>`).join('');
  function tests() {
    const w = doc.sections.filter(s => s.kind === 'work').flatMap(s => s.items.filter(R.full)), pts = w.flatMap(i => R.lines(i.text)), n = doc.summary.trim().length, nums = pts.filter(t => /\d/.test(t)).length, sk = doc.sections.filter(s => s.kind === 'skills').flatMap(s => R.tags(s.text)).length;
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
      [sk >= 5, 'You list five or more skills', 'List at least five skills'],
      [!/\[[^\]]+\]/.test(R.text(doc)), 'No unfinished placeholders', 'Replace the text still in [brackets]'],
      [pages <= 2, `It fits on ${pages} page${pages > 1 ? 's' : ''}`, `It runs to ${pages} pages. Two is a sensible limit for most jobs`],
      [!side, 'One-column template, safest for online systems', 'Applying through an online form? Consider a one-column template such as Clear']
    ];
  }
  const STOP = new Set('a an and are as at be been but by can for from has have if in into is it its of on or our that the their them they this to us we will with you your who what when where which while about all also any more most new not other such than then these those work working job role team years year experience skills strong good great well including etc would should must may across per within und der die das den dem des ein eine einer eines einem einen mit für von zu im ist sind wir sie ihre ihr uns unser unsere du dein deine auf als auch bei oder an am aus nach über wie werden wird haben hast sowie zum zur dich dir es sich nicht'.split(' '));
  const words = t => t.toLowerCase().match(/[\p{L}][\p{L}\p{M}\d+#.-]*[\p{L}\p{M}\d+#]|[\p{L}]/gu) || [];
  // Known skills count first, then words the ad repeats.
  const KNOWN = [...new Set([...R_.LIST.flatMap(r => R.tags(r.skills)).filter(x => !/[\[(]/.test(x)), ...'Excel,Word,PowerPoint,SAP,DATEV,Outlook,Salesforce,Jira,Python,Java,JavaScript,TypeScript,React,SQL,AWS,Azure,Docker,Git,Photoshop,Figma,InDesign,Power BI,Tableau,HACCP,Scrum,Agile,Teamwork,Leadership,Communication,German,English,French,Driving licence,Shift work,Customer service,Project management,Data analysis,Accounting,Negotiation,Problem solving,Time management,Deutsch,Englisch,Führerschein,Teamfähigkeit,Schichtarbeit,Projektmanagement,Buchhaltung,Kundenservice'.split(',')])];
  const stem = w => w.replace(/(ing|ment|ed|es|s)$/, '');
  function match() {
    const ad = ' ' + words(doc.ad).join(' ') + ' ', mine = words(R.text(doc)), st = new Set(mine.map(stem)), all = ' ' + mine.join(' ') + ' ';
    if (words(doc.ad).length < 12) return doc.ad.trim() ? '<p class="hint">Paste a bit more of the ad.</p>' : '';
    const skills = KNOWN.filter(k => ad.includes(' ' + words(k).join(' ') + ' ')), used = new Set(skills.flatMap(words).map(stem)), f = new Map(), skip = new Set(words(doc.job.org + ' ' + doc.job.role));
    words(doc.ad).filter(w => w.length > 2 && !STOP.has(w) && !used.has(stem(w)) && !skip.has(w)).forEach(w => f.set(w, (f.get(w) || 0) + 1));
    const freq = [...f].filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 14).map(x => x[0]);
    const has = w => all.includes(' ' + words(w).join(' ') + ' ') || words(w).every(x => st.has(stem(x)));
    const top = [...skills, ...freq], yes = top.filter(has), pts = skills.length * 3 + freq.length, got = skills.filter(has).length * 3 + freq.filter(has).length;
    if (!top.length) return '<p class="hint">No clear skills or repeated words found in this ad.</p>';
    const pick = l => l.map(w => `<button type="button" class="no" data-a="word" data-k="${esc(w)}">+ ${esc(w)}</button>`).join(''), sk = skills.filter(w => !has(w)), fr = freq.filter(w => !has(w));
    return `<h3>${Math.round(got / pts * 100)}% match</h3><div class="bar"><i style="width:${got / pts * 100}%"></i></div><p class="hint">Skills count three times as much as repeated words. It's a guide, not an employer's score.</p>
      ${sk.length ? `<p><b>Skills you don't mention</b></p><p class="hint">Tap one to add it to your skills, only if it's true.</p><div class="words">${pick(sk)}</div>` : ''}${fr.length ? `<p><b>Words the ad repeats</b></p><p class="hint">Work these into your points where they fit.</p><div class="words">${fr.map(w => `<span class="no">${esc(w)}</span>`).join('')}</div>` : ''}${yes.length ? `<p><b>Already there</b></p><div class="words">${yes.map(w => `<span>${esc(w)}</span>`).join('')}</div>` : ''}`;
  }

  function form() {
    document.body.dataset.tab = tab;
    $('tabs').innerHTML = TABS.map(([k, n]) => `<button role="tab" id="tab-${k}" data-t="${k}" aria-selected="${k === tab}" aria-controls="form" tabindex="${k === tab ? 0 : -1}">${n}</button>`).join('');
    $('form').innerHTML = FORM[tab]() + '<p class="foot"><button type="button" class="add" data-c="feedback">Send feedback</button><a href="examples.html">Examples</a><a href="privacy.html">Privacy</a><a href="impressum.html">Impressum</a></p>';
    if (tab === 'design') thumbs();
    if (tab === 'check') $('checks').innerHTML = checks();
    if (tab === 'match') $('match').innerHTML = match();
  }
  const thumbs = () => $('tpls').querySelectorAll('.slot').forEach((s, i) => { s.style.display = 'block'; s.replaceChildren(wrap(R.pages({ ...doc, tpl: R.TEMPLATES[i].id })[0], s.clientWidth)); s.inert = true; });
  const all = () => { form(); preview(); buttons(); };
  const go = t => { tab = t; view = t === 'letter' ? 'letter' : 'resume'; form(); preview(); $('form').scrollTop = 0; };

  // ---------- events ----------
  $('tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { go(b.dataset.t); $('tab-' + b.dataset.t).focus(); } };
  $('form').addEventListener('input', e => {
    const t = e.target, p = t.dataset.p; if (!p) return;
    set(p, t.type === 'checkbox' ? t.checked : 'num' in t.dataset ? Number(t.value) : t.value); changed();
    if (/\.(role|org)$/.test(p)) { const d = t.closest('.it'), i = p.split('.'); if (d) { const it = doc.sections[i[1]].items[i[3]]; d.querySelector('summary b').textContent = [it.role, it.org].filter(Boolean).join(', ') || 'New entry'; } }
    if (/^(ad|job\.)/.test(p)) $('match').innerHTML = match();
  });
  $('form').addEventListener('change', e => {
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
    if (a === 'grip') return;
    if (a === 'photo') return $('fphoto').click();
    if (a === 'start') return begin();
    if (a === 'smenu') { const x = S[s], T = R.TEMPLATES.find(t => t.id === doc.tpl); return show(`<h2>${esc(R.heading(x, doc.lang))}</h2><div class="st"><button class="btn alt" data-m="hide" data-s="${s}">${x.hidden ? 'Show on the page' : 'Hide from the page'}</button>${T.side ? `<button class="btn alt" data-m="col" data-s="${s}">Move to the ${R.inSide(doc, x) ? 'main' : 'side'} column</button>` : ''}<button class="btn alt" data-m="del" data-s="${s}">Delete section</button><button class="btn alt" data-d="close">Cancel</button></div>`); }
    if (a === 'jedit') return jobCard(store.jobs.find(j => j.id === k));
    if (a === 'jdoc') { const d = store.docs.find(x => x.id === k); if (d) { tab = 'content'; view = 'resume'; switchTo(d); } return; }
    if (a === 'bold') return bold($(b.dataset.k));
    if (a === 'tailor') return tailor();
    if (a === 'draft') { if (doc.letter.body.trim() && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Replace my letter? Tap again'; return; } doc.letter = { ...doc.letter, ...Letter.draft(doc) }; commit(); form(); preview(); return; }
    if (a === 'word') { let q = S.find(x => x.kind === 'skills'); if (!q) S.push(q = R.section('skills')); const l = R.tags(q.text); if (!l.some(x => x.toLowerCase() === k.toLowerCase())) q.text = [...l, k].join(', '); commit(); $('match').innerHTML = match(); preview(); return; }
    if (a === 'profile') return profile();
    if (a === 'improve') return improve(S[s].items[i]);
    if (a === 'nophoto') doc.p.photo = '';
    if (a === 'sup') swap(S, s, s - 1);
    if (a === 'sdown') swap(S, s, s + 1);
    if (a === 'sadd') { const n = R.section(k); S.push(n); n.items.forEach(x => open.add(x.id)); }
    if (a === 'iadd') { const n = R.item(); S[s].items.push(n); open.add(n.id); }
    if (a === 'idel') S[s].items.splice(i, 1);
    if (a === 'iup') swap(S[s].items, i, i - 1);
    if (a === 'starter') { const it = S[s].items[i]; it.text = (it.text.trim() ? it.text.trimEnd() + '\n' : '') + suggest(it)[k]; }
    if (a === 'skill') S[s].text = [...R.tags(S[s].text), k].join(', ');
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
  function tailor() {
    const role = doc.job.role.trim(), org = doc.job.org.trim();
    if (!role) { $('f-job-role').focus(); return say('Which job is it?', 'Fill in the job title first. The new version is named after it.'); }
    if (store.example && doc.title === 'Example resume') return say('This is the example', 'Start your own resume first, then make versions of it.');
    commit(); const d = { ...R.clean(JSON.parse(JSON.stringify(doc))), id: R.uid(), title: [role, org].filter(Boolean).join(', ') };
    d.letter.body = ''; d.letter.subject = ''; d.letter.to = org;
    store.docs.push(d); store.jobs.push(newJob(role, org, d.id)); switchTo(d);
    say('Your version is ready', 'It has its own copy of your resume, so changes here leave the original alone. The job is in your tracker too. Next, add missing skills that are true, then draft the cover letter.');
  }
  function jobCard(j) {
    show(`<h2>${esc(j.role)}</h2><form id="jobedit" class="st"><label>Job title<input id="k-role" value="${esc(j.role)}" maxlength="300" required></label><label>Company<input id="k-org" value="${esc(j.org)}" maxlength="300"></label><label>Link to the ad<input id="k-url" type="url" value="${esc(j.url)}" placeholder="https://"></label><label>Next step on<input id="k-due" type="date" value="${esc(j.due)}"></label><label>Notes<textarea id="k-note" rows="4" maxlength="3000">${esc(j.note)}</textarea></label><button class="btn">Save</button>${j.url ? `<a class="btn alt" href="${esc(j.url)}" target="_blank" rel="noopener noreferrer">Open the ad</a>` : ''}<button type="button" class="btn alt" id="k-del">Remove from tracker</button></form>`);
    $('jobedit').onsubmit = e => { e.preventDefault(); Object.assign(j, { ...cleanJob({ ...j, role: $('k-role').value.trim(), org: $('k-org').value.trim(), url: $('k-url').value.trim(), due: $('k-due').value, note: $('k-note').value }), id: j.id }); D.close(); persist(); form(); };
    $('k-del').onclick = () => { store.jobs = store.jobs.filter(x => x !== j); D.close(); persist(); form(); };
  }

  // ---------- wording help: one point at a time, nothing changes without a tap ----------
  let job = null;
  const improve = it => {
    commit(); const l = R.lines(it.text);
    if (!l.length) return say('Nothing to improve yet', 'Write what you did first, one point per line, in your own words. Or tap one of the ideas below.');
    job = { it, l, n: 0, done: 0, now: !it.to.trim() || /present|now|today|current|heute/i.test(it.to) }; ask();
  };
  const ask = () => {
    const { l, n, it, now } = job;
    if (n >= l.length) { const left = l.join(' ').match(/\[[^\]]+\]/g)?.length || 0; return show(`<h2>${job.done ? job.done + ' point' + (job.done > 1 ? 's' : '') + ' improved' : 'All points kept as they were'}</h2><p>${left ? `Now replace the ${left} [bracket${left > 1 ? 's' : ''}] with your real facts. If you don't know a number, delete that part.` : 'Read them once more and check that every word is true.'}</p><button class="btn" data-d="close">Done</button>`); }
    const p = Improve.point(l[n], { now, role: it.role, used: Improve.leads(l) });
    show(`<h2>Point ${n + 1} of ${l.length}</h2><p class="mine">${esc(p.src)}</p>${p.german ? '<p>The wording help only works in English so far.</p>' : p.notes.length ? `<p class="hint">${p.notes.map(esc).join('. ')}.</p>` : ''}<div class="opts">${p.options.map((o, i) => `<button data-w="${i}"><small>${esc(o.why)}</small>${esc(o.text).replace(/\[[^\]]+\]/g, '<mark>$&</mark>')}</button>`).join('')}<button data-w="keep"><small>No change</small>Keep mine</button></div>${n || l.length < 2 ? '' : '<button class="add" data-w="all">Tidy all points at once</button>'}`);
    job.p = p;
  };
  const redraw = () => { commit(); const y = $('form').scrollTop; form(); $('form').scrollTop = y; preview(); };
  $('dlg').addEventListener('click', e => {
    const b = e.target.closest('[data-w]'); if (!b || !job) return;
    if (b.dataset.w === 'all') { job.l = job.l.map(t => { const x = Improve.tidy(t, { now: job.now, role: job.it.role }); if (x !== t) job.done++; return x; }); job.it.text = job.l.join('\n'); redraw(); job.n = job.l.length; return ask(); }
    const o = job.p.options[b.dataset.w], next = t => { if (t) { job.l[job.n] = t; job.done++; job.it.text = job.l.join('\n'); redraw(); } job.n++; ask(); $('dlg').scrollTop = 0; };
    if (!o) return next();
    fill(o.text, next, `Point ${job.n + 1}: add your facts`);
  });
  // Turns each [bracket] into a question, so nobody has to edit brackets by hand
  function fill(text, done, title = 'Add your facts') {
    const holes = text.match(/\[[^\]]+\]/g); if (!holes) return done(text);
    const parts = text.split(/\[[^\]]+\]/), ask1 = (h, i) => { const q = h.slice(1, -1), c = q.split(/, | or /), pickOne = / or /.test(q) && !/such as|you want|kind of/.test(q) && c.every(x => x.length < 16); const near = (parts[i].split(/[,.]/).at(-1) + '… ' + (parts[i + 1] || '').split(/[,.]/)[0]).trim().slice(-70);
      return `<label>${esc(cap1(pickOne ? 'choose one' : q))} <small class="near">${esc(near)}</small>${pickOne ? `<select id="h-${i}">${c.map(x => `<option>${esc(x)}</option>`).join('')}</select>` : `<input id="h-${i}" ${/^(number|amount)$/.test(q) ? 'inputmode="decimal"' : ''} autocomplete="off" maxlength="120">`}</label>`; };
    show(`<h2>${esc(title)}</h2><p class="mine" id="h-out"></p><form id="holes" class="st">${holes.map(ask1).join('')}<p class="hint">Use real facts only. What you leave empty stays in [brackets] for later.</p><button class="btn">Use this</button><button type="button" class="btn alt" id="h-back">Back</button></form>`);
    const made = () => parts.reduce((s, x, i) => s + ($('h-' + (i - 1)).value.trim().replace(/[[\]]/g, '') || holes[i - 1]) + x), draw = () => { $('h-out').innerHTML = esc(made()).replace(/\[[^\]]+\]/g, '<mark>$&</mark>'); };
    draw(); $('holes').oninput = draw; $('holes').onsubmit = e => { e.preventDefault(); done(made()); }; $('h-back').onclick = () => job ? ask() : profile();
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
  const begin = () => show(`<h2>Start a resume</h2><div class="st"><button class="btn" data-d="blank">Start empty</button><button class="btn alt" data-d="upload">Upload my old resume</button><button class="btn alt" data-d="roles">Start from a job example</button><button class="btn alt" data-d="close">Cancel</button></div><p class="hint" style="margin:14px 0 0">Upload reads PDF, Word (.docx) and text files. The file is read on this device.</p>`);
  const use = d => { const i = store.docs.indexOf(doc), ex = store.example && doc.title === 'Example resume'; if (ex) { store.example = false; store.docs[i] = d; } else store.docs.push(d); tab = 'content'; view = 'resume'; switchTo(d); $('form').scrollTop = 0; };
  const fromRole = r => { const d = R.blank(); d.title = r.name; d.p.role = r.name; d.summary = r.profile; d.sections = [R.section('work', { items: [R.item({ role: r.name, org: '[Employer]', from: '[Month Year]', to: 'Present', text: r.points.join('\n') })] }), R.section('edu'), R.section('skills', { text: r.skills }), R.section('langs')]; return d; };
  $('fcv').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    show('<h2>Reading your resume…</h2><p>This can take a few seconds.</p>');
    try { const d = await Importer.read(f); use(d); say('Check what was filled in', 'Your text has been sorted into the form automatically. Layouts differ, so some parts may be in the wrong place or missing. Compare it with your old resume.'); }
    catch (x) { say('That file could not be read', { empty: 'It has no readable text. It may be a scan or a picture.', big: 'It is larger than 12 MB.', type: 'Use a PDF, a Word .docx or a .txt file. Older .doc files need to be saved as .docx first.' }[x.message] || 'It may be damaged or protected with a password. Try saving it again as a PDF or .docx file.'); }
  };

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
    if (a === 'roles') return show(`<h2>Choose a job</h2><p>You get typical text with [brackets] to replace. Delete what doesn't apply to you. To see finished ones, open the <a href="examples.html">examples</a>.</p>${[...new Set(R_.LIST.map(r => r.group))].map(g => `<h3 style="margin:16px 0 8px">${esc(g)}</h3><div class="chips">${R_.LIST.map((r, i) => r.group === g ? `<button data-d="role" data-k="${i}">${esc(r.name)}</button>` : '').join('')}</div>`).join('')}`);
    D.close();
    if (a === 'blank') { use(R.blank()); $('f-p-name')?.focus(); }
    if (a === 'upload') $('fcv').click();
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

  const slug = s => s.toLowerCase().replace(/[^a-z]+/g, '-'), h = location.hash.slice(1), T = R.TEMPLATES.find(t => 'use-' + t.id === h);
  if (T) { doc.tpl = T.id; doc.color = T.color; doc.font = T.font; commit(); history.replaceState(null, '', 'builder.html'); }
  if (TABS.some(t => t[0] === h)) go(h);
  const ex = R_.LIST.findIndex(r => 'example-' + slug(r.name) === h);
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

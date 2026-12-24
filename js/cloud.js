// Accounts, syncing and share links. The editor works fully without this file.
if (window.supabase && window.Editor) {
  const E = window.Editor, R = Resume, { esc } = R, $ = i => document.getElementById(i);
  const db = supabase.createClient(CLOUD.url, CLOUD.key), home = location.origin + location.pathname;
  let user = null, owner = false, running = null, again = false, timer, lastError = '';
  const must = ({ data, error }) => { if (error) throw error; return data; };

  // ---------- syncing: per resume, the newest edit wins ----------
  async function run() {
    const me = user.id; let s = E.store;
    if (s.owner && s.owner !== me) { E.reset(); s = E.store; }      // another person's leftovers never reach this account
    const first = !s.owner, remote = new Map(must(await db.from('resumes').select('id,edited_at,deleted')).map(r => [r.id, r]));
    const want = [...remote.values()].filter(r => !r.deleted && r.edited_at > Math.max(s.at[r.id] ?? -1, s.gone[r.id] ?? -1)).map(r => r.id);
    const got = want.length ? must(await db.from('resumes').select('id,data,edited_at').in('id', want)) : [];
    const track = must(await db.from('trackers').select('jobs,edited_at').maybeSingle());
    if (user?.id !== me) return;
    E.commit();                                                    // catch anything typed while waiting
    const docs = got.filter(r => r.edited_at > (E.store.at[r.id] ?? -1)).map(r => [{ ...R.clean(r.data), id: r.id }, r.edited_at]);
    const remove = s.docs.filter(d => remote.get(d.id)?.deleted && remote.get(d.id).edited_at >= (s.at[d.id] ?? 0)).map(d => d.id);
    if ([...remote.values()].some(r => !r.deleted)) remove.push(...s.docs.filter(E.untouched).map(d => d.id));
    let jobs, jobsAt;
    if (track && Array.isArray(track.jobs)) {
      if (first && s.jobs.length) { const k = j => [j.role, j.org, j.date].join('|'), have = new Set(track.jobs.map(k)); jobs = [...track.jobs, ...s.jobs.filter(j => !have.has(k(j)))]; jobsAt = Date.now(); }
      else if (track.edited_at > s.jobsAt) { jobs = track.jobs; jobsAt = track.edited_at; }
    }
    s.owner = me;
    if (docs.length || remove.length || jobs) E.receive({ docs, remove, jobs, jobsAt });
    const up = s.docs.filter(d => !E.untouched(d) && (!remote.has(d.id) || (s.at[d.id] ?? 0) > remote.get(d.id).edited_at))
      .map(d => ({ id: d.id, data: d, edited_at: s.at[d.id] ||= Date.now(), deleted: false }));
    for (const [id, at] of Object.entries(s.gone)) if (remote.has(id) && !remote.get(id).deleted && at > remote.get(id).edited_at) up.push({ id, data: {}, edited_at: at, deleted: true });
    for (const row of up) must(await db.from('resumes').upsert(row, { onConflict: 'user_id,id' }));
    if (s.jobsAt > (track?.edited_at ?? 0)) must(await db.from('trackers').upsert({ jobs: s.jobs, edited_at: s.jobsAt }, { onConflict: 'user_id' }));
    E.commit();
  }
  function sync() {
    if (!user) return Promise.resolve(false);
    if (running) { again = true; return running; }
    clearTimeout(timer); E.status('Saving…');
    return running = run().then(() => { lastError = ''; if (user) E.status('Saved to your account'); return true; }, e => {
      lastError = /limit reached/.test(e?.message) ? 'You have reached 100 resumes. Delete one to keep saving.' : 'Could not reach your account. Your changes are saved on this device.';
      E.status('Saved on this device only'); return false;
    }).then(ok => { running = null; if (again) { again = false; return sync(); } if (ok) E.synced(); return ok; });
  }
  E.sync = sync; E.onSave(() => { if (user && !running) { clearTimeout(timer); timer = setTimeout(sync, 1500); } else if (user) again = true; });
  addEventListener('online', sync); document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });

  // ---------- sign-in windows ----------
  const WHY = { invalid_credentials: 'That email and password do not match.', email_not_confirmed: 'Confirm your email first. Look for our message in your inbox.', weak_password: 'Choose a longer or less common password.', user_already_exists: 'There is already an account with this email. Sign in instead.', email_address_not_authorized: 'This site cannot send email yet. Ask the person who invited you for help.', over_email_send_rate_limit: 'Too many emails were sent just now. Try again in an hour.', same_password: 'That is already your password.', signup_disabled: 'New accounts are closed at the moment.' };
  const SAID = { has_account: 'There is already an account with this email.', bad_email: 'Check the email address.', last_owner: 'You are the only owner of this site, so your account cannot be deleted here.', bad_invite: 'This invite has been used, has expired or was replaced. Ask for a new link.', bad_reset: 'This link has been used or has expired. Ask for a new one.', reset_weak: 'That password is too common, and the link is now used up. Ask for a new link.', no_account: 'There is no account with this email.', is_owner: 'Owners reset their own password by email.', feedback_full: 'Too much feedback came in today. Please try again tomorrow.', bad_password: 'Choose a different password, 8 to 72 characters long.' };
  const why = e => SAID[e?.message] || WHY[e?.code] || (e?.name === 'AuthRetryableFetchError' ? 'Could not reach the server. Check your connection.' : 'That did not work. Try again.');
  const signIn = (note = 'Keep your resumes on every device. What is on this device now is added to your account. New accounts are by invitation.') => E.show(`<h2>Your account</h2><p>${esc(note)}</p><form id="auth" class="st"><label>Email<input id="a-mail" type="email" autocomplete="email" required></label><label>Password<input id="a-pass" type="password" autocomplete="current-password" minlength="8" required></label><p class="err" id="a-err" role="alert"></p><button class="btn" style="justify-content:center">Sign in</button><button type="button" class="add" data-c="forgot">Forgot password?</button></form>`);
  const account = () => E.show(`<h2>Your account</h2><p>${esc(user.email)}</p><p class="${lastError ? 'err' : 'ok-text'}">${esc(lastError || 'Everything is saved to your account.')}</p><div class="st"><button class="btn" data-c="sync">Sync now</button>${owner ? '<button class="btn alt" data-c="invites">Invite people</button><button class="btn alt" data-c="inbox">Read feedback</button>' : ''}<button class="btn alt" data-c="out">Sign out</button><button class="btn alt" data-c="erase">Delete account</button><button class="btn alt" data-d="close">Close</button></div>`);
  $('acct').onclick = () => user ? account() : signIn();
  const paint = () => { $('acct').classList.toggle('on', !!user); $('acct').setAttribute('aria-label', user ? 'Account, signed in' : 'Sign in'); };
  const fail = t => { const e = $('a-err'); if (e) e.textContent = t; else E.say('That did not work', t); };
  const busy = async f => { const b = [...$('dlg').querySelectorAll('button')]; b.forEach(x => x.disabled = true); try { await f(); } catch (e) { fail(why(e)); } finally { b.forEach(x => x.disabled = false); } };

  $('dlg').addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.id === 'auth') busy(async () => { must(await db.auth.signInWithPassword({ email: $('a-mail').value.trim(), password: $('a-pass').value })); E.close(); });
    if (e.target.id === 'join') busy(join);
    if (e.target.id === 'fb') busy(async () => { must(await db.rpc('send_feedback', { message: $('fb-text').value, reply_to: $('fb-mail').value.trim() || null, page: document.body.dataset.tab })); E.say('Thank you', 'Your message has been sent.'); });
    if (e.target.id === 'invite') busy(async () => { const to = $('i-mail').value.trim(); const c = must(await db.rpc('create_invite', { address: to })); await invitePage(new URL('builder.html#invite-' + c, home).href, to); });
    if (e.target.id === 'newpass') busy(async () => { must(await db.auth.updateUser({ password: $('a-new').value })); E.say('Password changed', 'You are signed in.'); });
  });
  // ---------- invitations ----------
  const day = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  async function invitePage(link = '', to = '') {
    const list = must(await db.from('invites').select('id,email,expires_at,used_at').order('created_at', { ascending: false }));
    E.show(`<h2>Invite people</h2>${link ? `<label>Send this link to ${esc(to)}<input id="s-link" readonly value="${esc(link)}"></label><p id="s-ok" class="ok-text" role="status" style="margin:8px 0">Copy it now. It is shown only once, works once and lasts 14 days.</p><button class="btn" data-c="copy" style="margin-bottom:20px">Copy link</button>` : '<p>Only people you invite can create an account. You send the link yourself, for example by email or chat.</p>'}
      <form id="invite" class="st"><label>${link ? 'Invite someone else' : 'Their email'}<input id="i-mail" type="email" autocomplete="off" required></label><p class="err" id="a-err" role="alert"></p><button class="btn ${link ? 'alt' : ''}">Create invite link</button></form>
      ${list.length ? `<ul class="inv">${list.map(i => `<li><span><b>${esc(i.email)}</b><small>${i.used_at ? 'Joined ' + day(i.used_at) : new Date(i.expires_at) < new Date() ? 'Expired' : 'Waiting, until ' + day(i.expires_at)}</small></span><button type="button" class="add" data-c="revoke" data-k="${esc(i.id)}">${i.used_at ? 'Clear' : 'Cancel'}</button>${i.used_at ? `<button type="button" class="add" data-c="resetlink" data-k="${esc(i.email)}">Reset password</button>` : ''}</li>`).join('')}</ul>` : ''}<button class="btn alt" data-d="close">Done</button>`);
  }
  let code = (location.hash.match(/^#(?:invite|reset)-([0-9a-f]{32})$/) || [])[1] || '';
  const kind = (location.hash.match(/^#(invite|reset)-/) || [])[1], invited = !!kind;
  if (invited) history.replaceState(null, '', location.pathname);     // keep the code out of the address bar and history
  async function openInvite() {
    const { data } = await db.auth.getSession();
    if (data.session) return E.say('You are already signed in', 'Sign out first if you want to use this invite for another account.');
    let mail = null;
    try { if (code) mail = must(await db.rpc('peek_' + kind, { code })); } catch { return E.say('Could not check your link', 'Check your connection, then open the link again.'); }
    if (!mail) return E.say(kind === 'reset' ? 'This link does not work' : 'This invite does not work', SAID['bad_' + kind]);
    E.show(`<h2>${kind === 'reset' ? 'Set a new password' : 'You\'re invited'}</h2><p>${kind === 'reset' ? 'You will be signed out on all other devices.' : 'Choose a password to create your account. What is on this device now is added to it. See how we handle your data in the <a href="privacy.html">privacy policy</a>.'}</p><form id="join" class="st"><label>Email<input id="a-mail" type="email" autocomplete="username" readonly value="${esc(mail)}"></label><label>New password<input id="a-pass" type="password" autocomplete="new-password" minlength="8" maxlength="72" required></label><p class="err" id="a-err" role="alert"></p><button class="btn" style="justify-content:center">Create account</button><button type="button" class="btn alt" style="justify-content:center" data-d="close">Not now</button></form>`);
  }
  async function join() {
    const password = $('a-pass').value, email = $('a-mail').value;
    const r = await fetch(CLOUD.url + '/functions/v1/join', { method: 'POST', headers: { apikey: CLOUD.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ code, password, kind }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'server');
    code = ''; must(await db.auth.signInWithPassword({ email, password })); E.close();
  }
  if (invited) R.ready().then(openInvite);
  addEventListener('hashchange', () => { if (/^#(invite|reset)-/.test(location.hash)) location.reload(); });

  async function inbox() {
    const l = must(await db.from('feedback').select('id,message,reply_to,page,created_at').order('id', { ascending: false }).limit(100));
    E.show(`<h2>Feedback</h2>${l.length ? `<ul class="inv">${l.map(f => `<li><span style="white-space:pre-wrap">${esc(f.message)}<small style="display:block">${esc([day(f.created_at), f.page, f.reply_to].filter(Boolean).join(', '))}</small></span><button type="button" class="add" data-c="fbdel" data-k="${+f.id}">Delete</button></li>`).join('')}</ul>` : '<p>Nothing yet.</p>'}<button class="btn" data-d="close">Done</button>`);
  }
  const leave = async () => { user = null; clearTimeout(timer); await db.auth.signOut({ scope: 'local' }); E.reset(); E.status('Signed out'); E.close(); };
  const ACT = {
    invites: () => busy(() => invitePage()),
    resetlink: b => busy(async () => { const to = b.dataset.k, c = must(await db.rpc('create_reset', { address: to })); E.show(`<h2>Password link</h2><p>Send this only to ${esc(to)}. Whoever opens it can set that account's password. It works once and lasts 24 hours.</p><label>Link<input id="s-link" readonly value="${esc(new URL('builder.html#reset-' + c, home).href)}"></label><p id="s-ok" class="ok-text" role="status" style="margin:8px 0"></p><div class="st"><button class="btn" data-c="copy">Copy link</button><button class="btn alt" data-c="invites">Back</button></div>`); }),
    versions: async () => {
      if (!user) return signIn('Sign in to keep earlier versions. The newest seven days with changes are kept for each resume.');
      const id = E.current().id; E.commit(); E.show('<h2>Earlier versions</h2><p>Loading…</p>'); await sync();
      try {
        const l = must(await db.from('versions').select('id,saved_at').eq('resume_id', id).order('day', { ascending: false }));
        E.show(`<h2>Earlier versions</h2><p>${l.length ? 'Each one is how this resume looked before that day\'s first change. You can undo going back.' : 'None yet. The first is kept when you change this resume after it was saved.'}</p><div class="st">${l.map(v => `<button class="btn alt" data-c="goback" data-k="${+v.id}">Before ${esc(new Date(v.saved_at).toLocaleString('en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }))}</button>`).join('')}<button class="btn" data-d="close">Close</button></div>`);
      } catch (e) { E.say('Could not load earlier versions', why(e)); }
    },
    goback: b => busy(async () => { const v = must(await db.from('versions').select('data').eq('id', b.dataset.k).single()); E.replace(v.data); E.say('Earlier version restored', 'Changed your mind? Tap Undo at the top.'); }),
    feedback: () => E.show(`<h2>Send feedback</h2><p>What went wrong, or what would help you?</p><form id="fb" class="st"><label>Your message<textarea id="fb-text" rows="5" minlength="3" maxlength="2000" required></textarea></label><label>Email, if you want a reply<input id="fb-mail" type="email" autocomplete="email" maxlength="250"></label><p class="hint">Your resume is not sent along. Please don't include private details.</p><p class="err" id="a-err" role="alert"></p><button class="btn">Send</button><button type="button" class="btn alt" data-d="close">Cancel</button></form>`),
    inbox: () => busy(inbox),
    fbdel: b => busy(async () => { must(await db.from('feedback').delete().eq('id', b.dataset.k)); await inbox(); }),
    revoke: async b => busy(async () => { must(await db.from('invites').delete().eq('id', b.dataset.k)); await invitePage(); }),
    forgot: () => busy(async () => {
      if (!$('a-mail').reportValidity()) return;
      must(await db.auth.resetPasswordForEmail($('a-mail').value.trim(), { redirectTo: home }));
      E.say('Check your email', 'If there is an account with that address, a link to set a new password is on its way. Nothing after a few minutes? The person who invited you can send you a password link.');
    }),
    sync: async () => { await sync(); account(); },
    out: async () => {
      E.commit();
      E.show('<h2 id="leaving">Saving your latest changes…</h2><button class="btn alt" data-d="close">Cancel</button>');
      const ok = navigator.onLine && await Promise.race([sync(), new Promise(r => setTimeout(r, 8000, false))]);
      if (!$('dlg').open || !$('leaving')) return;                 // cancelled while saving
      if (ok) return leave();
      E.show('<h2>Your latest changes are not in your account yet</h2><p>Signing out removes your resumes from this device. Reconnect and try again to keep the latest changes.</p><div class="st"><button class="btn" data-d="close">Stay signed in</button><button class="btn alt" data-c="force">Sign out and lose them</button></div>');
    },
    force: leave,
    erase: () => E.show('<h2>Delete your account?</h2><p>This erases your account, all resumes, letters, tracked jobs and share links. It can\'t be undone. Save a backup file first if you want a copy.</p><div class="st"><button class="btn" data-d="close">Keep my account</button><button class="btn alt" data-c="erase2">Delete everything</button></div>'),
    erase2: () => busy(async () => { must(await db.rpc('delete_my_account')); await leave(); E.say('Account deleted', 'Everything in it has been erased.'); }),
    share: async () => {
      if (!user) return signIn('Sign in to share a resume by link. New accounts are by invitation.');
      E.commit(); const id = E.current().id;
      if (E.untouched(E.current())) return E.say('This is the example', 'Start your own resume first, then share it.');
      if (!await sync()) return E.say('Could not share', lastError);
      busy(async () => {
        const have = must(await db.from('shares').select('token').eq('resume_id', id).maybeSingle());
        have ? await linkBox(have.token) : E.show(`<h2>Share this resume?</h2><p>Anyone with the link can see it, including your contact details and photo. Later edits show up there too. Your cover letter is not included.</p><div class="st"><button class="btn" data-c="shareyes">Create link</button><button class="btn alt" data-d="close">Cancel</button></div>`);
      });
    },
    shareyes: () => busy(async () => await linkBox(must(await db.from('shares').insert({ resume_id: E.current().id }).select('token').single()).token)),
    site: () => site().catch(e => E.say('That did not work', why(e))),
    copy: async () => { const i = $('s-link'); try { await navigator.clipboard.writeText(i.value); $('s-ok').textContent = 'Copied'; } catch { i.select(); $('s-ok').textContent = 'Press and hold the link to copy it'; } },
    unshare: () => busy(async () => { must(await db.from('shares').delete().eq('resume_id', E.current().id)); E.say('Link turned off', 'It no longer opens your resume.'); })
  };
  // ---------- how often it was opened ----------
  const mine = k => { try { const l = JSON.parse(localStorage.getItem('opekhar.mine')) || []; if (!l.includes(k)) localStorage.setItem('opekhar.mine', JSON.stringify([...l, k].slice(-50))); } catch { /* only used to leave out own visits */ } };
  async function visits(place) {
    if (!CLOUD.more) return ''; const { data } = await db.from('visits').select('day,views,saves').eq('resume_id', E.current().id).eq('place', place).order('day', { ascending: false }).limit(400); if (!data) return '';
    const sum = k => data.reduce((n, r) => n + r[k], 0), days = [...Array(14)].map((_, i) => new Date(Date.now() - (13 - i) * 864e5).toISOString().slice(0, 10)), on = d => data.find(r => r.day === d)?.views || 0, top = Math.max(1, ...days.map(on)), last = data.find(r => r.views)?.day, v = sum('views'), s = sum('saves');
    return `<div class="visits"><p><b>${v ? `Opened ${v} time${v > 1 ? 's' : ''}` : 'Not opened yet'}</b>${last ? `, last on ${day(last + 'T12:00')}` : ''}${s ? `. PDF saved ${s} time${s > 1 ? 's' : ''}` : ''}.</p>${v ? `<div class="days" role="img" aria-label="Last 14 days: ${days.map(on).join(', ')}">${days.map(d => `<i style="height:${Math.max(3, on(d) / top * 100)}%" title="${day(d + 'T12:00')}: ${on(d)}"></i>`).join('')}</div><p class="hint" style="margin:4px 0 0">The last 14 days. Your own visits from this browser don't count.</p>` : '<p class="hint" style="margin:4px 0 0">You see here how often somebody opens it. Who it was is not recorded.</p>'}</div>`;
  }
  const linkBox = async t => { mine(t); const v = await visits('link'); E.show(`<h2>Your link</h2><label>Anyone with it can see this resume<input id="s-link" readonly value="${esc(new URL('view.html#' + t, home).href)}"></label><p id="s-ok" class="ok-text" role="status" style="margin:8px 0"></p>${v}<div class="st"><button class="btn" data-c="copy">Copy link</button><button class="btn alt" data-c="unshare">Turn off link</button><button class="btn alt" data-d="close">Done</button></div>`); };

  // ---------- personal website ----------
  const STYLES = [['paper', 'Paper'], ['night', 'Night'], ['bold', 'Bold'], ['cards', 'Cards']], plain = t => t.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  const siteURL = s => new URL('me/#' + s, home).href;
  async function site() {
    if (E.untouched(E.current())) return E.say('This is the example', 'Start your own resume first, then make a website from it.');
    E.commit(); const d = E.current(); let have = null; if (user) { await sync(); have = (await db.from('sites').select('slug,look').eq('resume_id', d.id).maybeSingle()).data; if (have) mine(have.slug); }
    const look = { style: 'paper', intro: '', photo: !!d.p.photo, email: true, phone: false, city: true, pdf: true, skip: ['refs'], ...(have?.look || {}) }, v = have ? await visits('site') : '', kinds = [...new Map(d.sections.filter(s => !s.hidden).map(s => [s.kind, R.heading(s, d.lang)]))];
    const ck = (k, n) => `<label class="ck"><input type="checkbox" data-l="${k}" ${look[k] ? 'checked' : ''}>${n}</label>`;
    E.show(`<div class="site"><form id="siteform" class="st"><h2>Your website</h2><p>${have ? `It is online at <a href="${esc(siteURL(have.slug))}" target="_blank" rel="noopener">${esc(siteURL(have.slug).replace(/^https?:\/\//, ''))}</a>. Changes to your resume show up there by themselves.` : 'A page about you, made from this resume. It goes online only when you publish it.'}</p>${v}
      <label>Address<span class="addr"><span>me/#</span><input id="w-slug" value="${esc(have?.slug || plain(d.p.name) || '')}" minlength="3" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" required></span></label>
      <div class="pick" role="group" aria-label="Style"><span>Style</span><div>${STYLES.map(([k, n]) => `<button type="button" data-style="${k}" aria-pressed="${k === look.style}">${n}</button>`).join('')}</div></div><p class="hint" style="margin:0">Colour and font come from your resume design.</p>
      <label>One sentence about you <small class="near">optional</small><input id="w-intro" maxlength="200" value="${esc(look.intro)}" placeholder="I make deliveries arrive on time."></label>
      <fieldset><legend>Show</legend>${d.p.photo ? ck('photo', 'My photo') : ''}${ck('email', 'My email')}${ck('phone', 'My phone number')}${ck('city', 'My city')}${ck('pdf', 'A button to save my resume as PDF')}${kinds.map(([k, n]) => `<label class="ck"><input type="checkbox" data-kind="${k}" ${look.skip.includes(k) ? '' : 'checked'}>${esc(n)}</label>`).join('')}</fieldset>
      <p class="hint" style="margin:0">Everyone who knows the address can see the page. Search engines are asked not to list it.</p><p class="err" id="a-err" role="alert"></p>
      <button class="btn">${have ? 'Save changes' : 'Publish'}</button>${have ? '<button type="button" class="btn alt" id="w-copy">Copy the address</button><button type="button" class="btn alt" id="w-off">Take it offline</button>' : ''}<button type="button" class="btn alt" data-d="close">Close</button></form><iframe title="Preview of your website" src="me/index.html#preview"></iframe></div>`, 'wide');
    const F = $('siteform'), put = () => localStorage.setItem('opekhar.site', JSON.stringify({ data: d, look })), again = () => { put(); };
    put(); F.querySelectorAll('[data-style]').forEach(b => { b.onclick = () => { look.style = b.dataset.style; F.querySelectorAll('[data-style]').forEach(x => x.setAttribute('aria-pressed', x === b)); again(); }; });
    F.onchange = e => { const t = e.target; if (t.dataset.l) look[t.dataset.l] = t.checked; if (t.dataset.kind) look.skip = t.checked ? look.skip.filter(k => k !== t.dataset.kind) : [...look.skip, t.dataset.kind]; again(); };
    $('w-intro').oninput = e => { look.intro = e.target.value; again(); }; $('w-slug').onblur = e => { e.target.value = plain(e.target.value); };
    if (have) { $('w-copy').onclick = async e => { try { await navigator.clipboard.writeText(siteURL(have.slug)); e.target.textContent = 'Copied'; } catch { e.target.textContent = siteURL(have.slug); } }; $('w-off').onclick = () => busy(async () => { must(await db.from('sites').delete().eq('resume_id', d.id)); E.say('Your website is offline', 'You can publish it again at any time.'); }); }
    F.addEventListener('submit', e => {
      e.preventDefault(); e.stopPropagation(); const slug = plain($('w-slug').value); $('w-slug').value = slug; if (slug.length < 3) return fail('Choose an address with at least three letters.');
      if (!user) return fail('Sign in first: close this window and tap the person icon at the top. Accounts are by invitation.');
      busy(async () => {
        if (!await sync()) return fail(lastError); const r = have ? await db.from('sites').update({ slug, look }).eq('resume_id', d.id) : await db.from('sites').insert({ resume_id: d.id, slug, look });
        if (r.error) return fail(r.error.code === '23505' ? 'That address is taken. Try another one, such as with your city.' : r.error.code === '23514' ? 'That address can\'t be used. Use letters, numbers and single hyphens.' : why(r.error));
        await site(); F.isConnected || $('siteform')?.scrollTo?.(0, 0);
      });
    });
  }
  for (const id of ['dlg', 'form']) $(id).addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) ACT[b.dataset.c](b); });

  // Supabase asks that its own calls are not awaited inside this callback, hence the timeouts.
  db.auth.onAuthStateChange((event, session) => {
    const was = user?.id; user = session?.user || null; paint();
    if (event === 'PASSWORD_RECOVERY') setTimeout(() => E.show('<h2>Set a new password</h2><form id="newpass" class="st"><label>New password<input id="a-new" type="password" autocomplete="new-password" minlength="8" required></label><p class="err" id="a-err" role="alert"></p><button class="btn" style="justify-content:center">Save password</button></form>'), 0);
    if (!user) owner = false;
    if (user && user.id !== was) setTimeout(async () => { sync(); const { data } = await db.rpc('can_invite'); owner = !!user && data === true; }, 0);
  });
}

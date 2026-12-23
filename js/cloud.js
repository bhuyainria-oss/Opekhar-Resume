// Accounts, syncing and share links. The editor works fully without this file.
if (window.supabase && window.Editor) {
  const E = window.Editor, R = Resume, { esc } = R, $ = i => document.getElementById(i);
  const db = supabase.createClient(CLOUD.url, CLOUD.key), home = location.origin + location.pathname;
  let user = null, running = null, again = false, timer, lastError = '';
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
    }).then(ok => { running = null; if (again) { again = false; return sync(); } return ok; });
  }
  E.onSave(() => { if (user && !running) { clearTimeout(timer); timer = setTimeout(sync, 1500); } else if (user) again = true; });
  addEventListener('online', sync); document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });

  // ---------- sign-in windows ----------
  const WHY = { invalid_credentials: 'That email and password do not match.', email_not_confirmed: 'Confirm your email first. Look for our message in your inbox.', weak_password: 'Choose a longer or less common password.', user_already_exists: 'There is already an account with this email. Sign in instead.', email_address_not_authorized: 'New accounts are not open yet. The site owner still needs to set up email.', over_email_send_rate_limit: 'Too many emails were sent just now. Try again in an hour.', same_password: 'That is already your password.', signup_disabled: 'New accounts are closed at the moment.' };
  const why = e => WHY[e?.code] || (e?.name === 'AuthRetryableFetchError' ? 'Could not reach the server. Check your connection.' : 'That did not work. Try again.');
  const signIn = (note = 'Keep your resumes on every device. What is on this device now is added to your account.') => E.show(`<h2>Your account</h2><p>${esc(note)}</p><form id="auth" class="st"><label>Email<input id="a-mail" type="email" autocomplete="email" required></label><label>Password<input id="a-pass" type="password" autocomplete="current-password" minlength="8" required></label><p class="err" id="a-err" role="alert"></p><button class="btn" style="justify-content:center">Sign in</button><button type="button" class="btn alt" style="justify-content:center" data-c="signup">Create account</button><button type="button" class="add" data-c="forgot">Forgot password?</button></form>`);
  const account = () => E.show(`<h2>Your account</h2><p>${esc(user.email)}</p><p class="${lastError ? 'err' : 'ok-text'}">${esc(lastError || 'Everything is saved to your account.')}</p><div class="st"><button class="btn" data-c="sync">Sync now</button><button class="btn alt" data-c="out">Sign out</button><button class="btn alt" data-c="erase">Delete account</button><button class="btn alt" data-d="close">Close</button></div>`);
  $('acct').onclick = () => user ? account() : signIn();
  const paint = () => { $('acct').classList.toggle('on', !!user); $('acct').setAttribute('aria-label', user ? 'Account, signed in' : 'Sign in'); };
  const fail = t => { const e = $('a-err'); if (e) e.textContent = t; else E.say('That did not work', t); };
  const busy = async f => { const b = [...$('dlg').querySelectorAll('button')]; b.forEach(x => x.disabled = true); try { await f(); } catch (e) { fail(why(e)); } finally { b.forEach(x => x.disabled = false); } };

  $('dlg').addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.id === 'auth') busy(async () => { must(await db.auth.signInWithPassword({ email: $('a-mail').value.trim(), password: $('a-pass').value })); E.close(); });
    if (e.target.id === 'newpass') busy(async () => { must(await db.auth.updateUser({ password: $('a-new').value })); E.say('Password changed', 'You are signed in.'); });
  });
  const leave = async () => { user = null; clearTimeout(timer); await db.auth.signOut({ scope: 'local' }); E.reset(); E.status('Signed out'); E.close(); };
  const ACT = {
    signup: () => busy(async () => {
      if (!$('auth').reportValidity()) return;
      const email = $('a-mail').value.trim(), d = must(await db.auth.signUp({ email, password: $('a-pass').value, options: { emailRedirectTo: home } }));
      if (d.session) E.close(); else E.say('Check your email', `If ${email} is new here, we have sent a link to confirm it. If you already have an account, sign in instead.`);
    }),
    forgot: () => busy(async () => {
      if (!$('a-mail').reportValidity()) return;
      must(await db.auth.resetPasswordForEmail($('a-mail').value.trim(), { redirectTo: home }));
      E.say('Check your email', 'If there is an account with that address, a link to set a new password is on its way.');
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
      if (!user) return signIn('Sign in or create an account to share a resume by link.');
      E.commit(); const id = E.current().id;
      if (E.untouched(E.current())) return E.say('This is the example', 'Start your own resume first, then share it.');
      if (!await sync()) return E.say('Could not share', lastError);
      busy(async () => {
        const have = must(await db.from('shares').select('token').eq('resume_id', id).maybeSingle());
        have ? linkBox(have.token) : E.show(`<h2>Share this resume?</h2><p>Anyone with the link can see it, including your contact details and photo. Later edits show up there too. Your cover letter is not included.</p><div class="st"><button class="btn" data-c="shareyes">Create link</button><button class="btn alt" data-d="close">Cancel</button></div>`);
      });
    },
    shareyes: () => busy(async () => linkBox(must(await db.from('shares').insert({ resume_id: E.current().id }).select('token').single()).token)),
    copy: async () => { const i = $('s-link'); try { await navigator.clipboard.writeText(i.value); $('s-ok').textContent = 'Copied'; } catch { i.select(); $('s-ok').textContent = 'Press and hold the link to copy it'; } },
    unshare: () => busy(async () => { must(await db.from('shares').delete().eq('resume_id', E.current().id)); E.say('Link turned off', 'It no longer opens your resume.'); })
  };
  const linkBox = t => E.show(`<h2>Your link</h2><label>Anyone with it can see this resume<input id="s-link" readonly value="${esc(new URL('view.html#' + t, home).href)}"></label><p id="s-ok" class="ok-text" role="status" style="margin:8px 0"></p><div class="st"><button class="btn" data-c="copy">Copy link</button><button class="btn alt" data-c="unshare">Turn off link</button><button class="btn alt" data-d="close">Done</button></div>`);
  $('dlg').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) ACT[b.dataset.c](); });

  // Supabase asks that its own calls are not awaited inside this callback, hence the timeouts.
  db.auth.onAuthStateChange((event, session) => {
    const was = user?.id; user = session?.user || null; paint();
    if (event === 'PASSWORD_RECOVERY') setTimeout(() => E.show('<h2>Set a new password</h2><form id="newpass" class="st"><label>New password<input id="a-new" type="password" autocomplete="new-password" minlength="8" required></label><p class="err" id="a-err" role="alert"></p><button class="btn" style="justify-content:center">Save password</button></form>'), 0);
    if (user && user.id !== was) setTimeout(sync, 0);
  });
}

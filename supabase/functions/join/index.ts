// Creates an account for someone holding a valid invite code, or sets a new password for someone holding a reset code.
// The code is the authentication, so this function does not ask for a login. The database refuses any account without an invite.
import { createClient } from 'npm:@supabase/supabase-js@2';

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'apikey, authorization, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return reply(405, { error: 'method' });
  let code = '', password = '', kind = '';
  try { const b = await req.json(); code = String(b.code ?? ''); password = String(b.password ?? ''); kind = String(b.kind ?? 'invite'); } catch { return reply(400, { error: 'bad_request' }); }
  const bad = kind === 'reset' ? 'bad_reset' : 'bad_invite';
  if (!/^[0-9a-f]{32}$/.test(code)) return reply(400, { error: bad });
  if (password.length < 8 || new TextEncoder().encode(password).length > 72) return reply(400, { error: 'bad_password' });

  if (kind === 'reset') {
    const { data: id, error } = await db.rpc('claim_reset', { code });
    if (error) { console.error('reset claim failed', error.code); return reply(500, { error: 'server' }); }
    if (!id) return reply(400, { error: bad });
    const done = await db.auth.admin.updateUserById(id, { password });
    if (done.error) { console.error('reset failed', done.error.code); return reply(400, { error: done.error.code === 'weak_password' ? 'reset_weak' : 'server' }); }
    return reply(200, { email: done.data.user.email });
  }

  const { data: email, error } = await db.rpc('claim_invite', { code });
  if (error) { console.error('claim failed', error.code); return reply(500, { error: 'server' }); }
  if (!email) return reply(400, { error: bad });

  // The owner chose this address and sent the link, so no confirmation email is needed.
  const made = await db.auth.admin.createUser({ email, password, email_confirm: true });
  if (made.error) {
    await db.rpc('release_invite', { code });
    const c = made.error.code;
    console.error('create failed', c);
    return reply(400, { error: c === 'weak_password' ? 'bad_password' : c === 'email_exists' ? 'has_account' : 'server' });
  }
  return reply(200, { email });
});

// Keeps the free database awake: Supabase pauses a project that gets too few requests in a week.
// Vercel calls this three times a day (see "crons" in vercel.json). It only looks up links that don't exist,
// with the public key, so it reads no personal data and changes nothing.
const fs = require('fs'), path = require('path');
const none = '00000000-0000-0000-0000-000000000000', LOOKUPS = [['shared_resume', { link: none }], ['peek_invite', { code: 'awake' }], ['peek_reset', { code: 'awake' }], ['open_site', { page: 'awake' }]];
const settings = () => { const t = fs.readFileSync(path.join(__dirname, '../js/config.js'), 'utf8'), get = k => t.match(new RegExp(`${k}: '([^']+)'`))[1]; return { url: get('url'), key: get('key') }; };
const wait = ms => new Promise(r => setTimeout(r, ms));

async function lookup({ url, key }, [name, args]) {
  let last = ''; for (let n = 0; n < 3; n++) {
    if (n) await wait(1500 * n);
    try { const r = await fetch(`${url}/rest/v1/rpc/${name}`, { method: 'POST', headers: { apikey: key, 'content-type': 'application/json' }, body: JSON.stringify(args), signal: AbortSignal.timeout(6000) }); if (r.ok) return ''; last = `${name} ${r.status}`; } catch (e) { last = `${name} ${e.name}`; }
  }
  return last;
}

module.exports = async (req, res) => {
  const s = settings(), bad = (await Promise.all(LOOKUPS.map(x => lookup(s, x)))).filter(Boolean), ok = bad.length < LOOKUPS.length;
  if (bad.length) console.error('Database check:', bad.join(', ')); else console.log('Database is awake');
  res.setHeader('Cache-Control', ok ? 'public, s-maxage=1800' : 'no-store');      // a visitor who opens this again and again does not reach the database
  res.status(ok ? 200 : 503).json({ database: ok ? 'awake' : 'no answer', time: new Date().toISOString() });
};

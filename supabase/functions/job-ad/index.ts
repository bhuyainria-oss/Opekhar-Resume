// Opens one public job ad and returns only its text, title and company. Nothing is stored except an hourly counter.
// It introduces itself honestly and does not try to get around sites that refuse.
import { createClient } from 'npm:@supabase/supabase-js@2';

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'apikey, authorization, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const MAX = 3_000_000;

// ---------- only public web addresses ----------
const privateV4 = (ip: string) => { const [a, b] = ip.split('.').map(Number); return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b < 128) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b < 32) || (a === 192 && (b === 168 || b === 0)) || (a === 198 && (b === 18 || b === 19 || b === 51)) || (a === 203 && b === 0); };
const privateV6 = (ip: string) => { const s = ip.toLowerCase(); const m = s.match(/(?:::ffff:|64:ff9b::)(\d+\.\d+\.\d+\.\d+)$/); return m ? privateV4(m[1]) : !/^[23]/.test(s) || s.startsWith('2001:db8') || s.startsWith('2002:'); };
async function allowed(u: URL) {
  if (!/^https?:$/.test(u.protocol) || u.username || u.password || (u.port && u.port !== '80' && u.port !== '443')) return false;
  const h = u.hostname.toLowerCase();
  if (h.startsWith('[') || /^[\d.]+$/.test(h) || !h.includes('.') || /\.(local|localhost|internal|intranet|lan|home|corp|test|example|invalid|onion|arpa)$/.test(h) || /(^|\.)supabase\.(co|com|in|net)$/.test(h)) return false;
  const look = async (t: 'A' | 'AAAA') => { try { return await Deno.resolveDns(h, t); } catch { return []; } };
  const [a, b] = await Promise.all([look('A'), look('AAAA')]);
  return a.length + b.length > 0 && !a.some(privateV4) && !b.some(privateV6);
}
async function open(start: string) {
  let u = new URL(start);
  for (let hop = 0; hop < 5; hop++) {
    if (!await allowed(u)) throw new Error('bad_url');
    const r = await fetch(u, { redirect: 'manual', signal: AbortSignal.timeout(9000), headers: { 'User-Agent': 'OpekharResume/1.0 (+https://bhuyainria-oss.github.io/Opekhar-Resume/; opened once for a person who pasted this link)', Accept: 'text/html,application/xhtml+xml', 'Accept-Language': 'en;q=0.9,de;q=0.8' } });
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { await r.body?.cancel(); u = new URL(r.headers.get('location')!, u); continue; }
    if (r.status === 404 || r.status === 410) { await r.body?.cancel(); throw new Error('gone'); }
    if (!r.ok) { await r.body?.cancel(); throw new Error('blocked'); }
    if (!/html|xml|text\/plain/.test(r.headers.get('content-type') || 'text/html')) { await r.body?.cancel(); throw new Error('empty'); }
    const parts: Uint8Array[] = []; let n = 0; const rd = r.body!.getReader();
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; if (n > MAX) { await rd.cancel(); break; } }
    const all = new Uint8Array(n); let at = 0; for (const p of parts) { all.set(p, at); at += p.length; }
    const head = new TextDecoder('latin1').decode(all.slice(0, 2048)), cs = (r.headers.get('content-type')?.match(/charset=["']?([\w-]+)/i) || head.match(/charset=["']?([\w-]+)/i) || [])[1] || 'utf-8';
    try { return new TextDecoder(cs).decode(all); } catch { return new TextDecoder().decode(all); }
  }
  throw new Error('blocked');
}

// ---------- page to text ----------
const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '–', hellip: '…', bull: '•', middot: '·', auml: 'ä', ouml: 'ö', uuml: 'ü', Auml: 'Ä', Ouml: 'Ö', Uuml: 'Ü', szlig: 'ß', eacute: 'é', egrave: 'è', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', euro: '€', shy: '', zwnj: '', reg: '®', trade: '™', copy: '©' };
const plain = (s: string) => s.replace(/&(#x?[\da-f]+|\w+);/gi, (m, k) => { if (k[0] === '#') { const c = k[1] === 'x' || k[1] === 'X' ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10); return c > 0 && c < 0x110000 ? String.fromCodePoint(c) : ''; } return NAMED[k] ?? m; });
function text(html: string) {
  return plain(html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|noscript|svg|template|iframe|select|button|nav|footer|header|form)\b[\s\S]*?<\/\1\s*>/gi, ' ').replace(/<li\b[^>]*>/gi, '\n- ').replace(/<(?:br|\/?(?:p|div|h[1-6]|ul|ol|tr|section|article|table|dl|dt|dd|main|blockquote))\b[^>]*>/gi, '\n').replace(/<[^>]*>/g, ' '))
    .replace(/[\t\f\v \u00a0\u200b]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n- *(?=\n)/g, '').replace(/\n{3,}/g, '\n\n').trim();
}
const str = (v: unknown): string => typeof v === 'string' ? plain(v).trim() : Array.isArray(v) ? str(v[0]) : v && typeof v === 'object' ? str((v as Record<string, unknown>).name) : '';
type Node = Record<string, unknown>;
function posting(html: string): Node | null {                // most job sites describe the ad for search engines
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let d: unknown; try { d = JSON.parse(m[1].trim().replace(/[\u0000-\u001f]+/g, ' ')); } catch { continue; }
    const q: unknown[] = [d]; for (let i = 0; i < 400 && q.length; i++) { const x = q.shift(); if (Array.isArray(x)) q.push(...x); else if (x && typeof x === 'object') { const o = x as Node; if ([o['@type']].flat().includes('JobPosting') && o.description) return o; q.push(...Object.values(o).filter((v) => v && typeof v === 'object')); } }
  }
  return null;
}
function best(html: string) {                                // otherwise the part of the page that reads like an ad
  const body = (html.match(/<body[\s\S]*$/i) || [html])[0], blocks = [...body.matchAll(/<(main|article)\b[\s\S]*?<\/\1\s*>/gi)].map((m) => text(m[0])).sort((a, b) => b.length - a.length), t = blocks[0]?.length > 600 ? blocks[0] : text(body);
  const l = t.split('\n').filter((x) => !/cookie|consent|javascript|sign in|log in|anmelden|newsletter|privacy policy|datenschutz/i.test(x) || x.length > 200); return l.join('\n').replace(/\n{3,}/g, '\n\n');
}
const isAd = (t: string) => (t.match(/\b(experience|requirements?|responsibilit|qualifications?|skills?|tasks|your role|we offer|apply|job|aufgaben|profil|anforderungen|erfahrung|kenntnisse|bewerb|wir bieten|stelle)/gi) || []).length >= 4;

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return reply(405, { error: 'method' });
  let url = ''; try { url = String((await req.json()).url ?? '').trim(); if (url.length > 2000) throw 0; new URL(url); } catch { return reply(400, { error: 'bad_url' }); }
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'none', salt = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!.slice(-24) + new Date().toISOString().slice(0, 10);
  const who = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ip)))].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('');
  const { data: ok, error } = await db.rpc('claim_fetch', { who }); if (error) { console.error('counter', error.code); return reply(500, { error: 'server' }); } if (!ok) return reply(429, { error: 'busy' });
  try {
    const html = await open(url), job = posting(html), t = (job ? text(plain(str(job.description).includes('<') ? str(job.description) : String(job.description).replace(/\n/g, '<br>'))) : best(html)).slice(0, 15000);
    if (t.length < 200 || (!job && !isAd(t))) return reply(422, { error: 'empty' });
    const title = job ? str(job.title) : str((html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i) || [])[1]?.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' '));
    return reply(200, { text: t, title: title.slice(0, 200), company: job ? str(job.hiringOrganization).slice(0, 200) : '' });
  } catch (e) {
    const m = (e as Error).message, k = ['bad_url', 'gone', 'blocked', 'empty'].includes(m) ? m : 'blocked'; return reply(k === 'bad_url' ? 400 : 422, { error: k });
  }
});

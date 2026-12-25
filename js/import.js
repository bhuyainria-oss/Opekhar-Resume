// Reads an existing resume (PDF, Word or text) in the browser and sorts it into the form. Nothing is uploaded.
const Importer = (() => {
  const base = document.currentScript.src, R = Resume;

  // ---------- pictures of a resume: scans, photos, screenshots, or a PDF made only of pictures ----------
  // Tesseract's classic letter matcher, without its neural part. It runs here in the browser; the picture is not sent anywhere.
  let reader = null, tell = () => {};
  async function ocr() {
    if (reader) return reader; const at = f => new URL('../vendor/ocr/' + f, base).href;
    if (!window.Tesseract) await new Promise((ok, no) => { const e = document.createElement('script'); e.src = at('tesseract.min.js'); e.onload = ok; e.onerror = () => no(Error('ocr')); document.head.append(e); });
    return reader = await Tesseract.createWorker('eng+deu', 0, { workerPath: at('worker.min.js'), corePath: at('tesseract-core-simd.wasm.js'), langPath: at('').replace(/\/$/, ''), workerBlobURL: false, cacheMethod: 'none', gzip: true, legacyCore: true, legacyLang: true });
  }
  // Dark letters on white, whatever the design: the usual brightness around each spot counts as paper
  function flatten(c) {
    const g = c.getContext('2d', { willReadFrequently: true }), I = g.getImageData(0, 0, c.width, c.height), d = I.data, w = c.width, h = c.height, L = new Uint8Array(w * h), T = 24, tw = Math.ceil(w / T), th = Math.ceil(h / T), bg = new Float32Array(tw * th);
    for (let i = 0, j = 0; j < L.length; i += 4, j++) L[j] = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8;
    for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) { const H = new Uint16Array(32); for (let b = y * T; b < Math.min(h, y * T + T); b++) for (let a = x * T; a < Math.min(w, x * T + T); a++) H[L[b * w + a] >> 3]++; let m = 0; for (let k = 1; k < 32; k++) if (H[k] > H[m]) m = k; bg[y * tw + x] = m; }
    // A thick letter can fill a whole spot, so each spot follows the majority around it
    const near = new Float32Array(tw * th * 9);
    const major = new Float32Array(tw * th); for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) { const n = {}; let best = bg[y * tw + x], top = 0; for (let b = Math.max(0, y - 2); b <= Math.min(th - 1, y + 2); b++) for (let a = Math.max(0, x - 2); a <= Math.min(tw - 1, x + 2); a++) { const v = bg[b * tw + a], q = n[v >> 1] = (n[v >> 1] || 0) + 1; if (q > top) { top = q; best = v; } } major[y * tw + x] = best * 8 + 4; }
    for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) for (let k = 0; k < 9; k++) near[(y * tw + x) * 9 + k] = major[Math.min(th - 1, Math.max(0, y + (k / 3 | 0) - 1)) * tw + Math.min(tw - 1, Math.max(0, x + k % 3 - 1))];
    for (let y = 0, j = 0; y < h; y++) for (let x = 0; x < w; x++, j++) { let q = 255; const o = ((y / T | 0) * tw + (x / T | 0)) * 9; for (let k = 0; k < 9; k++) { const e = Math.abs(L[j] - near[o + k]); if (e < q) q = e; } const v = 255 - Math.min(255, Math.max(0, q - 12) * 1.5), i = j * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    g.putImageData(I, 0, 0); return c;
  }
  async function look(c, W) {                               // canvas > the same kind of pieces a PDF gives
    tell('Reading the picture. This takes a few seconds…'); const k = W / c.width, H = c.height * k, out = [], get = async q => (((await (await ocr()).recognize(q, {}, { text: false, blocks: true })).data.blocks || []).flatMap(b => b.paragraphs).flatMap(p => p.lines));
    // Read twice, once as it is and once with the design flattened to black on white, and keep the clearer reading of each line
    const one = await get(c), two = await get(flatten(c)), sure = l => { const w = l.words.filter(x => x.text.trim()), n = w.reduce((s, x) => s + x.text.length, 0) || 1; return w.reduce((s, x) => s + x.confidence * x.text.length, 0) / n + (/^[\w.+-]+@[\w-]+\.[a-z]{2,}\b/i.test(l.words.map(x => x.text).join(' ')) ? 15 : 0); };
    const same = (a, b) => { const y = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0), x = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0); return y > .55 * Math.min(a.y1 - a.y0, b.y1 - b.y0) && x > .7 * Math.min(a.x1 - a.x0, b.x1 - b.x0); }, lines = [];
    const merge = (base, alt, floor) => { const used = new Set(), r = base.map(l => { const m = alt.filter(q => same(q.bbox, l.bbox)); m.forEach(q => used.add(q)); return m.length === 1 && m[0].bbox.x1 - m[0].bbox.x0 > (l.bbox.x1 - l.bbox.x0) * .85 && sure(m[0]) > sure(l) + 1 ? m[0] : l; }); return [...r, ...alt.filter(q => !used.has(q) && sure(q) > floor)]; };
    // Very large names are easier to read at half size
    const top = document.createElement('canvas'); top.width = c.width / 2; top.height = Math.round(c.height * .15); const tg = top.getContext('2d', { willReadFrequently: true }); tg.imageSmoothingQuality = 'high'; tg.drawImage(c, 0, 0, c.width, top.height * 2, 0, 0, top.width, top.height);
    const big = b => ({ x0: b.x0 * 2, y0: b.y0 * 2, x1: b.x1 * 2, y1: b.y1 * 2 }), three = (await get(top)).map(l => ({ bbox: big(l.bbox), words: l.words.map(w => ({ text: w.text, confidence: w.confidence, bbox: big(w.bbox) })) })).filter(l => l.bbox.y1 - l.bbox.y0 > c.height * .014);
    lines.push(...merge(merge(two, one, 62), three, 70));
    for (const l of lines) {
      const ws = l.words.filter(w => w.text.trim() && !(w.confidence < 25 && w.text.length < 4) && w.bbox.y1 - w.bbox.y0 < c.height * .12); if (!ws.length) continue;
      const tall = ws.map(w => w.bbox.y1 - w.bbox.y0).sort((a, b) => a - b)[ws.length >> 1] || 20, h = Math.max(5, Math.min(40, tall * k * 1.05)), y = H - ws.reduce((s, w) => s + w.bbox.y1, 0) / ws.length * k;
      if (ws.length > 1 && /^[-–—.,*¢e0o°•»>'’‘·«+©®]$/.test(ws[0].text) && /^[\p{Lu}\d]/u.test(ws[1].text)) ws[0].text = '•';
      ws.forEach((w, n) => out.push({ s: w.text.replace(/(?<=[\p{L}\d])[—–](?=[\p{L}])/gu, '-').replace(/^([ABC])[lI|]$/, '$11').replace(/\bIookup\b/, 'lookup'), x: w.bbox.x0 * k, y, w: (w.bbox.x1 - w.bbox.x0) * k, h: ws[0].text === '•' && !n ? h * .8 : h }));
    }
    return out;
  }
  async function pictures(files) {
    found = []; const pages = []; for (const f of files.slice(0, 5)) {
      const m = await createImageBitmap(f, { imageOrientation: 'from-image' }).catch(() => { throw Error('type'); }), z = Math.min(3, Math.max(1700 / m.width, 2400 / m.height, .2), 4200 / Math.max(m.width, m.height)), c = document.createElement('canvas'); c.width = m.width * z; c.height = m.height * z;
      const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, c.width, c.height); pages.push({ W: 595, items: () => look(c, 595) });
    }
    return mend(await layout(pages));
  }
  // Small slips that pictures bring: a dash read as another mark, or lone specks
  let vocab = null;
  const HEADWORD = 'experience employment education languages skills certificates projects references interests volunteering profile summary contact'.split(' ');
  function fixWord(w, _i, _s, alone) {                                     // "experlence" > "experience": one or two wrong letters against the words of the trade
    if (w.length < 5) return w; if (!vocab) { vocab = new Map(); const add = t => (t.toLowerCase().match(/[a-z]{5,}/g) || []).forEach(x => { if (!vocab.has(x.length)) vocab.set(x.length, new Set()); vocab.get(x.length).add(x); }); Roles.LIST.forEach(r => add([r.full, r.skills, r.name, ...r.points].join(' '))); [...Improve.V.keys()].forEach(add); add('experience education languages certificates projects references interests volunteering profile summary contact native fluent present english german french spanish responsible management company university school college training including between which their about other through where every after before during customer service january february march april august september october november december'); }
    const l = w.toLowerCase(), near = (a, b, max) => { let p = Array.from({ length: b.length + 1 }, (x, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let k = 1; k <= b.length; k++) q[k] = Math.min(p[k] + 1, q[k - 1] + 1, p[k - 1] + (a[i - 1] === b[k - 1] ? 0 : 1)); if (Math.min(...q) > max) return 9; p = q; } return p[b.length]; };
    // Only words with letter groups that normal English doesn't have; a real word must never be "corrected" into another
    if (!vocab.tri) { vocab.tri = new Set(); for (const s of [...vocab.values()]) if (s instanceof Set) for (const x of s) for (let i = 0; i < x.length - 2; i++) vocab.tri.add(x.slice(i, i + 3)); }
    let odd = 0; for (let i = 0; i < l.length - 2; i++) if (!vocab.tri.has(l.slice(i, i + 3))) odd++;
    if (vocab.get(l.length)?.has(l) || odd < (alone ? 1 : 2)) return w; const max = l.length > 7 ? 2 : 1; let best = '', d = max + 1, tie = false; for (let n = l.length - max; n <= l.length + max; n++) for (const x of vocab.get(n) || []) { const e = near(l, x, max); if (e < d) { d = e; best = x; tie = false; } else if (e === d && x !== best) tie = true; }
    return best && !tie ? (/^[A-Z]/.test(w) ? best[0].toUpperCase() + best.slice(1) : best) : w;
  }
  const mail = x => /@/.test(x) ? x.replace(/([\w.+-]+)\s?@\s?([\w-]+)\s?[.,]\s?(c[o0]m|de|net|[o0]rg|eu|at|ch)\b/gi, (m, a, b, c) => `${a}@${b.replace(/0/g, 'o').replace(/(?<=[a-z])1(?=[a-z])/g, 'l')}.${c.replace(/0/g, 'o')}`) : x;
  // A line that is only one or two words is often a heading: "Expenence" can be nothing else
  const heading = x => /^\p{L}{6,}(?: \p{L}+)?$/u.test(x) ? x.replace(/\p{L}{6,}/gu, w => { const l = w.toLowerCase(); if (HEADWORD.includes(l)) return w; const hit = HEADWORD.find(h => { if (Math.abs(h.length - l.length) > 1 || h.length < 7 || h === l + 's') return false; let a = 0; while (a < l.length && l[a] === h[a]) a++; let b = 0; while (b < Math.min(l.length, h.length) - a && l.at(-1 - b) === h.at(-1 - b)) b++; return a >= 3 && Math.max(l.length, h.length) - a - b <= 2; }); return hit ? (w === w.toUpperCase() ? hit.toUpperCase() : hit[0].toUpperCase() + hit.slice(1)) : w; }) : x;
  // "BZ" and "Cl" are language levels, ".corn" is ".com", a long dash between digits belongs to a phone number
  const slips = x => x.replace(/(@[\w.-]+\.)c(?:orn|0m|om\.)\b/gi, '$1com').replace(/(?<=\d)\s?[—–]\s?(?=\d{3,4}(?!\d))(?<!(?:19|20)\d\d\s?[—–]\s?)/g, '-').replace(/(?<=\p{L}{4,}[ :(\t–-]{1,4}|^)([ABC])[Zz](?=\)|$|[ ,\t])/gu, '$12').replace(/(?<=\p{L}{4,}[ :(\t–-]{1,4}|^)([ABC])[l|I](?=\)|$|[ ,\t])/gu, '$11');
  const mend = l => l.map(mail).map(slips).map(heading).map(x => x.replace(/((?:19|20)\d\d)\s+[-–—_~.]?\s*pre\p{L}{2,5}$/iu, '$1 – Present').replace(/(?<= \| .*) [Il1] (?=\p{Lu})/gu, ' | ')).map(x => x.split(' ').length < 4 && !/[@\d]/.test(x) ? x.replace(/^\p{L}{5,}$/u, fixWord) : x.replace(/(?<![\p{L}@./-])\p{Ll}{5,}(?![\p{L}@/]|\.\p{L})/gu, fixWord)).map(x => x.replace(/^[.,·'’*]\s+(?=\p{Lu})/u, '• ').replace(/((?:19|20)\d\d)\s*[_.,~=»«>*'’:;—–-]{1,2}\s*(?=(?:\p{L}{3,9}\.?\s|\d{1,2}[./])?(?:19|20)\d\d|present|now|today|current|heute)/giu, '$1 – ').replace(/(^|\s)[|_~=«»<>{}\[\]\\^]+(?=\s|$)/g, m => /\|/.test(m) ? m : ' ').trim()).filter(x => (x.match(/[\p{L}\d]/gu) || []).length > 1 || /^[•\t ]*$/.test(x) === false && /\p{L}{2}/u.test(x));
  // A portrait inside the file: roughly head-and-shoulders format and not a full-page picture
  const portrait = (w, h) => w >= 90 && h >= 90 && w / h > .6 && w / h < 1.15;
  async function face(src, w, h) { const c = document.createElement('canvas'); c.width = c.height = 480; const g = c.getContext('2d'), s = Math.min(w, h); g.fillStyle = '#fff'; g.fillRect(0, 0, 480, 480); g.drawImage(src, (w - s) / 2, (h - s) / 3, s, s, 0, 0, 480, 480); const d = g.getImageData(0, 0, 480, 480).data, seen = new Set(); for (let i = 0; i < d.length; i += 400) seen.add(d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4); return seen.size > 60 ? c.toDataURL('image/jpeg', .88) : ''; }   // logos and icons have few colours
  async function pdfPhoto(lib, page) {
    const ops = await page.getOperatorList(); let best = null;
    for (let i = 0; i < ops.fnArray.length; i++) if (ops.fnArray[i] === lib.OPS.paintImageXObject) { const n = ops.argsArray[i][0], o = await new Promise(ok => { const t = setTimeout(() => ok(null), 1500); (n.startsWith('g_') ? page.commonObjs : page.objs).get(n, x => { clearTimeout(t); ok(x); }); }); if (o && portrait(o.width, o.height) && (!best || o.width > best.width)) best = o; }
    if (!best) return ''; let src = best.bitmap; if (!src && best.data) { const c = document.createElement('canvas'); c.width = best.width; c.height = best.height; const n = best.width * best.height, a = new Uint8ClampedArray(n * 4), q = best.data.length / n; if (q < 3) return ''; for (let i = 0; i < n; i++) { a[i * 4] = best.data[i * q]; a[i * 4 + 1] = best.data[i * q + 1]; a[i * 4 + 2] = best.data[i * q + 2]; a[i * 4 + 3] = 255; } c.getContext('2d').putImageData(new ImageData(a, best.width, best.height), 0, 0); src = c; }
    return src ? face(src, best.width, best.height) : '';
  }
  let photo = '';

  // A PDF made on this site carries its own text as data
  async function mine(file) {
    try { const t = new TextDecoder('latin1').decode(await file.arrayBuffer()), m = t.match(/\n%OPEKHAR1 ([A-Za-z0-9+/=]+)\n/); if (!m) return null; const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1]), c => c.charCodeAt(0)))); if (!d?.p || !Array.isArray(d.sections)) return null; return { ...R.clean({ ...R.blank(), ...d }), id: R.uid() }; } catch { return null; }
  }
  // "M a r t a  S a n t o s", as design tools write wide headings: the letters belong together, a capital starts the next word
  const spaced = t => { const x = t.trim().split(/ +/); if (x.length < 4 || x.filter(y => y.length === 1).length < x.length * .8) return t; if (/ {2,}/.test(t.trim())) return t.trim().split(/ {2,}/).map(y => y.replace(/ /g, '')).join(' '); const j = x.join(''); return j === j.toUpperCase() ? j : j.replace(/(?<=\p{Ll})(?=\p{Lu})/gu, ' '); };
  // Some programs write each letter or syllable on its own: pieces that touch are one piece
  function glue(list) {
    // Shadows and imitated bold print the same words twice on one spot
    const at = {}; list = list.filter(i => { const s = i.str?.trim(); if (!s) return true; const l = at[s] ||= []; if (l.some(k => Math.abs(k.transform[4] - i.transform[4]) < 1.5 && Math.abs(k.transform[5] - i.transform[5]) < 1.5)) return false; l.push(i); return true; });
    // "S K I L L S": letters set apart on purpose stay single, the row reader knows them
    const apart = {}, row = i => Math.round(i.transform[5]); let before = null; for (const i of list) { if (!i.str?.trim()) continue; const h = Math.hypot(i.transform[2], i.transform[3]) || 10; if (before && before.str.trim().length === 1 && i.str.trim().length === 1 && row(before) === row(i) && i.transform[4] - before.transform[4] - before.width > h * .08) apart[row(i)] = (apart[row(i)] || 0) + 1; before = i; }
    { const next = []; for (let a = 0; a < list.length;) {
      const i = list[a], H = k => Math.hypot(k.transform[2], k.transform[3]) || 10, h = i.str ? H(i) : 0; if (!i.str?.trim() || !(apart[row(i)] > 2) || i.str.trim().length > 4) { next.push(i); a++; continue; }
      const run = [i]; let b = a + 1; for (; b < list.length; b++) { const k = list[b]; if (!k.str?.trim()) { if (!k.str || Math.abs(k.transform[5] - i.transform[5]) < .5) continue; break; } const g = k.transform[4] - run.at(-1).transform[4] - run.at(-1).width; if (Math.abs(k.transform[5] - i.transform[5]) > .5 || Math.abs(H(k) - h) > .3 || g > h * 1.3 || g < -.3 * h || k.str.trim().length > 4) break; run.push(k); }
      if (run.length < 4 || run.filter(k => k.str.trim().length === 1).length < run.length * .6) { next.push(...list.slice(a, b)); a = b; continue; }
      const gaps = run.slice(1).map((k, n) => k.transform[4] - run[n].transform[4] - run[n].width), mid = [...gaps].sort((x, y) => x - y)[gaps.length >> 1], word = run.map((k, n) => (n && gaps[n - 1] > Math.max(mid * 1.6, h * .2) ? ' ' : '') + k.str.trim()).join('');
      next.push({ ...i, str: word, width: run.at(-1).transform[4] + run.at(-1).width - i.transform[4], joined: true }); a = b;
    } list = next; }
    const out = []; for (const i of list) { if (!i.str) continue; if (i.joined) { out.push({ ...i, k: Math.hypot(i.transform[2], i.transform[3]) || 10, n: 99 }, { ...i, str: ' ', k: 0, n: 0 }); continue; } const l = out.at(-1), h = i.height || Math.hypot(i.transform[2], i.transform[3]) || 10; if (apart[row(i)] > 2 && i.str.trim().length < 5) { out.push({ ...i, k: h, n: 99 }); continue; }
      if (l && l.str.trim() && Math.abs(l.transform[5] - i.transform[5]) < .5 && Math.abs(l.k - h) < .3) { const g = i.transform[4] - l.transform[4] - l.width, blank = !i.str.trim(); if (g > -.25 * h && g < .1 * h && (!blank || i.width < h * .5)) { l.str += blank ? ' ' : i.str; l.width = i.transform[4] + i.width - l.transform[4]; const n = i.str.trim().length; if (n > l.n) { l.n = n; l.fontName = i.fontName; } continue; } }
      out.push({ ...i, k: h, n: i.str.trim().length }); }
    return out;
  }
  // Browsers print some letters as mere shapes and add what they mean ("ActualText"). Our copy of PDF.js passes that on, so no letter gets lost.
  async function words(page) {
    const q = (await page.getTextContent({ includeMarkedContent: true })).items; if (!q.some(i => typeof i.actual === 'string')) return (await page.getTextContent()).items;
    const say = t => t.startsWith('\xfe\xff') ? t.slice(2).replace(/([\s\S])([\s\S])/g, (m, a, b) => String.fromCharCode(a.charCodeAt(0) << 8 | b.charCodeAt(0))) : t, out = [], stack = [];
    for (const i of q) { if (i.type?.startsWith('begin')) { stack.push(typeof i.actual === 'string' ? { t: say(i.actual) } : null); continue; } if (i.type === 'endMarkedContent') { stack.pop(); continue; }
      const a = stack.findLast(Boolean); if (!a) { out.push(i); continue; } a.n = (a.n || 0) + (i.str || '').trim().length; if (a.first && a.n > 1) a.first.str = a.t; if (a.t.length > 3 && a.n < 2) { if (i.str?.trim()) { a.first = { ...i, str: '' }; out.push(a.first); } continue; } if (a.first) { a.first.width = Math.max(a.first.width, i.transform[4] + i.width - a.first.transform[4]); continue; } if (!i.str) continue; if (!i.str.trim()) { out.push(i); continue; } a.first = { ...i, str: a.t }; out.push(a.first); }
    return out;
  }
  async function pdf(file) {
    const lib = await import(new URL('../vendor/pdfjs/pdf.min.mjs', base).href);
    lib.GlobalWorkerOptions.workerSrc = new URL('../vendor/pdfjs/pdf.worker.min.mjs', base).href;
    const bytes = await file.arrayBuffer(), task = lib.getDocument({ data: bytes.slice(0), isEvalSupported: false }), doc = await task.promise, pages = []; found = [];
    for (let n = 1; n <= Math.min(doc.numPages, 8); n++) {
      const page = await doc.getPage(n), W = page.view[2];
      if (n === 1) { found = (await page.getAnnotations().catch(() => [])).map(a => a.url || '').filter(u => /^https?:/.test(u)); }
      pages.push({ W, items: async () => {
      const items = glue((await words(page)).filter(i => !i.transform || Math.abs(i.transform[1]) < Math.abs(i.transform[0]) + .01)).filter(i => i.str?.trim())
        .map(i => ({ s: spaced(i.str), x: i.transform[4], y: i.transform[5], w: i.width, h: Math.hypot(i.transform[2], i.transform[3]) || 10, f: i.fontName }));
      if (items.map(i => i.s).join('').replace(/[^\p{L}\d]/gu, '').length > (n > 1 ? 5 : 60)) { if (n === 1) photo = await pdfPhoto(lib, page).catch(() => ''); return items; }
      if (n > 4) return items; const v = page.getViewport({ scale: 2600 / page.view[3] }), c = document.createElement('canvas'); c.width = v.width; c.height = v.height; await page.render({ canvasContext: c.getContext('2d', { willReadFrequently: true }), viewport: v }).promise; return look(c, W);
      } });
    }
    const l = await layout(pages); await task.destroy(); return reader ? mend(l) : l;
  }
  // A date that broke over two lines in a narrow column, and a long name in two lines
  function rejoin(items, first) {
    const end = /(?:19|20)\d\d\s*[-–—]\s*(?:\p{L}{3,9}\.?|\d{1,2}[./])?\s*$/u, tail = /^(?:(?:\p{L}{3,9}\.?|\d{1,2}[./])\s*)?(?:(?:19|20)\d\d|present|now|today|current|heute)$/iu, gone = new Set();
    for (const i of items) if (end.test(i.s)) { const j = items.find(k => k !== i && !gone.has(k) && tail.test(k.s.trim()) && Math.abs(k.x - i.x) < 4 && i.y - k.y > 0 && i.y - k.y < i.h * 2.2); if (j) { i.s = i.s.trimEnd() + ' ' + j.s.trim(); gone.add(j); } }
    for (const i of items) if (!gone.has(i) && /^[\w.+-]{2,}@?$/.test(i.s.trim())) { const j = items.find(k => k !== i && !gone.has(k) && /^@?[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}$/i.test(k.s.trim()) && /@/.test(i.s + k.s) && !(/@/.test(i.s) && /@/.test(k.s)) && (Math.abs(k.x - i.x) < 4 && i.y - k.y > 0 && i.y - k.y < i.h * 2 || Math.abs(k.y - i.y) < 2 && Math.abs(k.x - i.x - i.w) < 2)); if (j) { i.s = i.s.trim() + j.s.trim(); gone.add(j); } }
    for (const i of items) if (!gone.has(i) && /^[\w.+-]+@[\w-]+(?:\.[\w-]*)*$/.test(i.s.trim())) { const t = i.s.trim(), j = items.find(k => k !== i && !gone.has(k) && Math.abs(k.x - i.x) < 4 && i.y - k.y > 0 && i.y - k.y < i.h * 2 && Math.abs(k.h - i.h) < 1 && /^\.?[a-z\d-]{1,14}(?:\.[a-z]{2,4}){0,2}$/i.test(k.s.trim()) && !isHead(k.s)); if (j && (!/\.[a-z]{2,}$/i.test(t) || /^\./.test(j.s.trim()) || /\.$/.test(t) || /\.co$/i.test(t) && /^\.?[a-z]{2}$/i.test(j.s.trim())) && (/\./.test(t.split('@')[1]) || /\./.test(j.s))) { i.s = t + j.s.trim(); gone.add(j); } }
    if (first) { const mid = items.map(i => i.h).sort((a, b) => a - b)[items.length >> 1], big = items.filter(i => i.h > mid * 1.55 && !isHead(i.s)).sort((a, b) => b.y - a.y || a.x - b.x), top = big[0]; if (top) for (const k of big.slice(1)) if (Math.abs(k.h - top.h) < 1 && top.y - k.y > top.h * .6 && top.y - k.y < top.h * 3.4 && !/\d/.test(k.s) && (top.s + ' ' + k.s).split(/\s+/).length < 7) { const row = big.filter(z => Math.abs(z.y - top.y) < 2).sort((a, b) => b.x - a.x)[0]; row.s = row.s.trimEnd() + ' ' + k.s.trim(); gone.add(k); } }
    return items.filter(i => !gone.has(i));
  }
  // What the eye sees and plain text loses: letter size, font, indent and the space above each line. Every line carries a private mark until shape() has used it.
  let look0 = []; const TAG = /[\u{100000}-\u{10fffd}]/gu, bare = t => t.replace(TAG, '');
  function tag(r, W, page) { const by = {}; for (const i of r) { const k = i.f + '|' + Math.round(i.h * 2) / 2; by[k] = (by[k] || 0) + i.s.trim().length; } const st = Object.keys(by).sort((a, b) => by[b] - by[a])[0], last = r.at(-1); look0.push({ x: r[0].x, y: r[0].y, h: Math.max(...r.map(i => i.h)), st, st1: r[0].f + '|' + Math.round(r[0].h * 2) / 2, end: last.x + last.w, W, page, parts: r }); return String.fromCodePoint(0x100000 + (look0.length - 1) % 0xfffd); }
  async function layout(pages) {
    const out = [], sides = []; look0 = [];
    for (let n = 1; n <= pages.length; n++) {
      const W = pages[n - 1].W; let items = rejoin(await pages[n - 1].items(), n === 1); if (!items.length) continue;
      // An application file often goes on with the letter and certificates. The resume ends there.
      if (n > 1 && items.some(i => /^(dear\b|sehr geehrte|to whom it may|bescheinigung|zeugnis|transcript of records|certificate of)/i.test(i.s.trim())) && !items.some(i => isHead(i.s))) break;
      const rows = list => {
        const l = []; list.sort((a, b) => b.y - a.y || a.x - b.x);
        for (const i of list) { const r = l.at(-1); if (r && Math.abs(r.y - i.y) < i.h * .45) r.i.push(i); else l.push({ y: i.y, i: [i] }); }
        return l.map(r => {
          r.i.sort((a, b) => a.x - b.x); const gaps = r.i.slice(1).map((i, n) => i.x - (r.i[n].x + r.i[n].w));
          // Design tools draw "S K I L L S" letter by letter. The usual gap is then between letters, a clearly wider one between words.
          const single = r.i.length > 3 && r.i.filter(i => i.s.trim().length === 1).length > r.i.length * .8, mid = [...gaps].sort((a, b) => a - b)[gaps.length >> 1];
          return tag(r.i, W, n) + r.i.map((i, n) => { if (!n) return i.s; const g = gaps[n - 1], wide = g > i.h * 3; if (!single && i.h > r.i[n - 1].h * 1.3 && g > 3 && isHead(i.s) && !isHead(r.i[n - 1].s)) return '\n' + tag([i], W, n) + i.s; return (single ? (wide ? '\t' : g > Math.max(mid * 1.6, i.h * .2) ? ' ' : '') : g > i.h * 1.6 ? '\t' : g > i.h * .12 ? ' ' : '') + i.s; }).join('');
        });
      };
      // Two columns: look for an upright gap that almost no text crosses, with plenty of lines on both sides.
      // A header above both columns may cross the gap, so only the part from the first heading on counts
      const apart = (L, Q) => { const a = rows([...L]).map(bare), b = rows([...Q]).map(bare), avg = l => l.reduce((s, x) => s + x.length, 0) / l.length; if (a.length < 12 || b.length < 12 || avg(a) < 15 || avg(b) < 25 || a.filter(x => /(?:19|20)\d\d/.test(x)).length > a.length * .3) return false; const ys = [...new Set(L.map(i => Math.round(i.y)))], yq = [...new Set(Q.map(i => Math.round(i.y)))]; return yq.filter(y => ys.some(z => Math.abs(z - y) < 2)).length < yq.length * .6; };
      const top1 = n === 1 ? Math.max(...items.filter(i => isHead(i.s)).map(i => i.y), -1) : 1e9, all = items; let cut = 0, best = 3, wide = 0;
      const tops0 = [...new Set(items.filter(i => isHead(i.s)).map(i => Math.round(i.y)))].sort((a, b) => b - a).slice(1, 5); let from = 0;
      for (const part of [top1 > 0 && top1 < 1e9 ? all.filter(i => i.y <= top1 + 4) : [], all, ...tops0.map(y => Object.assign(all.filter(i => i.y <= y + 6), { from: y }))]) { if (cut && (!best || part.from) || !part.length) continue; for (let x = W * .24; x < W * .74; x += W * .01) {
        const cross = part.filter(i => i.x < x - 1 && i.x + i.w > x + 1).length, L = part.filter(i => i.x + i.w <= x + 1), Rt = part.filter(i => i.x >= x - 1);
        const left = new Set(Rt.map(i => Math.round(i.x))).size, starts = Rt.filter(i => Math.abs(i.x - Math.min(...Rt.map(k => k.x))) < 18).length, heads2 = !cut && cross < 2 && rows([...L]).filter(isHead).length > 1 && rows([...Rt]).filter(isHead).length > 1;
        const few = Math.min(rows([...L]).length, starts); if (cross > best || cross > 2 || !(few >= 6 || few >= 3 && !cross || few >= 4 && heads2) || !left) continue; const gap = Math.min(...Rt.map(i => i.x)) - Math.max(...L.map(i => i.x + i.w)); if ((cross < best || gap > wide + 6) && (rows([...L]).some(isHead) && rows([...Rt]).some(isHead) || !cross && gap > 8 && apart(L, Rt))) { best = cross; cut = x; wide = gap; from = part.from || 0; }   // real columns each have a heading
      } }
      if (cut && from) { const band = items.filter(i => i.y > from + 6); out.push(...rows([...band])); items = items.filter(i => !band.includes(i)); }
      // A header across the full width above two columns: read it as one piece first
      else if (cut && n === 1) {
        const tops = [...new Set(items.map(i => Math.round(i.y)))].sort((a, b) => b - a), head = tops.find(y => { const r = items.filter(i => Math.round(i.y) === y); return isHead(rows([...r]).join(' ')) || r.some(i => isHead(i.s)); }), band = items.filter(i => i.y > (head ?? 1e9) + 4);
        const across = band.some(a => a.x < cut && band.some(b => b.x >= cut && Math.abs(b.y - a.y) < a.h * .45 && b.x - a.x - a.w > 0 && b.x - a.x - a.w < a.h * 7)) || band.some(i => i.x < cut - 20 && i.x + i.w > cut + 20);
        const yl = Math.max(...items.filter(i => i.x < cut && isHead(i.s)).map(i => i.y), -1), yr = Math.max(...items.filter(i => i.x >= cut && isHead(i.s)).map(i => i.y), -1), level = yl > 0 && yr > 0 && Math.abs(yl - yr) < 12;      // both columns start on the same line, so what stands above belongs to neither
        if ((across || level) && band.length < items.length * .4) { out.push(...rows([...band])); items = items.filter(i => !band.includes(i)); }
      }
      if (cut) { const L = items.filter(i => i.x < cut), Q = items.filter(i => i.x >= cut), big = l => Math.max(...l.map(i => i.h)); const [a, b] = big(L) >= big(Q) ? [L, Q] : [Q, L]; const ra = rows(a), rb = rows(b), h = rb.findIndex(isHead), own = n === 1 && !out.length && h > 0 && h < 8 && rb.slice(0, h).some(x => MAIL.test(x) || TEL.test(x)) ? rb.splice(0, h) : []; const k = own.length && ra[1] && ra[1].length < 60 && !isHead(ra[1]) && !/[.!?]$/.test(ra[1]) ? 2 : 1; out.push(...ra.slice(0, k), ...own, ...ra.slice(k)); sides.push(...rb); }
      else out.push(...rows(items));
    }
    return shape([...out, ...sides].flatMap(x => x.split('\n')));
  }

  // Dates as programs write them: "2021-03-01", "2016 / 09", "01.03.2021" become "03/2021"
  const NOW = /(?<=(?:19|20)\d\d\s*[-–—]\s*)(?:pr[ée]sent|nu|nå|nå?v[æa]rande|present day|aujourd['’]hui|en cours|actuel(?:lement)?|actualidad|actual(?:mente)?|presente|attuale|oggi|heden|laufend|bis heute|till date|till now|onwards)(?=\s*(?:$|[|\t)]))/giu;
  const MO = '(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)\\p{L}{0,6}\\.?', short = new RegExp(`(${MO}) ?['’]?(\\d\\d)(\\s*(?:[-–—]|to)\\s*)(?:(${MO}) ?['’]?(\\d\\d)|(present|now|today|current))(?!\\d)`, 'giu'), full = y => (+y > 50 ? '19' : '20') + y;
  const dates = t => /\d{4}/.test(t = t.replace(/((?:19|20)\d\d-\d\d-\d\d)\s*-\s*(?=(?:19|20)\d\d-\d\d-\d\d)/g, '$1 – ').replace(/(\d{4}(?:-\d\d){0,2}) ?-{2,3} ?(?=\d|\p{L})/gu, '$1 – ').replace(short, (m, a, y, s, b, z, n) => `${a} ${full(y)}${s}${n || b + ' ' + full(z)}`)) ? t.replace(/(?<![\d./-])((?:19|20)\d\d)(?:-|\s?\/\s?|\.)(0[1-9]|1[0-2])(?:(?:-|\/|\.)(?:0[1-9]|[12]\d|3[01]))?(?:T[\d:.]+Z?)?(?![\d/])/g, (m, y, k, i, s) => /^\d{4}-\d\d$/.test(m) && +k === +y.slice(2) + 1 ? m : `${k}/${y}`)
    .replace(/(?<![\d./-])(0?[1-9]|[12]\d|3[01])[./](0?[1-9]|[12]\d|3[01])[./]((?:19|20)\d\d)(?!\d)/g, (m, a, k, y) => `${(+k > 12 ? a : k).padStart(2, '0')}/${y}`)
    .replace(/(?<!\d)(?:0?[1-9]|[12]\d|3[01])(?:st|nd|rd|th|\.)? (?=\p{L}{3,9}\.?,? (?:19|20)\d\d)/gu, '').replace(/(?<=\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\p{L}*\.? )(?:0?[1-9]|[12]\d|3[01])(?:st|nd|rd|th)?, ?(?=(?:19|20)\d\d)/giu, '')
    .replace(/\b(?:started|joined|start date|begin|since|seit)\s*:?\s+(?=(?:\p{L}{3,9}\.? |\d{1,2}[./])?(?:19|20)\d\d\s*(?:$|[|\t)]))/giu, '')
    .replace(/((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\p{L}{0,6}\.? (?:19|20)\d\d) (?=(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\p{L}{0,6}\.? (?:19|20)\d\d|present|current|now)\s*(?:$|[|\t)]))/giu, '$1 – ')
    .replace(/(?<=(?:19|20)\d\d\s*)(?:->|→|➔|➜|~)(?=\s*(?:\p{L}|\d))/gu, '–').replace(/(?<=(?:19|20)\d\d\s+)(?:till|through|thru|à|tot|hasta|até|au|al|fino a|til)(?=\s+(?:\p{L}|\d))/giu, '–').replace(NOW, 'Present') : t;
  const glyphs = t => t.replace(/(?<!\d)[\uE000-\uF8FF](\d{2,4})[\uE000-\uF8FF] ?(?=\d{3})/g, '($1) ').replace(/^(?:[\s\u0000-\u0008\uE000-\uF8FF\uFFFD]*)[\u0000\uFFFD](?:[\s\u0000]*)(?=\S)/u, '• ').replace(/((?:19|20)\d\d|\p{L}{3}\.?) ?[\uE000-\uF8FF] ?(?=(?:\p{L}{3,9}\.? |\d{1,2}[./])?(?:19|20)\d\d|present|now|today|current|heute|en cours|aujourd|nu\b|heden|actual|oggi)/giu, '$1 – ').replace(/(\d)[\uE000-\uF8FF](?=\d)/g, '$1-');
  // Small labels some designs repeat inside every job
  const LABELS = /^(?:highlights|key highlights|achievements|key achievements|accomplishments|key accomplishments|responsibilities|key responsibilities|main responsibilities|duties|main duties|tasks|main tasks|my tasks|aufgaben|erfolge|description|summary|details|role|overview|what i did)$/;
  let styled = new Set(), sure = false, flat = new Set(), strong = new Set(); const START = '\u2063';
  function shape(lines) {
    styled = new Set(); flat = new Set(); strong = new Set(); sure = false; let L = lines.map(t => ({ t: glyphs(dates(glyphs(bare(t)))), i: look0[(t.match(TAG) || ['\u{100000}'])[0].codePointAt(0) - 0x100000] })).filter(l => l.t.trim()); if (window.SHAPE) window.SHAPE(L);
    { const heads = L.filter(l => isHead(l.t)).length; for (const [n, l] of L.entries()) {
      l.t = l.t.replace(/[█▇▉▊]+/g, '').replace(/ ?\(\s*\)/g, '').replace(/^\s*@\s?(?=\p{Lu})/u, '');
      if (/^(?:\S{1,3} ){2,}\S{1,4}$/.test(l.t.trim()) || /^\p{Lu} \p{Lu}+$/u.test(l.t.trim())) { const j = l.t.replace(/\s/g, ''); if (isHead(j) || isHead(unglue(j))) l.t = unglue(j); }
      l.t = l.t.replace(new RegExp(`(${D}\\s*[-–—]\\s*(?:${D}|present|now))\\s*\\((?:${D})\\)`, 'iu'), '$1').replace(/^\s*[a-z]{3,}(?:_[a-z]+)+\s+(?=\S)/, '• ').replace(/(^|[\s|])(?:phone|call|local_phone|smartphone)(?=\+?\d[\d ()-]{6,})/, '$1').replace(/^\s*(?:à|chez|at|@) (?=\p{Lu})/u, '');
      l.t = l.t.replace(/\(\s+/g, '(').replace(/\s+\)/g, ')');
      if (new RegExp(`(?:^|[\\s(|,])${D}\\s*[-–—]\\s*\\)?\\s*$`, 'iu').test(l.t) && !/^\s*\(?(?:\p{L}{3,9}\.? |\d{1,2}[./])?(?:19|20)\d\d/u.test(L[n + 1]?.t || '')) l.t = l.t.replace(/\s*[-–—]\s*(\)?)\s*$/, ' – Present$1');
    } }
    const out = () => { for (const l of L) if (flat.has(l.t.trim()) && l.head) flat.delete(l.t.trim()); return L.map(l => l.t); }; if (L.length < 5 || !L.some(l => l.i?.st && !l.i.st.startsWith('undefined'))) return out();
    const key = l => l.i.st, size = l => +l.i.st.split('|')[1], caps = t => t === t.toUpperCase() && /\p{L}{2}/u.test(t);
    // 0. Page footers, and the name: the largest letters at the top of the first page
    { const edge = {}, bare0 = t => t.replace(/\d+/g, '#').trim(); for (const l of L) (edge[bare0(l.t)] ||= new Set()).add(l.i.page); const ys = {}; for (const l of L) { const q = ys[l.i.page] ||= [1e9, -1e9]; q[0] = Math.min(q[0], l.i.y); q[1] = Math.max(q[1], l.i.y); }
      const low = l => l.i.y < ys[l.i.page][0] + 2 || l.i.page > 1 && l.i.y > ys[l.i.page][1] - 2, foot = l => /(?:[-–—·•|]|page|seite|r[ée]sum[ée]|curriculum vitae|\bcv)\s*\d{1,2}(?:\s*(?:\/|of|von)\s*\d{1,2})?\s*$/iu.test(l.t) && l.t.length < 110 && !RANGE.test(l.t);
      L = L.filter(l => !(low(l) && (foot(l) || edge[bare0(l.t)].size > 1 && !isHead(l.t) && !RANGE.test(l.t) && /\p{L}{3}/u.test(l.t))) && !/^(?:powered by|generated (?:by|with|using)|created (?:with|using|in)|made with|built with|theme by|last updated|theme for|this (?:resume|cv|page) (?:was|is) (?:built|made|created|generated|rendered)|copyright|original design by)\b.{2,}$/i.test(l.t.trim()) && !/^.{0,40}(?:©|copyright ?\d{4}|all rights reserved)/i.test(l.t) && !/^(?:print this page|print|download (?:my )?(?:cv|resume|pdf)|hire me|back to top|menu|home|view (?:more|project)|get in touch!?|more about me|let me introduce myself\.?|more of my credentials\.?|scroll down)$/i.test(l.t.trim())); }
    { const first = L.findIndex(l => isHead(l.t)), up = L.slice(0, Math.max(3, Math.min(first < 0 ? 8 : first, 14))).filter(l => l.i.page === 1), all1 = L.map(l => l.i.h).sort((a, b) => a - b), mid = all1[all1.length >> 1];
      const parts = up.flatMap(l => l.i.parts.map(i => ({ i, l }))).filter(q => /\p{L}{2}/u.test(q.i.s) && q.i.h > mid * 1.25), top = Math.max(0, ...parts.map(q => q.i.h)), big = parts.filter(q => q.i.h > top - .6), l = big[0]?.l;
      if (l && big.every(q => q.l === l)) { const name0 = big.map(q => q.i.s.trim()).join(' ').replace(/\s+/g, ' ').trim(), name = name0.replace(/\s*[|–—:-]?\s+(?:resume|résumé|cv|curriculum vitae|lebenslauf)$/i, ''), n = L.indexOf(l); if (name !== name0 && l.t.includes(name0)) l.t = l.t.replace(name0, name); if (/^\p{L}[\p{L}\p{M}'’. -]{3,40}$/u.test(name) && / /.test(name) && !isHead(name) && !isRole(name) && !isFirm(name)) { if (l.t.trim() === name) { if (n) L.unshift(...L.splice(n, 1)); } else if (l.t.includes('\t') && l.t.split('\t').some(x => x.trim() === name)) { l.t = l.t.split('\t').filter(x => x.trim() !== name).join('\t'); L.unshift({ t: name, i: { ...l.i } }); } } } }
    // "SUMMARY  Administrator for ...": every heading on the same line as its content
    { const w = l => l.i.parts[0].s.trim(), q = L.filter(l => l.i.parts.length > 1 && l.i.st1 !== l.i.st && isHead(w(l)) && !isHead(l.t) && l.t.trim().startsWith(w(l))), by = {}; for (const l of q) (by[l.i.st1] ||= new Set()).add(plain(w(l))); const best = Object.entries(by).find(([, v]) => v.size > 2)?.[0];
      const glued = l => l.i.parts.length > 1 && caps(w(l)) && isHead(w(l)) && l.i.st1 !== l.i.st && l.t.trim().startsWith(w(l)) && /^\p{L}/u.test(l.t.trim().slice(w(l).length));
      L = L.flatMap(l => glued(l) ? [{ t: w(l), i: { ...l.i, parts: l.i.parts.slice(0, 1), st: l.i.st1 } }, { t: l.t.trim().slice(w(l).length), i: { ...l.i, parts: l.i.parts.slice(1), x: l.i.parts[1].x } }] : [l]);
      if (best && !L.some(l => l.i.st === best && l.i.st1 === best && !isHead(l.t) && l.t.length > 60)) L = L.flatMap(l => { if (!q.includes(l) || l.i.st1 !== best) return [l]; const r = l.i.parts, k = w(l); return [{ t: k, i: { ...l.i, parts: r.slice(0, 1), st: best } }, { t: l.t.trim().slice(k.length).replace(/^[\s:]+/, ''), i: { ...l.i, parts: r.slice(1), x: r[1].x } }]; }); }
    // 1. The style of the headings, learned from the headings we know
    const known = L.filter(l => isHead(l.t) && !/\t/.test(l.t)), groups = {}; for (const l of known) { const k = size(l) + (caps(l.t) ? 'C' : ''); (groups[k] ||= new Set()).add(plain(l.t)); }
    const [hs, set] = Object.entries(groups).filter(([, v]) => ![...v].every(x => LABELS.test(x))).sort((a, b) => b[1].size - a[1].size || parseFloat(b[0]) - parseFloat(a[0]))[0] || ['', new Set()], num = parseFloat(hs);
    if (set.size >= 2) {
      sure = set.size >= 3;
      const mine = known.filter(l => size(l) + (caps(l.t) ? 'C' : '') === hs), fonts = new Set(mine.flatMap(l => [l.i.st, l.i.st1])), colon = mine.every(l => /:\s*$/.test(l.t)), xs = mine.map(l => l.i.x), from = L.indexOf(mine[0]), letters = {}; for (const l of L) letters[key(l)] = (letters[key(l)] || 0) + l.t.length;
      const total = Object.values(letters).reduce((a, b) => a + b, 0), rare = mine.reduce((n, l) => n + (letters[key(l)] || 0) / mine.length, 0) < total * .3;
      for (const [n, l] of L.entries()) {
        const k = plain(l.t), same = size(l) === num && (caps(l.t) || !hs.endsWith('C')) && (fonts.has(l.i.st) || fonts.has(l.i.st1));
        if (mine.includes(l)) { l.head = true; l.t = l.t.replace(/^[^\p{L}\d]+/u, '').trimEnd(); if (set.size >= 3) strong.add(l.t); continue; }
        if (isHead(l.t) && !/\t/.test(l.t) && set.size >= 3 && size(l) < num - .4 && LABELS.test(k)) { l.t = ''; continue; }
        if (isHead(l.t) && set.size >= 3 && n > from && !fonts.has(l.i.st) && size(l) < num + .1 && L.filter(q => key(q) === key(l) && !isHead(q.t)).length >= 3 && !caps(l.t) && !/:\s*$/.test(l.t)) { flat.add(l.t.trim()); continue; }
        if (same && rare && n > from && set.size >= 3 && k.length > 2 && k.length < 42 && !/[\t\d@,]/.test(l.t) && (!colon || /:\s*$/.test(l.t)) && xs.some(x => Math.abs(x - l.i.x) < 3) && !isRole(l.t) && !isFirm(l.t) && !SCHOOL.test(l.t) && !DEGREE.test(l.t) && !MAIL.test(l.t) && !TONGUE.test(l.t) && !(L[n + 1] && (RANGE.test(L[n + 1].t) || ONE.test(L[n + 1].t)))) styled.add(l.t.trim());
      }
      // the same little label in every job
      { const many = {}; for (const l of L) if (!/\t/.test(l.t)) { const k = plain(l.t); if (LABELS.test(k)) many[k] = (many[k] || 0) + 1; } for (const l of L) if (many[plain(l.t)] > 1 && !/\t/.test(l.t)) l.t = ''; }
      L = L.filter(l => l.t);
    }
    const ALONE = new RegExp(`^\\s*(?:${RANGE.source}|\\(?${D}\\)?)\\s*$`, 'iu');
    // Between date and employer the order can change from job to job on the page (the date is set a little higher or lower). The style shows what belongs together.
    for (let a = 0; a < L.length;) {
      let b = a + 1; while (b < L.length && !(isHead(L[b].t) || styled.has(L[b].t.trim()))) b++; const part = L.slice(a, b), al = part.filter(l => ALONE.test(l.t));
      if (al.length > 1) { const near = al.map(l => { const n = part.indexOf(l); return [part[n - 1], part[n + 1]].filter(z => z && !ALONE.test(z.t) && z !== part[0]); }), cand = [...new Set(near.flat().map(key))].find(k => near.every(q => q.filter(z => key(z) === k).length === 1) && part.filter(z => key(z) === k && !BULLET.test(z.t)).length === al.length), at = cand && near.map((q, i) => part.indexOf(q.find(z => key(z) === cand)) - part.indexOf(al[i]));
        if (cand && new Set(at).size > 1) al.forEach((l, i) => { const z = near[i].find(z => key(z) === cand); z.t += '\t' + l.t.trim(); L.splice(L.indexOf(l), 1); b--; }); }
      a = b;
    }
    // 2. A date that stands a little higher or lower than the line it belongs to
    for (let n = 0; n < L.length; n++) { const l = L[n]; if (!ALONE.test(l.t)) continue; const q = [L[n - 1], L[n + 1]].filter(z => z && z.i.page === l.i.page && !ALONE.test(z.t) && !isHead(z.t) && !RANGE.test(z.t) && !BULLET.test(z.t) && Math.abs(z.i.y - l.i.y) < Math.max(z.i.h, l.i.h) * 1.15 && (z.i.end < l.i.x || l.i.end < z.i.x)).sort((a, b) => Math.abs(a.i.y - l.i.y) - Math.abs(b.i.y - l.i.y) - (Math.abs(Math.abs(a.i.y - l.i.y) - Math.abs(b.i.y - l.i.y)) < 2 ? 0 : 0))[0]; if (!q) continue; if (q.i.end < l.i.x) q.t += '\t' + l.t.trim(); else q.t = l.t.trim() + '\t' + q.t; L.splice(n--, 1); }
    // "LANGUAGES  English: Native": a heading on the same line as its content
    if (set.size >= 3) L = L.flatMap(l => { const r = l.i.parts, w = r[0].s.trim(); if (r.length < 2 || l.i.st1 === l.i.st || !isHead(w) || size({ i: { st: l.i.st1 } }) !== num || !known.some(k => k.i.st1 === l.i.st1) || !l.t.trim().startsWith(w) || l.t.trim().length < w.length + 3 || isHead(l.t)) return [l]; return [{ t: w, i: { ...l.i, parts: r.slice(0, 1), st: l.i.st1 } }, { t: r.slice(1).map((i, n) => (n && i.x - r[n].x - r[n].w > i.h * .6 ? '\t' : n && i.x - r[n].x - r[n].w > i.h * .12 ? ' ' : '') + i.s.trim()).join(''), i: { ...l.i, parts: r.slice(1), x: r[1].x } }]; });
    // Skills set side by side as single pieces: the gaps between them are wider than a space
    { let on = false; for (const l of L) { if (isHead(l.t) || styled.has(l.t.trim())) { on = HEAD.skills.test(plain(l.t)); continue; } const r = l.i.parts; if (!on || r.length < 2 || /[\t,|•;:]/.test(l.t) || L.filter(q => q.i === l.i).length > 1) continue; const g = r.slice(1).map((i, n) => i.x - r[n].x - r[n].w); if (g.every(x => x > l.i.h * .42) && r.every(i => /\p{L}/u.test(i.s))) l.t = r.map(i => i.s.trim()).join('\t'); } }
    { let on = false, l0 = []; const flush = () => { if (l0.length > 1) for (const [l, w, r] of l0) l.t = w + ': ' + r; l0 = []; }; for (const l of L) { if (isHead(l.t) || styled.has(l.t.trim())) { flush(); on = HEAD.skills.test(plain(l.t)); continue; } const r = l.i.parts; if (!on || r.length < 2 || r[0].f === r[1].f || L.filter(q => q.i === l.i).length > 1) continue; const w = r[0].s.trim().replace(/:$/, ''), rest = l.t.trim().slice(w.length).replace(/^\s*:?\s*/, ''); if (w.length < 32 && w.split(' ').length < 5 && !/[,\t]/.test(w) && rest.length > 8 && l.t.trim().startsWith(w)) l0.push([l, w, rest]); } flush(); }
    // 3. A list without visible marks: the lines stand further to the right than the title above
    let s = 0; const head = l => isHead(l.t) || styled.has(l.t.trim());
    while (s < L.length) {
      let e = s + 1; while (e < L.length && !head(L[e])) e++; const part = L.slice(s + (head(L[s]) ? 1 : 0), e), top = head(L[s]) ? plain(L[s].t) : ''; s = e; if (part.length > 1 && (HEAD.work.test(top) || HEAD.edu.test(top)) && !part.some(l => RANGE.test(l.t) || ONE.test(l.t))) { const S = key(part[0]), on = l => key(l) === S && Math.abs(l.i.x - part[0].i.x) < 3 && !BULLET.test(l.t), n = part.filter(on).length; if (n > 1) part.filter(on).forEach(l => l.t = START + l.t.trim()); }
      if (part.length < 3 || part.some(l => BULLET.test(l.t))) continue;
      const x0 = Math.min(...part.map(l => l.i.x)), dated = part.filter(l => RANGE.test(l.t) || ONE.test(l.t)); if (!dated.length && !part.some(l => l.t.startsWith(START))) continue; const edge = Math.max(...L.filter(l => l.i.x >= x0 - 6 && l.i.x < x0 + 90 && l.i.page === part[0].i.page).map(l => l.i.end));
      let last = null; for (const l of part) { const d = l.i.x - x0; if (d < 5 || d > 70 || RANGE.test(l.t) || dated.some(q => Math.abs(q.i.x - l.i.x) < 3) || l.t.startsWith(START)) { last = null; continue; } const word = l.t.trim().split(' ')[0].length * l.i.h * .5; const wrapped = last && Math.abs(last.i.x - l.i.x) < 3 && last.i.end + word > edge - 2 && last.i.end > x0 + (edge - x0) * .7; if (!wrapped && !(last && /^\p{Ll}/u.test(l.t.trim()) && !/[.!?;:]$/.test(last.t.trim()) && (/-$/.test(last.t.trim()) || part.filter(q => /^\s*\p{Ll}/u.test(q.t)).length < part.length / 2))) l.t = '• ' + l.t.trim(); last = l; }
    }
    return out();
  }

  let found = [];                                            // links behind words such as "LinkedIn"
  async function docx(file) {
    const buf = new Uint8Array(await file.arrayBuffer()), v = new DataView(buf.buffer); let e = buf.length - 22;
    while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw Error('zip');
    let p = v.getUint32(e + 16, true); const large = { z: 0, t: '' }, heads = []; let main = null, total = 0;
    const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main', kids = (n, name) => [...n.children].filter(c => c.localName === name && c.namespaceURI === W);
    const para = q => { let t = q.getElementsByTagNameNS(W, 'numPr').length || /list|aufz/i.test(q.getElementsByTagNameNS(W, 'pStyle')[0]?.getAttributeNS(W, 'val') || '') ? '• ' : ''; for (const x of q.getElementsByTagNameNS(W, '*')) { if (x.closest('p') !== q && up(x, 'p') !== q) continue; t += x.localName === 't' ? x.textContent : x.localName === 'tab' && x.parentNode.localName === 'r' ? '\t' : x.localName === 'br' ? '\n' : ''; } return t.split('\n'); };
    const up = (n, name) => { while ((n = n.parentNode) && n.localName !== name); return n; };
    const flow = n => [...n.children].flatMap(c => {
      if (c.localName === 'Fallback' || c.localName === 'sectPr') return [];       // Word stores text boxes twice
      if (c.localName === 'p' && c.namespaceURI === W && !up(c, 'txbxContent')) { const z = Math.max(0, ...[...c.getElementsByTagNameNS(W, 'sz')].map(x => +x.getAttributeNS(W, 'val') || 0)), t = para(c).join(' ').trim(); if (z >= 32 && z > large.z && t.length > 3 && t.length < 50 && /\p{L}/u.test(t) && !/[\d@]/.test(t) && !isHead(t)) { large.z = z; large.t = t; } }
      if (c.localName === 'p' && c.namespaceURI === W) return [...para(c), ...[...c.getElementsByTagNameNS(W, 'txbxContent')].filter(x => !up(x, 'Fallback') && up(x, 'p') === c).flatMap(flow)];
      if (c.localName === 'tbl') return kids(c, 'tr').flatMap(r => {
        const cells = kids(r, 'tc').map(x => flow(x).filter(t => t.trim())).filter(x => x.length), [a, b2] = cells;
        // A row with only dates or a heading on the left: put the date on the line of the job it belongs to
        if (cells.length > 1 && a.length < 3 && (RANGE.test(a.join(' ')) || ONE.test(' ' + a.join(' ')))) return [b2[0].replace(BULLET, '') + '\t' + a.join(' '), ...b2.slice(1), ...cells.slice(2).flat()];
        return cells.length > 1 && cells.every(x => x.length === 1) && !isHead(a[0]) ? [cells.flat().join('\t')] : cells.flat();
      });
      return flow(c);
    });
    for (let n = v.getUint16(e + 10, true); n--;) {
      const nl = v.getUint16(p + 28, true), name = new TextDecoder().decode(buf.subarray(p + 46, p + 46 + nl)), top = /^word\/header\d*\.xml$/.test(name);
      if (name === 'word/document.xml' || top) {
        const size = v.getUint32(p + 20, true), at = v.getUint32(p + 42, true), from = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), raw = buf.subarray(from, from + size);
        if ((total += v.getUint32(p + 24, true)) > 3e7) throw Error('size');
        const xml = v.getUint16(p + 10, true) ? await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : new TextDecoder().decode(raw);
        const lines = flow(new DOMParser().parseFromString(xml, 'application/xml').documentElement); if (top) heads.push(...lines.filter(l => !heads.includes(l))); else main = lines;
      }
      if (!photo && /^word\/media\/.*\.(jpe?g|png)$/i.test(name)) { const size = v.getUint32(p + 20, true), at = v.getUint32(p + 42, true), from = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), raw = buf.subarray(from, from + size); try { const m = await createImageBitmap(new Blob([v.getUint16(p + 10, true) ? await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer() : raw])); if (portrait(m.width, m.height)) photo = await face(m, m.width, m.height); } catch {} }
      p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    if (main && large.t) { const l = [...heads, ...main], i = l.findIndex(x => x.trim() === large.t); if (i > 2) { const n = l[i + 1] && l[i + 1].trim().length < 60 && !isHead(l[i + 1]) && !BULLET.test(l[i + 1]) ? 2 : 1; return [...l.splice(i, n), ...l]; } return l; }
    if (main) return [...heads, ...main];
    throw Error('no text');
  }

  // Headings as people write them. Compared without symbols, with "and" for "&" and "/"
  const HEAD = {
    summary: /^(?:(?:professional|career|personal|executive|my) )?(?:summary|profile|statement|about me|about|headline|overview|personal profile|professional overview|career overview|career goal|career goals|in brief|at a glance|highlights|career highlights|job objective|career aim|personal statement|objective|objectives|introduction|bio|profil|kurzprofil|über mich|zur person|who i am)(?: (?:of qualifications|statement|and objective|summary))?$/,
    work: /^(?:(?:my|work|working|professional|relevant|practical|previous|selected|career|job|industry|other|further|recent|paid|clinical|teaching|management|key|full|employment|business) ){0,2}(?:(?:and )?(?:experience|experiences|employment|employment history|employment experience|work history|work experience|career history|job history|history|background|career|positions held|internships?|internship experience|experience and employment|work and internships)|berufserfahrung(?:en)?|berufliche erfahrung(?:en)?|beruflicher werdegang|beruflicher hintergrund|berufspraxis|berufsweg|praxiserfahrung(?:en)?|praktische erfahrung(?:en)?|praktika|arbeitserfahrung|werdegang|where i(?: ha|')?(?:ve)? worked|what i(?: ha|')?(?:ve)? done|jobs|employers|previous (?:jobs|positions|roles)|roles|timeline|career timeline|work|my work|companies|career (?:summary|overview|path|to date)|employment record|work record|professional (?:career|activity|activities|journey))$/,
    edu: /^(?:(?:my|formal|relevant|higher|further|academic|professional|general) )?(?:education|academic record|academic career|academic qualification|educational history|educational qualification|education history|qualification|degrees?|educational background|educational qualifications|academic background|academic history|academic education|academic qualifications|academics|qualifications|schooling|school education|studies|ausbildung|bildung|bildungsweg|schulbildung|schulische ausbildung|studium|akademische ausbildung|hochschulbildung|schule|aus und weiterbildung|bildungsgang)(?: (?:and|und) (?:training|qualifications?|certifications?|certificates|courses|studies|academic background|studium|schule|weiterbildung|schulbildung|ausbildung|studien))?$/,
    skills: /^(?:(?:my|key|core|top|main|technical|professional|it|soft|hard|computer|digital|other|additional|relevant|special|practical|personal|and|work|job|career|transferable|business|management|leadership|clinical|creative|industry|software|hardware|web|programming|social|interpersonal|organi[sz]ational|general|essential|selected|areas? of|summary of|specialist|functional|office|tools and|technologies and|strengths and|expertise and|knowledge and) )*(?:skills?|knowledge|know how|specialities|specialties|speciali[sz]ations?|strengths and skills|capabilities|programming languages|tools|skill ?set|skills summary|abilities|competenc(?:e|es|ies)|areas of expertise|areas of knowledge|expertise|proficienc(?:y|ies)|technologies|development tools|developer tools|tech stack|tools and technologies|software|kenntnisse|fähigkeiten|kompetenzen|edv kenntnisse|it kenntnisse|fachkenntnisse|besondere kenntnisse|kenntnisse und fähigkeiten|(?:what )?i(?: a|')m good at|what i can do|what i know)(?: (?:and|und) .+)?$/,
    langs: /^(?:(?:my|foreign|spoken|other) )?(?:languages?|language skills|language competence|language knowledge|languages and levels|language proficiency|languages spoken|languages i speak|sprachen|sprachkenntnisse|fremdsprachen)$/,
    projects: /^(?:(?:my|personal|selected|key|academic|side|recent|own|relevant) )*(?:projects?|projekte|project (?:experience|work)|projekterfahrung)$/,
    certs: /^(?:(?:my|professional|further|additional|online) )*(?:certificates?|certifications?|licen[sc]es?|courses?|training|trainings|professional development|further education|continuing education|zertifikate|zertifizierungen|weiterbildung(?:en)?|fortbildung(?:en)?|kurse|zusatzqualifikation(?:en)?|scheine|führerscheine?)(?: and (?:certificates?|certifications?|licen[sc]es?|courses?|trainings?|seminars|workshops|qualifications))*(?: und (?:zertifikate|kurse|fortbildungen|weiterbildungen|lizenzen))?$/,
    volunteer: /^(?:(?:my) )?(?:volunteering|volunteerism|volunteer activities|volunteer experience|volunteer work|volunteering experience|voluntary work|community service|community involvement|social engagement|ehrenamt|ehrenamtliches engagement|ehrenamtliche tätigkeit(?:en)?|soziales engagement)$/, interests: /^(?:(?:my|personal) )?(?:interests|hobbies|hobbies and interests|interests and hobbies|free time|interessen|hobbys|hobbys und interessen|interessen und hobbys|freizeit)$/, refs: /^(?:references|referees|referenzen|empfehlungen)$/,
    contact: /^(?:contact|contacts|my details|personal|personal info|personal particulars|reach me|find me|how to reach me|address|contact me|contact details|contact information|contact info|get in touch|personal details|personal information|personal data|details|info|kontakt|persönliche daten|persönliche angaben|kontaktdaten|angaben zur person)$/
  };
  // The same words in some neighbouring languages, so that an older resume from there finds its place too
  const ABROAD = { work: 'werk|erfahrung|erfahrungen|werkervaring|expérience professionnelle|expériences professionnelles|expérience|expériences|expériences de travail|expérience de travail|emplois|parcours professionnel|experiencia|experiencia laboral|experiencia profesional|esperienza|esperienze|esperienze professionali|esperienza professionale|esperienza lavorativa|esperienze lavorative|experiência|experiência profissional|arbetslivserfarenhet|yrkeserfarenhet|arbetserfarenhet|erhvervserfaring|arbeidserfaring|yrkeserfaring|doświadczenie|doświadczenie zawodowe|iş deneyimi|deneyim', edu: 'opleiding|opleidingen|onderwijs|formation|formations|études|éducation|parcours académique|educación|formación|formación académica|estudios|istruzione|formazione|istruzione e formazione|educação|formação|formação acadêmica|formação académica|utbildning|uddannelse|utdanning|wykształcenie|edukacja|eğitim', skills: 'compétences techniques|compétences professionnelles|vaardigheden|compétences|compétences clés|competencias|habilidades|aptitudes|competenze|competências|habilidades e competências|kompetenser|färdigheter|kompetencer|ferdigheter|umiejętności|yetenekler|beceriler', langs: 'språkkunskaper|språkkunnskaper|sprogkundskaber|talenkennis|talen|langages|langues|langues parlées|idiomas|lingue|línguas|språk|sprog|języki|języki obce|diller|yabancı dil', summary: 'over mij|profiel|profil professionnel|à propos|à propos de moi|résumé professionnel|sobre mí|perfil|perfil profesional|chi sono|profilo|profilo professionale|sobre mim|om mig|om meg|kort introduktion|o mnie|podsumowanie|hakkımda', interests: "interesses|hobby's|centres d'intérêt|loisirs|intereses|aficiones|interessi|intressen|interesser|zainteresowania|ilgi alanları", refs: 'referenties|références|referencias|referenze|referências|referenser|referencer|referanser|referencje|referanslar', contact: 'contactgegevens|coordonnées|contacto|datos personales|contatti|dati personali|contato|contacto|kontaktuppgifter|dane kontaktowe|iletişim', certs: 'certificaten|certifications|certificados|certificazioni|certificats|certifikat|certyfikaty|sertifikalar' };
  const noAcc = x => x.normalize('NFD').replace(/\p{M}/gu, '');
  for (const k in ABROAD) { const l = new Set(noAcc(ABROAD[k]).split('|')), r = HEAD[k]; HEAD[k] = { test: x => r.test(x) || l.has(noAcc(x)) }; }
  const plain = x => x.trim().toLowerCase().replace(/’/g, "'").replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '').replace(/\s*(?:&|\/|\+)\s*/g, ' and ').replace(/-(?= |$)/g, '').replace(/-/g, ' ').replace(/\s+/g, ' ');
  const headKind = k => Object.keys(HEAD).find(h => HEAD[h].test(k));
  // Wide letter spacing can swallow the gap between words: "PROFESSIONALEXPERIENCE"
  const unglue = l => { const t = l.trim().replace(/[:\s]+$/, ''); if (!/^\p{Lu}[\p{Lu}&-]{9,40}$/u.test(t) || headKind(plain(t)) || OTHER.test(plain(t))) return l; for (let i = 2; i < t.length - 2; i++) { const a = t.slice(0, i), b = t.slice(i); if (headKind(plain(a + ' ' + b)) || OTHER.test(plain(a + ' ' + b))) return a + ' ' + b; for (const w of ['&', 'AND', 'UND']) if (a.endsWith(w) && a.length > w.length + 3) { const c = a.slice(0, -w.length) + ' ' + w + ' ' + b; if (headKind(plain(c))) return c; } } return l; };
  const TONGUE = /english|german|deutsch|englisch|french|französ|spanish|spanisch|\b\p{L}+(?:ish|ese|ian|isch)\b|arabic|arabisch|hindi|bengali|bangla|urdu|punjabi|tamil|telugu|gujarati|greek|griechisch|dutch|czech|thai|swahili|mandarin|korean|hebrew|farsi|dari|pashto|twi|yoruba|igbo|hausa|zulu|tagalog|\b[abc][12]\b|native|fluent|muttersprach/iu;
  // Sections we keep under their own title
  const OTHER = /^(honou?rs|awards|honou?rs ?(\/|and|&) ?awards|achievements|publications|strengths|leadership( experience)?|activities|extracurricular( activities)?|courses|relevant coursework|additional information|auszeichnungen|publikationen|veröffentlichungen|stärken|sonstiges)$/;
  const isHead = x => { x = unglue(bare(x)); if (flat.has(x.trim())) return false; const k = plain(x); return k.length < 45 && x.length < 50 && !/[\d@]/.test(x) && (OTHER.test(k) || Object.values(HEAD).some(h => h.test(k))); };
  const MON = '(?<!\\p{L})(?:spring|summer|autumn|fall|winter|jan(?:uary?|uar)?|feb(?:ruary?|ruar)?|mar(?:ch)?|märz?|mrz|apr(?:il)?|may|mai|june?|juni|july?|juli|aug(?:ust)?|sept?(?:ember)?|o[kc]t(?:ober)?|nov(?:ember)?|de[cz](?:ember)?)\\.?,?\\s+(?:of )?', D = `(?:${MON}|\\d{1,2}[./]\\s?)?(?:19|20)\\d{2}`;
  const RANGE = new RegExp(`\\(?(${D})\\s*(?:[-–—]|to|until|bis)\\s*(${D}|present|now|today|current(?:ly)?|heute|ongoing|to date|date|jetzt)\\)?`, 'iu'), ONE = new RegExp(`(?:^|[\\t|,(])\\s*(${D})\\)?\\s*$`, 'iu');
  const BULLET = /^\s*[•·▪●○◦‣■□➢✓✔➤►▸›»>*–—-]\s+/, MAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/, TEL = /(?:\(?\+|\(?\d)[\d\s()/.-]{6,}\d/, URL_ = /(?:https?:\/\/|www\.)\S+|\b(?:linkedin\.com|github\.com|xing\.com)\/\S+|\b(?:[\w-]+\.)+(?:com|de|net|org|io|dev|me)(?:\/\S*)?/i;
  const trim = s => s.replace(/^[\s\t|,;:·•–—#*§«»±○\p{So}\p{Sk}\uFE0F-]+|[\s\t|,;·•–—#*§«»±○\p{So}\uFE0F-]+$/gu, '').replace(/\s*\t\s*/g, ', ');

  const TITLE = /\b(manager|engineer|developer|designer|assistant|coordinator|director|analyst|consultant|specialist|officer|teacher|nurse|cook|chef|driver|intern|trainee|volunteer|member|president|lead|leader|head|coach|clerk|technician|representative|accountant|editor|writer|administrator|supervisor|agent|advisor|tutor|researcher|scientist|architect|partie|founder|owner|freelance\w*|praktikant\w*|werkstudent\w*|leiter\w*|mitarbeiter\w*|\w*kaufmann|\w*kauffrau|\w*bearbeiter(?:in)?|\w*assistent(?:in)?|\w*helfer(?:in)?|\w*techniker(?:in)?|\w*meister(?:in)?|\w*verkäufer(?:in)?|\w*lehrer(?:in)?|\w*erzieher(?:in)?|\w*ingenieur(?:in)?|\w*monteur(?:in)?|\w*koch|köchin|kellner(?:in)?|\w*arzt|\w*ärztin|\w*fachfrau|\w*fachmann|\w*mechatroniker(?:in)?|\w*elektroniker(?:in)?|azubi|auszubildende[r]?|\w*kraft|\w*schwester|\w*pfleger\w*|\w*fahrer\w*|berater\w*|entwickler\w*|worker|helper|controller|buyer|purchaser|salesperson|receptionist|waiter|waitress|barista|bartender|courier|rider|guard|cleaner|housekeeper|welder|electrician|painter|plumber|carpenter|mechanic|operator|planner|translator|interpreter|reporter|journalist|pharmacist|physiotherapist|therapist|midwife|baker|butcher|tailor|seamstress|hairdresser|gardener|roofer|cashier|optician|psychologist|counsel+or|lecturer|professor|trainer|cabin crew|musician|nanny|babysitter|attendant|auditor|teller|paramedic|doctor|physician|dentist|surgeon|veterinar\w+|farmer|labou?rer|packer|picker|inspector|surveyor|photographer|illustrator|animator|producer|recruiter|economist|biologist|chemist|programmer|tester|administrator|moderator|bookkeeper|secretary|lawyer|solicitor|paralegal|notary|policeman|firefighter|soldier|pilot|steward\w*|captain|expert|strategist|executive|associate|apprentice|aide|carer|caregiver|scholar|fellow|scrum master|product owner|(?!assist|consist|exist|resist|persist|insist)\w{4,}ist|\w+smith|mason|joiner|fitter|upholsterer|miner|sailor|deckhand|machinist|conductor|dispatcher|porter|concierge|host(?:ess)?|butler|sommelier|dishwasher|estimator|foreman|forewoman|programme manager|merchandiser|copywriter|proofreader|librarian|archivist|curator|nursery assistant|childminder|headteacher|principal|dean|registrar|orderly|phlebotomist|radiographer|sonographer|nutritionist|dietitian|counsel|judge|clerk of works|detective|constable|ranger|forester|fisherman|breeder|groom|jockey|athlete|referee|dancer|actor|actress|singer|composer|sculptor|artist|stylist|beautician|barber|masseu(?:r|se)|undertaker|embalmer|valet|chauffeur|loader|stocker|sorter|assembler|setter|turner|miller|grinder|polisher|sprayer|glazier|plasterer|tiler|scaffolder|bricklayer|handyman|caretaker|janitor|laundry worker|maid|room attendant|collector|broker|trader|underwriter|actuary|valuer|appraiser|realtor|estate agent|negotiator)\b/i;
  const SCHOOL = /\b(?:universi\p{L}+|colleg\p{L}*|\p{L}*school|\p{L}*schule|universite\p{L}*|høgskole\p{L}*|högskol\p{L}*|academy|akademie|institut\p{L}*|lycée|liceo|gymnasium|faculty|polytechnic|conservator\p{L}*|kolleg|escuela|scuola|école|politecnico|campus|bootcamp)\b|\bUC \p{Lu}\p{Ll}+|\b(?:MIT|UCLA|UCL|NYU|LSE|ETH|EPFL|KTH|RWTH|TUM|LMU|KIT|INSEAD|NUS|KAIST|TU \p{Lu}\p{Ll}+|IIT|NIT)\b(?! \p{Ll})/iu;
  const PLACE = /\b(gmbh|ag|kg|e\.?v|inc|ltd|llc|corp|co|company|organi[sz]ation|university|universität|college|school|schule|hospital|klinikum|klinik|clinic|hotel|institute?|academy|akademie|hochschule|agency|agentur|group|studio|bank|restaurant|gasthaus|energy|logisti[ck]s?|services|solutions)\b/i;
  const DEGREE = /\b(bachelor|master|ba|bsc|b\.?\s?sc|b\.?\s?a|beng|ma|msc|m\.?\s?sc|meng|mba|phd|ph\.?\s?d|diplom\w*|degree|training|certificate|abitur|ausbildung|studium|apprenticeship|a[- ]levels?|gcse)\b/i;
  // Is it a job title, or an employer? The list of professions of the builder helps where a word list ends
  const ENDS = new RegExp(TITLE.source + '(?:$| (?:of|for|in|im|für|and|und|with|on)\\b|[,(/-])', 'i');
  const isRole = t => TITLE.test(t) || (' ' + t.toLowerCase().replace(/[^\p{L}]+/gu, ' ') + ' ').split(' ').some(w => w.length > 4 && jobWords().has(w)), FIRM = /(?:\b(?:gmbh|ag|se|kg|ohg|ug|e\.?v|inc|ltd|limited|llc|llp|plc|corp|corporation|co|company|holding|self[- ]employed|freelance|selbstständig|b\.?v|n\.?v|s\.?a|s\.?p\.?a|s\.?r\.?l|s\.?l|sarl|oy|ab|a\.?s|jsc|pvt|pty|sp\. ?z ?o\.? ?o|stores?|council|ministry|city of|stadt|foundation|stiftung|association|verein|union|local \d+|maison|haus|heim|\p{L}+heim|scuola|école|lycée|colegio|universi\p{L}+|hôtel|café|bakery|bäckerei|pharmacy|apotheke|airlines|airport|a\/s|railway|motors|foods|trading|textiles|packaging|electric|technologies|systems|media|apps|labs?|software|partners?|retail|freight|consulting|international|industries)\b\.?)/iu;
  // "Staff Nurse, Surgical Ward": the part of the house belongs to the title, not to the employer
  const UNIT = /(?:^|\t)(\p{Lu}[^,|\t]{2,40}), ((?:[\p{L}&-]+ ){0,3}(?:ward|department|dept\.?|unit|team|division|office|section|floor|shift|region|icu|a&e|emergency|surgery|paediatrics|pediatrics|oncology|cardiology|intensive care|operations|sales|marketing|finance|logistics|human resources|hr|it|procurement|quality|production|research and development|r&d|engineering|customer service|key accounts|night shift|north|south|east|west|emea|apac|dach|europe)(?: \w{1,3})?)(?=$|\t| \||, \p{Lu}| \()/iu, GLUE = '\u201a ';
  const LEGAL = /, ((?:inc|ltd|llc|llp|plc|corp|co|gmbh|ag|s\.?a|b\.?v|limited|incorporated)\b\.?)(?=,|$| \||\t| \()/gi;
  const DOES = new Set('design kept keep led lead ran run wrote write drew draw taught teach sold sell built build bought buy drove drive made make won win gave give took take held hold set cut grew grow brought bring cook bake treat picked moved served sew clean wash plan'.split(' ')), does = w => Improve.V.has(w) || DOES.has(w) || w.length > 4 && /[^e]ed$/.test(w);
  // "Technol-" + "ogy" is one word, "cross-" + "functional" keeps its hyphen
  let common = null; const knit = (a, b) => { const x = a.match(/(\p{L}+)-$/u), y = b.match(/^\p{Ll}+/u); if (!x || !y) return a + b; common ||= new Set([...Improve.V.keys(), ...Roles.LIST.flatMap(r => ([r.full, r.skills, ...r.points].join(' ').toLowerCase().match(/[a-z]{3,}/g) || []))]); const l = x[1].toLowerCase(), one = common.has(l + y[0]), both = /^(?:e|co|pre|re|non|self|cross|multi|well|high|low|full|part|long|short|part|mid|semi|anti|post|inter|end|on|off|in|follow|hands|front|back|data|cost|time|user|customer|client|real|third|first|two|three)$/.test(l) || common.has(l) && common.has(y[0]) && l.length > 3 && y[0].length > 3; return !one && both ? a + b : a.slice(0, -1) + b; };
  let jobs = null; const jobWords = () => jobs ||= new Set(Roles.LIST.flatMap(r => [r.name, r.now?.role || '', r.before?.role || '']).map(x => (x.toLowerCase().match(/\p{L}+/gu) || []).at(-1)).filter(Boolean));
  const verbish = t => does((t.match(/^\p{L}+/u) || [''])[0].toLowerCase()) && /^\S+ \p{Ll}/u.test(t);
  const isFirm = t => (PLACE.test(t) || FIRM.test(t)) && !ENDS.test(t), PART = /^(?:part|full)[- ]time|remote|hybrid|formerly|temporary|contract|teilzeit|vollzeit|befristet|minijob|freelance|\d/i;
  const nice = t => t === t.toUpperCase() && /\p{L}{3}/u.test(t);
  function sort(raw) {
    const names = {}, seq = [], d = R.blank(), sec = {}, extra = [], top = [], p = d.p; let cur = null;
    let all = raw.flatMap(x => { const i = x.indexOf('\t'); return i > 0 && isHead(x.slice(0, i)) ? [x.slice(0, i), x.slice(i + 1)] : [x]; })   // "Experience <gap> Nurse"
      .map(x => x.replace(/((?:19|20)\d\d|\p{L}{3}\.?) ?[\uE000-\uF8FF] ?(?=(?:\p{L}{3,9}\.? |\d{1,2}[./])?(?:19|20)\d\d|present|now|today|current|heute)/giu, '$1 – ').replace(/(\d)[\uE000-\uF8FF](?=\d)/g, '$1-').replace(/[\uE000-\uF8FF](?=\d{2,3} ?[\d(])/g, '+').replace(/-?\u00ad\u2010?|[\u2010\u2011]/g, '-').replace(/^\s*[\uE000-\uF8FF]\s*/, '• ').replace(/[\uE000-\uF8FF\u0000-\u0008\u000b-\u001f\u007f-\u009f\ufffd]/g, '').replace(/[\u00a0\u2000-\u200b]/g, ' ').replace(/ [◆◇♦❖∙⋅‧⬥►▸] /g, ' • ').replace(/ {2,}/g, m => m.length > 5 ? '\t' : ' ').trim())
      .map(x => /^(?:\S ){3,}\S$/.test(x.replace(/ {2,}/g, ' ')) ? x.replace(/ (?=\S(?: |$))/g, '') : x)
      .map(x => x.length < 60 ? x.replace(/(?<![\p{L}\d.])(?:\p{Lu} ){2,}\p{Lu}(?![\p{L}\d.])/gu, m => m.replace(/ /g, '')) : x)
      .filter(x => x && !/^(page|seite) \d+( (of|von) \d+)?$/i.test(x) && !/^\d{1,2}$/.test(x) && !/^(?:[\p{L}\p{M}.' -]{3,50} )?\d{1,2} ?\/ ?\d{1,2}$/u.test(x) && !/^(curriculum vitae|lebenslauf|resume|résumé|cv)$/i.test(x));
    for (let i = 0; i < all.length - 1; i++) if (/linkedin\.com\/in\/\S*$/i.test(all[i]) && /^\S+ \(linkedin\)$/i.test(all[i + 1])) { all[i] += all[i + 1].replace(/ \(.*/, ''); all.splice(i + 1, 1); }
    all = all.map(x => x.replace(/ \(LinkedIn\)$/, ''));
    all = all.map(unglue);
    for (let i = 0; i < all.length - 1; i++) if (nice(all[i]) && nice(all[i + 1]) && !isHead(all[i]) && !isHead(all[i + 1]) && !BULLET.test(all[i]) && isHead(all[i] + ' ' + all[i + 1])) all.splice(i, 2, all[i] + ' ' + all[i + 1]);   // a heading in two lines
    { const n = all.findIndex((x, i) => i > all.length * .5 && MAIL.test(x) && !BULLET.test(x) && (TEL.test(x.replace(MAIL, '')) || (x.match(/ [|•·] |\t/g) || []).length > 1)); if (n > 0 && !all.slice(0, Math.ceil(all.length * .5)).some(x => MAIL.test(x)) && !(isHead(all[n - 1]) && HEAD.contact.test(plain(all[n - 1])))) all.splice(Math.min(2, Math.max(1, all.findIndex(isHead))), 0, all.splice(n, 1)[0]); }
    d.title = 'Uploaded resume'; d.sections = []; p.email = (all.join('\n').match(MAIL) || [''])[0];
    const caps = all.filter(x => isHead(x) && nice(x)).length > 1;                 // this resume writes headings in capitals
    for (const [n, l] of all.entries()) {
      const k = plain(l), again = cur && !strong.has(l) && cur === sec.skills && (sec[headKind(k)] && sec[headKind(k)] !== cur || all.slice(n + 1).some(x => plain(x) === k) || headKind(k) === 'langs' && !TONGUE.test(all.slice(n + 1, n + 3).join(' '))), h = k === 'volunteer' && cur && nice(l) ? 'volunteer' : !again && k.length < 45 && l.length < 50 && !/[\d@]/.test(l) && !(BULLET.test(l) && !/^[■□➢*]/.test(l)) && !(cur && cur === sec.skills && /^\p{Ll}/u.test(l)) && !flat.has(l) && Object.keys(HEAD).find(x => HEAD[x].test(k));
      if (!h && styled.has(l)) { extra.push({ title: k[0].toUpperCase() + k.slice(1), l: cur = [] }); continue; }
      if (h) { cur = sec[h] ||= []; if (!seq.includes(h)) seq.push(h); if (/ /.test(k)) names[h] ??= k[0].toUpperCase() + k.slice(1); if (/[äöüß]|ung$|kenntnisse|sprachen|profil$|kontakt|interessen/.test(k)) d.lang = 'de'; }
      else if (!again && k.length < 45 && (OTHER.test(k) && !(cur && cur === sec.skills && !(caps && nice(l))) || (cur && !sure && caps && nice(l) && !((cur === sec.skills || cur === sec.langs) && l.length < 12) && !BULLET.test(l) && !/[\d@\t]/.test(l) && l.length > 4 && l.split(' ').length < 6 && !((cur === sec.edu || cur === sec.work) && !/ /.test(l.trim()) && n && (RANGE.test(all[n - 1]) || ONE.test(all[n - 1])))))) extra.push({ title: k[0].toUpperCase() + k.slice(1), l: cur = [] });
      else (cur || top).push(l);
    }

    if (!sec.skills) { const q = /^(?:tech|techs|tools|tech stack|stack|technologies|skills|key skills|core skills|fields)\s*:\s*(?=\S)/i, l = top.filter(x => q.test(x)); if (l.length) { sec.skills = l.map(x => x.replace(q, '')); for (const x of l) top.splice(top.indexOf(x), 1); seq.push('skills'); } }
    // Jobs without a heading above them
    if (!sec.work) { const has = x => !BULLET.test(x) && x.length < 130 && (RANGE.test(x)) && !MAIL.test(x), from = l => { const n = (l || []).findIndex(has); return n; }; for (const l of [top, sec.summary, sec.skills, sec.langs, sec.interests]) { let n = from(l); if (n < 0 || l === top && n < 1) continue; if (!/\p{L}{3}/u.test(l[n].replace(RANGE, '')) || !(isRole(l[n]) || isFirm(l[n]))) while (n > 1 && l[n - 1].length < 70 && !/[.!?]$/.test(l[n - 1]) && !MAIL.test(l[n - 1]) && !TEL.test(l[n - 1]) && (isRole(l[n - 1]) || isFirm(l[n - 1]))) n--; if (l === top && n < 1) continue; sec.work = l.splice(n); seq.push('work'); break; } }

    // ----- name and contact details, piece by piece -----
    for (const l of [sec.summary, sec.langs, sec.skills, sec.interests, ...extra.map(x => x.l)].filter(Boolean)) for (let n = 0; n < l.length; n++) if (l[n].length < 100 && !RANGE.test(l[n]) && (l[n].trim() === p.email || (MAIL.test(l[n]) || TEL.test(l[n])) && !/\p{L}{2}/u.test(l[n].replace(MAIL, ' ').replace(URL_, ' ').replace(TEL, ' ').replace(/\b(?:e-?mail|phone|tel|telephone|mobile|telefon|call|write|at|location|address|website|web)\b/gi, ' ')) || /^(?:(?:tel|phone|mobile|telefon|mobil|handy)\w*[.:]?\s*)?[+(\d][\d\s()/.-]{7,}\d$/i.test(l[n].trim()) && l[n].replace(/\D/g, '').length > 7)) (sec.contact ||= []).push(...l.splice(n--, 1));
    const rest = [], same = (a, b) => a.toLowerCase() === b.toLowerCase(), LABEL = /^(name|anschrift|adresse|address|e-?mailadress?e?|telefonnummer|telefoonnummer|téléphone|courriel|correo|teléfono|telefono|telefoon|telefon|phone|tel|mobile?|handy|e-?mail|geburtsdatum|geburtsort|date of birth|born|nationality|staatsangehörigkeit|familienstand|marital status|website|web|linkedin|github|gitlab|xing|portfolio|homepage|mailaddress|location|city|town|place of residence|residence|based in|lives in|wohnort|ort)\b\s*:?\s*/i;
    const caseOf = t => nice(t) && t.length > 3 ? t.toLowerCase().replace(/(^|[\s'-])\p{L}/gu, m => m.toUpperCase()) : t;
    const spot = /^\p{Lu}[\p{L}. -]{1,28}(, \p{Lu}[\p{L}. -]{1,28}){0,2}$/u;
    for (let n = 1; n < top.length; n++) if (nice(top[n]) && !/ /.test(top[n].trim()) && /^(?:status|contacts?|info|details|personal|bio|photo|foto)$/i.test(top[n].trim())) top.splice(n--, 1);
    let named = false, loose = '';                           // "Nurse, Leipzig" or "Nurse, Intensive Care"? A second place decides
    for (const l of [...top, ...(sec.contact || [])]) {
      if (!p.name && !named) { const q = l.match(/^(\p{Lu}[\p{L}'’.-]+(?: (?:\p{Lu}[\p{L}'’.-]*|von|van|de|der|den|al|el|bin|da|dos|di|la|le)){1,4})\s*(?:, |\s[–—|·•-]\s|: )\s*(\p{Lu}[^@\d]{3,60})$/u); if (q && !isRole(q[1]) && isRole(q[2]) && !isHead(q[1])) { p.name = caseOf(q[1]); named = true; if (!/ (?:– |\| |· )/.test(q[2])) { p.role ||= trim(q[2]); continue; } } }
      let t = l.replace(/\s*[|•·]\s*/g, '\t'); if (/ \/ /.test(t) && (MAIL.test(t) || TEL.test(t))) t = t.replace(/ \/ /g, '\t'); const lab = (t.match(LABEL) || [])[1]?.toLowerCase();
      if (lab && /geburt|birth|born|nation|staats|familien|marital/.test(lab)) continue;     // not needed on a resume
      { const j = t.match(/^(?:position|job title|current role|profession|occupation|beruf|title)\s*[:\t]\s*(.{3,60})$/i); if (j) { p.role ||= trim(j[1]); continue; } }
      if (lab === 'name' && /:|\t/.test(t)) { p.name = trim(t.replace(LABEL, '')); named = true; continue; }
      const before = t, mail = t.match(MAIL); if (mail) t = t.replace(mail[0], '\t');
      const tel = !RANGE.test(t) && t.match(TEL); if (tel) { const n = tel[0].replace(/\D/g, '').length; if (n > 8 || (n > 6 && /^[+(0]/.test(tel[0]))) { p.phone ||= tel[0].trim(); t = t.replace(tel[0], '\t'); } }
      for (let u; (u = t.match(URL_));) { const x = u[0].replace(/[|,;)]+$/, ''); if (!p.link1) p.link1 = x; else if (!p.link2 && x !== p.link1) p.link2 = x; t = t.replace(u[0], '\t'); }
      const bits = t.split('\t'); for (let [n, q] of bits.entries()) { if (n && p.city && trim(bits[n - 1]) === p.city && !p.city.includes(',') && /^\s*\p{Lu}[\p{L}. -]{2,24}\s*$/u.test(q) && !isRole(q) && !same(trim(q), p.name)) { p.city += ', ' + trim(q); continue; }
        q = trim(q.replace(LABEL, '')); if ((q.match(/\p{L}/gu) || []).length < 2 || same(q, p.name)) continue;
        const only = !named && !p.name && /^\p{Lu}[\p{L}-]+$/u.test(q) && top.slice(0, 8).some(z => z !== l && /^\p{Lu}[\p{L}'’.-]+(?: (?:\p{Lu}[\p{L}'’.-]*|von|van|de|der|den|al|el|bin|da|dos|di))+$/u.test(z.trim()) && !TITLE.test(z) && !isHead(z));
        if (only) { if (!p.city) p.city = q; continue; }
        const both = p.name && !p.role && q.match(/^([^,|]{3,45}?)(?:, | in | – | — | - )(\p{Lu}[\p{L}. '-]{1,28}(?:, \p{Lu}[\p{L}. -]{1,28})?)$/u); if (both && isRole(both[1]) && !TITLE.test(both[2])) { p.role = both[1]; if (!p.city) { p.city = both[2]; loose = q; } continue; }
        if (!p.name && !named && t !== before && spot.test(q) && !TITLE.test(q) && top.some(z => z !== l && !MAIL.test(z) && /^\p{Lu}[\p{L}'’.-]+(?: (?:\p{Lu}[\p{L}'’.-]*|von|van|de|der|den|al|el|bin|da|dos|di|la|le)){1,4}$/u.test(z.trim()) && !isHead(z) && !TITLE.test(z))) { p.city ||= q; continue; }
        if (!p.name && !/\d/.test(q) && q.split(/\s+/).length <= 5 && q.length < 45) p.name = caseOf(q);
        else if (/(^|, )\d{4,5} \p{L}+/u.test(q) || /^\p{Lu}[\p{L}. -]+, \p{Lu}[\p{L}. -]+$/u.test(q) && !TITLE.test(q) || lab && /ansch|adres|addres|locat|city|town|resid|based|lives|ort/.test(lab) || /^\d+ \p{Lu}.*,/u.test(q)) { if (loose) { p.role = loose; p.city = loose = ''; } if (!p.city && q.length < 70) p.city = q; else rest.push(q); }
        else if (t !== before && (!p.city || loose) && spot.test(q) && !TITLE.test(q)) { if (loose) { p.role = loose; loose = ''; } p.city = q; }           // a lone place beside phone and email
        else if ((!p.city || loose) && p.role && (p.email || p.phone) && /^\p{Lu}[\p{L}.-]+(?: (?:\p{Lu}[\p{L}.-]*|am|an|der|im|bei|ob)){0,3}$/u.test(q) && !TITLE.test(q)) { if (loose) { p.role = loose; loose = ''; } p.city = q; }           // or on its own line below them
        else if (/^[a-z0-9_.-]{4,}(?:@(?:linkedin|github|twitter|x|xing))?$/i.test(q) && (/@/.test(q) || q === q.toLowerCase()) && (/@/.test(q) || [p.link1, p.link2, ...found].some(u => (u || '').toLowerCase().includes(q))) || p.name && q.toLowerCase().replace(/[^a-z]/g, '') === p.name.toLowerCase().replace(/[^a-z]/g, '')) continue;
        else if (p.name && !p.city && !lab && spot.test(q) && q.split(' ').length < 4 && !isRole(q) && new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ',(?:$|\\t)').test(t.trim())) p.city = q;
        else if (!p.role && !/^(?:I|My|We) /.test(q) && !/ (?:in|of|for|with|and|to|the|a)$/.test(q) && q.length < 60 && !/[.!?]$/.test(q) && (TITLE.test(q) || !/\d/.test(q) && q.split(' ').length < 7)) p.role = nice(q) ? q[0] + q.slice(1).toLowerCase() : q;
        else rest.push(q);
      }
    }
    p.city = p.city.replace(/ present$/i, '');
    if (!named && p.name && !p.role && TITLE.test(p.name)) { p.role = p.name; p.name = ''; }
    d.summary = [...(sec.summary || []), ...rest].join(' ').replace(/\s*\t\s*/g, ' ').trim();

    // ----- jobs, schools and the like -----
    const DROP = /\s*[·|]?\s*\((?:\d+ (?:years?|yrs?|months?|mos?|jahre?|monate?)[ ,]*)+\)|\b(expected( graduation)?|graduated(?: as)?|graduation)\b:?(?!\))/gi, LIST = new RegExp(`(?:^|[\\t|,(\\s])(${D})(?:,\\s*(${D}|(?:19|20)\\d{2}))?\\)?\\s*$`, 'iu');
    const FRONT = new RegExp(`^(${D})(?:\\t| [–—-] (?=\\p{Lu}))`, 'iu');            // the year in its own column on the left
    // A school entry in pieces: the school, the degree and the subject can stand in any order, each on its own line
    const DEG0 = /^(?:(?:bachelor|master|doctor)(?:'?s)?(?: degree)?(?: of (?:science|arts|engineering|laws|education|business administration))?|b\.?\s?a|b\.?\s?sc|b\.?\s?eng|b\.?\s?ed|b\.?\s?tech|b\.?\s?com|m\.?\s?a|m\.?\s?sc|m\.?\s?eng|m\.?\s?ed|m\.?\s?tech|mba|bba|llb|llm|ph\.?\s?d|md|diploma|diplom|certificate|associate(?:'?s)?(?: degree)?|high school diploma|abitur|a[- ]levels?|gcses?|hnd|hnc|bts|cap|licence|foundation degree)\.?$/i;
    function school(i) {
      const is = t => SCHOOL.test(t) && !DEG0.test(t); let l = (i.text || '').split('\n').filter(Boolean), more = [];
      while (l.length && more.length < 2 && l[0].length < 55 && !/[.!?:]$|[\d:•]|^(?:relevant|grade|gpa|thesis|focus|honou?rs|modules|courses?|specialisation|key|main|with|minor)\b/i.test(l[0]) && !does((l[0].match(/^\p{L}+/u) || [''])[0].toLowerCase()) && (DEG0.test(l[0]) || more.some(x => DEG0.test(x)) || DEG0.test(i.role) || !i.org || DEG0.test(l[1] || ''))) more.push(l.shift());
      let q = [i.role, i.org, ...more].filter(Boolean).flatMap(t => { const c = t.split(/ (?:[–—-]|\|) /), e = t.split(/ (?:in )?at /); return c.length === 2 && is(c[1]) !== is(c[0]) ? c : e.length === 2 && is(e[1]) && !is(e[0]) ? e : [t]; });
      if (q.length === 1 && !i.org) { const m = q[0].match(/^((?:B\.?A|B\.?Sc|B\.?Eng|M\.?A|M\.?Sc|M\.?Eng|MBA|Ph\.?D|Bachelor|Master|Diploma)\b.*?) ((?:Universit\p{L}+|College|Institute|School|Academy) (?:of|for|at) \p{Lu}.*|(?:\p{Lu}[\p{L}'’.-]+ ){1,3}(?:University|College|School|Institute|Academy)\b.*)$/u); if (m) { q = [m[1], m[2]]; } }
      if (q.length === 2 && q[0] === i.role && i.org && (is(q[1]) || !is(q[0]))) return; const k = q.findIndex(is); if (k < 0 && (q.length < 2 || i.org)) { return; } if (k < 0 && more.length && !DEGREE.test(i.role) && more.some(x => DEG0.test(x))) { q.splice(q.indexOf(i.role), 1); q.unshift(''); }
      const org = k < 0 ? (q[0] === '' ? (q.shift(), i.role) : '') : q.splice(k, 1)[0], paren = org.match(/^(.+?) (\((?:hons|honours)\).*)$/i); if (paren) q.push(paren[2]); const d = q.findIndex(t => DEG0.test(t)), deg = d < 0 ? '' : q.splice(d, 1)[0], place = q.length > 1 && q.slice(1).find(t => /, /.test(t) && spot.test(t)); if (place) { q.splice(q.indexOf(place), 1); i.place ||= place; }
      const role = [deg, ...q].filter(Boolean).join(deg && q.length === 1 && !/^\(/.test(q[0]) ? ', ' : q.length > 1 ? ', ' : ' '); if (!role && !org) return; i.role = role; i.org = paren ? paren[1] : org; i.text = l.join('\n');
    }
    let order = 0;                                          // do the jobs start with the employer? Then the schools probably do too
    function entries(kind, list, title) {
      if (kind !== 'work' && kind !== 'edu' && list.filter(x => /^(?:19|20)\d\d \p{Lu}/u.test(x)).length > list.length * .5) list = list.map(x => x.replace(/^((?:19|20)\d\d) (?=\p{Lu}|\d)/u, '$1\t'));
      const long = Math.max(...list.map(l => l.length)), L = [];
      const dated = x => x !== undefined && !BULLET.test(x) && x.length < 130 && (x = x.replace(DROP, ' ').trim(), RANGE.test(x) || LIST.test(x) || FRONT.test(x)), lead = Math.min(2, Math.max(0, list.findIndex(dated)));
      if (kind === 'work') list = list.map(x => { const q = BULLET.test(x) ? null : x.match(UNIT); return q && isRole(q[1]) && !isFirm(q[1]) && !verbish(q[1]) && x.length < 150 ? x.replace(q[1] + ', ', q[1] + GLUE) : x; });
      if (kind === 'work') { const q = n => list[n] !== undefined && !BULLET.test(list[n]) && !dated(list[n]) && list[n].length < 80, only0 = x => x !== undefined && dated(x) && !/\p{L}{2}/u.test(x.replace(DROP, ' ').replace(RANGE, '').replace(LIST, '')), at = list.map((x, n) => only0(x) ? n : -1).filter(n => n >= 0), four = n => q(n - 1) && q(n - 2) && q(n - 3) && spot.test(list[n - 1].trim()) && !isRole(list[n - 1]) && !isFirm(list[n - 1]) && (isRole(list[n - 3]) || isRole(list[n - 2]) || isFirm(list[n - 2]) || isFirm(list[n - 3]));   // title, employer, place, date: four lines
        if (at.length && at[0] === 3 && at.every(four)) for (const n of at.reverse()) { list[n - 2] += '\t' + list[n - 1].trim(); list.splice(n - 1, 1); } }
      const own = z => z && z.length < 70 && !BULLET.test(z) && !DEGREE.test(z) && !dated(z);
      if (kind === 'edu') list = list.map((x, n) => { const q = BULLET.test(x) ? null : x.match(/(?:^|\t|: )([^,|\t]{3,50}), (\p{Lu}[^,|\t–—]{2,40}?)(?=$|\t| [–—|] )/u), z = list[n + 1]; return q && /\b(?:diploma|baccalaur\w+|certificate|degree|licence|apprenticeship|bachelor|master|[bm]\.?(?:sc|a|eng|tech)|hnd|hnc|bts|cap)\b/i.test(q[1]) && !SCHOOL.test(q[2]) && !PLACE.test(q[2]) && !/^(?:[A-Z]{2,6}|\p{Lu}\p{L}+)$/u.test(q[2]) && (/^ [–—|] (?!\D{0,12}(?:19|20)\d\d)/.test(x.slice(q.index + q[0].length)) || own(z) || dated(z) && own(list[n + 2]) || n && dated(list[n - 1]) && !DEGREE.test(list[n - 1]) && !own(z)) ? x.replace(q[1] + ', ', q[1] + GLUE) : x; });
      for (const [n, raw] of list.entries()) {                                     // join lines the page had wrapped
        const starts = lead && raw.length < 70 && /^\p{Lu}/u.test(raw) && (dated(list[n + 1]) || lead > 1 && dated(list[n + 2]));   // an employer above the next date
        const bul = BULLET.test(raw), t = raw.replace(BULLET, '').trim(), prev = L.at(-1);
        const clean = t.replace(START, '').replace(DROP, ' ').trim(), under = prev?.m && RANGE.test(prev.m[0]) && / \| /.test(t) && !RANGE.test(t), m = !bul && !under && !(prev?.bul && /^\p{Ll}/u.test(t)) && t.length < 130 && (clean.match(RANGE) || clean.match(LIST) || clean.match(FRONT));
        if (!bul && !m && !starts && !t.startsWith(START) && prev && !prev.m && (/^[\p{Ll}(]/u.test(t) && !/^\(hons/i.test(t) || prev.bul && long > 54 && prev.len > long * .72 && !/[.!?]$/.test(prev.t))) { prev.t = /[^\s]-$/.test(prev.t) ? knit(prev.t, t) : prev.t + ' ' + t; prev.len = raw.length; continue; }
        L.push({ t, bul, len: raw.length, m, head: m ? trim(clean.replace(m[0], '\t').replace(/(^|\t)\s*[^\p{L}\d]?[a-z](?=$|\t)/gu, '$1')) : '' });
      }
      const verb = t => does((t.match(/^\p{L}+/u) || [''])[0].toLowerCase()) && /^\S+ [\p{Ll}\d$€£]/u.test(t) && (/^\p{L}{3,}ed\b/iu.test(t) && t.split(' ').length > 3 || !isRole(t) && !isFirm(t)), first = L.findIndex(x => x.m), items = [];
      if (first < 0 && L.some(x => x.t.startsWith(START))) {                      // no dates at all: the style of the first lines shows where an entry begins
        for (const x of L) { const t = trim(x.t.replace(START, '')); if (x.t.startsWith(START) || !items.length) items.push(R.item({ role: t })); else { const i = items.at(-1); if (!x.bul && !i.org && !i.text && t.length < 70 && !/[.!?]$/.test(t)) i.org = t; else i.text += (i.text ? '\n' : '') + t; } }
        for (const i of items) { if (!i.org) { const c = i.role.replace(LEGAL, GLUE + '$1').split(/ [–—|-] |, (?=\p{Lu})/u); if (c.length === 2) [i.role, i.org] = c; else if ((kind === 'edu' ? SCHOOL.test(i.role) : isFirm(i.role)) && !isRole(i.role)) { i.org = i.role; i.role = ''; } } const f = kind === 'edu' ? t => SCHOOL.test(t) : isFirm; if (i.org && (f(i.role) && !f(i.org) || kind === 'work' && !isRole(i.role) && isRole(i.org))) [i.role, i.org] = [i.org, i.role]; }
      }
      else if (first < 0 && kind === 'edu' && L.length < 5 && L.filter(x => SCHOOL.test(x.t)).length === 1) { const i = R.item({ role: trim(L[0].t), text: L.slice(1).map(x => x.t).join('\n') }), c = i.role.split(/ [–—|] /); if (c.length > 1 && c.some(x => SCHOOL.test(x))) { const k = c.findIndex(x => SCHOOL.test(x)); i.org = c.splice(k, 1)[0]; i.role = c.join(', '); } else school(i); items.push(i); }
      else if (first < 0) items.push(...L.map(x => R.item({ role: trim(x.t) })));
      else {
        // How many lines stand above the first date is how many stand above every date in this section
        const spots = L.map((x, i) => x.m ? i : -1).filter(i => i >= 0), three = kind === 'edu' && first === 3 && spots.length > 1 && spots.every((i, n) => i - (n ? spots[n - 1] : -1) >= 4 && ![1, 2, 3].some(k => L[i - k].bul || L[i - k].t.length > 80)); const above = three ? 3 : kind === 'edu' && first === 3 && L.filter(x => x.m).length === 1 && !L.slice(0, 3).some(x => x.bul) && SCHOOL.test(L[0].t) ? 3 : first <= 3 && !L.slice(0, first).some(x => x.bul) ? Math.min(first, 2) : 0, starts = [];
        L.forEach((x, i) => { if (!x.m) return; let k = i; while (i - k < above && k > 0 && !L[k - 1].m && !L[k - 1].bul && !starts.some(s => s.at >= k - 1)) k--; starts.push({ at: i, from: k }); });
        starts.forEach((s, n) => {
          let place0 = ''; const x = L[s.at], aside = t => { const q = kind === 'work' && !place0 && t.match(/^(.+?)\t(.+)$/); if (q && spot.test(q[2]) && !isRole(q[2]) && !isFirm(q[2])) { place0 = q[2]; return q[1]; } return t; }, heads = [...L.slice(s.from, s.at).map(y => trim(aside(y.t))), x.head].filter(Boolean), body = L.slice(s.at + 1, starts[n + 1]?.from ?? L.length);
          const it = R.item({ from: (x.m[1] || '').trim(), to: (x.m[2] || (x.m.length > 2 && RANGE.test(x.m[0]) ? '' : x.m[1]) || '').trim() }); if (!RANGE.test(x.m[0]) && !x.m[2]) { if (kind === 'work' && !n && starts.length > 1 && starts.slice(1).every(q => RANGE.test(L[q.at].m[0])) && !/^\(?(?:19|20)\d\d\)?$/.test(it.from)) it.to = 'Present'; else { it.to = it.from; it.from = ''; } }
          if (place0) it.place = place0;
          const only = heads.length === 1 && s.at - s.from === 0 && spot.test(heads[0]) && !isRole(heads[0]) && !isFirm(heads[0]) && body[1] && !body[0].bul && !body[1].bul && !/\d/.test(body[1].t) && (isRole(body[0].t) || isFirm(body[0].t) || kind === 'edu') && body[0].t.length < 70 && body[1].t.length < 70 && !verb(body[1].t);
          if (only) { it.place = heads.shift(); heads.push(trim(body.shift().t)); }                // "2019 – 2024 | Aarhus" above title and employer
          const full = heads.length === 1 && / \| |, \p{Lu}| (?:at|bei|[–—]) \p{Lu}/u.test(heads[0]) && heads[0].split(/\s+\|\s+|, (?=\p{Lu})| at | bei |\s+[–—]\s+/u).some(isRole) && body[0] && !spot.test(body[0].t);
          while (!full && !(kind === 'edu' && heads.length && SCHOOL.test(heads[0]) && DEGREE.test(heads[0]) && /, | [–—|-] | at /.test(heads[0])) && heads.length < 2 && body[0] && !(kind === 'work' && heads.length && verb(body[0].t)) && !body[0].bul && body[0].t.length < (/ \| /.test(body[0].t) ? 140 : 80) && (!/[.!?]$/.test(body[0].t) || isFirm(body[0].t) && body[0].t.length < 45)) heads.push(trim(body.shift().t));
          if (kind === 'work' && heads.length === 2 && spot.test(heads[1]) && !isRole(heads[1]) && !isFirm(heads[1]) && !isRole(heads[0]) && body[0] && !body[0].bul && body[0].t.length < 60 && isRole(body[0].t) && !verb(body[0].t) && !/[.!?]$/.test(body[0].t)) { it.place = heads[1]; heads[1] = trim(body.shift().t); }
          heads.forEach((h, i) => heads[i] = h.replace(/^(.{3,90}?\b(?:Inc|Ltd|LLC|Corp|GmbH|Limited|PLC|S\.A|B\.V|AG|SE|Labs?|Group|Bank|Company|Hospital|Solutions|Systems|Technologies|Software|Hotel|Center|Centre|Services|Consulting|Partners)\b\.?) (\p{Lu}[\p{Ll}.-]+(?: \p{Lu}[\p{Ll}.-]+){0,2}, (?:[A-Z]{2}|\p{Lu}\p{Ll}[\p{L} ]{2,20}))$/u, (m, x, y) => isRole(y) || isFirm(y) || SCHOOL.test(y) || PLACE.test(y) || DEGREE.test(y) ? m : `${x}, ${y}`).replace(/^(.{5,60}\p{Ll})(?<!\b(?:St|Dr|Mr|Ms|Inc|Ltd|Corp|Co))\. (\p{Lu}\p{Ll}{2,20})$/u, '$1, $2').replace(/^(.{3,50}\b(?:Inc|Ltd|LLC|Corp|GmbH|Limited|PLC|S\.A|B\.V|N\.V|S\.r\.l|Srl|AG|SE|A\/S|AS|AB|Oy)\b\.?) (\p{Lu}\p{Ll}{2,18}(?: \p{Lu}\p{Ll}{2,18})?)$/u, (m, x, y) => isRole(y) || isFirm(y) ? m : `${x}, ${y}`).replace(LEGAL, GLUE + '$1')); let [a = '', ...b] = heads;
          if (b.length === 1 && / \| /.test(b[0])) {                                 // "Company | what it does | City, Country | part-time"
            const c = b[0].split(/\s+\|\s+/), k = c.findIndex((y, i) => i && spot.test(y) && /,/.test(y)), z = k > 0 ? k : c.length === 2 && spot.test(c[1]) ? 1 : c.length;
            it.role = a; it.org = c.slice(0, z).join(' | '); it.place = c.slice(z).join(' | '); it.text = body.map(y => y.t.replace(/\t/g, ' ')).join('\n'); items.push(it); return;
          }
          const good = kind === 'edu' ? t => DEGREE.test(t) || /\b(?:diploma|baccalaur\w+|b\.?com|b\.?tech|hnd|hnc|cap|bts|licence|laurea|gce|matura|technician in|state exam)\b/i.test(t) : isRole, firm = kind === 'edu' ? t => SCHOOL.test(t) || isFirm(t) && !good(t) : isFirm;
          if (b.length === 1 && spot.test(b[0]) && !isRole(b[0]) && !isFirm(b[0]) && / \| /.test(a)) { const c = a.split(/\s+\|\s+/); if (c.length === 2) { a = c[0]; it.place = b[0]; b = [c[1]]; } }
          // "Buyer at Douro Foods", then the place in the next line
          const by = a.match(/^(.{3,70}?) (?:at|@|bei|chez|à|presso|hos|bij|en|som|vid) (\p{Lu}.+)$/u); if (by && kind === 'work' && !b.length && firm(by[1]) && good(by[2]) && !firm(by[2])) { a = by[2].replace(/\.$/, ''); b = [by[1]]; }
          else if (by && !firm(by[1]) && (good(by[1]) || !b.length || b.every(x => spot.test(x)))) { a = by[1]; b = [by[2], ...b]; }
          else if (!b.length && kind === 'work' && a.split(/ [|–—·] /).length === 2 && a.split(/ [|–—·] /).filter(isRole).length === 1) { const c = a.split(/ [|–—·] /), r = c.findIndex(isRole), o = c[1 - r].match(/^(.+?), (\p{Lu}[\p{L}. -]+(?:, \p{Lu}[\p{L}. ]+)?)$/u); a = c[r]; b = [o ? o[1] : c[1 - r]]; if (o) it.place ||= o[2]; it.fixed = true; }
          else if (!b.length) { const c = a.split(/\s+\|\s+|\s+[–—]\s+|\s+-\s+|\s*·\s*|, (?=\p{Lu}|[\w-]+(?:\.[\w-]+)*\.(?:com|de|org|net|io|co|eu)\b)/u).filter(x => /[\p{L}\d]/u.test(x)); if (c.length > 1) { a = c.shift(); b = c; } }
          else if (b.length === 1 && (/^[^,]+, \p{Lu}/u.test(a) && !/, /.test(b[0]) && firm(a) && !firm(b[0]))) { /* "Douro Foods, Porto" above "Buyer" */ }
          // "Nurse, Hospital (2020 – 2024)" with the place in the next line
          if (b.length === 1 && spot.test(b[0]) && !isFirm(b[0]) && !TITLE.test(b[0])) { const c = a.match(/^([^,]{3,60}), (\p{Lu}.{2,60})$/u); if (c && good(c[1]) && !good(c[2])) { a = c[1]; b = [c[2], b[0]]; } }
          b = b.flatMap((x, i) => i || !/\s+[|–—]\s+/.test(x) ? [x] : x.split(/\s+[|–—]\s+/));
          if (kind === 'edu') { const l = [a, ...b.flatMap(x => x.split(/, (?=\p{Lu})/u))], k = l.findIndex((x, i) => i && firm(x)); if (k > 1 && !firm(a)) { a = l.slice(0, k).join(', '); b = l.slice(k); } }
          let org = b.join(', ');
          // a point for "title first", a point against for "employer first"; unclear entries follow the others
          const sure = it.fixed ? 9 : org ? (good(a) && !firm(a) ? 1 : 0) - (firm(a) && !good(a) ? 1 : 0) + (firm(org) && !good(b[0]) ? 1 : 0) - (good(b[0]) && !firm(b[0]) ? 1 : 0) : 0;
          delete it.fixed; it.role = a; it.org = org; it.sure = sure;
          if (org && body[0] && !body[0].bul && body[0].t.length < 45 && above > 1 && spot.test(body[0].t) && !Improve.V.has(body[0].t.split(' ')[0].toLowerCase())) it.place = body.shift().t;
          if (kind === 'work' && !it.place && it.org && body[0] && !body[0].bul && (body.length === 1 || body[1].bul) && body[0].t.trim().split(/[ ,]+/).length < 5 && spot.test(body[0].t.trim()) && !isRole(body[0].t) && !isFirm(body[0].t) && !verb(body[0].t)) it.place = body.shift().t.trim();
          it.text = body.map(y => y.t.replace(/\t/g, ' ')).join('\n'); items.push(it);
        });
        let vote = items.reduce((n, i) => n + Math.sign(i.sure || 0), 0); if (kind === 'work') order = vote; else if (kind === 'edu' && !vote) vote = order;
        for (const i of items) {
          if (i.sure === undefined) continue; if (i.org && (i.sure < 0 || !i.sure && vote < 0)) { const [first, ...more] = i.org.split(/, (?=\p{Lu})/u); let o = i.role; if (more.length && !i.place && kind === 'work' && more.every(x => spot.test(x))) { i.place = more.join(', '); i.role = first; } else i.role = i.org; i.org = o; } delete i.sure;
          const dot = i.org.match(/^(.+?) [·•] ([^·•]+)$/u); if (dot && !i.place && spot.test(dot[2])) { i.org = dot[1]; i.place = dot[2]; }
          const c = i.org.match(/^([^,]+), (\p{Lu}[\p{L} .'-]{1,28}(?:, \p{Lu}[\p{L}. -]{1,20})?)$/u); if (c && !i.place && !FIRM.test(c[2])) { i.org = c[1]; i.place = c[2]; }
          const k = i.org.match(/^(.+?) \((\p{Lu}[^()]{1,34})\)$/u); if (k && !i.place && spot.test(k[2]) && !PART.test(k[2]) && !FIRM.test(k[2])) { i.org = k[1]; i.place = k[2]; }
        }
        if (kind === 'edu') items.forEach(school);
        const before = L.slice(0, starts[0].from); if (before.length) items.unshift(...before.map(x => R.item({ role: trim(x.t) })));
      }
      for (const i of items) for (const k of ['role', 'org', 'place', 'text']) if (i[k]) i[k] = i[k].replaceAll(GLUE, ', ').replaceAll(START, '').split('\n').filter(x => /[\p{L}\d]/u.test(x)).join('\n');
      if (items.length) d.sections.push(R.section(kind, { items, title: title || '' }));
    }
    const lead = t => { const l = t.split('\n'), q = /^(\p{Lu}[^:.|\n]{2,42}):\s+(?=\S)/u; return l.filter(x => q.test(x) && !/^key modules|^main subjects/i.test(x)).length > 1 ? l.map(x => x.replace(q, '**$1:** ')).join('\n') : t; };
    for (const k of ['work', 'edu', 'projects', 'volunteer', 'certs']) if (sec[k]?.length) entries(k, sec[k], names[k]);
    if (!sec.edu) { const w = d.sections.find(s => s.kind === 'work'), out = w ? w.items.filter(i => SCHOOL.test(i.role + ' ' + i.org) && !isRole(i.role) && !isRole(i.org) || DEG0.test(i.role)) : []; if (out.length && out.length < w.items.length) { w.items = w.items.filter(i => !out.includes(i)); out.forEach(i => { if (SCHOOL.test(i.role) && !SCHOOL.test(i.org)) [i.role, i.org] = [i.org, i.role]; }); d.sections.push(R.section('edu', { items: out })); } }
    for (const x of extra) if (x.l.length) entries('custom', x.l, x.title);
    for (const s of d.sections) for (const i of s.items) i.text = lead(i.text);
    if (sec.skills) sec.skills = sec.skills.reduce((l, x) => { if (l.length && /^\p{Ll}/u.test(x) && !/[,;]\s*$/.test(l.at(-1)) && !/[,;\t]/.test(x) && x.length < 40) l[l.length - 1] += ' ' + x; else l.push(x); return l; }, []);
    const G = (sec.skills || []).map(x => x.replace(BULLET, '').replace(/^(\p{L}[^,:\t]{1,30})\t(?=[^\t,]+,[^\t]+$)/u, '$1: ')), gl = /^[^,:|]{2,45}:\s+\S/;
    if (G.filter(x => gl.test(x)).length > 1) d.sections.push(R.section('skills', { text: G.reduce((l, x) => { if (gl.test(x) || !l.length) l.push(x); else l[l.length - 1] += ' ' + x; return l; }, []).join('\n').replace(/\t/g, ' ') }));
    else if (sec.skills) d.sections.push(R.section('skills', { text: sec.skills.map(x => x.replace(/[●○•◦★☆■□▪▫█░▓|]{3,}/g, ',').replace(BULLET, '').replace(/^[\p{L} &\/-]{2,24}:\s*/u, '')).filter((x, i, l) => l.length < 2 || !HEAD.skills.test(plain(x))).join(',').replace(/[•·▪●\t|;\n]/g, ',').split(',').map(x => x.trim().replace(/^(?:[^\p{L}\p{N}(.]|0(?= \p{L}{2}))\s+/u, '').replace(/^\p{Ll}(?: (?=\p{Lu})|$)/u, '')).filter(Boolean).join(', ') }));
    if (sec.langs) {
      const LEVEL = 'native|native speaker|mother tongue|fluent|basic|beginner|elementary|intermediate|advanced|professional|conversational|[abc][12]';
      const LV = /^(native|fluent|basic|beginner|intermediate|advanced|professional|conversational|mother tongue|muttersprache|fließend|gut|sehr gut|grundkenntnisse|verhandlungssicher|[abc][12])\b.*$/i, out = [];
      const LVL = x => LV.test(x.replace(/^\(/, '')); for (let n = 1; n < sec.langs.length; n++) { let a = sec.langs[n - 1].split('\t'), b = sec.langs[n].split('\t'); if (a.length !== b.length || a.length === 1) { const p1 = a.join(' ').trim().split(/\s+/), p2 = b.length === p1.length ? b : b.join(' ').trim().split(/\s+/); if (p1.length > 1 && p1.length === p2.length && p1.every(w => /^\p{Lu}\p{Ll}{2,}$/u.test(w) && !LVL(w))) { a = p1; b = p2; } } if (a.length === b.length && a.length > 1 && b.every(LVL) && !a.some(LVL)) sec.langs.splice(n - 1, 2, a.map((x, i) => x + '\t' + b[i]).join('\t')); }
      for (const x of sec.langs.map(l => l.replace(/(^|\t)\(([^()]+)\)(?=\t|$)/g, '$1$2')).filter(l => /\p{L}{2}|\b[ABC][12]\b/u.test(l)).flatMap(l => l.replace(BULLET, '').replace(/\b(?:fluency|level|proficiency|niveau)\s*:\s*/gi, '').replace(new RegExp(`(?<=\\b(?:${LEVEL})\\)?) +(?=\\p{Lu}\\p{Ll}{3,})(?!(?:${LEVEL})\\b)`, 'giu'), '\t').split(/[,;•|\t]/)).map(x => x.trim()).filter(Boolean)) {
        if (LV.test(x) && out.length && !out.at(-1).level) { out.at(-1).level = x; continue; }
        const m = x.match(/^(\p{L}+)\s*(?:[:(–-]\s*)?(.*?)\)?$/u); out.push(R.item({ name: m ? m[1] : x, level: m ? m[2] : '' }));
      }
      if (out.length) d.sections.push(R.section('langs', { items: out }));
    }
    for (const k of ['interests', 'refs']) if (sec[k]) d.sections.push(R.section(k, { text: sec[k].join('\n') }));
    for (const k of ['work', 'edu', 'skills']) if (!d.sections.some(s => s.kind === k)) d.sections.push(R.section(k));
    if (!p.role) { const w = d.sections.find(s => s.kind === 'work')?.items[0]; if (w?.role && isRole(w.role) && w.role.length < 60) p.role = w.role; }
    // Same order as in the uploaded file, for the sections it named itself
    const at = s => { const i = seq.indexOf(s.kind); return i < 0 ? 99 : i; }, inOrder = d.sections.filter(s => seq.includes(s.kind)).sort((a, b) => at(a) - at(b)); d.sections = d.sections.map(s => seq.includes(s.kind) ? inOrder.shift() : s);
    return { ...R.clean(d), id: d.id };
  }

  // One file, or several pictures of one resume
  async function read(files, progress) {
    files = files instanceof Blob ? [files] : [...files]; const file = files[0]; photo = ''; tell = progress || (() => {});
    if (files.some(f => f.size > 25e6)) throw Error('big');
    const sig = String.fromCharCode(...new Uint8Array(await file.slice(0, 4).arrayBuffer())), pic = /^image\//.test(file.type) || /\.(jpe?g|png|webp|heic|bmp)$/i.test(file.name);
    if (sig === '%PDF' && !read.raw) { const own = await mine(file); if (own) { await pdf(file).catch(() => {}); if (photo) own.p.photo = photo; photo = ''; found = []; return own; } }
    let l = sig === '%PDF' ? await pdf(file) : sig.startsWith('PK') ? await docx(file) : pic ? await pictures(files) : /\.txt$/i.test(file.name) ? (await file.text()).split('\n') : null;
    const seen = !!reader; if (reader) { reader.terminate(); reader = null; }
    if (!l) throw Error('type');
    if (l.join('').replace(/\s/g, '').length < 40) throw Error('empty');
    l = l.map(dates); const out = Object.assign(finish(l), seen ? { scanned: true } : {});
    if (seen) { // a name the reader could not make out is better left empty than wrong
      const q = out.doc?.p || out.p; if (q?.name) { const box = q.email.split('@')[0].toLowerCase(), w = q.name.split(' '); for (let i = 0; i < w.length - 1; i++) { const j = (w[i] + w[i + 1]).toLowerCase(); if (j.length > 4 && box.includes(j) && !box.includes(w[i].toLowerCase() + '.')) { w.splice(i, 2, w[i] + w[i + 1]); break; } } q.name = w.join(' '); if (!w.some(x => /^\p{L}[\p{L}'’-]{2,}$/u.test(x)) || /[^\p{L}\p{M}\s.,'’-]/u.test(q.name)) q.name = ''; }
    }
    return out;
  }
  function finish(l) {
    const d = sort(l); for (const u of found) { const x = u.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''); if (![d.p.link1, d.p.link2].some(y => y && (y.includes(x) || x.includes(y.replace(/^https?:\/\/(www\.)?/i, ''))))) { if (!d.p.link1) d.p.link1 = x; else if (!d.p.link2) d.p.link2 = x; } } found = [];
    if (photo) d.p.photo = photo; photo = ''; return d;
  }
  const paste = t => { found = []; photo = ''; styled = new Set(); flat = new Set(); strong = new Set(); sure = false; return finish(t.replace(/\r/g, '').split('\n').map(dates)); };
  const lines = f => pictures([f]);                         // for tests: the raw lines of a picture
  return { read, paste, sort, lines };
})();

// Makes the PDF directly from the finished pages: real text, embedded fonts, links, headings for screen readers.
// The browser does the layout; this file only copies every letter's position. No library, no print window.
const Pdf = (() => {
  const base = document.currentScript.src, PT = 72 / 96, enc = new TextEncoder();
  const FILES = Object.fromEntries(Resume.FONTS.map(f => [f, { 'Source Sans': 'source-sans-3', 'Source Serif': 'source-serif-4', Lato: 'lato2' }[f] || f.toLowerCase().replace(/ /g, '-')])), FULL = ['Source Sans', 'Source Serif', 'Figtree', 'Gabarito'];   // these four come in five weights, the others in two
  const n = x => { const s = x.toFixed(3); return s.includes('.') ? s.replace(/\.?0+$/, '') : s; }, hex = (x, l = 4) => x.toString(16).toUpperCase().padStart(l, '0');
  const cache = new Map();

  // ---------- fonts ----------
  function parse(buf) {
    const d = new DataView(buf), T = {}; for (let i = 0, k = d.getUint16(4); i < k; i++) { const o = 12 + i * 16; T[String.fromCharCode(...new Uint8Array(buf, o, 4))] = d.getUint32(o + 8); }
    const em = d.getUint16(T.head + 18), box = [36, 38, 40, 42].map(o => d.getInt16(T.head + o)), asc = d.getInt16(T.hhea + 4), desc = d.getInt16(T.hhea + 6), nh = d.getUint16(T.hhea + 34), count = d.getUint16(T.maxp + 4);
    const width = g => d.getUint16(T.hmtx + 4 * Math.min(g, nh - 1)) * 1000 / em, map = new Map();
    for (let i = 0, k = d.getUint16(T.cmap + 2); i < k; i++) {
      const s = T.cmap + d.getUint32(T.cmap + 8 + i * 8), f = d.getUint16(s);
      if (f === 4) { const c = d.getUint16(s + 6) / 2; for (let j = 0; j < c; j++) { const e = d.getUint16(s + 14 + j * 2), a = d.getUint16(s + 16 + c * 2 + j * 2), dl = d.getUint16(s + 16 + c * 4 + j * 2), p = s + 16 + c * 6 + j * 2, r = d.getUint16(p); for (let u = a; u <= e && u < 0xFFFF; u++) { let g = r ? d.getUint16(p + r + (u - a) * 2) : u; if (g || !r) g = (g + dl) & 0xFFFF; if (g) map.set(u, g); } } }
      if (f === 12) for (let j = 0, c = d.getUint32(s + 12); j < c; j++) { const o = s + 16 + j * 12, a = d.getUint32(o), e = d.getUint32(o + 4), g = d.getUint32(o + 8); for (let u = a; u <= e; u++) map.set(u, g + u - a); }
    }
    return { buf, em, box: box.map(v => v * 1000 / em), asc: asc * 1000 / em, desc: desc * 1000 / em, width, map, count, used: new Map() };
  }
  // Letters outside the main files, in the same order as css/fonts-more.css
  const NONE = ['DM Sans', 'Figtree', 'Gabarito', 'Jost', 'Lato', 'Libre Baskerville', 'PT Serif', 'Poppins', 'Rubik'], base2 = f => Resume.FONTS.indexOf(f) >= Resume.FONTS.indexOf('Source Serif') ? 'tinos' : 'arimo';
  const more = (f, u) => [...(u === 0x9F3 ? ['taka'] : u >= 0x370 && u < 0x400 ? [base2(f) + '-greek'] : u >= 0x400 && u < 0x530 ? [base2(f) + '-cyrillic', base2(f) + '-cyrillic-ext'] : u < 0x250 || u >= 0x300 && u < 0x370 || u >= 0x1E00 && u < 0x1F00 || u === 0x20AB ? [(NONE.includes(f) ? base2(f) : FILES[f]) + '-vietnamese'] : []), 'signs'];
  function load(family, weight, set) {
    if (set.file) { const w = weight < 600 ? 400 : 700; return fetched(`${set.file}-${w}`); }
    if (!FULL.includes(family)) weight = weight < 600 ? 400 : 700; return fetched(`${FILES[family]}-${set}-${weight}`);
  }
  function fetched(key) {
    if (!cache.has(key)) cache.set(key, fetch(new URL(`../fonts/pdf/${key}.ttf`, base)).then(r => { if (!r.ok) throw Error('font'); return r.arrayBuffer(); }).then(parse).catch(e => { cache.delete(key); throw e; }));
    return cache.get(key);
  }

  // ---------- small helpers ----------
  function color(s) {
    if (!s || s === 'transparent') return null;
    const v = (s.match(/-?[\d.]+(?:e-?\d+)?%?/g) || []).map(x => x.endsWith('%') ? parseFloat(x) / 100 : +x), srgb = s.startsWith('color(');
    if (v.length > 3 && v[3] < .02) return null;
    return v.slice(0, 3).map(x => srgb ? x : x / 255);
  }
  const mix = (c, k) => c.map(x => 1 - (1 - x) * k), rgb = c => c.map(n).join(' ') + ' rg';
  const flate = async bytes => { if (!window.CompressionStream) return null; return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer()); };
  const str = s => '<FEFF' + [...s].flatMap(c => { const u = c.codePointAt(0); return u > 0xFFFF ? [0xD800 + (u - 0x10000 >> 10), 0xDC00 + (u - 0x10000 & 1023)] : [u]; }).map(u => hex(u)).join('') + '>';
  const K = .5523;
  function shape(x, y, w, h, r, H) {                        // rounded box; r = [tl, tr, br, bl] in px
    const X = v => n(v * PT), Y = v => n((H - v) * PT); r = r.map(v => Math.min(v, w / 2, h / 2)); const [a, b, c, d] = r;
    if (!a && !b && !c && !d) return `${X(x)} ${Y(y + h)} ${n(w * PT)} ${n(h * PT)} re`;
    const cv = (x1, y1, x2, y2, x3, y3) => `${X(x1)} ${Y(y1)} ${X(x2)} ${Y(y2)} ${X(x3)} ${Y(y3)} c`, R = x + w, B = y + h, k = 1 - K;
    return [`${X(x + a)} ${Y(y)} m`, `${X(R - b)} ${Y(y)} l`, cv(R - b * k, y, R, y + b * k, R, y + b), `${X(R)} ${Y(B - c)} l`, cv(R, B - c * k, R - c * k, B, R - c, B), `${X(x + d)} ${Y(B)} l`, cv(x + d * k, B, x, B - d * k, x, B - d), `${X(x)} ${Y(y + a)} l`, cv(x, y + a * k, x + a * k, y, x + a, y)].join('\n') + ' h';
  }
  const radii = (cs, w, h) => ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map(k => { const v = cs[`border${k}Radius`].split(' ')[0]; return v.endsWith('%') ? parseFloat(v) / 100 * Math.min(w, h) : parseFloat(v) || 0; });

  // Icon outlines: only absolute M, L, H, V, C and Z, scaled into their box
  function outline(d, X, Y) {
    const o = [], t = d.match(/[MLHVCZ]|-?[\d.]+/g); let i = 0, c = '', x = 0, y = 0; const v = () => +t[i++], pt = () => { x = v(); y = v(); return `${X(x)} ${Y(y)}`; };
    while (i < t.length) { if (/[A-Z]/.test(t[i])) c = t[i++]; if (c === 'Z') o.push('h'); else if (c === 'M') { o.push(pt() + ' m'); c = 'L'; } else if (c === 'L') o.push(pt() + ' l'); else if (c === 'H') { x = v(); o.push(`${X(x)} ${Y(y)} l`); } else if (c === 'V') { y = v(); o.push(`${X(x)} ${Y(y)} l`); } else if (c === 'C') o.push(`${pt()} ${pt()} ${pt()} c`); }
    return o.join('\n');
  }

  // ---------- reading one page ----------
  async function read(sheet, doc, left) {
    const O = sheet.getBoundingClientRect(), H = O.height, W = O.width, MM = 96 / 25.4, bg = [], runs = [], dots = [], links = [], photos = [], at = e => { const r = e.getBoundingClientRect(); return { x: r.left - O.left, y: r.top - O.top, w: r.width, h: r.height }; };
    const main = color(doc.color.replace(/^#(..)(..)(..)$/, (m, a, b, c) => `rgb(${parseInt(a, 16)}, ${parseInt(b, 16)}, ${parseInt(c, 16)})`)), box = (c, ...a) => { if (c) bg.push(rgb(c) + '\n' + shape(...a, H) + ' f'); }, tri = (c, p) => bg.push(rgb(c) + '\n' + p.map(([x, y], i) => `${n(x * PT)} ${n((H - y) * PT)} ${i ? 'l' : 'm'}`).join('\n') + ' h f');
    const T = sheet.className, head = sheet.querySelector('header');
    if (T.includes('t-spine')) box(main, 0, 0, 8 * MM, H, [0, 0, 0, 0]);
    if (T.includes('t-frame')) { const a = 8 * MM, t = .4 * MM; for (const q of [[a, a, W - 2 * a, t], [a, H - a - t, W - 2 * a, t], [a, a, t, H - 2 * a], [W - a - t, a, t, H - 2 * a]]) box(main, ...q, [0, 0, 0, 0]); }
    if (T.includes('t-kite') && head) { tri(mix(main, .28), [[W - 30 * MM, 0], [W, 0], [W, 60 * MM]]); tri(main, [[W - 52 * MM, 0], [W, 0], [W, 44 * MM]]); }
    for (const e of sheet.querySelectorAll('*')) {
      const cs = getComputedStyle(e); if (cs.display === 'none') continue; const b = at(e); if (!b.w || !b.h) continue;
      if (e.tagName === 'path') continue;
      if (e.tagName === 'svg') { const c = color(cs.fill === 'currentcolor' ? cs.color : cs.fill) || color(cs.color), k = b.w / 24; bg.push(rgb(c)); for (const q of e.children) bg.push(outline(q.getAttribute('d'), v => n((b.x + v * k) * PT), v => n((H - b.y - v * k) * PT)) + ' f*'); continue; }
      const clip = cs.clipPath.startsWith('polygon') && [...cs.clipPath.matchAll(/(-?[\d.]+)% (-?[\d.]+)%/g)];
      if (clip) { tri(color(cs.backgroundColor), clip.map(m => [b.x + m[1] / 100 * b.w, b.y + m[2] / 100 * b.h])); continue; }
      box(color(cs.backgroundColor), b.x, b.y, b.w, b.h, radii(cs, b.w, b.h));
      for (const [s, x, y, w, h] of [['Top', b.x, b.y, b.w, 0], ['Bottom', b.x, b.y + b.h, b.w, 0], ['Left', b.x, b.y, 0, b.h], ['Right', b.x + b.w, b.y, 0, b.h]]) { const t = parseFloat(cs[`border${s}Width`]); if (t && cs[`border${s}Style`] !== 'none') box(color(cs[`border${s}Color`]), s === 'Right' ? x - t : x, s === 'Bottom' ? y - t : y, w || t, h || t, [0, 0, 0, 0]); }
      if (e.tagName === 'LI' && cs.backgroundImage.includes('radial')) { const f = parseFloat(cs.fontSize), s = parseFloat(cs.backgroundSize) || .34 * f, r = .46 * s; box(color((cs.backgroundImage.match(/(rgba?|color)\([^)]*\)/) || [])[0]) || main, b.x + (parseFloat(cs.backgroundPositionX) || .15 * f) + s / 2 - r, b.y + (parseFloat(cs.backgroundPositionY) || .56 * f) + s / 2 - r, 2 * r, 2 * r, [r, r, r, r]); }
      if (T.includes('t-timeline') && e.matches('.main .eh')) dots.push(() => { const f = parseFloat(cs.fontSize), o = 3 * MM * .475; box(main, b.x + 1.5 * MM - o, b.y + .2 * f + 1.5 * MM - o, 2 * o, 2 * o, [o, o, o, o]); });
      if (e.classList.contains('cols') && T.includes('t-awning') && head) for (let x = 0, r = 5.25 * MM, y = b.y - .1 * MM; x < b.w; x += 2 * r) { const o = r * .985; bg.push(`q 0 0 ${n(W * PT)} ${n((H - y) * PT)} re W n\n${rgb(main)}\n${shape(x + r - o, y - o, 2 * o, 2 * o, [o, o, o, o], H)} f Q`); }
      if (e.classList.contains('side') && T.includes('t-fold')) box(main, T.includes('o-left') ? b.x + b.w - .3 * MM : b.x, b.y + 16 * MM, .3 * MM, b.h - 32 * MM, [0, 0, 0, 0]);
      if (e.tagName === 'H2' && T.includes('t-column') && /h-(auto|caps)( |$)/.test(T) && !/h-(plain|line|bar|above|solid|tint|pill|short)( |$)/.test(T)) { const r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect(), g = parseFloat(cs.fontSize), y = b.y + (b.h - parseFloat(cs.paddingBottom)) / 2; box(main, b.x, y, t.left - O.left - g - b.x, .25 * MM, [0, 0, 0, 0]); box(main, t.right - O.left + g, y, b.x + b.w - (t.right - O.left + g), .25 * MM, [0, 0, 0, 0]); }
      if (e.tagName === 'IMG') photos.push({ e, b, r: radii(cs, b.w, b.h) });
      if (e.tagName === 'A') for (const r of e.getClientRects()) links.push({ url: e.href, x: r.left - O.left, y: r.top - O.top, w: r.width, h: r.height });
    }
    dots.forEach(f => f());
    // Text: one entry per line and style, with the exact place of every letter
    const walk = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT), range = document.createRange();
    for (let t; (t = walk.nextNode());) {
      if (!t.data.trim()) continue; const p = t.parentElement, cs = getComputedStyle(p); if (cs.display === 'none' || !p.getClientRects().length) continue;
      const weight = Math.min(800, Math.max(400, Math.round(cs.fontWeight / 100) * 100)), size = parseFloat(cs.fontSize), role = p.closest('h1,h2,li,p,.r,.o,.d,span,div'), el = p.closest('h1') || p.closest('h2') || p.closest('li') || role; let run = null, off = 0;
      for (const ch of t.data) {
        range.setStart(t, off); range.setEnd(t, off += ch.length); const l = range.getClientRects(), r = l[l.length - 1];
        if (!r || (!r.width && /\s/.test(ch))) continue;
        if (!run || Math.abs(r.top - run.top) > 2) { run = { top: r.top, h: r.height, y: r.top - O.top, size, weight, family: (cs.fontFamily.match(/^"?([^",]+)/) || [])[1] || doc.font, color: color(cs.color) || [0, 0, 0], el, c: [] }; runs.push(run); }
        if (/[\u00ad\u200b-\u200d\u2060\ufe00-\ufe0f\ufeff]/.test(ch)) continue;                    // marks nobody sees
        if (/\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Regional_Indicator}/u.test(ch) && ch.codePointAt(0) > 0xFFFF) { left.add(ch); continue; }   // small coloured pictures are left out
        const s = ch === '\u2010' || ch === '\u2011' ? '-' : /[\ufb00-\ufb06]/.test(ch) ? ch.normalize('NFKC') : cs.textTransform === 'uppercase' ? ch.toUpperCase() : ch; run.c.push({ s: /\s/.test(s) ? ' ' : s, x: r.left - O.left, w: r.width });
      }
    }
    return { W, H, bg, runs, links, photos };
  }
  async function jpeg(img) {                                // photo as JPEG bytes
    await (img.decode?.() ?? 0); let u = img.src; if (!u.startsWith('data:image/jpeg')) { const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0); u = c.toDataURL('image/jpeg', .9); }
    return { bytes: Uint8Array.from(atob(u.split(',')[1]), c => c.charCodeAt(0)), w: img.naturalWidth, h: img.naturalHeight };
  }

  // ---------- writing the file ----------
  async function make(doc, view = 'resume') {
    await Resume.ready(doc); const left = new Set(); const stage = document.createElement('div'); stage.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;z-index:-1;pointer-events:none'; stage.setAttribute('aria-hidden', 'true');
    const sheets = Resume.pages(doc, view); stage.append(...sheets); document.body.append(stage); let P;
    try { P = []; for (const s of sheets) { const q = await read(s, doc, left); for (const f of q.photos) f.img = await jpeg(f.e); P.push(q); } } finally { stage.remove(); }

    const fonts = new Map();                                 // font key -> font data
    const pick = async (family, weight, ch) => { const u = ch.codePointAt(0); for (const set of ['latin', 'latin-ext', ...more(family, u).map(file => ({ file }))]) { const f = await load(family, weight, set); if (f.map.has(u)) { const key = set.file ? set.file + (weight < 600 ? 4 : 7) : family + set + weight; if (!fonts.has(key)) fonts.set(key, { ...f, used: new Map(), id: 'F' + fonts.size, name: set.file ? `${set.file}-${weight < 600 ? 400 : 700}` : `${FILES[family]}-${weight}${set === 'latin' ? '' : 'x'}` }); return fonts.get(key); } } const e = Error('letters'); e.ch = ch; throw e; };

    const obj = [null], parts = [], add = body => obj.push(body) - 1, stream = async (dict, bytes, raw) => { const z = raw ? null : await flate(bytes); return add({ dict: `${dict}${z ? ' /Filter /FlateDecode' : ''} /Length ${(z || bytes).length}`, bytes: z || bytes }); };
    const catalog = add(''), tree = add(''), root = add(''), docEl = add(''), res = add(''), pageIds = P.map(() => add('')), kids = [], parents = [], images = [];
    let list = null;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], o = [`/Artifact BMC\nq\n${p.bg.join('\n')}\nQ\nEMC`], marks = [], els = new Map(), X = v => n(v * PT), Y = v => n((p.H - v) * PT);
      for (const f of p.photos) {
        const id = await stream(`/Type /XObject /Subtype /Image /Width ${f.img.w} /Height ${f.img.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, f.img.bytes, true), k = Math.max(f.b.w / f.img.w, f.b.h / f.img.h), w = f.img.w * k, h = f.img.h * k; images.push(id);
        o.push(`/Artifact BMC\nq\n${shape(f.b.x, f.b.y, f.b.w, f.b.h, f.r, p.H)} W n\n${n(w * PT)} 0 0 ${n(h * PT)} ${X(f.b.x - (w - f.b.w) / 2)} ${Y(f.b.y + f.b.h + (h - f.b.h) / 2)} cm\n/I${id} Do\nQ\nEMC`);
      }
      for (const r of p.runs) {
        while (r.c.length && r.c.at(-1).s === ' ') r.c.pop(); if (!r.c.length) continue;
        let S = els.get(r.el); if (!S) {                    // one structure element per heading, list item or line
          const tag = r.el.tagName === 'H1' ? 'H1' : r.el.tagName === 'H2' ? 'H2' : r.el.tagName === 'LI' ? 'LBody' : 'P', id = add(''); S = { id, tag, mc: [], parent: docEl }; els.set(r.el, S);
          if (tag === 'LBody') { const li = add(''); if (!list) { list = { id: add(''), k: [] }; kids.push(list.id); } obj[li] = `<< /Type /StructElem /S /LI /P ${list.id} 0 R /K ${id} 0 R >>`; list.k.push(li); obj[list.id] = `<< /Type /StructElem /S /L /P ${docEl} 0 R /K [${list.k.map(x => x + ' 0 R').join(' ')}] >>`; S.parent = li; } else { list = null; kids.push(id); }
        }
        const m = marks.length; marks.push(S.id); S.mc.push(m);
        const first = await pick(r.family, r.weight, r.c.find(c => c.s !== ' ').s[0]), y = Y(r.y + r.h * first.asc / (first.asc - first.desc)), size = r.size * PT;
        o.push(`/${S.tag} << /MCID ${m} >> BDC\nBT\n${rgb(r.color)}`); let F = null, buf = '', pen = 0; const flush = () => { if (buf) o.push(`[${buf}] TJ`); buf = ''; };
        for (const c of r.c) for (const ch of c.s) {
          const f = await pick(r.family, r.weight, ch), g = f.map.get(ch.codePointAt(0)), x = c.x * PT + (c.s.length > 1 && ch !== c.s[0] ? f.width(g) * size / 1000 : 0); f.used.set(g, ch);
          if (f !== F) { flush(); o.push(`/${f.id} ${n(size)} Tf\n1 0 0 1 ${n(x)} ${y} Tm`); F = f; pen = x; }
          const gap = Math.round((pen - x) / size * 1000); if (Math.abs(gap) > 2) { buf += `${gap} `; pen = x; }
          buf += `<${hex(g)}>`; pen += f.width(g) * size / 1000;
        }
        flush(); o.push('ET\nEMC');
      }
      for (const S of els.values()) obj[S.id] = `<< /Type /StructElem /S /${S.tag} /P ${S.parent} 0 R /Pg ${pageIds[i]} 0 R /K [${S.mc.join(' ')}] >>`;
      const content = await stream('', enc.encode(o.join('\n'))), notes = p.links.map(l => add(`<< /Type /Annot /Subtype /Link /Rect [${X(l.x)} ${Y(l.y + l.h)} ${X(l.x + l.w)} ${Y(l.y)}] /Border [0 0 0] /F 4 /Contents ${str(l.url)} /A << /S /URI /URI (${encodeURI(decodeURI(l.url)).replace(/[()\\]/g, '\\$&')}) >> >>`));
      parents.push(`${i} [${marks.map(x => x + ' 0 R').join(' ')}]`);
      obj[pageIds[i]] = `<< /Type /Page /Parent ${tree} 0 R /MediaBox [0 0 ${n(p.W * PT)} ${n(p.H * PT)}] /Resources ${res} 0 R /Contents ${content} 0 R /StructParents ${i} /Tabs /S${notes.length ? ` /Annots [${notes.map(x => x + ' 0 R').join(' ')}]` : ''} >>`;
    }
    const fontRefs = [];
    for (const f of fonts.values()) {
      const data = new Uint8Array(f.buf), file = await stream(`/Length1 ${data.length}`, data), nm = 'OPKHAR+' + f.name, g = [...f.used].sort((a, b) => a[0] - b[0]);
      const desc = add(`<< /Type /FontDescriptor /FontName /${nm} /Flags 4 /FontBBox [${f.box.map(n).join(' ')}] /ItalicAngle 0 /Ascent ${n(f.asc)} /Descent ${n(f.desc)} /CapHeight 700 /StemV 80 /FontFile2 ${file} 0 R >>`);
      const cid = add(`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${nm} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${desc} 0 R /CIDToGIDMap /Identity /DW 500 /W [${g.map(([x]) => `${x} [${n(f.width(x))}]`).join(' ')}] >>`);
      const uni = []; for (let i = 0; i < g.length; i += 100) { const q = g.slice(i, i + 100); uni.push(`${q.length} beginbfchar\n${q.map(([x, c]) => `<${hex(x)}> <${str(c).slice(5, -1)}>`).join('\n')}\nendbfchar`); }
      const cm = await stream('', enc.encode(`/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n${uni.join('\n')}\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`));
      fontRefs.push(`/${f.id} ${add(`<< /Type /Font /Subtype /Type0 /BaseFont /${nm} /Encoding /Identity-H /DescendantFonts [${cid} 0 R] /ToUnicode ${cm} 0 R >>`)} 0 R`);
    }
    obj[res] = `<< /Font << ${fontRefs.join(' ')} >>${images.length ? ` /XObject << ${images.map(i => `/I${i} ${i} 0 R`).join(' ')} >>` : ''} >>`;
    obj[tree] = `<< /Type /Pages /Kids [${pageIds.map(x => x + ' 0 R').join(' ')}] /Count ${P.length} >>`;
    obj[docEl] = `<< /Type /StructElem /S /Document /P ${root} 0 R /K [${kids.map(x => x + ' 0 R').join(' ')}] >>`;
    obj[root] = `<< /Type /StructTreeRoot /K ${docEl} 0 R /ParentTree << /Nums [${parents.join(' ')}] >> /ParentTreeNextKey ${P.length} >>`;
    obj[catalog] = `<< /Type /Catalog /Pages ${tree} 0 R /StructTreeRoot ${root} 0 R /MarkInfo << /Marked true >> /Lang (${doc.lang}) /ViewerPreferences << /DisplayDocTitle true >> >>`;
    const d = new Date(), z = x => String(x).padStart(2, '0'), title = [doc.p.name.trim(), view === 'letter' ? 'Cover letter' : 'Resume'].filter(Boolean).join(' - ');
    const info = add(`<< /Title ${str(title)} /Author ${str(doc.p.name.trim())} /Creator (Opekhar Resume) /CreationDate (D:${d.getUTCFullYear()}${z(d.getUTCMonth() + 1)}${z(d.getUTCDate())}${z(d.getUTCHours())}${z(d.getUTCMinutes())}${z(d.getUTCSeconds())}Z) >>`);

    // The visible text once more as data, so this site can open its own PDF again without guessing. Hidden parts, notes and the job ad stay out.
    let own = ''; if (view === 'resume') { const { p: { photo, ...p }, ...x } = JSON.parse(JSON.stringify(doc)), keep = { p, sections: x.sections.filter(s => !s.hidden) }; for (const k of ['title', 'lang', 'summary', 'tpl', 'color', 'font', 'font2', 'size', 'paper', 'cols', 'dates', ...Object.keys(Resume.PICK), ...Object.keys(Resume.DIAL)]) if (k in x) keep[k] = x[k]; own = btoa(String.fromCharCode(...enc.encode(JSON.stringify(keep)))); }
    let size = 0; const put = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); size += b.length; }, where = [];
    put('%PDF-1.7\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
    for (let i = 1; i < obj.length; i++) { where[i] = size; const o = obj[i]; put(`${i} 0 obj\n`); if (o.bytes) { put(`<< ${o.dict} >>\nstream\n`); put(o.bytes); put('\nendstream'); } else put(o); put('\nendobj\n'); }
    if (own) put(`%OPEKHAR1 ${own}\n`);
    const start = size; put(`xref\n0 ${obj.length}\n0000000000 65535 f \n${where.slice(1).map(w => String(w).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${obj.length} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${start}\n%%EOF\n`);
    return Object.assign(new Blob(parts, { type: 'application/pdf' }), { left: [...left] });
  }
  // Fetches the embedded fonts early, so a PDF also works later without a connection
  const warm = doc => { const T = Resume.TEMPLATES.find(t => t.id === doc.tpl); for (const f of new Set([doc.font, doc.font2 || T?.k?.font2 || doc.font])) for (const w of FULL.includes(f) ? [400, 600, 700, 800] : [400, 700]) load(f, w, 'latin').catch(() => {}); };
  return { make, warm };
})();

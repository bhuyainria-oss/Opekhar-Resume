// Word (.docx) writer: follows the look of the chosen template with real Word parts (styles, tables, lists, links).
// Everything stays editable. No library needed.
const Docx = (() => {
  const enc = new TextEncoder(), R = Resume, MM = 1440 / 25.4, tw = mm => Math.round(mm * MM);
  const T = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
  function zip(files) {
    const parts = [], dir = []; let at = 0;
    for (const [name, data] of files) {
      const n = enc.encode(name), b = typeof data === 'string' ? enc.encode(data) : data, h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46)), k = crc(b);
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 33, true);
      h.setUint32(14, k, true); h.setUint32(18, b.length, true); h.setUint32(22, b.length, true); h.setUint16(26, n.length, true);
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true); c.setUint16(14, 33, true);
      c.setUint32(16, k, true); c.setUint32(20, b.length, true); c.setUint32(24, b.length, true); c.setUint16(28, n.length, true); c.setUint32(42, at, true);
      parts.push(h, n, b); dir.push(c, n); at += 30 + n.length + b.length;
    }
    const size = dir.reduce((s, x) => s + x.byteLength, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
    return new Blob([...parts, ...dir, e], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }
  const x = s => R.esc(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
  // o: b bold, c colour, z size in half points, f font, caps
  const run = (t, o = {}) => `<w:r><w:rPr>${o.f ? `<w:rFonts w:ascii="${o.f}" w:hAnsi="${o.f}" w:cs="${o.f}"/>` : ''}${o.b ? '<w:b/>' : ''}${o.caps ? '<w:caps/>' : ''}${o.c ? `<w:color w:val="${o.c}"/>` : ''}${o.z ? `<w:sz w:val="${o.z}"/><w:szCs w:val="${o.z}"/>` : ''}${o.u ? '<w:u w:val="single"/>' : ''}${o.bg ? `<w:shd w:val="clear" w:color="auto" w:fill="${o.bg}"/>` : ''}</w:rPr>${o.tab ? '<w:tab/>' : ''}<w:t xml:space="preserve">${x(t)}</w:t></w:r>`;
  const runs = (t, o = {}) => t.split(/(\*\*\S(?:.*?\S)?\*\*)/).filter(Boolean).map(q => /^\*\*.+\*\*$/.test(q) ? run(q.slice(2, -2), { ...o, b: 1 }) : run(q, o)).join('');
  const par = (inner, pr = '') => `<w:p><w:pPr>${pr}</w:pPr>${inner}</w:p>`;
  const mix = (hex, k, to = 255) => [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * k + to * (1 - k)).toString(16).padStart(2, '0')).join('').toUpperCase();
  const HEAD = { clear: ['plain', 'line'], rhine: ['plain', 'line', 1], awning: ['band', 'plain'], ledger: ['plain', 'above'], shoreline: ['', 'plain'], lantern: ['', 'plain'], column: ['plain', 'line'], kite: ['plain', 'plain'], poster: ['plain', 'plain'], tabs: ['plain', 'solid'], fold: ['', 'plain'], spine: ['plain', 'plain'], card: ['tint', 'plain'], signal: ['line', 'plain'], gallery: ['plain', 'above'], harbour: ['', 'plain'], compact: ['plain', 'line'], atelier: ['split', 'plain'], marquee: ['band', 'plain'], timeline: ['plain', 'plain'], folio: ['rules', 'plain'], satchel: ['', 'plain'], ribbon: ['strip', 'plain'], terrace: ['line', 'plain'], bars: ['plain', 'solid'], monolith: ['band', 'plain'], avenue: ['plain', 'above'], underscore: ['plain', 'line'], frame: ['plain', 'line'], beacon: ['plain', 'plain'], pillbox: ['plain', 'solid'], starboard: ['plain', 'line'], mist: ['plain', 'tint'], vellum: ['plain', 'plain'], mezzanine: ['tint', 'plain'] };
  const SIDE = { shoreline: 'tint', lantern: 'solid', harbour: 'solid', satchel: 'tint', marquee: 'tint', beacon: 'solid', mezzanine: 'tint', terrace: 'line', fold: 'line' }, CENTER = ['column', 'folio'], INK = ['ledger', 'signal', 'folio', 'monolith', 'underscore', 'starboard'];

  function build(d, view) {
    const L = R.look(d), k = L.k, own = HEAD[d.tpl], letter = view === 'letter', side = L.side, c = d.color.slice(1).toUpperCase(), ink = R.inkColor(d.color).slice(1).toUpperCase(), on = R.onColor(d.color).slice(1).toUpperCase(), rh = d.tpl === 'rhine', DARK = rh ? '111111' : '26242B', SOFT = rh ? '111111' : '625E6B';
    const F = R.WORD[d.font] || 'Calibri', F2 = R.WORD[d.font2 || k.font2 || d.font] || F, big = d.size * (k.size || 1) * (d.tpl === 'rhine' ? 1.15 : 1), z = pt => Math.max(14, Math.round(pt * big * 2)), dense = k.tight || d.tpl === 'compact' ? .72 : 1, gap = d.gap * (k.gap || 1) * dense, sp = n => Math.round(n * gap);
    const [pw, ph] = R.PAPER[d.paper].map(v => parseFloat(v)), M = (k.tight || d.tpl === 'compact' ? 12 : d.tpl === 'vellum' ? 21 : rh ? 19 : 15) * d.margin * (k.m || 1);
    const heads = L.heads === 'auto' ? own?.[1] || 'plain' : L.heads === 'short' ? 'line' : L.heads === 'pill' ? 'solid' : L.heads, caps = L.caps || (d.heads === 'auto' && own?.[2]), align = L.align || (CENTER.includes(d.tpl) ? 'center' : d.tpl === 'starboard' ? 'right' : 'left');
    const hd = k.on ? 'band' : k.hd ? { band: 'band', card: 'band', tint: 'tint', line: 'line', thin: 'line', rules: 'rules', double: 'double', split: 'split', strip: 'strip', box: 'box', boxsoft: 'box', tag: 'tag', under: 'line', accent: 'accent' }[k.hd] : k.deco?.includes('half') || k.deco?.includes('tintwave') ? 'tint' : own?.[0] || 'plain';
    const sd = side ? (k.sd ? { solid: 'solid', tint: 'tint', card: 'tint', grey: 'grey', line: 'line', box: 'line' }[k.sd] || '' : L.moved && !L.T.side ? '' : SIDE[d.tpl] || '') : '', bleed = ['solid', 'tint', 'grey'].includes(sd), fill = { solid: c, tint: mix(d.color, .12), grey: 'F1F0F3' }[sd];
    const sw = Math.round((L.top ? 60 : 62) * d.sw * (k.sw || 1)), links = [], hSize = 11.8 * d.hs * (k.hs || 1) * (caps ? .87 : 1);
    const link = (url, t, o) => { links.push(url); return `<w:hyperlink r:id="rIdL${links.length}">${run(t, o)}</w:hyperlink>`; };
    const contact = o => [d.p.email && link('mailto:' + d.p.email, d.p.email, o), d.p.phone && run(d.p.phone, o), d.p.city && run(d.p.city, o), ...R.links(d.p).map(l => link(l.url, l.text, l.name ? { ...o, u: 1, ...(d.tpl === 'rhine' && !d.color.localeCompare('#141414') ? { c: '0563C1' } : {}) } : o))].filter(Boolean);
    const jc = a => a === 'left' ? '' : `<w:jc w:val="${a}"/>`, line = Math.round(240 * d.lh * (k.lh || 1) * (rh ? .7 : .84)), S = (b, a) => `<w:spacing w:before="${sp(b)}" w:after="${sp(a)}" w:line="${line}" w:lineRule="auto"/>`;

    // ---------- section titles ----------
    const H = (o, t, dark) => {
      const col = dark ? on : heads === 'solid' ? on : k.ink || INK.includes(d.tpl) ? DARK : ink, b = dark ? on : c, edge = { line: `<w:bottom w:val="single" w:sz="8" w:space="2" w:color="${b}"/>`, above: `<w:top w:val="single" w:sz="12" w:space="4" w:color="${b}"/>`, bar: `<w:left w:val="single" w:sz="28" w:space="6" w:color="${b}"/>` }[heads], shade = heads === 'solid' && !dark ? c : heads === 'tint' && !dark ? mix(d.color, .13) : '';
      o.push(par(run(t, { c: heads === 'solid' && dark ? on : col }), `<w:pStyle w:val="Heading1"/>${edge ? `<w:pBdr>${edge}</w:pBdr>` : ''}${shade ? `<w:shd w:val="clear" w:color="auto" w:fill="${shade}"/>` : ''}${o.length ? S(260, 90) : S(0, 90)}${heads === 'bar' ? '<w:ind w:left="140"/>' : shade ? '<w:ind w:left="60"/>' : ''}`));
    };
    const P = (o, t, q = {}, pr) => o.push(par(runs(t, q), pr || S(0, 50)));
    function sectionTo(o, s, width, dark) {
      const f = R.KINDS[s.kind].form, before = o.length, q = dark ? { c: on } : {}, soft = dark ? { c: on } : { c: SOFT }; H(o, R.heading(s, d.lang), dark);
      if (f === 'entries') for (const i of s.items.filter(R.full)) {
        const swap = L.first === 'org' && i.org.trim() && i.role.trim(), a = swap ? i.org : i.role || i.org, u = (swap ? [i.role, i.place] : i.role ? [i.org, i.place] : [i.place]).map(v => v.trim()).filter(Boolean).join(rh ? ' | ' : ', '), when = R.span(s, i, d.dates, d.lang), below = L.when === 'under' || width < 90;
        o.push(par(run(a, { b: 1, ...q }) + (when && !below ? run(when, { tab: 1, ...soft, z: z(rh ? 10 : 9.4) }) : ''), `<w:keepNext/><w:tabs><w:tab w:val="right" w:pos="${tw(width)}"/></w:tabs>${S(110, 0)}`));
        if (u) o.push(par(run(u, dark ? q : { c: rh ? DARK : '4A4653' }), S(0, 20))); if (when && below) o.push(par(run(when, { ...soft, z: z(9.4) }), S(0, 20)));
        const l = R.points(d, s, i); l.forEach(t => l.length > 1 ? o.push(par(runs(t, q), `<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>${S(0, 24)}`)) : P(o, t, q));
      }
      else if (f === 'tags') { if (R.grouped(s.text)) R.lines(s.text).forEach(v => { const g = v.match(/^([^,:|]{2,45}):\s+(.*)$/); o.push(par(g ? run(g[1] + ': ', { ...q, b: 1 }) + run(g[2], q) : run(v, q), S(0, 30))); }); else { const t = R.tags(s.text); if (t.length) width < 90 ? t.forEach(v => P(o, v, q, S(0, 24))) : P(o, t.join(L.skills === 'text' ? ', ' : '  ·  '), q); } }
      else if (f === 'levels') { const dot = l => { const n = L.levels === 'words' ? 0 : R.rank(l); return n ? '  ' + '●'.repeat(n) + '○'.repeat(5 - n) : ''; }; s.items.filter(i => i.name.trim()).forEach(i => o.push(par(run(i.name, q) + (i.level ? run((width < 90 ? '  ' : ': ') + i.level + dot(i.level), soft) : ''), S(0, 24)))); }
      else R.lines(s.text).forEach(t => P(o, t, q));
      if (o.length === before + 1) o.pop();
    }
    function content(o, width) {
      if (letter) {
        const Q = d.letter;
        for (const t of [...Q.to.split('\n'), '', Q.date, '']) P(o, t);
        o.push(par(run(Q.subject, { b: 1 }), S(60, 160))); Q.body.split('\n').filter(t => t.trim()).forEach(t => o.push(par(runs(t), S(0, 160)))); P(o, Q.close); P(o, d.p.name);
      } else {
        if (d.summary.trim()) { H(o, d.lang === 'de' ? 'Profil' : 'Profile'); R.lines(d.summary).forEach(t => P(o, t)); }
        for (const s of d.sections) if (!s.hidden && !(side && R.isShort(s))) sectionTo(o, s, width);
      }
    }

    // ---------- photo ----------
    let photo = null; const m = d.showPhoto && d.p.photo.match(/^data:image\/(jpeg|png);base64,(.+)$/);
    if (m) photo = { ext: m[1] === 'png' ? 'png' : 'jpeg', bytes: Uint8Array.from(atob(m[2]), v => v.charCodeAt(0)) };
    const pic = mm => { const e = Math.round(mm * 36000), round = L.shape === 'round' || (!L.shape && !['ledger', 'folio', 'signal', 'terrace', 'frame', 'bars', 'monolith', 'rhine'].includes(d.tpl)); return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${e}" cy="${e}"/><wp:docPr id="1" name="Photo" descr="Photo of ${x(d.p.name)}"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="1" name="Photo"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdPic"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${e}" cy="${e}"/></a:xfrm><a:prstGeom prst="${round ? 'ellipse' : L.shape === 'square' ? 'rect' : 'roundRect'}"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`; };

    // ---------- tables ----------
    const none = '<w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/>';
    const table = (cells, w, ind, min = 0) => `<w:tbl><w:tblPr><w:tblW w:w="${tw(w)}" w:type="dxa"/><w:tblInd w:w="${tw(ind)}" w:type="dxa"/><w:tblBorders>${none}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${cells.map(q => `<w:gridCol w:w="${tw(q.w)}"/>`).join('')}</w:tblGrid><w:tr>${min ? `<w:trPr><w:trHeight w:val="${tw(min)}" w:hRule="atLeast"/></w:trPr>` : ''}${cells.map(q => { const [t, r, b, l] = q.pad || [0, 0, 0, 0]; return `<w:tc><w:tcPr><w:tcW w:w="${tw(q.w)}" w:type="dxa"/>${q.edge ? `<w:tcBorders>${q.edge}</w:tcBorders>` : ''}${q.fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${q.fill}"/>` : ''}<w:tcMar><w:top w:w="${tw(t)}" w:type="dxa"/><w:left w:w="${tw(l)}" w:type="dxa"/><w:bottom w:w="${tw(b)}" w:type="dxa"/><w:right w:w="${tw(r)}" w:type="dxa"/></w:tcMar>${q.mid ? '<w:vAlign w:val="center"/>' : ''}</w:tcPr>${q.body || par('')}</w:tc>`; }).join('')}</w:tr></w:tbl>`;
    const tiny = par('', '<w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/>');

    // ---------- name and contact ----------
    const nsz = z(24 * d.ns * (k.ns || 1) * (d.tpl === 'poster' ? 1.6 : d.tpl === 'rhine' ? .75 : 1) * (k.tight ? .9 : 1)), nameRuns = col => { const n = d.p.name.trim(), i = n.lastIndexOf(' '); return k.duo && i > 0 ? run(n.slice(0, i) + ' ', { c: col, f: F2, z: nsz }) + run(n.slice(i + 1), { b: 1, c: col === on && hd === 'band' ? on : ink, f: F2, z: nsz }) : run(hd === 'tag' ? ` ${n} ` : n, { b: !['ledger', 'vellum'].includes(d.tpl), c: col, f: F2, z: nsz, bg: hd === 'tag' ? c : '' }); };
    const tinted = ['tabs', 'kite', 'poster', 'card', 'satchel', 'frame', 'bars', 'beacon', 'pillbox', 'starboard', 'mezzanine'].includes(d.tpl);
    const intro = (col, a, withContact) => { const o = [par(nameRuns(hd === 'tag' ? on : col), `<w:pStyle w:val="Title"/><w:spacing w:before="0" w:after="${hd === 'tag' ? 80 : 20}"/>${jc(a)}`)]; if (d.p.role) o.push(par(run(d.p.role, { b: !!L.T.k, c: col === on ? on : L.T.k || ['clear', 'shoreline', 'timeline', 'avenue', 'underscore', 'mist', 'card'].includes(d.tpl) ? ink : DARK, z: z(11.8) }), `<w:spacing w:before="0" w:after="60"/>${jc(a)}`)); if (withContact) o.push(row(col, a)); return o; };
    const pair = l => par(l.filter(Boolean).join(run('  |  ', { z: z(9.5) })), '<w:spacing w:before="20" w:after="0"/>'), line2 = () => { const o = { c: DARK, z: z(9.5) }; return [[d.p.city && run(d.p.city, o), d.p.phone && run(d.p.phone, o)], contact(o).filter(x => x.startsWith('<w:hyperlink'))].filter(l => l.some(Boolean)).map(pair).join(''); };
    const row = (col, a, pr = '') => rh && a === 'left' && col !== on ? line2() : par(contact({ c: col === on ? on : DARK, z: z(9.5) }).join(run('   ', {})), `${pr}<w:spacing w:before="40" w:after="0"/>${jc(a)}`);
    const body = [], topped = !side || L.top; let flush = false;
    if (topped) {
      const w = pw - 2 * M, a = align, band = hd === 'band' || hd === 'tint', col = hd === 'band' ? on : tinted ? ink : DARK, box = hd === 'box' ? ['top', 'left', 'bottom', 'right'].map(e => `<w:${e} w:val="single" w:sz="10" w:space="0" w:color="${c}"/>`).join('') : hd === 'double' ? `<w:top w:val="single" w:sz="24" w:space="0" w:color="${c}"/><w:bottom w:val="single" w:sz="6" w:space="0" w:color="${c}"/>` : hd === 'line' ? `<w:bottom w:val="single" w:sz="${k.hd === 'thin' ? 6 : 24}" w:space="0" w:color="${c}"/>` : hd === 'accent' ? `<w:left w:val="single" w:sz="48" w:space="0" w:color="${c}"/>` : '';
      const text = hd === 'split' ? intro(col, 'left') : intro(col, a, !['rules', 'strip'].includes(hd));
      if (hd === 'rules') text.push(row(col, a, `<w:pBdr><w:top w:val="single" w:sz="6" w:space="5" w:color="${c}"/><w:bottom w:val="single" w:sz="6" w:space="5" w:color="${c}"/></w:pBdr>`)); if (hd === 'strip') { const f = k.hd ? mix(d.color, .14) : c; text.push(row(k.hd ? DARK : on, a, `<w:pBdr>${['top', 'left', 'bottom', 'right'].map(e => `<w:${e} w:val="single" w:sz="24" w:space="${e === 'left' || e === 'right' ? 4 : 2}" w:color="${f}"/>`).join('')}</w:pBdr><w:shd w:val="clear" w:color="auto" w:fill="${f}"/>`)); }
      const pm = (k.tight ? 22 : 28) * d.ps * (k.ps || 1), pad = band ? [11, M, 8, M] : hd === 'box' ? [5, 6, 5, 6] : hd === 'double' ? [4, 0, 4, 0] : hd === 'line' ? [0, 0, 4, 0] : hd === 'accent' ? [1, 0, 1, 5] : [0, 0, 0, 0], shade = hd === 'band' ? c : hd === 'tint' ? mix(d.color, .12) : '';
      flush = band; const full = band ? pw : w, right = hd === 'split' ? contact({ z: z(9.5) }).map(t => par(t, '<w:spacing w:before="0" w:after="10"/><w:jc w:val="right"/>')).join('') : '', cells = [];
      if (photo && a !== 'center') { const seam = e => shade ? `<w:${e} w:val="single" w:sz="4" w:space="0" w:color="${shade}"/>` : '', far = a === 'right'; const pc = { w: pm + (band ? M : 4), body: par(pic(pm), a === 'right' ? '' : '<w:jc w:val="right"/>'), fill: shade, mid: 1, edge: box.replace(/<w:left[^>]*>/, '') + seam(far ? 'right' : 'left'), pad: a === 'right' ? [pad[0], 0, pad[2], band ? M : 0] : [pad[0], band ? M : 0, pad[2], 0] }, tc = { w: full - pc.w, body: text.join(''), fill: shade, mid: 1, edge: box.replace(/<w:right[^>]*>/, '') + seam(far ? 'left' : 'right'), pad: a === 'right' ? [pad[0], pad[1], pad[2], 0] : [pad[0], 0, pad[2], pad[3]] }; cells.push(...(a === 'right' ? [pc, tc] : [tc, pc])); }
      else if (right) cells.push({ w: full - 62, body: text.join(''), pad }, { w: 62, body: right });
      else cells.push({ w: full, body: (photo ? par(pic(pm), '<w:spacing w:before="0" w:after="100"/><w:jc w:val="center"/>') : '') + text.join(''), fill: shade, edge: box, pad });
      if (shade || box || cells.length > 1) body.push(table(cells, full, band ? -M : 0), side ? tiny : par('', `<w:spacing w:before="0" w:after="${band ? 120 : 40}" w:line="120" w:lineRule="exact"/>`)); else body.push(cells[0].body, par('', `<w:spacing w:before="0" w:after="${hd === 'strip' || hd === 'rules' ? 160 : 80}" w:line="120" w:lineRule="exact"/>`));
    }
    if (side && !letter) {
      const L1 = L.pos === 'left', main = [], s2 = [], dark = sd === 'solid', inner = bleed ? 8 : 5, wide = pw - sw - (bleed ? 0 : 2 * M), padM = bleed ? [L.top ? 8 : 14, L1 ? M : 8, 6, L1 ? 8 : M] : [L.top ? 3 : 0, L1 ? 0 : 6, 0, L1 ? 6 : 0], padS = bleed ? [L.top ? 8 : 14, inner, 6, inner] : [L.top ? 3 : 0, L1 ? inner : 0, 0, L1 ? 0 : inner], mw = wide - padM[1] - padM[3], swi = sw - padS[1] - padS[3], shift = bleed ? 0 : 0;
      if (!L.top) { const named = k.inSide; (named ? s2 : main).push(...intro(named ? (dark ? on : DARK) : tinted ? ink : DARK, 'left')); if (photo) s2.unshift(par(pic(Math.min(swi, 36 * d.ps)), '<w:spacing w:before="0" w:after="120"/>')); H(s2, d.lang === 'de' ? 'Kontakt' : 'Contact', dark); contact(dark ? { c: on } : {}).forEach(t => s2.push(par(t, S(0, 30)))); }
      content(main, mw); d.sections.filter(s => !s.hidden && R.isShort(s)).forEach(s => sectionTo(s2, s, swi, dark));
      const vert = (e, on1) => on1 ? `<w:${e} w:val="single" w:sz="4" w:space="0" w:color="${mix(d.color, .5)}"/>` : '', cs = { w: sw, body: s2.join(''), fill, pad: padS, edge: vert(L1 ? 'right' : 'left', sd === 'line') }, cm = { w: wide, body: main.join(''), pad: padM };
      // the coloured column runs down to the end of the first page
      const probe = bleed ? R.pages(d)[0] : null; let min = 0; if (probe) { const st = document.createElement('div'); st.style.cssText = 'position:absolute;left:-9999px;top:0'; st.append(probe); document.body.append(st); min = probe.querySelector('.cols').getBoundingClientRect().height / 96 * 25.4 - (L.top ? 20 : 11) - (L.foot === 'none' ? 0 : 11); st.remove(); }
      flush = flush || bleed; body.push(table(L1 ? [cs, cm] : [cm, cs], bleed ? pw : pw - 2 * M, bleed ? -M : 0, min), tiny);
    } else { const o = []; if (!topped) { o.push(...intro(DARK, 'left', true), par('')); } content(o, pw - 2 * M); body.push(...o); }

    // ---------- the file ----------
    const ns = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"', X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', ct = 'application/vnd.openxmlformats-officedocument.wordprocessingml.', rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/', num = L.foot !== 'none' && !letter;
    const field = f => `<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> ${f} </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:rPr><w:color w:val="625E6B"/><w:sz w:val="16"/></w:rPr><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`;
    // A colour field that reaches the paper's edge needs a page without top margin. Later pages get their margin from an empty header.
    const files = [
      ['[Content_Types].xml', `${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${photo ? `<Default Extension="${photo.ext}" ContentType="image/${photo.ext}"/>` : ''}<Override PartName="/word/document.xml" ContentType="${ct}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${ct}styles+xml"/><Override PartName="/word/numbering.xml" ContentType="${ct}numbering+xml"/>${flush ? `<Override PartName="/word/header1.xml" ContentType="${ct}header+xml"/><Override PartName="/word/header2.xml" ContentType="${ct}header+xml"/>` : ''}${num ? `<Override PartName="/word/footer1.xml" ContentType="${ct}footer+xml"/>` : ''}</Types>`],
      ['_rels/.rels', `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}officeDocument" Target="word/document.xml"/></Relationships>`],
      ['word/_rels/document.xml.rels', `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}styles" Target="styles.xml"/><Relationship Id="rId2" Type="${rel}numbering" Target="numbering.xml"/>${photo ? `<Relationship Id="rIdPic" Type="${rel}image" Target="media/photo.${photo.ext}"/>` : ''}${flush ? `<Relationship Id="rIdH1" Type="${rel}header" Target="header1.xml"/><Relationship Id="rIdH2" Type="${rel}header" Target="header2.xml"/>` : ''}${num ? `<Relationship Id="rIdF" Type="${rel}footer" Target="footer1.xml"/>` : ''}${links.map((u, i) => `<Relationship Id="rIdL${i + 1}" Type="${rel}hyperlink" Target="${x(encodeURI(u))}" TargetMode="External"/>`).join('')}</Relationships>`],
      ['word/styles.xml', `${X}<w:styles ${ns}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${F}" w:hAnsi="${F}" w:cs="${F}" w:eastAsia="${F}"/><w:color w:val="${DARK}"/><w:sz w:val="${z(10)}"/><w:szCs w:val="${z(10)}"/><w:lang w:val="${d.lang === 'de' ? 'de-DE' : 'en-GB'}"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:rPr><w:rFonts w:ascii="${F2}" w:hAnsi="${F2}" w:cs="${F2}"/><w:sz w:val="${nsz}"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="${sp(260)}" w:after="${sp(90)}"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:rFonts w:ascii="${F2}" w:hAnsi="${F2}" w:cs="${F2}"/><w:b/>${caps ? '<w:caps/>' : ''}<w:color w:val="${ink}"/>${caps && !rh ? '<w:spacing w:val="14"/>' : ''}<w:sz w:val="${z(hSize)}"/><w:szCs w:val="${z(hSize)}"/></w:rPr></w:style></w:styles>`],
      ['word/numbering.xml', `${X}<w:numbering ${ns}><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="230" w:hanging="190"/></w:pPr><w:rPr><w:color w:val="${ink}"/></w:rPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`],
      ['word/document.xml', `${X}<w:document ${ns}><w:body>${body.join('')}<w:sectPr>${flush ? '<w:headerReference w:type="first" r:id="rIdH1"/><w:headerReference w:type="default" r:id="rIdH2"/>' : ''}${num ? `${flush ? '<w:footerReference w:type="first" r:id="rIdF"/>' : ''}<w:footerReference w:type="default" r:id="rIdF"/>` : ''}<w:pgSz w:w="${tw(pw)}" w:h="${tw(ph)}"/><w:pgMar w:top="${flush ? 0 : tw(M)}" w:right="${tw(M)}" w:bottom="${bleed ? 0 : tw(Math.max(10, M - 3))}" w:left="${tw(M)}" w:header="0" w:footer="${tw(5)}" w:gutter="0"/>${flush ? '<w:titlePg/>' : ''}</w:sectPr></w:body></w:document>`]
    ];
    if (flush) files.push(['word/header1.xml', `${X}<w:hdr ${ns}>${tiny}</w:hdr>`], ['word/header2.xml', `${X}<w:hdr ${ns}>${par('', `<w:spacing w:before="0" w:after="0" w:line="${tw(M - 2)}" w:lineRule="exact"/>`)}</w:hdr>`]);
    if (num) files.push(['word/footer1.xml', `${X}<w:ftr ${ns}>${par((L.foot === 'name' ? run(d.p.name + '   ', { c: SOFT, z: 16 }) : '') + field('PAGE') + run(' / ', { c: SOFT, z: 16 }) + field('NUMPAGES'), '<w:jc w:val="right"/>')}</w:ftr>`]);
    if (photo) files.push([`word/media/photo.${photo.ext}`, photo.bytes]);
    return zip(files);
  }
  return { build };
})();

// Small Word (.docx) writer: builds the document XML and an uncompressed zip. No library needed.
const Docx = (() => {
  const enc = new TextEncoder();
  const T = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
  function zip(files) {
    const parts = [], dir = []; let at = 0;
    for (const [name, str] of files) {
      const n = enc.encode(name), b = enc.encode(str), h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46)), k = crc(b);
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
  const x = s => Resume.esc(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
  const run = (t, o = {}) => `<w:r><w:rPr>${o.b ? '<w:b/>' : ''}${o.c ? `<w:color w:val="${o.c}"/>` : ''}${o.z ? `<w:sz w:val="${o.z}"/>` : ''}</w:rPr>${o.tab ? '<w:tab/>' : ''}<w:t xml:space="preserve">${x(t)}</w:t></w:r>`;
  // Turns **bold** into bold runs
  const runs = t => t.split(/(\*\*\S(?:.*?\S)?\*\*)/).filter(Boolean).map(q => /^\*\*.+\*\*$/.test(q) ? run(q.slice(2, -2), { b: 1 }) : run(q)).join('');
  const par = (runs, pr = '') => `<w:p><w:pPr>${pr}</w:pPr>${runs}</w:p>`;
  function build(d, view) {
    const R = Resume, c = d.color.slice(1), a4 = d.paper === 'a4', w = a4 ? 11906 : 12240, right = w - 2268, o = [];
    const H = t => o.push(par(run(t), '<w:pStyle w:val="Heading1"/>'));
    const P = t => o.push(par(runs(t), '<w:spacing w:after="60"/>'));
    o.push(par(run(d.p.name), '<w:pStyle w:val="Title"/>'));
    if (d.p.role) o.push(par(run(d.p.role, { z: 26, c })));
    o.push(par(run([d.p.email, d.p.phone, d.p.city, d.p.link1, d.p.link2].filter(Boolean).join('  |  '))));
    if (view === 'letter') {
      const L = d.letter;
      for (const t of ['', ...L.to.split('\n'), '', L.date, '']) P(t);
      o.push(par(run(L.subject, { b: 1 }), '<w:spacing w:after="160"/>'));
      L.body.split('\n').filter(t => t.trim()).forEach(t => o.push(par(runs(t), '<w:spacing w:after="160"/>')));
      P(L.close); P(d.p.name);
    } else {
      if (d.summary.trim()) { H(d.lang === 'de' ? 'Profil' : 'Profile'); R.lines(d.summary).forEach(P); }
      for (const s of d.sections) {
        if (s.hidden) continue;
        const f = R.KINDS[s.kind].form, before = o.length; H(R.heading(s, d.lang));
        if (f === 'entries') for (const i of s.items.filter(R.full)) {
          o.push(par(run(i.role || i.org, { b: 1 }) + (R.dates(i) ? run(R.dates(i, d.dates, d.lang), { tab: 1 }) : ''), `<w:keepNext/><w:tabs><w:tab w:val="right" w:pos="${right}"/></w:tabs><w:spacing w:before="120" w:after="0"/>`));
          if (i.role && R.where(i)) P(R.where(i));
          const l = R.lines(i.text);
          l.forEach(t => l.length > 1 ? o.push(par(runs(t), '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr><w:spacing w:after="20"/>')) : P(t));
        }
        else if (f === 'tags') { if (R.grouped(s.text)) R.lines(s.text).forEach(x => P(x)); else { const t = R.tags(s.text); if (t.length) P(t.join(', ')); } }
        else if (f === 'levels') s.items.filter(i => i.name.trim()).forEach(i => P(i.name + (i.level ? ': ' + i.level : '')));
        else R.lines(s.text).forEach(P);
        if (o.length === before + 1) o.pop();
      }
    }
    const ns = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', ct = 'application/vnd.openxmlformats-officedocument.wordprocessingml.', rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
    return zip([
      ['[Content_Types].xml', `${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${ct}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${ct}styles+xml"/><Override PartName="/word/numbering.xml" ContentType="${ct}numbering+xml"/></Types>`],
      ['_rels/.rels', `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}officeDocument" Target="word/document.xml"/></Relationships>`],
      ['word/_rels/document.xml.rels', `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}styles" Target="styles.xml"/><Relationship Id="rId2" Type="${rel}numbering" Target="numbering.xml"/></Relationships>`],
      ['word/styles.xml', `${X}<w:styles ${ns}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="21"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:rPr><w:b/><w:sz w:val="48"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="280" w:after="80"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="${c}"/><w:sz w:val="26"/></w:rPr></w:style></w:styles>`],
      ['word/numbering.xml', `${X}<w:numbering ${ns}><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="340" w:hanging="227"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`],
      ['word/document.xml', `${X}<w:document ${ns}><w:body>${o.join('')}<w:sectPr><w:pgSz w:w="${w}" w:h="${a4 ? 16838 : 15840}"/><w:pgMar w:top="1000" w:right="1134" w:bottom="1000" w:left="1134" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>`]
    ]);
  }
  return { build };
})();

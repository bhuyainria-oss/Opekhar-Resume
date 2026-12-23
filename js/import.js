// Reads an existing resume (PDF, Word or text) in the browser and sorts it into the form. Nothing is uploaded.
const Importer = (() => {
  const base = document.currentScript.src, R = Resume;

  async function pdf(file) {
    const lib = await import(new URL('../vendor/pdfjs/pdf.min.mjs', base).href);
    lib.GlobalWorkerOptions.workerSrc = new URL('../vendor/pdfjs/pdf.worker.min.mjs', base).href;
    const task = lib.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false }), doc = await task.promise, out = [], sides = [];
    for (let n = 1; n <= Math.min(doc.numPages, 8); n++) {
      const page = await doc.getPage(n), W = page.view[2], items = (await page.getTextContent()).items.filter(i => i.str?.trim())
        .map(i => ({ s: i.str, x: i.transform[4], y: i.transform[5], w: i.width, h: Math.hypot(i.transform[2], i.transform[3]) || 10 }));
      const rows = list => {
        const l = []; list.sort((a, b) => b.y - a.y || a.x - b.x);
        for (const i of list) { const r = l.at(-1); if (r && Math.abs(r.y - i.y) < i.h * .45) r.i.push(i); else l.push({ y: i.y, i: [i] }); }
        return l.map(r => { r.i.sort((a, b) => a.x - b.x); let t = '', end = null; for (const i of r.i) { if (end !== null) t += i.x - end > i.h * 1.6 ? '\t' : i.x - end > i.h * .12 ? ' ' : ''; t += i.s; end = i.x + i.w; } return t; });
      };
      // Two columns: look for an upright gap that almost no text crosses, with plenty of lines on both sides.
      let cut = 0, best = 3;
      for (let x = W * .24; x < W * .74; x += W * .01) {
        const cross = items.filter(i => i.x < x - 1 && i.x + i.w > x + 1).length, L = items.filter(i => i.x + i.w <= x + 1), Rt = items.filter(i => i.x >= x - 1);
        const left = new Set(Rt.map(i => Math.round(i.x))).size, starts = Rt.filter(i => Math.abs(i.x - Math.min(...Rt.map(k => k.x))) < 14).length;
        if (cross < best && rows([...L]).length >= 6 && starts >= 6 && left) { best = cross; cut = x; }
      }
      if (cut) { const L = items.filter(i => i.x < cut), Q = items.filter(i => i.x >= cut), big = l => Math.max(...l.map(i => i.h)); const [a, b] = big(L) >= big(Q) ? [L, Q] : [Q, L]; out.push(...rows(a)); sides.push(...rows(b)); }
      else out.push(...rows(items));
    }
    await task.destroy(); return [...out, ...sides];
  }

  async function docx(file) {
    const buf = new Uint8Array(await file.arrayBuffer()), v = new DataView(buf.buffer); let e = buf.length - 22;
    while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw Error('zip');
    let p = v.getUint32(e + 16, true);
    for (let n = v.getUint16(e + 10, true); n--;) {
      const nl = v.getUint16(p + 28, true), name = new TextDecoder().decode(buf.subarray(p + 46, p + 46 + nl));
      if (name === 'word/document.xml') {
        const size = v.getUint32(p + 20, true), at = v.getUint32(p + 42, true), from = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), raw = buf.subarray(from, from + size);
        if (v.getUint32(p + 24, true) > 3e7) throw Error('size');
        const xml = v.getUint16(p + 10, true) ? await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : new TextDecoder().decode(raw);
        const d = new DOMParser().parseFromString(xml, 'application/xml'), w = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
        return [...d.getElementsByTagNameNS(w, 'p')].flatMap(q => {
          let t = q.getElementsByTagNameNS(w, 'numPr').length ? '• ' : '';
          for (const x of q.getElementsByTagNameNS(w, '*')) t += x.localName === 't' ? x.textContent : x.localName === 'tab' && x.parentNode.localName === 'r' ? '\t' : x.localName === 'br' ? '\n' : '';
          return t.split('\n');
        });
      }
      p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    throw Error('no text');
  }

  const HEAD = {
    summary: /^(professional |career |personal )?(summary|profile|about me|about|objective|profil|über mich|kurzprofil)$/,
    work: /^(work |professional |relevant )?(experience|employment|employment history|work history|career history|history|berufserfahrung|beruflicher werdegang|berufspraxis|praxiserfahrung)$/,
    edu: /^(education|education and training|academic background|qualifications|ausbildung|bildung|bildungsweg|schulbildung|studium|akademische ausbildung)$/,
    skills: /^(key |core |technical |professional |it[- ])?(skills|competencies|expertise|technologies|kenntnisse|fähigkeiten|kompetenzen|edv-kenntnisse)( and .+| & .+| und .+)?$/,
    langs: /^(languages|language skills|sprachen|sprachkenntnisse)$/,
    projects: /^((personal|selected|key) )?(projects|projekte)$/, certs: /^(certificates|certifications|licen[sc]es and certifications|courses|training|zertifikate|weiterbildung(en)?|fortbildung(en)?)$/,
    volunteer: /^(volunteering|volunteer experience|volunteer work|ehrenamt|ehrenamtliches engagement)$/, interests: /^(interests|hobbies|hobbies and interests|interessen|hobbys)$/, refs: /^(references|referenzen)$/,
    contact: /^(contact|contact details|contact information|personal details|details|kontakt|persönliche daten|kontaktdaten)$/
  };
  const MON = '(?:jan|feb|mar|mär|mrz|apr|may|mai|jun|jul|aug|sep|okt|oct|nov|dec|dez)[a-zäöü]*\\.?\\s+', D = `(?:${MON}|\\d{1,2}[./]\\s?)?(?:19|20)\\d{2}`;
  const RANGE = new RegExp(`\\(?(${D})\\s*(?:[-–—]|to|until|bis)\\s*(${D}|present|now|today|current|heute|ongoing)\\)?`, 'i'), ONE = new RegExp(`(?:^|[\\t|,(])\\s*(${D})\\)?\\s*$`, 'i');
  const BULLET = /^\s*[•·▪●○◦‣*–—-]\s+/, MAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/, TEL = /(?:\+|\(?0)[\d\s()/.-]{7,}\d/, URL_ = /(?:https?:\/\/|www\.)\S+|\b(?:linkedin\.com|github\.com|xing\.com)\/\S+|\b[\w-]+\.(?:com|de|net|org|io|dev|me)(?:\/\S*)?/i;
  const trim = s => s.replace(/^[\s\t|,;·•–-]+|[\s\t|,;·•–-]+$/g, '').replace(/\s*\t\s*/g, ', ');

  function sort(raw) {
    const isHead = x => { const k = x.trim().replace(/[:\s]+$/, '').toLowerCase(); return k.length < 45 && Object.values(HEAD).some(h => h.test(k)); };
    // Some layouts put the heading beside the text: "Experience <gap> Nurse"
    const d = R.blank(), all = raw.flatMap(x => { const i = x.indexOf('\t'); return i > 0 && isHead(x.slice(0, i)) ? [x.slice(0, i), x.slice(i + 1)] : [x]; }).map(x => x.replace(/[\u00a0\u2009]/g, ' ').replace(/ {2,}/g, ' ').trim()).filter(Boolean), sec = {}, top = []; let cur = null;
    const whole = all.join('\n'), p = d.p; d.title = 'Uploaded resume'; d.sections = [];
    p.email = (whole.match(MAIL) || [''])[0];
    for (const l of all) {
      const k = l.replace(/[:\s]+$/, '').toLowerCase(), h = k.length < 45 && Object.keys(HEAD).find(x => HEAD[x].test(k));
      if (h) { cur = sec[h] ||= []; if (/[äöüß]|ung$|kenntnisse|sprachen|profil$|kontakt|interessen/.test(k)) d.lang = 'de'; } else (cur || top).push(l);
    }
    const about = [...top, ...(sec.contact || [])], rest = [];
    for (const l of about) {
      let t = l; const mail = t.match(MAIL); if (mail) t = t.replace(mail[0], '\t');
      const tel = !RANGE.test(t) && t.match(TEL); if (tel) { p.phone ||= tel[0].trim(); t = t.replace(tel[0], '\t'); }
      for (let u; (u = t.match(URL_));) { const x = u[0].replace(/[|,;)]+$/, ''); if (!p.link1) p.link1 = x; else if (!p.link2 && x !== p.link1) p.link2 = x; t = t.replace(u[0], '\t'); }
      const touched = t !== l; t = trim(t.replace(/\b(e-?mail|phone|tel(efon)?|mobile?|address|adresse|website|linkedin)\b\s*:?/gi, ' ').replace(/[\t|•·]+/g, '\t'));
      if (!t) continue;
      if (!p.name && !/\d/.test(t) && t.split(/\s+/).length <= 6) p.name = t;
      else if (touched || /^\d{4,5} \p{L}+|^\p{Lu}[\p{L} .-]+, \p{Lu}[\p{L} .-]+$/u.test(t)) { if (!p.city && t.length < 60) p.city = t; else rest.push(t); }
      else if (!p.role && t.length < 60 && !/[.!?]$/.test(t)) p.role = t;
      else rest.push(t);
    }
    d.summary = [...(sec.summary || []), ...rest].join(' ').replace(/\s*\t\s*/g, ' ').trim();
    const entries = (kind, list) => {
      const items = []; let it = null, want = 0, bul = false;
      const loose = [];
      for (const l of list) {
        const m = l.match(RANGE) || (!BULLET.test(l) && l.length < 110 && l.match(ONE));
        if (m && !(BULLET.test(l) && l.length > 90)) {
          let head = trim(l.replace(m[0], '\t')); const t = [];
          if (!head) { const prev = it && !bul ? it.t : loose; if (prev.length) t.push(...prev.splice(prev.length > 1 && it ? -1 : -2)); head = t.shift() || ''; }
          it = R.item({ role: head, from: (m[2] ? m[1] : '').trim(), to: (m[2] || m[1]).trim(), org: t.join(', ') }); it.t = []; items.push(it); want = it.org ? 0 : 1; bul = false; continue;
        }
        if (!it) { loose.push(l); continue; }
        if (BULLET.test(l)) { it.t.push(l.replace(BULLET, '')); bul = true; want = 0; }
        else if (want && l.length < 90) { it.org = trim(l); want = 0; }
        else if (bul && it.t.length && (/^[\p{Ll}\d(]/u.test(l) || !/[.!?]$/.test(it.t.at(-1)) && it.t.at(-1).length > 60 && l.length < 60)) it.t[it.t.length - 1] += ' ' + l;
        else { it.t.push(l.replace(/\t/g, ' ')); want = 0; }
      }
      if (!items.length && loose.length) items.push(...loose.map(l => R.item({ role: trim(l.replace(BULLET, '')) })));
      items.forEach(i => { i.text = (i.t || []).join('\n'); delete i.t; const c = i.role.split(/\s+\|\s+|, (?=\p{Lu})/u); if (!i.org && c.length > 1) { i.role = c.shift(); i.org = c.join(', '); } const q = i.org.match(/^([^,]+), (\p{Lu}[\p{L} .-]{1,28})$/u); if (q) { i.org = q[1]; i.place = q[2]; } });
      if (items.length) d.sections.push(R.section(kind, { items }));
    };
    for (const k of ['work', 'edu', 'projects', 'volunteer', 'certs']) if (sec[k]) entries(k, sec[k]);
    if (sec.skills) d.sections.push(R.section('skills', { text: sec.skills.join(',').replace(/[•·▪●\t|;\n]/g, ',').split(',').map(x => x.trim()).filter(Boolean).join(', ') }));
    if (sec.langs) {
      const LV = /^(native|fluent|basic|beginner|intermediate|advanced|professional|conversational|mother tongue|muttersprache|fließend|gut|sehr gut|grundkenntnisse|verhandlungssicher|[abc][12])\b.*$/i, out = [];
      for (const x of sec.langs.flatMap(l => l.replace(BULLET, '').split(/[,;•|\t]/)).map(x => x.trim()).filter(Boolean)) {
        if (LV.test(x) && out.length && !out.at(-1).level) { out.at(-1).level = x; continue; }
        const m = x.match(/^(\p{L}+)\s*(?:[:(–-]\s*)?(.*?)\)?$/u); out.push(R.item({ name: m ? m[1] : x, level: m ? m[2] : '' }));
      }
      if (out.length) d.sections.push(R.section('langs', { items: out }));
    }
    for (const k of ['interests', 'refs']) if (sec[k]) d.sections.push(R.section(k, { text: sec[k].join('\n') }));
    for (const k of ['work', 'edu', 'skills']) if (!d.sections.some(s => s.kind === k)) d.sections.push(R.section(k));
    return { ...R.clean(d), id: d.id };
  }

  async function read(file) {
    if (file.size > 12e6) throw Error('big');
    const head = new Uint8Array(await file.slice(0, 4).arrayBuffer()), sig = String.fromCharCode(...head);
    const l = sig === '%PDF' ? await pdf(file) : sig.startsWith('PK') ? await docx(file) : /\.txt$/i.test(file.name) ? (await file.text()).split('\n') : null;
    if (!l) throw Error('type');
    if (l.join('').replace(/\s/g, '').length < 40) throw Error('empty');
    return sort(l);
  }
  return { read, sort };
})();

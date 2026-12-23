// Reads an existing resume (PDF, Word or text) in the browser and sorts it into the form. Nothing is uploaded.
const Importer = (() => {
  const base = document.currentScript.src, R = Resume;

  async function pdf(file) {
    const lib = await import(new URL('../vendor/pdfjs/pdf.min.mjs', base).href);
    lib.GlobalWorkerOptions.workerSrc = new URL('../vendor/pdfjs/pdf.worker.min.mjs', base).href;
    const task = lib.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false }), doc = await task.promise, out = [], sides = [];
    for (let n = 1; n <= Math.min(doc.numPages, 8); n++) {
      const page = await doc.getPage(n), W = page.view[2]; let items = (await page.getTextContent()).items.filter(i => i.str?.trim())
        .map(i => ({ s: /^(\p{Lu} )+\p{Lu}$/u.test(i.str.trim()) ? i.str.replace(/ /g, '') : i.str, x: i.transform[4], y: i.transform[5], w: i.width, h: Math.hypot(i.transform[2], i.transform[3]) || 10 }));
      const rows = list => {
        const l = []; list.sort((a, b) => b.y - a.y || a.x - b.x);
        for (const i of list) { const r = l.at(-1); if (r && Math.abs(r.y - i.y) < i.h * .45) r.i.push(i); else l.push({ y: i.y, i: [i] }); }
        return l.map(r => {
          r.i.sort((a, b) => a.x - b.x); const gaps = r.i.slice(1).map((i, n) => i.x - (r.i[n].x + r.i[n].w));
          // Design tools draw "S K I L L S" letter by letter. The usual gap is then between letters, a clearly wider one between words.
          const single = r.i.length > 3 && r.i.filter(i => i.s.trim().length === 1).length > r.i.length * .8, mid = [...gaps].sort((a, b) => a - b)[gaps.length >> 1];
          return r.i.map((i, n) => { if (!n) return i.s; const g = gaps[n - 1], wide = g > i.h * 3; return (single ? (wide ? '\t' : g > Math.max(mid * 1.6, i.h * .2) ? ' ' : '') : g > i.h * 1.6 ? '\t' : g > i.h * .12 ? ' ' : '') + i.s; }).join('');
        });
      };
      // Two columns: look for an upright gap that almost no text crosses, with plenty of lines on both sides.
      let cut = 0, best = 3;
      for (let x = W * .24; x < W * .74; x += W * .01) {
        const cross = items.filter(i => i.x < x - 1 && i.x + i.w > x + 1).length, L = items.filter(i => i.x + i.w <= x + 1), Rt = items.filter(i => i.x >= x - 1);
        const left = new Set(Rt.map(i => Math.round(i.x))).size, starts = Rt.filter(i => Math.abs(i.x - Math.min(...Rt.map(k => k.x))) < 14).length;
        if (cross < best && rows([...L]).length >= 6 && starts >= 6 && left && rows([...L]).some(isHead) && rows([...Rt]).some(isHead)) { best = cross; cut = x; }   // real columns each have a heading
      }
      // A header across the full width above two columns: read it as one piece first
      if (cut && n === 1) {
        const tops = [...new Set(items.map(i => Math.round(i.y)))].sort((a, b) => b - a), head = tops.find(y => { const r = items.filter(i => Math.round(i.y) === y); return isHead(rows([...r]).join(' ')) || r.some(i => isHead(i.s)); }), band = items.filter(i => i.y > (head ?? 1e9) + 4);
        const across = band.some(a => a.x < cut && band.some(b => b.x >= cut && Math.abs(b.y - a.y) < a.h * .45 && b.x - a.x - a.w > 0 && b.x - a.x - a.w < a.h * 4)) || band.some(i => i.x < cut - 20 && i.x + i.w > cut + 20);
        if (across && band.length < items.length * .4) { out.push(...rows([...band])); items = items.filter(i => !band.includes(i)); }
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
    let p = v.getUint32(e + 16, true); const heads = []; let main = null, total = 0;
    const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main', kids = (n, name) => [...n.children].filter(c => c.localName === name && c.namespaceURI === W);
    const para = q => { let t = q.getElementsByTagNameNS(W, 'numPr').length || /list|aufz/i.test(q.getElementsByTagNameNS(W, 'pStyle')[0]?.getAttributeNS(W, 'val') || '') ? '• ' : ''; for (const x of q.getElementsByTagNameNS(W, '*')) { if (x.closest('p') !== q && up(x, 'p') !== q) continue; t += x.localName === 't' ? x.textContent : x.localName === 'tab' && x.parentNode.localName === 'r' ? '\t' : x.localName === 'br' ? '\n' : ''; } return t.split('\n'); };
    const up = (n, name) => { while ((n = n.parentNode) && n.localName !== name); return n; };
    const flow = n => [...n.children].flatMap(c => {
      if (c.localName === 'Fallback' || c.localName === 'sectPr') return [];       // Word stores text boxes twice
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
      p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    if (main) return [...heads, ...main];
    throw Error('no text');
  }

  const HEAD = {
    summary: /^(professional |career |personal )?(summary|profile|about me|about|objective|profil|über mich|kurzprofil)$/,
    work: /^(work |professional |relevant )?(experience|employment|employment history|work history|career history|history|berufserfahrung|beruflicher werdegang|berufspraxis|praxiserfahrung)$/,
    edu: /^(education|education and training|academic background|qualifications|ausbildung|bildung|bildungsweg|schulbildung|studium|akademische ausbildung)$/,
    skills: /^(key |core |top |technical |professional |it[- ]|soft |computer )?(skills|competencies|expertise|technologies|kenntnisse|fähigkeiten|kompetenzen|edv-kenntnisse)( and .+| & .+| und .+)?$/,
    langs: /^(languages|language skills|sprachen|sprachkenntnisse)$/,
    projects: /^((personal|selected|key) )?(projects|projekte)$/, certs: /^(certificates|certifications|licen[sc]es and certifications|courses|training|zertifikate|weiterbildung(en)?|fortbildung(en)?)$/,
    volunteer: /^(volunteering|volunteer experience|volunteer work|ehrenamt|ehrenamtliches engagement)$/, interests: /^(interests|hobbies|hobbies and interests|interessen|hobbys)$/, refs: /^(references|referees|referenzen)$/,
    contact: /^(contact|contact details|contact information|personal details|details|kontakt|persönliche daten|kontaktdaten)$/
  };
  // Sections we keep under their own title
  const OTHER = /^(honou?rs|awards|honou?rs ?(\/|and|&) ?awards|achievements|publications|strengths|leadership( experience)?|activities|extracurricular( activities)?|courses|relevant coursework|additional information|auszeichnungen|publikationen|veröffentlichungen|stärken|sonstiges)$/;
  const isHead = x => { const k = x.trim().replace(/[:\s]+$/, '').toLowerCase(); return k.length < 45 && (OTHER.test(k) || Object.values(HEAD).some(h => h.test(k))); };
  const MON = '(?:spring|summer|autumn|fall|winter|jan|feb|mar|mär|mrz|apr|may|mai|jun|jul|aug|sep|okt|oct|nov|dec|dez)[a-zäöü]*\\.?\\s+', D = `(?:${MON}|\\d{1,2}[./]\\s?)?(?:19|20)\\d{2}`;
  const RANGE = new RegExp(`\\(?(${D})\\s*(?:[-–—]|to|until|bis)\\s*(${D}|present|now|today|current|heute|ongoing)\\)?`, 'i'), ONE = new RegExp(`(?:^|[\\t|,(])\\s*(${D})\\)?\\s*$`, 'i');
  const BULLET = /^\s*[•·▪●○◦‣■□➢✓*–—-]\s+/, MAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/, TEL = /(?:\+|\(?\d)[\d\s()/.-]{6,}\d/, URL_ = /(?:https?:\/\/|www\.)\S+|\b(?:linkedin\.com|github\.com|xing\.com)\/\S+|\b(?:[\w-]+\.)+(?:com|de|net|org|io|dev|me)(?:\/\S*)?/i;
  const trim = s => s.replace(/^[\s\t|,;·•–#*§«»±○-]+|[\s\t|,;·•–#*§«»±○-]+$/g, '').replace(/\s*\t\s*/g, ', ');

  const TITLE = /\b(manager|engineer|developer|designer|assistant|coordinator|director|analyst|consultant|specialist|officer|teacher|nurse|cook|chef|driver|intern|trainee|volunteer|member|president|lead|leader|head|coach|clerk|technician|representative|accountant|editor|writer|administrator|supervisor|agent|advisor|tutor|researcher|scientist|architect|partie|founder|owner|freelance\w*|praktikant\w*|werkstudent\w*|leiter\w*|mitarbeiter\w*|kaufmann|kauffrau|\w*kraft|\w*schwester|\w*pfleger\w*|\w*fahrer\w*|berater\w*|entwickler\w*)\b/i;
  const PLACE = /\b(gmbh|ag|kg|e\.?v|inc|ltd|llc|corp|co|company|organi[sz]ation|university|universität|college|school|schule|hospital|klinikum|klinik|clinic|hotel|institute?|academy|akademie|hochschule|agency|agentur|group|studio|bank|restaurant|gasthaus|energy|logisti[ck]s?|services|solutions)\b/i;
  const DEGREE = /\b(bachelor|master|ba|bsc|b\.?\s?sc|b\.?\s?a|beng|ma|msc|m\.?\s?sc|meng|mba|phd|ph\.?\s?d|diplom\w*|degree|training|certificate|abitur|ausbildung|studium|apprenticeship|a[- ]levels?|gcse)\b/i;
  const nice = t => t === t.toUpperCase() && /\p{L}{3}/u.test(t);
  function sort(raw) {
    const d = R.blank(), sec = {}, extra = [], top = [], p = d.p; let cur = null;
    let all = raw.flatMap(x => { const i = x.indexOf('\t'); return i > 0 && isHead(x.slice(0, i)) ? [x.slice(0, i), x.slice(i + 1)] : [x]; })   // "Experience <gap> Nurse"
      .map(x => x.replace(/-?\u00ad\u2010?|[\u2010\u2011]/g, '-').replace(/^\s*[\uE000-\uF8FF]\s*/, '• ').replace(/[\uE000-\uF8FF\u0000-\u0008\u000b-\u001f\u007f-\u009f\ufffd]/g, '').replace(/[\u00a0\u2000-\u200b]/g, ' ').replace(/ {2,}/g, m => m.length > 5 ? '\t' : ' ').trim())
      .map(x => /^(?:\S ){3,}\S$/.test(x.replace(/ {2,}/g, ' ')) ? x.replace(/ (?=\S(?: |$))/g, '') : x)
      .filter(x => x && !/^(page|seite) \d+( (of|von) \d+)?$/i.test(x) && !/^\d{1,2}$/.test(x) && !/^(curriculum vitae|lebenslauf|resume|résumé|cv)$/i.test(x));
    for (let i = 0; i < all.length - 1; i++) if (/linkedin\.com\/in\/\S*$/i.test(all[i]) && /^\S+ \(linkedin\)$/i.test(all[i + 1])) { all[i] += all[i + 1].replace(/ \(.*/, ''); all.splice(i + 1, 1); }
    all = all.map(x => x.replace(/ \(LinkedIn\)$/, ''));
    d.title = 'Uploaded resume'; d.sections = []; p.email = (all.join('\n').match(MAIL) || [''])[0];
    const caps = all.filter(x => isHead(x) && nice(x)).length > 1;                 // this resume writes headings in capitals
    for (const l of all) {
      const k = l.replace(/[:\s]+$/, '').toLowerCase(), h = k.length < 45 && Object.keys(HEAD).find(x => HEAD[x].test(k));
      if (h) { cur = sec[h] ||= []; if (/[äöüß]|ung$|kenntnisse|sprachen|profil$|kontakt|interessen/.test(k)) d.lang = 'de'; }
      else if (k.length < 45 && (OTHER.test(k) || (cur && caps && nice(l) && !BULLET.test(l) && !/[\d@\t]/.test(l) && l.length > 4 && l.split(' ').length < 6))) extra.push({ title: k[0].toUpperCase() + k.slice(1), l: cur = [] });
      else (cur || top).push(l);
    }

    // ----- name and contact details, piece by piece -----
    const rest = [], same = (a, b) => a.toLowerCase() === b.toLowerCase(), LABEL = /^(name|anschrift|adresse|address|telefon|phone|tel|mobile?|handy|e-?mail|geburtsdatum|geburtsort|date of birth|born|nationality|staatsangehörigkeit|familienstand|marital status|website|web|linkedin|location)\b\s*:?\s*/i;
    const caseOf = t => nice(t) && t.length > 3 ? t.toLowerCase().replace(/(^|[\s'-])\p{L}/gu, m => m.toUpperCase()) : t;
    const spot = /^\p{Lu}[\p{L}. -]{1,28}(, \p{Lu}[\p{L}. -]{1,28}){0,2}$/u;
    let named = false;
    for (const l of [...top, ...(sec.contact || [])]) {
      let t = l.replace(/\s*[|•·]\s*/g, '\t'); const lab = (t.match(LABEL) || [])[1]?.toLowerCase();
      if (lab && /geburt|birth|born|nation|staats|familien|marital/.test(lab)) continue;     // not needed on a resume
      if (lab === 'name' && /:|\t/.test(t)) { p.name = trim(t.replace(LABEL, '')); named = true; continue; }
      const before = t, mail = t.match(MAIL); if (mail) t = t.replace(mail[0], '\t');
      const tel = !RANGE.test(t) && t.match(TEL); if (tel) { const n = tel[0].replace(/\D/g, '').length; if (n > 8 || (n > 6 && /^[+(0]/.test(tel[0]))) { p.phone ||= tel[0].trim(); t = t.replace(tel[0], '\t'); } }
      for (let u; (u = t.match(URL_));) { const x = u[0].replace(/[|,;)]+$/, ''); if (!p.link1) p.link1 = x; else if (!p.link2 && x !== p.link1) p.link2 = x; t = t.replace(u[0], '\t'); }
      for (let q of t.split('\t')) {
        q = trim(q.replace(LABEL, '')); if ((q.match(/\p{L}/gu) || []).length < 2 || same(q, p.name)) continue;
        if (!p.name && !/\d/.test(q) && q.split(/\s+/).length <= 5 && q.length < 45) p.name = caseOf(q);
        else if (/(^|, )\d{4,5} \p{L}+/u.test(q) || /^\p{Lu}[\p{L}. -]+, \p{Lu}[\p{L}. -]+$/u.test(q) && !TITLE.test(q) || lab && /ansch|adres|addres|locat/.test(lab) || /^\d+ \p{Lu}.*,/u.test(q)) { if (!p.city && q.length < 70) p.city = q; else rest.push(q); }
        else if (t !== before && !p.city && spot.test(q) && !TITLE.test(q)) p.city = q;           // a lone place beside phone and email
        else if (!p.role && q.length < 60 && !/[.!?]$/.test(q) && (TITLE.test(q) || !/\d/.test(q) && q.split(' ').length < 7)) p.role = nice(q) ? q[0] + q.slice(1).toLowerCase() : q;
        else rest.push(q);
      }
    }
    if (!named && p.name && !p.role && TITLE.test(p.name)) { p.role = p.name; p.name = ''; }
    d.summary = [...(sec.summary || []), ...rest].join(' ').replace(/\s*\t\s*/g, ' ').trim();

    // ----- jobs, schools and the like -----
    const DROP = /\s*[·|]?\s*\((?:\d+ (?:years?|yrs?|months?|mos?|jahre?|monate?)[ ,]*)+\)|\b(expected( graduation)?|graduated|graduation)\b:?/gi, LIST = new RegExp(`(?:^|[\\t|,(\\s])(${D})(?:,\\s*(${D}|(?:19|20)\\d{2}))?\\)?\\s*$`, 'i');
    function entries(kind, list, title) {
      const long = Math.max(...list.map(l => l.length)), L = [];
      const dated = x => x !== undefined && !BULLET.test(x) && x.length < 130 && (x = x.replace(DROP, ' ').trim(), RANGE.test(x) || LIST.test(x)), lead = Math.min(2, Math.max(0, list.findIndex(dated)));
      for (const [n, raw] of list.entries()) {                                     // join lines the page had wrapped
        const starts = lead && raw.length < 70 && /^\p{Lu}/u.test(raw) && (dated(list[n + 1]) || lead > 1 && dated(list[n + 2]));   // an employer above the next date
        const bul = BULLET.test(raw), t = raw.replace(BULLET, '').trim(), prev = L.at(-1);
        const clean = t.replace(DROP, ' ').trim(), m = !bul && t.length < 130 && (clean.match(RANGE) || clean.match(LIST));
        if (!bul && !m && !starts && prev && !prev.m && (/^[\p{Ll}(]/u.test(t) || prev.bul && long > 54 && prev.len > long * .72 && !/[.!?]$/.test(prev.t))) { prev.t += (/[^\s]-$/.test(prev.t) ? '' : ' ') + t; prev.len = raw.length; continue; }
        L.push({ t, bul, len: raw.length, m, head: m ? trim(clean.replace(m[0], '\t').replace(/(^|[\s,])[^\p{L}\d]?[a-z](?=$|[\s,])/gu, '$1')) : '' });
      }
      const first = L.findIndex(x => x.m), items = [];
      if (first < 0) items.push(...L.map(x => R.item({ role: trim(x.t) })));
      else {
        // How many lines stand above the first date is how many stand above every date in this section
        const above = first <= 3 && !L.slice(0, first).some(x => x.bul) ? Math.min(first, 2) : 0, starts = [];
        L.forEach((x, i) => { if (!x.m) return; let k = i; while (i - k < above && k > 0 && !L[k - 1].m && !L[k - 1].bul && !starts.some(s => s.at >= k - 1)) k--; starts.push({ at: i, from: k }); });
        starts.forEach((s, n) => {
          const x = L[s.at], heads = [...L.slice(s.from, s.at).map(y => trim(y.t)), x.head].filter(Boolean), body = L.slice(s.at + 1, starts[n + 1]?.from ?? L.length);
          const it = R.item({ from: (x.m[1] || '').trim(), to: (x.m[2] || (x.m.length > 2 && RANGE.test(x.m[0]) ? '' : x.m[1]) || '').trim() }); if (!RANGE.test(x.m[0]) && !x.m[2]) { it.to = it.from; it.from = ''; }
          while (heads.length < 2 && body[0] && !body[0].bul && body[0].t.length < 80 && !/[.!?]$/.test(body[0].t)) heads.push(trim(body.shift().t));
          let [a = '', ...b] = heads;
          if (!b.length) { const c = a.split(/\s+\|\s+|, (?=\p{Lu})| at (?=\p{Lu})| bei (?=\p{Lu})/u); if (c.length > 1) { a = c.shift(); b = [c.join(', ')]; } }
          let org = b.join(', '); const good = kind === 'edu' ? DEGREE : TITLE, bad = PLACE;
          if (org && (good.test(org) && !good.test(a) || bad.test(a) && !bad.test(org) && !good.test(a))) [a, org] = [org, a];
          it.role = a; it.org = org;
          if (org && body[0] && !body[0].bul && body[0].t.length < 45 && above > 1 && spot.test(body[0].t)) it.place = body.shift().t;
          const c = it.org.match(/^([^,]+), (\p{Lu}[\p{L} .-]{1,28}(?:, \p{Lu}[\p{L}. -]{1,20})?)$/u); if (c && !it.place) { it.org = c[1]; it.place = c[2]; }
          it.text = body.map(y => y.t.replace(/\t/g, ' ')).join('\n'); items.push(it);
        });
        const before = L.slice(0, starts[0].from); if (before.length) items.unshift(...before.map(x => R.item({ role: trim(x.t) })));
      }
      if (items.length) d.sections.push(R.section(kind, { items, title: title || '' }));
    }
    for (const k of ['work', 'edu', 'projects', 'volunteer', 'certs']) if (sec[k]?.length) entries(k, sec[k]);
    for (const x of extra) if (x.l.length) entries('custom', x.l, x.title);
    if (sec.skills) d.sections.push(R.section('skills', { text: sec.skills.map(x => x.replace(BULLET, '').replace(/^[\p{L} &\/-]{2,24}:\s*/u, '')).join(',').replace(/[•·▪●\t|;\n]/g, ',').split(',').map(x => x.trim()).filter(Boolean).join(', ') }));
    if (sec.langs) {
      const LV = /^(native|fluent|basic|beginner|intermediate|advanced|professional|conversational|mother tongue|muttersprache|fließend|gut|sehr gut|grundkenntnisse|verhandlungssicher|[abc][12])\b.*$/i, out = [];
      for (const x of sec.langs.filter(l => /\p{L}{2}|\b[ABC][12]\b/u.test(l)).flatMap(l => l.replace(BULLET, '').split(/[,;•|\t]/)).map(x => x.trim()).filter(Boolean)) {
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

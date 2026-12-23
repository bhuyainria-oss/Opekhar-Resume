// First draft of a cover letter from what is already in the resume. Fixed sentences, no AI: reasons only the person knows stay in [brackets].
const Letter = (() => {
  const low = Improve.soft, lowAll = s => s.split(' ').map(Improve.soft).join(' ');
  const end = s => s.replace(/[.;,\s]+$/, '');
  function draft(d) {
    const R = Resume, role = d.job.role.trim(), org = d.job.org.trim(), jobs = d.sections.filter(s => s.kind === 'work' && !s.hidden).flatMap(s => s.items).filter(i => i.role.trim());
    // Points with numbers first, and nothing that is still unfinished
    const A = d.ad.trim() ? Adapt.read(d.ad, d.job) : null, fit = t => A?.enough ? Adapt.relevance(t, A) : 0;
    const best = j => R.lines(j.text).map(R.bare).filter(t => !t.includes('[')).sort((a, b) => fit(b) + /\d/.test(b) * .8 - fit(a) - /\d/.test(a) * .8).slice(0, 2);
    const skills = R.tags(d.sections.find(s => s.kind === 'skills' && !s.hidden)?.text || '').slice(0, 3), [a, b] = jobs, de = d.lang === 'de', who = i => [de ? i.role.trim() : lowAll(i.role.trim()), i.org.trim()];
    const date = new Date().toLocaleDateString(de ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), out = [];
    if (de) {
      out.push('Sehr geehrte Damen und Herren,', `die Stelle als ${role || '[Stelle]'} bei ${org || '[Firma]'} interessiert mich, weil [Ihr Grund].`);
      if (a) { const [r, o] = who(a), l = best(a); out.push(`Zuletzt habe ich als ${r}${o ? ' bei ' + o : ''} gearbeitet.${l.length ? ' Dazu gehörte: ' + l.map(end).join('; ') + '.' : ''}`); }
      if (skills.length) out.push(`Ich bringe Erfahrung in folgenden Bereichen mit: ${skills.join(', ')}. Bei Ihnen möchte ich [was Sie beitragen wollen].`);
      out.push('Über eine Einladung zu einem Gespräch freue ich mich.');
      return { subject: `Bewerbung als ${role || '[Stelle]'}`, date, body: out.join('\n\n'), close: 'Mit freundlichen Grüßen', ...(d.letter.to.trim() ? {} : { to: org }) };
    }
    out.push('Dear hiring team,', `I am applying for the ${lowAll(role) || '[job title]'} position at ${org || '[company]'}. What draws me to it is [your real reason, such as a product, a place or a kind of work].`);
    if (a) {
      const [r, o] = who(a), now = !a.to.trim() || /present|now|current/i.test(a.to), l = best(a).map(t => { const p = Improve.point(t, { now, role: r }); return low(end(/^[a-z]+ed\b|^[a-z]+\b/i.test(p.options[0]?.text || t) ? p.options.find(x => x.why === 'Tidied')?.text || t : t)); });
      const verb = l.filter(t => Improve.startsWithVerb(t)), start = now ? `As ${r}${o ? ' at ' + o : ''}, I ` : `As ${r}${o ? ' at ' + o : ''}, I `;
      out.push(verb.length ? `${start}${verb[0]}.${verb[1] ? ` I also ${verb[1]}.` : ''}` : `I ${now ? 'work' : 'worked'} as ${r}${o ? ' at ' + o : ''}, where I [your best result].`);
    }
    if (b) { const [r, o] = who(b), l = best(b).map(t => low(end(Improve.point(t, { role: r }).options.find(x => x.why === 'Tidied')?.text || t))).filter(t => Improve.startsWithVerb(t)); if (l[0]) out.push(`Before that, as ${r}${o ? ' at ' + o : ''}, I ${l[0]}.`); }
    if (skills.length) out.push(`You would get someone with hands-on experience in ${(l => l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l[0])(skills.map(low))}. In the first months I would like to [what you want to help with].`);
    out.push('I would be glad to talk about how I could help your team.');
    return { subject: `Application: ${role || '[job title]'}`, date, body: out.join('\n\n'), close: 'Kind regards', ...(d.letter.to.trim() ? {} : { to: org }) };
  }
  return { draft };
})();

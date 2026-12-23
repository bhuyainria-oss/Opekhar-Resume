// First draft of a cover letter from what is already in the resume. Fixed sentences, no AI: reasons only the person knows stay in [brackets].
const Letter = (() => {
  const low = Improve.soft, lowAll = s => s.split(' ').map(Improve.soft).join(' ');
  const end = s => s.replace(/[.;,\s]+$/, '');
  function draft(d, voice = 0) {
    const R = Resume, role = d.job.role.trim(), org = d.job.org.trim(), jobs = d.sections.filter(s => s.kind === 'work' && !s.hidden).flatMap(s => s.items).filter(i => i.role.trim());
    // Points with numbers first, and nothing that is still unfinished
    const A = d.ad.trim() ? Adapt.read(d.ad, d.job) : null, fit = t => A?.enough ? Adapt.relevance(t, A) : 0;
    const best = j => R.lines(j.text).map(Improve.body).filter(t => !t.includes('[')).sort((a, b) => fit(b) + /\d/.test(b) * .8 - fit(a) - /\d/.test(a) * .8).slice(0, 2);
    const skills = R.tags(d.sections.find(s => s.kind === 'skills' && !s.hidden)?.text || '').slice(0, 3), [a, b] = jobs, de = d.lang === 'de', who = i => { const r = i.role.split(/ \(|, | \| /)[0].trim(); return [de ? r : lowAll(r), i.org.split(' | ')[0].trim()]; };
    const date = new Date().toLocaleDateString(de ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), out = [];
    if (de) {
      out.push('Sehr geehrte Damen und Herren,', `die Stelle als ${role || '[Stelle]'} bei ${org || '[Firma]'} interessiert mich, weil [Ihr Grund].`);
      if (a) { const [r, o] = who(a), l = best(a); out.push(`Zuletzt habe ich als ${r}${o ? ' bei ' + o : ''} gearbeitet.${l.length ? ' Dazu gehörte: ' + l.map(end).join('; ') + '.' : ''}`); }
      if (skills.length) out.push(`Ich bringe Erfahrung in folgenden Bereichen mit: ${skills.join(', ')}. Bei Ihnen möchte ich [was Sie beitragen wollen].`);
      out.push('Über eine Einladung zu einem Gespräch freue ich mich.');
      return { subject: `Bewerbung als ${role || '[Stelle]'}`, date, body: out.join('\n\n'), close: 'Mit freundlichen Grüßen', ...(d.letter.to.trim() ? {} : { to: org }) };
    }
    // Four ways to tell the same facts, so letters don't all sound alike. Short sentences, the strongest fact first.
    const say = (t, now, r) => { const p = Improve.point(Improve.body(t), { now, role: r }), x = p.options.find(o => o.why === 'Professional') || p.options.find(o => o.why === 'Tidied'); return low(end((x?.text || Improve.body(t)).split('\n')[0])); };
    const listed = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l[0] || '', n = Improve.years(jobs), titled = /^(?:intern|working student|trainee|werkstudent|praktik)|&/i.test(role), job = (titled ? role : lowAll(role)) || '[job title]', firm = org || '[company]', an = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
    const nowA = a && (!a.to.trim() || /present|now|current/i.test(a.to)), L = a ? best(a).map(t => say(t, nowA, a.role)).filter(Improve.startsWithVerb) : [], [ra, oa] = a ? who(a) : [], atA = oa ? `At ${oa}, ` : a ? `As ${ra}, ` : '';
    const asked = A?.enough ? skills.filter(x => A.skills.some(k => k.toLowerCase() === x.toLowerCase())).map(low) : [], why = '[your real reason, such as a product, a place or a kind of work]', v = ((voice % 4) + 4) % 4, open = [];
    if (v === 0 && L[0]) open.push(`${atA}I ${L[0]}. I would like to do this kind of work for ${firm}, and I am applying as ${job}.`, `What draws me to you is ${why}.${L[1] ? ` In my ${nowA ? 'current' : 'last'} job I also ${L[1]}.` : ''}`);
    else if (v === 1 && n >= 1) open.push(`I have worked as ${an(ra).replace(/^a working student/, 'a student employee')} for ${n} year${n > 1 ? 's' : ''}, and your ad for ${titled ? `the position "${role}"` : an(job)} caught my attention because of ${why}.`, L[0] ? `${atA}I ${L[0]}.${L[1] ? ` I also ${L[1]}.` : ''}` : `I work${nowA ? '' : 'ed'} as ${ra}, where I [your best result].`);
    else if (v === 2 && asked.length) open.push(`You are looking for someone who knows ${listed(asked)}. ${asked.length > 1 ? 'These are' : 'This is'} part of my daily work, so I would like to join ${firm} as ${job}.`, `${L[0] ? `An example: ${low(atA)}I ${L[0]}.${L[1] ? ` I also ${L[1]}.` : ''} ` : ''}What appeals to me about ${firm} is ${why}.`);
    else open.push(`I am applying for the ${job} position at ${firm}. What draws me to it is ${why}.`, a ? (L[0] ? `${atA}I ${L[0]}.${L[1] ? ` I also ${L[1]}.` : ''}` : `I ${nowA ? 'work' : 'worked'} as ${ra}${oa ? ' at ' + oa : ''}, where I [your best result].`) : '');
    out.push('Dear hiring team,', ...open.filter(Boolean));
    if (b) { const [r, o] = who(b), l = best(b).map(t => say(t, false, b.role)).filter(Improve.startsWithVerb); if (l[0]) out.push([`Before that, I ${l[0]}${o ? ' at ' + o : ''}.`, `Earlier, as ${r}${o ? ' at ' + o : ''}, I ${l[0]}.${l[1] ? ` I ${l[1]} too.` : ''}`, `Before that I worked ${o ? 'at ' + o : 'as ' + r}, where I ${l[0]}.`, `Before that, as ${r}${o ? ' at ' + o : ''}, I ${l[0]}.`][v]); }
    if (skills.length) out.push([`I am used to working with ${listed(skills.map(low))}, and I learn new tools quickly. In the first months I would like to [what you want to help with].`, `You would not have to start from zero with me: ${listed(skills.map(low))} ${skills.length > 1 ? 'are' : 'is'} familiar ground. I would like to start by [what you want to help with].`, `In my first months I would like to [what you want to help with].`, `I bring hands-on experience in ${listed(skills.map(low))}. In the first months I would like to [what you want to help with].`][v]);
    out.push(['I would be glad to tell you more in a conversation. Thank you for taking the time to read my application.', 'I would like to hear how your team works today and where I could help first.', 'If you would like to know more, I am happy to talk by phone or come by. Thank you for your time.', 'I would be glad to talk about how I could help your team.'][v]);
    return { subject: `Application: ${role || '[job title]'}`, date, body: out.join('\n\n'), close: 'Kind regards', ...(d.letter.to.trim() ? {} : { to: org }) };
  }
  return { draft };
})();

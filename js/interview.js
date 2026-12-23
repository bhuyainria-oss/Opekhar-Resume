// Interview practice from the person's own resume and the job ad. Fixed rules, no AI, nothing leaves the device.
const Interview = (() => {
  const R = Resume, low = Improve.soft, end = s => s.replace(/[.;,\s]+$/, ''), cut = (t, n) => t.length > n ? t.slice(0, n - 1).replace(/\s\S*$/, '') + '…' : t;
  const STAR = 'Say where you were, what your task was, what you did yourself, and how it ended. One example is enough.';
  // Three questions that come up again and again in each field
  const FIELD = {
    Office: ['How do you decide what to do first when everything is urgent?', 'How do you make sure nothing gets lost or forgotten?', 'Tell me about a mistake you found before it caused trouble.'],
    Sales: ['Tell me about a sale you are proud of. How did it start?', 'What do you do when a customer says it is too expensive?', 'Tell me about a customer you lost. What did you learn?'],
    Service: ['Tell me about an angry customer. What did you say?', 'What do you do when you don\'t know the answer?', 'How do you stay friendly at the end of a long shift?'],
    Technology: ['Tell me about the hardest bug or failure you solved.', 'How do you explain a technical problem to someone who isn\'t technical?', 'How do you decide when something is good enough to release?'],
    Creative: ['Walk me through one piece of work from the first idea to the end.', 'What do you do when a client dislikes your design?', 'How do you know whether your work was successful?'],
    Health: ['Tell me about a difficult situation with a patient or a relative.', 'How do you set priorities when several people need you at once?', 'What do you do when you notice a mistake by a colleague?'],
    Education: ['Tell me about a learner who was hard to reach. What did you try?', 'How do you deal with very different levels in one group?', 'How do you handle a difficult talk with parents?'],
    Finance: ['How do you make sure your numbers are right?', 'Tell me about a difference you had to track down.', 'How do you work when a deadline and accuracy pull in different directions?'],
    Management: ['Tell me about a conflict in your team. What did you do?', 'How do you give someone bad feedback?', 'Tell me about a decision that turned out to be wrong.'],
    Logistics: ['What do you do when a delivery is late and the customer is waiting?', 'How do you keep mistakes low when there is time pressure?', 'Tell me about a process you made faster or safer.'],
    Hospitality: ['Tell me about a service where everything went wrong. What did you do?', 'How do you deal with a guest who is never happy?', 'How do you keep standards high on a full evening?'],
    Trades: ['Tell me about a fault that was hard to find.', 'What do you do before you start work so that it is safe?', 'How do you explain extra costs to a customer?'],
    'Starting out': ['What have you organised or finished that you are proud of?', 'What do you do when you are given a task you have never done?', 'Why did you choose this field?']
  };
  const SOFT = [[/team/i, 'Tell me about a time you worked in a team that had a problem.'], [/independent|own initiative|self-/i, 'Tell me about something you did without being asked.'], [/structured|organi[sz]ed|detail|careful|accurate/i, 'How do you keep an overview when a lot is going on? Give me an example.'], [/flexib|resilien|pressure|stress/i, 'Tell me about a day when the plan changed completely.'], [/communicat/i, 'Tell me about a time you had to explain something difficult.'], [/motivat|passion|enthusias|proactive|willing|curio/i, 'What have you taught yourself in the last year, and why?'], [/reliab|punctual/i, 'When did somebody really depend on you?']];
  const ASK = ['What would a good first three months look like for the person you hire?', 'How is the team made up, and who would I work with most?', 'What is the hardest part of this job?', 'How do you notice that someone is doing this job well?', 'What are the next steps, and when can I expect to hear from you?'];

  function list(d) {
    const out = [], add = (group, q, why, own = '', tip = STAR) => { q = q.replace(/\s+/g, ' ').trim(); if (!out.some(x => x.q === q)) out.push({ group, q, why, own, tip }); };
    const role = d.job.role.trim(), org = d.job.org.trim(), A = d.ad.trim() ? Adapt.read(d.ad, d.job) : null, ad = A?.enough ? Adapt.map(d, A) : [], jobs = d.sections.filter(s => s.kind === 'work' && !s.hidden).flatMap(s => s.items).filter(i => i.role.trim() || i.org.trim());
    const pts = jobs.flatMap(j => R.lines(j.text).filter(t => !t.includes('[')).map(t => ({ t: end(Improve.body(t)), j }))), firm = org || 'us', at = j => j.org.split(' | ')[0].trim();
    add('To start', 'Tell me about yourself.', 'They want a short summary, not your life story. It also shows how you speak.', d.summary.trim(), 'About one minute: what you do now, one result you are proud of, and why you are here. Say it in your own words, don\'t read it out.');
    add('To start', `Why do you want to work for ${firm}${role ? ` as ${/^[aeiou]/i.test(role) ? 'an' : 'a'} ${role}` : ''}?`, 'They check whether you know who they are or send the same answer to everyone.', '', 'Name one thing about the company you looked up, and one task from the ad you would enjoy.');
    if (jobs[0]) { const now = !jobs[0].to.trim() || /present|now|today|current/i.test(jobs[0].to); add('To start', now ? `Why do you want to leave ${at(jobs[0]) || 'your job'}?` : `Why did you leave ${at(jobs[0]) || 'your last job'}?`, 'They listen for blame. A calm answer is a good answer.', '', 'Talk about what you are looking for, not about what was bad. Two or three sentences.'); }
    for (const x of ad.filter(x => x.state !== 'soft' && !/^(?:gain|learn|get to know|become|discover|experience)\b/i.test(x.need) && x.at !== 'Languages' && x.at !== 'Education').sort((a, b) => ({ no: 0, part: 1, yes: 2 })[a.state] - ({ no: 0, part: 1, yes: 2 })[b.state] || b.must - a.must).slice(0, 7)) {
      const t = end(x.need), v = Improve.V.get((t.match(/^[a-z]+/i) || [''])[0].toLowerCase()), task = v && t.split(' ').length <= 18 && !/^(?:gain|learn|become|get|have|be|assist|support|help|contribut|participat|work)/i.test(t);
      const q = task ? `Tell me about a time you ${low(Improve.tense(t, false))}.` : v ? `The job includes this: "${cut(low(t), 110)}". What have you done that is close to it?` : /^you\b/i.test(t) ? `The ad says: "${cut(t, 110)}". Can you give us an example?` : `They ask for "${cut(t, 110)}". What is your experience with that?`;
      add('From the ad', q, x.state === 'no' ? 'Your resume doesn\'t show this, so expect the question.' : 'It is in the ad, so they will want a real example.', x.by && x.at !== 'Skills' ? x.by : '', x.state === 'no' ? 'If you have done it, tell the example. If not, say so in one sentence, name the closest thing you have done and how you would learn the rest.' : STAR);
    }
    const lang = ad.find(x => x.at === 'Languages' && x.state !== 'yes'); if (lang) add('From the ad', `Can we continue for a few minutes in the language from the ad? ("${cut(end(lang.need), 70)}")`, 'If a language matters, many interviewers simply switch.', '', 'Prepare three sentences about yourself in that language.');
    for (const x of ad.filter(x => x.state === 'soft').slice(0, 3)) { const s = SOFT.find(z => z[0].test(x.need)); if (s) add('From the ad', s[1], `The ad says: "${cut(end(x.need), 90)}". Everyone claims that, so they ask for proof.`); }
    const rate = p => (/\d\s?%/.test(p.t) ? 3 : 0) + (/\d/.test(p.t) ? 1 : 0) + (A?.enough ? Adapt.relevance(p.t, A) : 0);
    for (const p of [...pts].sort((a, b) => rate(b) - rate(a)).slice(0, 4)) { const pc = p.t.match(/from \d[\d.,]*\s?% to \d[\d.,]*\s?%|\d[\d.,]*\s?%/); add('From your resume', `Your resume says: "${cut(p.t, 130)}". ${pc ? `How did you get ${/^from/.test(pc[0]) ? '' : 'to '}${pc[0]}, and how was it measured?` : /\d/.test(p.t) ? 'What was your own part in that?' : 'What was difficult about it?'}`, pc ? 'Numbers get checked. If you can explain yours, it counts double.' : 'They pick a line and ask for the story behind it.', p.t); }
    const { clash, hole } = Improve.timeline(d);
    if (clash) add('From your resume', `${clash} overlap. How did that work?`, 'Overlapping dates raise a question mark that one sentence can remove.', '', 'Say it plainly: part-time, remote, or in the evenings.');
    if (hole) add('From your resume', `What did you do in the ${hole.n} months before "${hole.t}"?`, 'Gaps are normal. Dodging the question is what looks bad.', '', 'One honest sentence is enough, then go back to the job.');
    const f = Roles.match(role) || Roles.match(d.p.role) || Roles.match(jobs[0]?.role || ''); for (const q of FIELD[f?.group] || FIELD.Office) add('Typical for this work', q, 'A classic in this field.');
    const sk = R.tags(d.sections.find(s => s.kind === 'skills' && !s.hidden)?.text || '').filter(t => !/[|(]/.test(t));
    add('Always asked', 'What are you really good at?', 'They want one strength with proof, not five words.', sk.length ? `From your skills: ${sk.slice(0, 5).join(', ')}` : '', 'One strength, one example, one sentence on how it helps them.');
    add('Always asked', 'What do you still need to get better at?', 'They check whether you know yourself.', '', 'Name something real but not central to the job, and what you already do about it. "I am a perfectionist" convinces nobody.');
    add('Always asked', 'What salary do you expect?', 'They compare your figure with their budget.', '', 'Look up what the job pays in your region first. Say one figure or a narrow range, per year before tax, and stop talking.');
    add('Always asked', 'When can you start?', 'They need to plan.', '', 'Check your notice period before the interview and say a date.');
    add('Always asked', 'Do you have any questions for us?', '"No" sounds as if you don\'t mind either way.', '', `Ask two or three. For example: ${ASK.slice(0, 3).join(' ')}`);
    return out;
  }

  // ---------- feedback on a typed answer ----------
  const FILL = /\b(?:basically|actually|kind of|sort of|stuff|you know|somehow|maybe|i guess|and so on|etc|very very|honestly|literally)\b/gi;
  const times = n => ['never', 'once', 'twice'][n] || n + ' times';
  function check(text, q = '') {
    const w = text.trim().split(/\s+/).filter(Boolean).length, s = Math.round(w / 2.2), out = [], add = (ok, t) => out.push({ ok, t }), I = (text.match(/\bI\b/g) || []).length, we = (text.match(/\bwe\b/gi) || []).length, story = /tell me about a|how did you|walk me|what did you|when did|example|resume says|time you/i.test(q), brief = /when can you start|salary|why (?:did|do) you (?:want to )?leave|any questions/i.test(q);
    if (w < 3) return [];
    if (brief) add(w <= 90, w <= 90 ? `Short and clear: about ${Math.max(5, s)} seconds` : `About ${s} seconds. Two or three sentences are enough here`);
    else add(w >= 60 && w <= 260, w < 60 ? `About ${s} seconds. Add what you did, step by step` : w > 260 ? `About ${Math.round(s / 6) / 10} minutes. Stay under two` : `Good length: about ${s < 90 ? s + ' seconds' : Math.round(s / 6) / 10 + ' minutes'}`);
    if (story) {
      add(we <= I, we > I ? `You say "we" ${times(we)}, but "I" ${times(I)}. They want to know what you did yourself` : 'It is clear what you did yourself');
      add(/\d/.test(text) || /\b(?:two|three|four|five|six|seven|eight|nine|ten|twelve|twenty|half|double)\b/i.test(text), /\d/.test(text) ? 'It has a number, which makes it believable' : 'Add one number: how many, how long or how much');
      add(/\b(?:in the end|as a result|afterwards|since then|finally|so that|which (?:meant|led|cut|saved|made)|because of this|now|we (?:finished|won|saved)|result|reduced|saved|increased|fewer|faster)\b/i.test(text), /\b(?:in the end|as a result|afterwards|since then|finally|so that|which (?:meant|led|cut|saved|made)|because of this|now|result|reduced|saved|increased|fewer|faster)\b/i.test(text) ? 'It tells how it ended' : 'Finish with how it ended: "In the end …"');
    }
    const f = [...new Set((text.match(FILL) || []).map(x => x.toLowerCase()))]; if (f.length) add(false, `Leave out filler words: ${f.slice(0, 4).join(', ')}`);
    if (/\b(?:hate[ds]?|stupid|idiots?|terrible (?:boss|manager|company|team)|bad (?:boss|manager|company)|horrible|awful)\b/i.test(text)) add(false, 'Say nothing bad about former bosses or colleagues, even if it is true');
    if (/\b(?:hard[- ]?working|team player|perfectionist|passionate|dynamic|results?[- ]driven)\b/i.test(text)) add(false, `"${text.match(/\b(?:hard[- ]?working|team player|perfectionist|passionate|dynamic|results?[- ]driven)\b/i)[0]}" is what everyone says. Show it with an example`);
    if (/\[[^\]]+\]/.test(text)) add(false, 'Fill in the text in [brackets]');
    return out;
  }

  // ---------- short messages around the interview ----------
  function messages(d) {
    const role = d.job.role.trim() || '[job title]', org = d.job.org.trim() || '[company]', me = d.p.name.trim() || '[your name]', sign = `\n\nKind regards,\n${me}${d.p.phone.trim() ? '\n' + d.p.phone.trim() : ''}`;
    return [
      ['Thank you after the interview', `Thank you for the conversation, ${role}`, `Dear [name],\n\nThank you for your time on [day]. I enjoyed hearing about [one thing they told you], and I now have a clear picture of the job.\n\n[One sentence on where you could help first.] If you need anything else from me, please let me know.${sign}`],
      ['Ask how things stand', `My application as ${role}`, `Dear [name],\n\nOn [date] I applied as ${role}${d.job.org.trim() ? ' at ' + org : ''}. I am still very interested and would like to ask how things stand and when you expect to decide.\n\nThank you for a short reply.${sign}`],
      ['Accept an interview', `Interview on [date], ${role}`, `Dear [name],\n\nThank you for the invitation. I am happy to confirm [day, date] at [time] [at your office / by video].\n\nIs there anything I should prepare or bring with me?${sign}`],
      ['Accept an offer', `Your offer as ${role}`, `Dear [name],\n\nThank you for your offer. I am glad to accept the position as ${role} and will start on [date].\n\nPlease send me the contract and tell me which documents you need.${sign}`],
      ['Say no to an offer', `Your offer as ${role}`, `Dear [name],\n\nThank you for your offer and for the time you took. After careful thought I have decided to accept another position.\n\nI enjoyed meeting you and wish you and the team all the best.${sign}`],
      ['Hand in your notice', 'Notice of termination', `Dear [name],\n\nI hereby give notice to end my employment with ${'[current company]'} on [date], or on the next possible date under my contract.\n\nPlease confirm this notice and the end date in writing, and send me a reference. I will hand over my work in good order.\n\nThank you for working with me.${sign}\n\n[In Germany this must be a signed letter on paper. An email is not valid.]`]
    ];
  }
  return { list, check, messages };
})();

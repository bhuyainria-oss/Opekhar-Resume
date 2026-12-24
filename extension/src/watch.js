// After a form was filled in: notices that it was sent and that the site confirms it. Reads the page here and keeps nothing of it.
(() => {
  if (globalThis.OpekharWatch) return globalThis.OpekharWatch();
  const YES = /(?:thank you|thanks)(?: so much| very much)?,? (?:[^.!?\n]{0,30})?for (?:applying|submitting|your application)|application (?:has been |was |is |has )?(?:successfully )?(?:submitted|received|sent|complete[d]?)\b|(?:successfully|we(?:'|’)?(?:ve| have)|we) (?:submitted|received|got) your application|you(?:'|’)?(?:ve| have) (?:successfully )?applied|(?:vielen |herzlichen )?dank(?:e)? f(?:ü|ue)r (?:deine|ihre|die|eure) bewerbung|bewerbung (?:ist |wurde |haben wir |hat uns )?(?:erfolgreich |bei uns )*(?:eingegangen|(?:ü|ue)bermittelt|gesendet|versendet|abgeschickt|erhalten|verschickt|eingereicht|erreicht)|(?:merci (?:pour votre candidature|d(?:'|’)avoir postul)|gracias por (?:tu|su) (?:solicitud|candidatura)|bedankt voor je sollicitatie)/gi;
  // Clear words always count. Words that also open a form count only where a form was filled in.
  const SEND = /submit|send (?:my |your )?application|absenden|abschicken|einreichen|bewerbung (?:senden|abschlie)|complete application/i, MAYBE = /\bsend\b|\bapply\b|senden|bewerben|finish|envoyer|postuler|enviar|versturen|verstuur/i, NOT = /filter|search|alert|newsletter|feedback|save|draft|zwischenspeichern|next|continue|weiter|code/i;
  const deep = (r, n = 0) => n > 6 ? '' : [...r.querySelectorAll('*')].map(e => e.shadowRoot ? ' ' + [...e.shadowRoot.children].filter(x => !/^(?:STYLE|SCRIPT)$/.test(x.tagName)).map(x => x.innerText || '').join(' ') + deep(e.shadowRoot, n + 1) : '').join('');
  const text = () => ((document.body?.innerText || '').slice(0, 30000) + deep(document)).slice(0, 60000), tell = m => { try { return chrome.runtime.sendMessage(m); } catch { return Promise.resolve(null); } }; const hits = () => new Set((text().match(YES) || []).map(x => x.toLowerCase())), fresh = () => [...hits()].some(x => !before.has(x)); let before = hits(), timer = 0, until = 0, done = false;
  const url = () => /(?:^|[\/_-])(?:thank-?you|thanks|danke|confirmation|bestaetigung|submitted|application-?(?:complete|success|sent))(?:$|[\/_.-])/i.test(location.pathname);
  function look() { if (done) return; if (fresh()) { done = true; clearInterval(timer); tell({ do: 'sent' }); } else if (Date.now() > until) clearInterval(timer); }
  function pressed() { before = hits(); until = Date.now() + 60000; tell({ do: 'clicked' }); clearInterval(timer); timer = setInterval(look, 600); }
  addEventListener('click', e => { if (!e.isTrusted) return; const b = e.composedPath().find(x => x.matches?.('button,input[type=submit],input[type=button],[role=button],a')); if (!b) return; const t = (b.innerText || b.value || b.getAttribute('aria-label') || '').trim(); if (t.length < 60 && !NOT.test(t) && (SEND.test(t) || MAYBE.test(t) && globalThis.OpekharFilled)) pressed(); }, true);
  addEventListener('submit', e => { if (e.isTrusted && e.target.querySelectorAll?.('input,textarea,select').length > 3) pressed(); }, true);
  // A new page after sending: it counts when the person pressed Send before and the page confirms it
  globalThis.OpekharWatch = async () => {
    if (globalThis.OpekharNew) { globalThis.OpekharNew = false; done = false; before = hits(); return; }      // filled in again, so this is the next application
    if (done || timer || document.querySelector('input[type=file]') || !hits().size && !url()) return; const p = await tell({ do: 'mine' }); if (p?.clicked && !done) { done = true; tell({ do: 'sent' }); }
  };
  globalThis.OpekharWatch(); for (const t of [1500, 5000]) setTimeout(() => globalThis.OpekharWatch(), t);
})();

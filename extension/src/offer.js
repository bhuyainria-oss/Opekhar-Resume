// The small button on known application sites. It looks for an application form in this page and does nothing else until you press it.
(() => {
  if (globalThis.OpekharOffer) return; globalThis.OpekharOffer = true; let box = null, off = false;
  const isForm = () => { const l = [...document.querySelectorAll('input,textarea,select')].filter(e => e.type !== 'hidden'), t = s => l.some(e => s.test([e.type, e.name, e.id, e.autocomplete, e.getAttribute('aria-label'), ...[...(e.labels || [])].map(x => x.textContent)].join(' '))); return l.length >= 4 && t(/e-?mail/i) && (l.some(e => e.type === 'file') || t(/first.?name|vorname|full.?name|last.?name|nachname/i)) && !(l.length < 7 && l.some(e => e.type === 'password')); };
  function show() {
    box = document.createElement('div'); const s = box.attachShadow({ mode: 'closed' }); s.innerHTML = '<style>:host{all:initial;position:fixed;right:18px;bottom:18px;z-index:2147483600}div{display:flex;align-items:center;background:#231a35;color:#fff;border-radius:14px;box-shadow:0 8px 28px #0006;font:600 15px/1.3 system-ui,sans-serif;overflow:hidden}button{all:unset;box-sizing:border-box;cursor:pointer;min-height:48px;display:flex;align-items:center;gap:10px;padding:8px 14px}.x{padding:8px 14px 8px 8px;color:#cfc6de;font-size:18px}button:focus-visible{outline:3px solid #ffc42e;outline-offset:-3px}i{width:12px;height:12px;border-radius:4px;background:#ffc42e}</style><div role="group" aria-label="Opekhar"><button class="go"><i></i><span aria-live="polite">Fill in with Opekhar</span></button><button class="x" aria-label="Hide">×</button></div>';
    const go = s.querySelector('.go'), t = go.querySelector('span');
    go.onclick = async e => { if (!e.isTrusted || go.dataset.busy) return; go.dataset.busy = 1; t.textContent = 'Filling in…'; let r = null; try { r = await chrome.runtime.sendMessage({ do: 'offer' }); } catch { /* updated meanwhile */ } delete go.dataset.busy; t.textContent = r?.error === 'none' ? 'Open the Opekhar builder once first' : r?.done ? `${r.done.length} filled in, ${r.need.length} left for you` : 'Please reload the page'; };
    s.querySelector('.x').onclick = () => { off = true; box.remove(); }; document.documentElement.append(box);
  }
  let last = 0; const look = () => { if (off) return; const y = isForm(); if (y && !box?.isConnected) show(); else if (!y && box?.isConnected) box.remove(); }, soon = () => { const n = Date.now(); if (n - last > 1200) { last = n; setTimeout(look, 700); } };
  look(); new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true });
})();

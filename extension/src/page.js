// Runs inside the page itself for one reason: some date pickers and lists only accept a value through their own code.
// It listens for the fill-in script, hands over one value to the field it was meant for, and does nothing else.
(() => {
  if (window.__opekharPage) return; Object.defineProperty(window, '__opekharPage', { value: true });
  addEventListener('opekhar-set', e => {
    const el = e.target, v = String(e.detail || ''); try {
      if (el._flatpickr) el._flatpickr.setDate(v, true, 'Y-m-d'); else if (el.tomselect) el.tomselect.setValue(v); else if (el.selectize) el.selectize.setValue(v);
      else if (window.jQuery) { const j = window.jQuery(el); if (el.tagName === 'SELECT') j.val(v).trigger('change').trigger('chosen:updated'); else if (j.data('datepicker') && j.datepicker) j.datepicker('setDate', new Date(v + 'T12:00')); }
    } catch { /* the page does it in a way of its own */ }
  });
})();

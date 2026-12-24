// Fills in the site owner's details from js/config.js.
for (const e of document.querySelectorAll('[data-owner]')) {
  const where = e.dataset.owner === 'contact', full = where ? OWNER.email : OWNER.street && OWNER.city;
  const l = where ? [OWNER.email && 'Email: ' + OWNER.email, OWNER.phone && 'Phone: ' + OWNER.phone] : [OWNER.name, OWNER.street, OWNER.city, full && OWNER.country];
  e.textContent = [...l, !full && (where ? 'Email address and phone number will follow.' : 'The postal address will follow.')].filter(Boolean).join('\n');
}
// Parts about features that need the newer database tables
if (CLOUD.more) for (const e of document.querySelectorAll('[data-more]')) e.hidden = false;

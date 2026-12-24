// Fills in the site owner's details from js/config.js.
for (const e of document.querySelectorAll('[data-owner]')) {
  const l = [OWNER.name, OWNER.street, OWNER.city, OWNER.country], ok = OWNER.name && OWNER.street && OWNER.city && OWNER.email;
  e.textContent = ok ? (e.dataset.owner === 'contact' ? ['Email: ' + OWNER.email, OWNER.phone && 'Phone: ' + OWNER.phone] : l).filter(Boolean).join('\n') : 'The site owner still has to add these details.';
}
// Parts about features that need the newer database tables
if (CLOUD.more) for (const e of document.querySelectorAll('[data-more]')) e.hidden = false;

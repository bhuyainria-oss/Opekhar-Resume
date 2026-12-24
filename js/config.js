// Public connection details. The publishable key is meant to be visible: the database rules protect the data.
// Never put a secret or service_role key in this file.
const CLOUD = { url: 'https://sfhnnzyizlqqjqntgqdn.supabase.co', key: 'sb_publishable_UwEJxG1Dt5cTrfwTWS1uyQ_wEJPir1f',
  more: false };   // true once the database has the tables for job links, view counts and personal pages (migration 20261224070000)
const EXTENSION = '1.1.0';   // the newest version of the browser extension, the same as in extension/src/manifest.json
// Shown on the Impressum and privacy pages. German law asks for a full name, a postal address (no PO box),
// an email address and a second quick way to reach you, such as a phone number.
const OWNER = { name: 'Zubaer Ahmed', street: '', city: '', country: 'Germany', email: '', phone: '' };

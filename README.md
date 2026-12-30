# Opekhar Resume

A free resume and cover letter builder. It works without an account. Signing in adds syncing across devices and share links. There is no build step.

## What it does

- Guided start: choose a template, then one part at a time, with a live preview split into real pages that shows pale example text until something is typed
- 142 original templates with filters, any colour, 30 fonts, separate sizes for text, name and headings, columns, icons, dates, photo shape, page numbers, A4 or US Letter
- Drag to reorder sections, custom sections, undo and redo
- Upload an old resume (PDF, .docx, .txt), read in the browser
- Phrases, skills and 526 finished example resumes: 176 jobs, 175 of them at three career levels
- Score in three areas with the fix that brings most first, the exact line it is about, and one-tap repairs for spelling, tense and dates
- One-tap fit to one page
- Tap the preview to edit that spot
- Matching cover letter, with a first draft from the resume
- Tailored version per job, linked to the tracker
- View of the text screening software reads
- Works offline and installs to the home screen
- Several resumes, with copy, backup and restore
- Resume check and job ad word match
- Application tracker: board with drag and drop, sortable list, search, filters, and statistics by week, resume and job site
- Browser extension that fills in whole applications page by page, stops before the last button and notes sent ones in the tracker. Several saved jobs in a row. A copy list for phones
- Job match: every resume scored against the ad, with the reasons
- One-tap PDF with real text, links and headings for screen readers, plus plain text and a Word file that keeps the template's look
- Section headings in English or German
- Optional accounts, by invitation only: sync between devices, earlier versions, share links that can be turned off, password links, account deletion
- "Write it for me": tick the tasks you really did, add your numbers, done
- Drafts for open questions in application forms, and cover letters in eight styles, all by fixed rules
- Feedback form, read by the owner in the builder

## Run it

Open `index.html` in a browser, or serve the folder:

    python3 -m http.server 8000

## Publish it with GitHub Pages

Settings > Pages > Deploy from a branch > `main`, folder `/ (root)`.

## Files

| Path | Purpose |
| --- | --- |
| `index.html`, `css/home.css`, `js/home.js` | Home page |
| `builder.html`, `css/builder.css`, `js/builder.js` | Editor |
| `js/resume.js`, `css/resume.css` | Data model, page splitting and templates |
| `js/craft.js` | Turns spoken sentences into resume wording. Hand-written rules, no AI |
| `js/fix.js` | Grammar and names before the wording, and a check after it that the meaning stayed the same |
| `js/words.js` | The word book: which verb belongs to which thing (about 4,400 things, 85 groups, 211,000 spoken word pairs), written by hand |
| `js/phrases.js` | About 1,000 rows of fixed phrases with alternatives ("clocked people in" becomes "Recorded working hours") |
| `js/book.js` | Reads both: picks the verb, adds missing small words, sentence patterns, and one question for a number |
| `js/answers.js` | Drafts for 35 kinds of open questions in application forms |
| `js/skills.js` | About 1,800 tools, methods and certificates that job ads ask for, sorted by field |
| `js/grammar.js`, `vendor/compromise-two-14.22.0.js` | Grammar rules that look at word kinds (noun, verb, number). The word kinds come from compromise (MIT licence, `vendor/LICENSE-compromise.txt`), a library of word lists and fixed rules; no AI. Loaded when the score opens |
| `js/proof.js` | Grammar, punctuation, dates, contact details and things that do not belong on a resume |
| `js/learner.js` | About 700 rules for the slips people make when English is not their first language |
| `js/usual.js`, `data/usual.bin` | A table of how often groups of one to four words occur in ordinary English. It ranks corrections and confirms rules. Counts only, no AI and no AI-written text; sources in `data/LICENSE-usual.txt` |
| `js/letter.js` | Cover letter draft from the resume, without AI |
| `sw.js`, `manifest.webmanifest`, `icons/` | Offline use and home screen install |
| `js/pdf.js`, `fonts/pdf/` | PDF export: copies the browser's layout, embeds the fonts, no library |
| `js/docx.js` | Word export: header bands, side columns, headings and photo as in the template |
| `js/track.js` | Tracker: stages with dates, board, list, search, statistics, CSV |
| `js/fit.js` | How well a resume fits a job ad: kind of work, points shown, skills, years, musts |
| `js/apply.js` | The windows for applying: details to copy, saved answers, all resumes, several jobs in a row |
| `js/fields.js` | Turns a resume into form answers, for the copy list and the extension |
| `autofill.html`, `extension/` | Browser extension that fills in forms. `extension/README.md` says how to build and publish it |
| `js/score.js`, `data/words.txt` | Score, fixes and spelling. The word list is built from SCOWL (free licence, see `data/LICENSE-words.txt`) |
| `me/index.html`, `js/me.js`, `css/me.css` | Personal website made from a resume. Switched off until the database part is in place |
| `supabase/functions/job-ad/` | Server function that reads the job ad behind a link |
| `js/import.js` | Reads uploaded resumes: PDF, Word, text and pictures. For a photo it finds the sheet, pulls it straight, removes the shadow, reads it several times and repairs typical misreadings with the word list |
| `js/roles.js`, `js/roles-more.js` | 176 jobs: phrases, skills and up to three finished examples each. All invented |
| `js/rewrite.js` | Sentence rules: spelling, nouns to verbs, passive to active, cause and result, splitting, similar points. No AI |
| `js/adapt.js` | Reads a job ad, scores the match and proposes changes to the resume |
| `examples.html`, `js/examples.js` | Example gallery |
| `impressum.html`, `privacy.html`, `js/legal.js` | Legal pages |
| `js/improve.js` | Rewrites points and writes a profile by fixed rules, without AI |
| `js/odd.js` | About 470 everyday phrases for unusual work, each part of a sentence read on its own |
| `js/cloud.js`, `js/config.js` | Accounts, syncing and share links |
| `view.html`, `js/view.js` | Page behind a share link |
| `supabase/migrations/` | Database tables and access rules |
| `supabase/functions/join/` | Server function that creates an invited account or sets a new password |
| `js/lead.js` | The bold start of a point, such as "Staff training:", found by fixed rules |
| `js/meaning.js` | Dictionary of everyday work: what a sentence means and how it is said professionally, without AI |
| `js/human.js` | Finds machine-sounding wording and proposes a plain version. Fixed rules, no AI. Numbers and names stay |
| `js/sense.js` | Reads a whole sentence: action, amount, purpose, result and what is only talk, then puts it together again |
| `js/work.js`, `data/work.json` | Official task descriptions and job titles from the O*NET 24.1 Database, USDOL/ETA, CC BY 4.0, shortened and changed. Loaded only when wording help is opened |
| `js/interview.js` | Interview questions from the ad and the resume, feedback by rules, short messages |
| `api/awake.js` | Small server function. Vercel calls it three times a day so that the free database is not paused for inactivity |
| `vendor/` | Supabase browser library (MIT), pdf.js (Apache 2.0) and, in `vendor/ocr/`, Tesseract (Apache 2.0) with its classic, non-neural reader for scans and photos. Loaded only when a picture is uploaded |
| `fonts/`, `css/fonts-more.css` | Self-hosted fonts under the SIL Open Font License, signs from DejaVu. Vietnamese, Cyrillic, Greek and signs load only when a text needs them. Fonts are cached for a year: a changed font needs a new file name |

To add a template, note that `js/pdf.js` draws backgrounds, borders and bullets by itself, but CSS shapes such as `::before`, gradients and clip paths need a line there too. Then add an entry to `TEMPLATES` in `js/resume.js` and its rules, starting with `.t-yourid`, in `css/resume.css`. Most templates need no rules of their own: see `N(...)` in `js/resume.js`, which puts them together from parts.

## Before you invite people

1. Fill in `OWNER` in `js/config.js`. It appears on the Impressum and privacy pages. This file is public.
2. Have both legal pages checked. They describe how this code works, but they are not legal advice.
3. The free Supabase plan makes no automatic backups and can pause quiet projects. The Pro plan does daily backups and doesn't pause.

## Job links, view counter and personal website

These three need the tables in `supabase/migrations/20261224070000_visits_sites_job_links.sql`. The file has been applied. To switch the three on, set `CLOUD.more` to `true` in `js/config.js`. Until then their buttons stay hidden.

## Accounts (Supabase)

`js/config.js` holds the project address and the publishable key. Both are meant to be public. Never put a secret or service_role key in this repository.

Two settings have to be made in the Supabase dashboard:

1. Authentication > URL Configuration: set the Site URL to the address of `builder.html` and add the same address under Redirect URLs.
2. Authentication > SMTP: connect an email service. Without it, "Forgot password" only reaches the project's team. Owners can send a password link instead: person icon > Invite people > Reset password.

### Invitations

Nobody can create an account without an invite. A database trigger enforces this, so it also applies to the API and to "Add user" in the dashboard. Owners are listed in `private.owners`; the first account became the owner. Owners create links under the person icon > Invite people. A link is tied to one email address, works once and lasts 14 days.

## Data

Without an account, everything stays in the visitor's browser storage. Clearing browser data deletes it, so use "Save a backup file". With an account, resumes, letters and tracked jobs are also stored in the database, where each person can reach only their own. The newest edit of a resume wins.

## Updating

The HTML files load scripts and styles with a version number, such as `js/cloud.js?v=34`. Raise the number in all HTML files, and both numbers at the top of `sw.js`, when you change a script or style, so visitors get the new file straight away.

## Hosting

The main address is https://opekhar-resume.vercel.app (Vercel project `opekhar-resume`). GitHub Pages serves a copy from `main`. The Vercel project fetches this repository when it is deployed, so after a push it needs a new deployment. To make that automatic, install Vercel's GitHub app for this account and connect the repository in the project's Git settings, then clear the build command and output directory there. `vercel.json` holds the headers.

## Publishing on Vercel

The build command copies this repository, so a normal redeploy brings the newest pages. `vercel.json`, `api/awake.js` and `js/config.js` are sent along with the deployment itself: after a change to one of these three, create a new deployment with these files instead of redeploying an old one.

# Opekhar Resume

A free resume and cover letter builder that runs entirely in the browser. No account, no server, no build step.

## What it does

- Guided form with a live preview split into real pages
- Six original templates, any colour, four fonts, A4 or US Letter
- Drag to reorder sections, custom sections, undo and redo
- Matching cover letter
- Several resumes, with copy, backup and restore
- Resume check, job ad word match and an application tracker
- Download as PDF (through the browser's print window), Word or plain text
- Section headings in English or German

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
| `js/docx.js` | Word export |
| `fonts/` | Self-hosted fonts under the SIL Open Font License |

To add a template, add an entry to `TEMPLATES` in `js/resume.js` and its rules, starting with `.t-yourid`, in `css/resume.css`.

## Data

Everything is kept in the visitor's own browser storage. Clearing browser data deletes it, so use "Save a backup file".

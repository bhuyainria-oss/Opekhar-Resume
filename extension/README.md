# Opekhar browser extension

`src/` is the whole extension, there is no build step. It works in Chrome, Edge, Brave and Opera on a computer.

- `link.js` runs only on the Opekhar site and takes over the resumes from the builder
- `popup.*` is the window behind the icon
- `fill.js` is put into a page only after a click. It finds the fields, fills them in and reports what is left

It never submits, never ticks consent boxes, never answers questions the law protects, and has no server.

## After a change

Raise `version` in `src/manifest.json`, then make the download again:

    cd extension/src && rm -f ../opekhar-autofill.zip && zip -X -r ../opekhar-autofill.zip .

## Publishing in the Chrome Web Store

Needs a developer account at https://chrome.google.com/webstore/devconsole (Google charges a small one-time fee). Upload `opekhar-autofill.zip`.

- Category: Workflow and planning
- Single purpose: Fill in job application forms with the person's own resume
- Privacy policy: https://bhuyainria-oss.github.io/Opekhar-Resume/privacy.html
- `activeTab`, `scripting`: read and fill the form in the open tab after a click
- `storage`: keep the resumes and saved answers in the browser
- Optional host access: asked for only when a form is built into the page from another site
- Remote code: none
- Data: name, contact details and work history are kept in the browser only, not sold or passed on

# Opekhar browser extension

`src/` is the whole extension. `build.sh` copies `js/answers.js` from the site and makes the zip file. It works in Chrome, Edge, Brave and Opera on a computer. `safari/` holds only what is different for Safari on a Mac: the manifest and two larger icons.

- `link.js` runs only on the Opekhar site and takes over the resumes from the builder
- `popup.*` is the window behind the icon
- `background.js` runs the filling and remembers per tab which job was filled in
- `drive.js` is the autopilot: it goes through all pages of an application and through several jobs in a row, and stops before sending
- `pilot.js` tells it what kind of page is open, what is missing and which button leads on. It presses only "Next" and, on the job ad, "Apply"
- `panel.js` is the small panel on the page. `round.*` is the page for several jobs in a row
- `fill.js` is put into a page only after a click. It finds the fields, fills them in and reports what is left
- `watch.js` comes after that and notices when the site confirms the application. `link.js` then hands it to the tracker
- `page.js` runs in the page itself and hands a value to date pickers and lists that only listen to their own code
- `answers.js` writes drafts for open questions, the same file as in the builder
- `portals.js` lists known application systems. `offer.js` is the button there, only if the person switched it on

It never submits, never ticks consent boxes, never types passwords, never solves robot checks, never answers questions the law protects, and has no server.

## After a change

Raise `version` in `src/manifest.json` and `EXTENSION` in `js/config.js`, then make the download again:

    sh extension/build.sh

## Publishing in the Chrome Web Store

Texts, pictures and reasons for the permissions are in `store/`.

- Chrome Web Store: https://chrome.google.com/webstore/devconsole. A one-time registration fee applies.
- Microsoft Edge Add-ons: https://partner.microsoft.com/dashboard/microsoftedge. Registration is free.

## Safari

`build.sh` also makes `opekhar-safari.zip`. It needs Safari 26 to be added by hand (Settings, Developer, "Add Temporary Extension"). Safari removes such extensions after 24 hours or when it is closed.

To give it to everybody it has to be in the App Store, which needs a paid Apple Developer Program membership. Without a Mac: App Store Connect, create an app for macOS, then Users and Access, Xcode Cloud, Safari Web Extension Packager, and upload the zip. With a Mac and Xcode: unzip it and run `xcrun safari-web-extension-packager opekhar-safari`.

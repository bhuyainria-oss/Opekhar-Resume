# Store listing

Copy these texts into the form of the store. The same package works in the Chrome Web Store and in Microsoft Edge Add-ons.

## Name

Opekhar: fill in job applications

## Short description

Fills in whole job applications, page by page, with your Opekhar resume and PDF. You check and send. Your tracker notes it.

## Description

Opekhar puts your resume into application forms, so you don't have to type the same things again.

1. Make your resume for free at opekhar-resume.vercel.app.
2. Open a job on the company's own site.
3. Click the Opekhar icon and choose "Fill in the whole application".

It fills in your name and contact details, jobs, studies, languages and the answers you saved, such as salary and notice period. It attaches your resume and cover letter as PDF, goes from page to page, stops where only you can answer, and stops before the last button. Several saved jobs can be filled in one after the other. For open questions it writes a first draft from your resume and the job ad, with fixed rules and without AI. You check everything and send it yourself. When the site confirms the application, Opekhar notes it in your tracker with the company, the link and the date.

What it never does:
- It never sends an application.
- It never ticks a consent box.
- It never tells a company anything about your health, religion, origin or gender.
- It never changes a field that already has text.

Your resumes and answers stay in your browser. The extension has no server and no ads.

Forms differ a lot, so some fields can stay empty or need a correction.

## Category and language

Workflow and planning. English.

## Single purpose

Fill in job application forms with the person's own resume and note which applications were sent.

## Why each permission is needed

- activeTab: read and fill in the form in the open tab after the person clicks.
- scripting: put the fill-in script into that tab (a part of it runs in the page itself, because some date pickers only accept a value that way), and the small button on known application sites if the person switches it on.
- storage: keep the resumes, saved answers and the list of sent applications in the browser.
- Optional access to sites: asked for only when a form is on another site than the job ad, when the person starts several jobs in a row, or when the person switches on the button for known application sites or for every site with an application form.
- Access to opekhar-resume.vercel.app: take over the resumes from the builder and hand sent applications to the tracker.
- Remote code: none.

## Data use

Tick "Personally identifiable information" and "Website content". The data is kept in the browser, is not sold, is not passed on, and is used only for the single purpose above. The person's own details go into the form in front of them.

Privacy policy: https://opekhar-resume.vercel.app/privacy.html

## Files

- Package: `extension/opekhar-autofill.zip`
- Icon: `extension/src/icons/128.png`
- Screenshots 1280 x 800: `screenshot-1.png` to `screenshot-5.png`
- Small promo picture 440 x 280: `promo-440x280.png`

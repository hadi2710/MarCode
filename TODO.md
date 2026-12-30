# TODO

Items left open after converting the site to the "hadi code.html" design.

## Domain
- [ ] Point `marcodegrowth.com` at the Vercel project. Canonical links, the sitemap and share images all use that address, so link previews stay broken until it works.

## Links
- [ ] **Company LinkedIn URL**: the footer icon is hidden until the real URL is known. Re-enable it in `src/components/Footer.tsx` (see the comment there).

## Privacy policy
- [ ] Fill in `LEGAL` in `src/data/site.ts`: registered company name, business address, hosting provider and the "last updated" date. They show on `/privacy` in [square brackets] until then.
- [ ] Have the policy checked for the countries you sell into (it describes what the site does, but isn't legal advice). If you turn on Google Analytics and have visitors in the UK/EU, you'll likely need a cookie consent banner; Plausible avoids that.

## Analytics
- [ ] Set `VITE_GA_ID` (or `VITE_PLAUSIBLE_DOMAIN`) in the host's build settings. See `.env.example`.
- [ ] In GA4, mark `book_call_scheduled` (and optionally `book_call_click`) as key events.

## Calendly
- [ ] Add a first custom question to the 30-minute event type (e.g. "Anything we should know before the call?"). The chat assistant fills it with the visitor's answers.

## Notes
- `vite.config.ts` now uses `base: '/'` (was `'./'`) so deep links like `/services/chatbots` load correctly. If the site is ever hosted in a sub-folder, change `base` to that folder.
- Backup of the previous version: `../marcode-growth-backup-before-redesign/`

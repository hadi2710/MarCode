# TODO

Items left open after converting the site to the "hadi code.html" design.

## Links
- [ ] **Company LinkedIn URL**: the footer icon is hidden until the real URL is known. Re-enable it in `src/components/Footer.tsx` (see the comment there).

## Notes
- `vite.config.ts` now uses `base: '/'` (was `'./'`) so deep links like `/services/chatbots` load correctly. If the site is ever hosted in a sub-folder, change `base` to that folder.
- Backup of the previous version: `../marcode-growth-backup-before-redesign/`

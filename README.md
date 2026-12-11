# Randomzon website

Source for https://www.randomzon.com: the Randomzon corporate site, the Randomzon Apps division, and the PassFirst DMV product page (pricing, waitlist, Privacy Policy, Terms of Use).

## How it's published
Every push to `main` runs `.github/workflows/deploy.yml`, which builds the site with `node build.mjs` and deploys it to GitHub Pages. DNS for randomzon.com is at GoDaddy and points to GitHub Pages.

The contact email is not stored in the code. The build reads it from the repository variable **CONTACT_EMAIL** (Settings → Secrets and variables → Actions → Variables).

## Editing
- Page text and layout: `build.mjs`
- Styles: `src/assets/styles.css`
- PassFirst DMV legal text: `src/legal.json`. It is exported from the app's `src/constants/legal.ts`; change it there first so the app and website match.

Preview locally:
```
CONTACT_EMAIL=you@example.com node build.mjs
npx serve docs
```

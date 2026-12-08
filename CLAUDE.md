# ResaleTax (resaletax.co.uk) – working notes for Claude

Static site about UK tax for people selling online (Vinted, eBay, Depop, Etsy, Facebook Marketplace).
Every push to `main` is deployed automatically by Cloudflare Workers Builds (`npx wrangler deploy`,
config in `wrangler.jsonc`, site files in `public/`). There is no build step and no generator in this
repo: pages are plain HTML and are edited directly.

## Writing rules
- Audience: UK sellers. Write in UK English, plain language, short paragraphs, no scare stories.
- Never invent figures, quotes or statistics. Check every rule, rate, threshold and date against
  official GOV.UK / HMRC pages (web search) before publishing, and list them in the page's Sources block.
- Key facts (checked December 2026): trading allowance £1,000 in 2026/27, £3,000 from 6 April 2027;
  platforms report sellers with 30+ sales or ~£1,700 (€2,000) per calendar year; tax year 6 April – 5 April;
  register for Self Assessment by 5 October, file and pay by 31 January; personal allowance £12,570;
  basic rate band £37,700; Class 4 NIC 6% (£12,570–£50,270) and 2% above. Re-verify before relying on them.
- The site is independent and not tax advice. Never imitate HMRC/GOV.UK branding.

## Adding a guide (article)
1. Copy the structure of an existing guide, e.g. `public/guides/vinted-ebay-hmrc-email/index.html`:
   same `<head>` pattern (title, description, canonical, og tags, FAQPage + Article JSON-LD),
   identical header/nav and footer, breadcrumbs, `.meta` line with "Published <date>", `.answer`
   short-answer box, body, FAQ `<details>`, calculator button, platform cards and the `#sources` block.
2. New URL: `public/guides/<slug>/index.html` (lowercase, hyphens).
3. Add a card for it at the **start** of the first `.cards` div in `public/guides/index.html`.
4. Add the URL to `public/sitemap.xml` with today's `lastmod`.
5. Link to it from 1–2 relevant existing pages where it fits naturally.
6. Check: valid JSON-LD (parse it), all internal links point to existing files, no broken HTML.
7. Commit with a clear message and push to `main`. Then confirm via the Cloudflare API connector
   (Workers Builds for Worker `resaletax-co-uk`) that the build succeeded, if that connector is available.

## Content plan
See `CONTENT_PLAN.md`. Work on the first unchecked item whose date has passed, then tick it off
in the same commit.

# Tour Product Workspace

This workspace helps create travel products (texts and data for product cards and pages).

- Product types: group excursions now; later individual excursions, group transfers, individual transfers.
- Language: product content is written in **English** by default. Other languages only on request.
- Hard length limits (measured, never estimated): short description max **200** characters, SEO meta description max **160** characters.
- Never invent facts (prices, times, places, inclusions) that are not in the provided input.

## Saved products
Each product is one folder: `products/<type>/<slug>/` containing `description.md` (all texts) and `images/`. The `images/` folder holds only the final 6-8 photos, all cropped to 4:3 to fit the website gallery, at most 10 MB in total. The types are `group-excursions`, `individual-excursions`, `group-transfers` and `individual-transfers`. Follow the layout of `products/group-excursions/bamberg-day-trip-from-karlovy-vary/`.
**Transfers are different:** their content is only name, short description and SEO meta description (in English, Czech and Russian: `description.md`, `description.cs.md`, `description.ru.md`), plus **exactly one photo of the starting point** (e.g. Prague Airport for a transfer from Prague Airport), not a destination gallery. No full description. Follow `products/individual-transfers/private-transfer-prague-airport-to-karlovy-vary/`.
Images come only from the free stock sites approved in `.claude/skills/product-images/sources.md`, and each must be free for commercial use.

## Publishing to the database
`node tools/publish-product.cjs <productDir> [--price <n>] [--dry-run]` creates the product through the local UP API (`https://localhost:7215`; the UP API must be running), as a **Draft**: it shows up in UPAdmin only, and appears in UPWeb once its status is set to Published there. It sends type, name, short description, SEO description, for individual transfers the route (the `Start` and `Destination` rows of the field table, both required), the price in the database's base currency, and the translations of name, short description, SEO description and, when a translation file has both `Start` and `Destination` rows, the translated route from every `description.<code>.md` (e.g. `cs`, `ru`; the language must exist in the database and must not be the default), and uploads `images/` in file order. It logs in with `%USERPROFILE%\.up-admin.json` (never print or commit it), refuses duplicates by name, and writes the new `Database ID` into `description.md`. Full description, duration, meeting point and alt texts have no database fields yet.

## Skills
- `short-description`: card description of at most 200 characters for an excursion.
- `excursion-description-writer`: expands a short description into a researched 350-450-word page description. It keeps confirmed itinerary facts separate from destination highlights.
- `product-name`: product name/title, 30-60 characters, keyword first ("<Destination> Day Trip from <Departure>").
- `seo-meta-description`: researched SEO meta description (max 160 characters) plus a ready HTML meta tag. Approved texts are logged in its `published.md`.
- `product-images`: finds, checks and downloads 6-8 of the best free commercial-use photos, crops them to 4:3, and writes alt texts and the license record.

More skills (full product builder, other product types) will be added step by step.

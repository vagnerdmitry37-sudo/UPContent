# Tour Product Workspace

This workspace helps create travel products (texts and data for product cards and pages).

- Product types: group excursions now; later individual excursions, group transfers, individual transfers.
- Language: product content is written in **English** by default. Other languages only on request.
- Hard length limits (measured, never estimated): short description max **200** characters, SEO meta description max **160** characters.
- Never invent facts (prices, times, places, inclusions) that are not in the provided input.

## Saved products
Each product is one folder: `products/<type>/<slug>/` containing `description.md` (all texts) and `images/`. The `images/` folder holds only the final 6-8 photos, all cropped to 4:3 to fit the website gallery, at most 10 MB in total. The types are `group-excursions`, `individual-excursions`, `group-transfers` and `individual-transfers`. Follow the layout of `products/group-excursions/bamberg-day-trip-from-karlovy-vary/`.
**Transfers are different:** their content is name, short description, SEO meta description and a **Description** (an SEO overview of 3-4 paragraphs, written with `transfer-description`), a **Plan** (step-by-step "how your transfer works", written with `individual-transfer-plan`), **Included** and **Not included** lists (written with `transfer-inclusions`), in English, Czech and Russian (`description.md`, `description.cs.md`, `description.ru.md`), plus **exactly one photo of the starting point** (e.g. Prague Airport for a transfer from Prague Airport), not a destination gallery. No excursion-style full description. Follow `products/individual-transfers/private-transfer-prague-airport-to-karlovy-vary/`.
**Plan field:** each product type gets its own Plan skill, because a transfer Plan (service steps) and an excursion Plan (itinerary) mean different things. The Plan lives in a `## Plan` section: `###` headers and paragraphs, where a single line break becomes `<br>`. The backend keeps only `h3`, `p` and `br`.
Images come only from the free stock sites approved in `.claude/skills/product-images/sources.md`, and each must be free for commercial use.

## Publishing to the database
`node tools/publish-product.cjs <productDir> [--price <n>] [--dry-run]` sends the product through the local UP API (`https://localhost:7215`; the UP API must be running). Texts go as dictionaries keyed by language code: `description.md` is the database's default language, and every `description.<code>.md` (e.g. `cs`, `ru`) adds that language, which must exist in the database. It sends name, short description, SEO description, the Plan (the `## Plan` section converted to `h3`/`p`/`br` HTML; `--dry-run` prints it), Included and Not included (the `## Included` / `## Not included` sections, each item a `###` title plus one line, converted like the Plan to `<h3>` + `<p>`), and the Description (the `## Description` section, converted like the Plan; excursions' `## Full description` is not sent). On update, a Description, Included or Not included field whose section is missing from every language file keeps its database value. For individual transfers it also sends the route (`Start` and `Destination` rows, required in every language file, because the API requires the route in every language the product uses).
- **No `Database ID` yet:** it creates the product as a **Draft** with the price in the base currency, uploads `images/` in file order, refuses duplicates by name, and writes the new `Database ID` into `description.md`. A Draft shows up in UPAdmin only and appears in UPWeb once its status is set to Published there.
- **`Database ID` present:** it updates that product's texts, Plan and route. It keeps the current status, prices, images and meeting points, and changes the base price only with `--price`.

It logs in with `%USERPROFILE%\.up-admin.json` (never print or commit it). Duration has a database field (`durationMinutes`, set in UPAdmin), but this script doesn't send it yet: it creates products without one and keeps the current value on update. Alt texts have no database field yet; excursions' full description isn't sent yet. Meeting points exist in the database (see the `meeting-point` skill), but this script doesn't link them to products yet; link them in UPAdmin.

## Skills
- `short-description`: card description of at most 200 characters for an excursion.
- `excursion-description-writer`: expands a short description into a researched 350-450-word page description. It keeps confirmed itinerary facts separate from destination highlights.
- `product-name`: product name/title, 30-60 characters, keyword first ("<Destination> Day Trip from <Departure>").
- `seo-meta-description`: researched SEO meta description (max 160 characters) plus a ready HTML meta tag. Approved texts are logged in its `published.md`.
- `individual-transfer-plan`: the Plan for an individual transfer (EN, CS, RU). The client's steps (meeting the driver, journey, arrival). Service promises come only from the `confirmed` rows of its `service-standards.md`.
- `transfer-description`: the SEO Description for a transfer (EN, CS, RU): a 100-150-word overview with the route keyword first, with no "Important information" block. Only confirmed facts, nothing about the destination's sights, and no repeating of the Plan or lists.
- `transfer-inclusions`: the Included and Not included lists for a transfer (EN, CS, RU), each item a short title plus one line, only from `confirmed` rows of the same `service-standards.md`. Optional paid extras are a separate category with no field yet.
- `product-images`: finds, checks and downloads 6-8 of the best free commercial-use photos, crops them to 4:3, and writes alt texts and the license record.
- `meeting-point`: creates, checks and translates a meeting point (name, description, map link, photo of the exact spot) in EN, CS and RU. Each one lives in `meeting-points/<slug>/meeting-point.json` and is saved with `node tools/publish-meeting-point.cjs`.

More skills (full product builder, other product types) will be added step by step.

# Tour Product Workspace

This workspace helps create travel products (texts and data for product cards and pages).

- Product types: group excursions now; later individual excursions, group transfers, individual transfers.
- Language: product content is written in **English** by default. Other languages only on request.
- Hard length limits (measured, never estimated): short description max **200** characters, SEO meta description max **160** characters.
- Never invent facts (prices, times, places, inclusions) that are not in the provided input.

## Saved products
Each product is one folder: `products/<type>/<slug>/` containing `description.md` (all texts) and `images/`. The `images/` folder holds only the final 6-8 photos, all cropped to 4:3 to fit the website gallery, at most 10 MB in total. The types are `group-excursions`, `individual-excursions`, `group-transfers` and `individual-transfers`. Follow the layout of `products/group-excursions/bamberg-day-trip-from-karlovy-vary/`.
Images come only from the free stock sites approved in `.claude/skills/product-images/sources.md`, and each must be free for commercial use.

## Skills
- `short-description`: card description of at most 200 characters for an excursion.
- `excursion-description-writer`: expands a short description into a researched 350-450-word page description. It keeps confirmed itinerary facts separate from destination highlights.
- `product-name`: product name/title, 30-60 characters, keyword first ("<Destination> Day Trip from <Departure>").
- `seo-meta-description`: researched SEO meta description (max 160 characters) plus a ready HTML meta tag. Approved texts are logged in its `published.md`.
- `product-images`: finds, checks and downloads 6-8 of the best free commercial-use photos, crops them to 4:3, and writes alt texts and the license record.

More skills (full product builder, other product types) will be added step by step.

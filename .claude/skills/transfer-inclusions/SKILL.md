---
name: transfer-inclusions
description: Write the Included and Not included lists (the "What's included" and "What's not included" product fields) for an individual (private) transfer, in English, Czech and Russian, and save them for publishing. Use when the user asks for what's included, what's not included, inclusions, exclusions or "included in the price" for a transfer product. Not for the step-by-step Plan (use individual-transfer-plan).
---

# Transfer inclusions

A transfer product has two list fields next to its Plan:

- **Included**: everything the customer gets for the price, with no extra payment.
- **Not included**: costs or services the customer pays extra for, or that the price doesn't cover.

Optional extras the customer can buy at booking (vehicle upgrade, child seat, extra stop) are a third category. They have no field yet, so never mix them into these two lists. A paid extra may appear under **Not included** only once its row in the standards confirms that it costs extra.

## 1. Input

- The product folder `products/individual-transfers/<slug>/`: `Start` and `Destination` in `description.md`, plus the Plan, so the lists match it.
- [service-standards.md](../individual-transfer-plan/service-standards.md), the only source of service facts. It is shared with `individual-transfer-plan`.
- Facts the user states for this product.

## 2. Facts rule

- An item goes on **Included** only if a `confirmed` row (or the user) says the customer gets it in the price.
- An item goes on **Not included** only if a `confirmed` row (or the user) says it costs extra or isn't covered.
- Never list `TBD` rows. Never use outside templates or competitors' lists: "English-speaking driver", "60 minutes waiting", "no hidden charges", "air-conditioned car" and "fuel, tolls and parking" are all TBD until confirmed.
- No prices, payment, cancellation or booking terms. They are not inclusions.
- Route facts (distance, drive time) belong in the Plan, not here.
- If no item qualifies, leave the list out. Never pad it, and never add "personal expenses" just to fill it.

## 3. Writing rules

- At most 10 items per list, most important first: vehicle, meeting, flight, luggage, drop-off.
- Each item is a **title** plus **one line**:
  - The title is 1-3 words and names the thing ("Private car", "Meet and greet", "Flight monitoring", "Luggage help", "Door-to-door drop-off", "Child seats"; under Not included "Route changes", "Tips"). Use the same titles across products, so customers can compare.
  - The line says what it means for this route, in 4-14 words, as a phrase with no trailing full stop. Don't repeat the title's words.
  - No bullet characters and no "Yes/No".
- Make it product-specific where the fact allows: name the start airport with its IATA code and the destination ("Meeting in the arrivals hall at Prague Airport (PRG) with a name sign"). Don't copy another product's lines word for word.
- Don't repeat the Plan's sentences. The lists are a quick checklist, while the Plan tells the story.
- English uses plain letters only (A-Z), as in `individual-transfer-plan`. Czech and Russian are written natively, with the same items in the same order and nothing added.

## 4. Storage format

In each language file (`description.md`, `description.cs.md`, `description.ru.md`), add the sections right after `## Plan`, with the item count in the header:

```
## Included (5 items)

### Private car

Car and driver only for you and your travel companions

### Meet and greet

In the arrivals hall at Prague Airport (PRG), with a sign showing your name

## Not included (2 items)

### Extra stops

Stops on the way, on request

### Extra waiting

Waiting beyond the free waiting time
```

- Leave a section out when it has no confirmed items. The publish script then keeps whatever the database already holds for that field.
- An empty section (the header with no lines) clears the field in the database on the next publish.
- `tools/publish-product.cjs` converts each section the same way as the Plan: each `###` title becomes `<h3>` and its line becomes `<p>`, because the backend keeps only `h3`, `p` and `br`. The website draws the check and cross icons, one per title, so never type them into the text.

## 5. Workflow

1. Read the product files and `service-standards.md`.
2. Sort the `confirmed` rows into Included and Not included, and list the TBD rows that block items.
3. Write the English lists and check them for non-ASCII characters. Then write the Czech and Russian lists.
4. Save the sections, then add to the `Notes / to verify` section of `description.md`: the rows used, and the TBD rows that would add items.
5. Show the user the English lists plus those notes. Publish with `node tools/publish-product.cjs <productDir>`, running `--dry-run` first.

---
name: transfer-description
description: Write the SEO-optimized Description (the product page overview) for an individual (private) transfer, in English, Czech, German, Russian and Ukrainian, and save it for publishing. Use when the user asks for a description, product description, page text or overview for a transfer product. Not for excursions (use excursion-description-writer), the step-by-step Plan (individual-transfer-plan) or the Included / Not included lists (transfer-inclusions).
---

# Transfer description

**Read [WRITING.md](../../../WRITING.md) first.** It holds the writing rules and approved wording shared by all product texts.

The Description is the product page's main text. It tells a traveler, in about a minute, what this transfer is, why a private car suits them, and the practical facts they need before booking. It has to rank for the route's searches while reading as written for people, not for search engines.

The page also shows the short description, the Plan (step by step), and the Included and Not included lists. The Description doesn't repeat them: no step-by-step and no inclusion checklist. It's the overview that leads into them.

## 1. Input

- The product folder `products/individual-transfers/<slug>/`: `product.json` (`fromPlaces`, `toPlaces`, `shortDescription`, `plan`, `included`, `notIncluded`) and `notes.md`.
- [service-standards.md](../individual-transfer-plan/service-standards.md), the only source of service facts.
- Route facts already sourced in the product's `notes.md` (main road, drive time). If there are none, research them as in `individual-transfer-plan` section 4.

## 2. Facts rule

- Only `confirmed` rows, user-stated facts and sourced route facts.
- Never write "professional", "experienced" or "English-speaking" driver, "modern", "air-conditioned" or "premium" vehicle, "reliable", "24/7", "free cancellation", waiting minutes, luggage allowance or payment terms, unless a confirmed row says so.
- A missing detail is never written as a placeholder in the published text. Leave it out and list it under "Please verify" in the notes.
- No information about the destination itself (spa history, sights). It doesn't help someone booking a transfer, and the brief forbids it.

## 3. Structure

The Description is only the **overview**: 3-4 short paragraphs, **100-150 words** in English.
- The first sentence names the service and the route with the primary keyword, where from and where to, and that it's private.
- Then the meeting and the flight, who it suits (families, couples, business travelers), and the drive (main road, typical time).
- Then one honest comparison: a private car vs queuing for an airport taxi or waiting for a scheduled bus. Never claim there is no bus unless that's sourced.
- End with one calm booking sentence, never pushy ("Book your private airport transfer to <Destination> in advance, and your driver will be waiting when you arrive").

- No `### Important information` block and no `Label: value` lines (pickup, drop-off, journey time). The user rejected them on 2026-12-03: the Plan and the Included list already give these facts.

## 4. Keywords

- Primary: "<Start short> to <Destination> transfer" (for example "Prague Airport to Karlovy Vary transfer"). Use it once, in the first sentence.
- Secondary, each at most once and only where natural: "private transfer from <Start> to <Destination>", "airport transfer to <Destination>", "private car from <city> to <Destination>", "airport taxi" (as the comparison, because we are not a taxi) and "<city> to <Destination> transportation".
- No keyword stuffing, no repeated phrases, and no keyword lists in the text.
- The product name is the page title, so don't rename the product for SEO. Keep SEO title and slug suggestions in the notes, because the database has no fields for them.

## 5. Writing rules

- Write for people first: short paragraphs, plain words, and "you" and "your driver".
- No hype or clichés ("hassle-free", "seamless", "unforgettable", "VIP", "best").
- Vary the wording from the Plan and the short description, so no sentence is copied from them. Some overlap of facts is fine.
- Make it unique per product: route facts, place names and the comparison must belong to this route. Don't copy another product's paragraphs.
- English uses plain letters only (A-Z): "Vaclav Havel Airport", a normal hyphen, no en dash. Czech, German, Russian and Ukrainian are written natively, with the same facts.

## 6. Storage format

Write the overview into `description` in `product.json` as one section without a `title`, all languages side by side:

```json
"description": [
  {
    "paragraphs": {
      "en": ["Paragraph.", "Paragraph."],
      "cs": ["...", "..."],
      "ru": ["...", "..."]
    }
  }
]
```

`tools/publish-product.cjs` turns each paragraph into `<p>`. If the field is left out, the database's description is kept.

## 7. Workflow

1. Read the product files, the standards and the sourced route facts.
2. Write the English text and measure it (Overview 100-150 words), counting exactly: `(Get-Content -Raw '<file>' -Encoding UTF8 | Measure-Object -Word).Words`.
3. Review it as an SEO specialist:
   - Is the primary keyword in the first sentence?
   - Is each secondary keyword used at most once?
   - Is anything repetitive, promotional or unsupported?
   - Is anything copied from the Plan?
   - Is the English text ASCII only?
4. Write the Czech, German, Russian and Ukrainian versions and measure them.
5. Save the text and add notes to `To verify` in `notes.md`:
   - the keywords used
   - the SEO title (50-60 characters) and slug suggestions
   - an image alt text check
   - the TBD rows left out
6. Run `node tools/publish-product.cjs <productDir> --dry-run`, then publish.

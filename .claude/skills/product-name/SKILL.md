---
name: product-name
description: Create the product name (title) for a tour product - excursion, day trip, tour or transfer - that is clear, SEO-friendly and 30-60 characters long. Use when the user asks for a "name", "title" or "product name" for an excursion or transfer, e.g. "name for excursion to Bamberg from Karlovy Vary".
---

# Product name

**Read [WRITING.md](../../../WRITING.md) first.** It holds the writing rules and approved wording shared by all product texts.

## Input
- Destination and departure location (required)
- Product type, if known: group excursion, individual/private excursion, group transfer, individual transfer
- Optional: short description, long description, highlights, confirmed facts (guided, private, duration)

A tour within one town has no departure: use "<Town> Walking Tour", e.g. "Karlovy Vary Walking Tour: Colonnades & Hot Springs".

If the destination is missing, or the departure of a trip to another town, ask **one** short question.

## Rules
1. **Length:** aim for 30-60 characters so the name isn't cut off on product cards or in Google titles. Hard max 70.
2. **Keyword first:** destination + product type + "from <departure>", e.g. "Bamberg Day Trip from Karlovy Vary". This matches what people search for: "<destination> day trip / excursion / tour from <departure>".
3. **Optional hook after a colon:** 1-2 real highlights or a selling point, e.g. "UNESCO Old Town", "Cathedral & Old Town Hall".
4. **The product type word must be true:**
   - "Day Trip", "Excursion" or "Tour" for excursions
   - "Guided" only if a guide is confirmed
   - "Private" only for individual products
   - "Transfer" for transfers ("Private Transfer from Prague to Karlovy Vary", "Shared Transfer ...")
   - A group excursion doesn't need the word "Group" in its name.
5. **Title Case.** Plain English letters only (A-Z). No accented characters and no en dash "–". "&", ":" and "-" are allowed.
6. **No** price, no hype words ("Amazing", "Best", "Unforgettable"), no ALL CAPS, no emoji.
7. **Never invent facts.** A highlight in the name must be something the destination really has. It must not imply something included in the tour (e.g. "Beer Tasting") unless that is confirmed.
8. Use the **same main keyword** as the short and long descriptions when they exist.
9. **Czech, German, Russian and Ukrainian names** are written natively, not translated word for word, with their full spelling: "Pěší prohlídka Karlových Varů: kolonády a minerální prameny", "Karlsbad Stadtrundgang: Kolonnaden und heiße Quellen".

## Workflow
1. Work out the main keyword: `<Destination> <Day Trip/Excursion/Transfer> from <Departure>`.
2. Write **5 variants**: the plain keyword, the keyword plus a hook, an "Excursion to ..." form, a region or experience angle, and a landmark-led one.
3. **Measure lengths** with PowerShell, not by estimating:
   `'name 1', 'name 2' | ForEach-Object { "$($_.Length)  $_" }`
4. Check for non-ASCII characters and fix any you find.

## Output format
```
1. <name>  (<N> chars)
2. <name>  (<N> chars)
3. <name>  (<N> chars)
4. <name>  (<N> chars)
5. <name>  (<N> chars)

Recommended: #<n> - <reason>
Main keyword: <keyword>
```

See `examples.md` for approved names.

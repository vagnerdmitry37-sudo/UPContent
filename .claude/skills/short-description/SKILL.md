---
name: short-description
description: Write the short card text (max 90 characters) of an excursion, transfer or hotel, which adds to the title instead of repeating it. Use when the user pastes excursion info, or asks for a "short description", "card description" or "card text" for a tour, transfer or hotel.
---

# Short description for a card

**Read [WRITING.md](../../../WRITING.md) first.** It holds the writing rules and approved wording shared by all product texts.

The website card shows the text under the title and cuts it after 3 lines, about 95 characters.

## Input
Any free text about the product, and its name (the card title): notes, supplier copy, an itinerary, a website extract.

## Rules
1. **Hard limit: 90 characters including spaces, in every language.** Shorter is fine.
2. **Do not repeat the title**: no route, no "day trip from Karlovy Vary", no sight that the title names, unless the sentence needs it.
3. **Say what the title does not**: a legend, a taste, a view, an odd fact, one or two top sights, free time, what is chosen or paid separately.
4. **Every card has its own opening** (user, 2026-12-30). The cards stand side by side, so the same phrase on many of them looks like a template. Start with what only this trip has ("A town hall in the middle of a river..."), in a warm, vivid tone, and vary the sentence form.
   - No standard opening such as "With a Russian-speaking guide: ..." or "By car with driver: ...". The guide's language is in the description and in the Included list. Name it on a card only when it is the point of the product; today only the two Karlovy Vary city tours do.
   - Vivid, but true: every image comes from the product's own description or Plan. Do not suggest that something paid separately is included.
   - Before saving, list the short descriptions of all products of the same type and check that no opening or phrase repeats.
5. **No SEO keyword needed.** It is in the title and the SEO description. The website's text search reads only the name, the SEO description and this text, so prefer a sight that the other two do not mention.
6. **Do not include** the price, meeting point, booking or cancellation terms, or contact details. Those belong in other fields.
7. **No clickbait**: no ALL CAPS, no "!!!", no empty superlatives. No emoji unless the user asks for them.
8. **English uses plain letters only (A-Z)** and a normal hyphen "-". The other languages use their full spelling.
9. **Never invent facts.** Use only what is in the input. If something useful is unclear, leave it out.
10. If the input is too thin to write anything concrete (e.g. only a city name), ask **one** short question first.

## Workflow
1. Pull out the location, activity type, top 2–3 highlights and the duration from the input.
2. Write **3 variants** with different angles (e.g. sights-led, experience-led, practical).
3. **Measure the length**. Do not estimate it. Python is not installed, so use PowerShell:
   `'variant 1', 'variant 2', 'variant 3' | ForEach-Object { $_.Length }`
   (Use single quotes. Write an apostrophe inside a variant as two: `'Prague''s'`.)
   Rewrite any variant over 90 characters and measure again.
4. Show the output in the format below.

## Output format
```
1. <variant 1>  (<N> chars)
2. <variant 2>  (<N> chars)
3. <variant 3>  (<N> chars)

Recommended: #<n> - <one-line reason>
```

See `examples.md` for good and bad examples.

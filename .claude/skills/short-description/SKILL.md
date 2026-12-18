---
name: short-description
description: Write a short, user-friendly, SEO-optimized description (max 200 characters) for an excursion/tour product card from raw information the user provides. Use when the user pastes excursion info, or asks for a "short description", "card description" or "card text" for a tour or excursion.
---

# Short description for an excursion card

**Read [WRITING.md](../../../WRITING.md) first.** It holds the writing rules and approved wording shared by all product texts.

## Input
Any free text about the excursion: notes, supplier copy, an itinerary, a website extract.

## Rules
1. **Hard limit: 200 characters including spaces.** Aim for 140–190.
2. **English**: plain and friendly, active voice, written for travelers.
3. **Main keyword early**: the place or attraction plus the activity type, ideally in the first ~60 characters (e.g. "Old Town walking tour in Prague", "Boat trip to the Blue Lagoon from Split").
4. **1–2 concrete hooks** taken from the input: the top sight, a unique experience, a tasting, the view, the duration if it sells.
5. **Benefit-oriented**: say what the traveler will see, do or feel.
6. **Do not include** the price, meeting point, booking or cancellation terms, or contact details. Those belong in other fields.
7. **No clickbait**: no ALL CAPS, no "!!!", no empty superlatives ("best ever", "amazing", "unforgettable" with nothing to back them up). No emoji unless the user asks for them.
8. **Plain English letters only (A-Z).** No accented or foreign characters ("facade", not "façade"; "cafe", not "café"). Use a normal hyphen "-", not an en dash.
9. **Never invent facts.** Use only what is in the input. If something useful is unclear, leave it out.
10. If the input is too thin to write anything concrete (e.g. only a city name), ask **one** short question first.

## Workflow
1. Pull out the location, activity type, top 2–3 highlights and the duration from the input.
2. Write **3 variants** with different angles (e.g. sights-led, experience-led, keyword-heavy).
3. **Measure the length**. Do not estimate it. Python is not installed, so use PowerShell:
   `'variant 1', 'variant 2', 'variant 3' | ForEach-Object { $_.Length }`
   (Use single quotes. Write an apostrophe inside a variant as two: `'Prague''s'`.)
   Rewrite any variant over 200 characters and measure again.
4. Show the output in the format below.

## Output format
```
1. <variant 1>  (<N> chars)
2. <variant 2>  (<N> chars)
3. <variant 3>  (<N> chars)

Recommended: #<n> - <one-line reason>
Main keyword: <keyword>
```

See `examples.md` for good and bad examples.

---
name: individual-transfer-plan
description: Write the Plan text (the step-by-step "how your transfer works" section, saved to the product's Plan field) for an individual (private) transfer, in English, Czech, German, Russian and Ukrainian. Use when the user asks for a plan, transfer plan, "how it works" or steps for an individual or private transfer product. Not for excursions or group transfers, and not for what's included (use transfer-inclusions).
---

# Individual transfer Plan

**Read [WRITING.md](../../../WRITING.md) first.** It holds the writing rules and approved wording shared by all product texts.

The Plan field holds a series of blocks. Each block is a header plus paragraphs. For an individual transfer, the Plan explains **how the service works, step by step**, from the client's point of view. What is and isn't included are separate product fields, written with the `transfer-inclusions` skill, so the Plan never lists them. Excursions have a different Plan (an itinerary, see `excursion-plan`), so this skill is only for individual transfers.

## 1. Input

- The product folder `products/individual-transfers/<slug>/`. Read `fromPlaces` and `toPlaces` in `product.json`.
- [service-standards.md](service-standards.md): the company-wide service facts.
- Any extra facts the user gives for this product (vehicle, terminal, special arrangements).

If the product folder doesn't exist yet, ask for Start and Destination in **one** short question.

## 2. Facts rule

Only two kinds of facts may appear in the Plan:

| Kind | Source | Example |
|---|---|---|
| **Service promise** | A `confirmed` row in `service-standards.md`, or a fact the user stated for this product | "Your driver will wait by the arrival exit with a sign showing your name" |
| **Route fact** | Research (section 4), with the source in the notes | "The drive is about 120 km and usually takes about 1.5 hours" |

- Never promise anything that is `TBD` in `service-standards.md`: waiting minutes, flight monitoring, luggage help, child seats, the driver's contact, inclusions. Leave it out and list it under "Please verify".
- No price, cancellation or refund terms, booking conditions or contact details.
- If a step has no confirmed content, drop or merge it. Never pad it with vague text.

## 3. Structure

Decide the variant from `fromPlaces`:

**A. From an airport** (e.g. Prague Airport to a city). The approved block order and headers, taken from [examples.md](examples.md):
1. `Meeting your driver`: the arrivals hall, by the arrival exit, a sign with your name. Add free waiting time and what to do if you can't find the driver, once confirmed.
2. `Flight monitoring`: pickup adjusted for delays and early arrivals.
3. `Personal assistance`: greeting, luggage help, escort to the car.
4. `Comfortable journey`: private and direct, the car only for your party.
5. `Arrival at your destination`: directly to the hotel, accommodation or another requested address, with luggage help.

For an airport route, take the block order, tone and confirmed promises from the generic reference in `examples.md`, then rewrite every block for this product. Don't just swap city names. Each Plan must be unique and specific to its route:
- Name the start airport with its IATA code ("Prague Airport (PRG)", "Vaclav Havel Airport"), the destination, and the destination in the last header ("Arrival in Karlovy Vary").
- Add sourced route facts from section 4 (main road, typical drive time) in the journey block. Leave out any figure on which the sources disagree.
- Work the route keywords in naturally, about once each: "private transfer from <Start> to <Destination>", "<Start> to <Destination>", "airport pickup", "door-to-door transfer". No keyword stuffing.
- Mention a local benefit only when it follows from confirmed facts (for example, no need to queue for a taxi or look for a bus).
- Say nothing that holds for only some travellers. For example, leave out customs, because Schengen arrivals don't pass customs.

Headers have no numbers. `examples.md` has a route-specific example (Prague Airport to Karlovy Vary). Never copy its paragraphs into another product.

**B. To an airport** (e.g. a city to Prague Airport)
1. `Pickup at your address`: the pickup time agreed in advance, and the driver's contact if confirmed.
2. `Help with your luggage`: only if confirmed.
3. `Your private journey`: the distance and time, arriving with enough time before check-in (don't name the hours unless confirmed).
4. `Drop-off at <airport>`: at the departures level of your terminal.

**C. From a train station or another meeting point**: like A, but meeting at the station (main hall or platform, whichever is confirmed). No flight blocks.

**Info block after the steps** (no number):
- `Good to know`: child seats, luggage capacity, long delays. Only confirmed items; leave the block out if there are none.

No `What's included` block: it is the product's Included field (`transfer-inclusions`).

## 4. Route research

Use `WebSearch` in standard mode and send the searches in one turn:
- Road distance and typical drive time between Start and Destination, and the main road. Cross-check at least two sources, prefer map and route planners (ADAC, Google Maps, Rome2rio), and round them: "about 120 km", "about 1.5 hours, depending on traffic".
- For airports: terminals and which flights use them (prefer the official airport site), and the arrivals hall layout.

If research isn't possible, leave the route facts out and say "no web research performed" in the notes.

## 5. Writing rules

- Address the reader as "you" and "your driver". The tone is calm, reassuring and concrete. The reader is a traveler who wants to know exactly what will happen.
- Short paragraphs of 1–3 sentences. Length is **about 120–280 words** in English, depending on how many facts are confirmed. Never pad.
- No hype or clichés ("hassle-free", "seamless", "unforgettable", "VIP experience").
- Don't repeat the short description word for word.
- **English: plain letters only (A-Z).** Use "Vaclav Havel Airport", a normal hyphen "-", and no en dash. Check the text for non-ASCII characters before showing it.
- **Czech, German, Russian and Ukrainian**: write them natively, with full diacritics in Czech, not word for word. Use the established local place names (Letiště Václava Havla Praha, Karlovy Vary; Václav-Havel-Flughafen Prag, Karlsbad; аэропорт Праги имени Вацлава Гавела, Карловы Вары; аеропорт Праги імені Вацлава Гавела, Карлові Вари). Keep the same blocks and the same facts as the English text, and add nothing.

## 6. Storage format

Write the Plan into the `plan` list of `product.json`, all languages side by side:

```json
"plan": [
  {
    "icon": "users",
    "title": { "en": "Meeting your driver", "cs": "...", "ru": "..." },
    "description": {
      "en": ["Paragraph text.", "Second paragraph."],
      "cs": ["..."],
      "ru": ["..."]
    }
  }
]
```

- Each entry is one plan step; `description` is a list of plain-text paragraphs. No lists, bold, links or other markdown.
- `durationMinutes` (optional) is the step's length; leave it out when it isn't known.
- **Icons:** an Optimus icon name. Pick the closest meaning: `users` (meeting the driver), `send` (flight monitoring), `briefcase` (luggage help, escort), `car` (the journey), `building` (arrival at the accommodation), `map-marker` (a drop-off or meeting place), `clock` (waiting time, timing), `ticket`, `camera`, `shop` (food), `compass` (walk), or `circle` when none fits.
- The reference texts in [examples.md](examples.md) show a step as `### Title {icon}` followed by its paragraphs.
- `tools/publish-product.cjs` sends the steps to the product's plan steps, replacing the old ones. A step without `durationMinutes` keeps the duration set in UPAdmin.

## 7. Workflow

1. Read the product files and `service-standards.md`. Pick the variant (section 3).
2. Research the route (section 4).
3. Write the English Plan and measure it. Don't estimate. Save the text to a file in the scratchpad and run:
   `(Get-Content -Raw '<file>' -Encoding UTF8 | Measure-Object -Word).Words`
4. Self-check: is every promise backed by a `confirmed` row or by the user? Is every route fact sourced? No price or cancellation terms? Only ASCII in the English text?
5. Write the Czech, German, Russian and Ukrainian versions and measure them the same way.
6. Save the steps in `product.json`, add the notes to `To verify` in `notes.md`, and show the user the English Plan plus the notes:
   - Words: EN / CS / DE / RU / UK (measured)
   - Variant used
   - Left out because TBD: <rows from service-standards.md>
   - Sources: <links>

See [examples.md](examples.md) for the approved reference Plan in English, Czech, German, Russian and Ukrainian.

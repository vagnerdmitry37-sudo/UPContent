---
name: excursion-description-writer
description: Turn a short excursion description (max 90 characters, e.g. from the short-description skill) into a detailed, researched, customer-facing excursion description of about 350–450 words for a tour operator's website. Use when the user asks for a "full description", "detailed description", "long description" or "product page text" for an excursion or tour, or wants to expand a short description.
---

# Detailed excursion description

**Read [WRITING.md](../../../WRITING.md) first.** It holds the writing rules and approved wording shared by all product texts.

This skill complements `short-description`; it does not replace it. The short description is the starting point, and this skill expands it into full page content.

## 1. Input

**Required**
- Short excursion description (≤90 characters). If the user doesn't have one, offer to create it first with the `short-description` skill.
- Departure location (e.g. Karlovy Vary)
- Destination (e.g. Bamberg, Germany)

**Optional**
- Excursion type (cultural, historical, sightseeing, nature, shopping, …)
- Known itinerary or confirmed stops
- Target audience
- Preferred language
- Any other details (duration, transport, guide, inclusions)

If the departure location or destination is missing and can't be worked out from the short description, ask **one** short question. Otherwise proceed, and list any open points in the notes at the end of the output (see section 6).

## 2. Facts first: confirmed vs. destination highlights

Before writing, sort every fact into one of two groups:

| Group | What it covers | How to write it |
|---|---|---|
| **Confirmed** | Stops, services, duration, transport, guide, tastings, entry tickets, but only when the user stated them | "The tour includes…", "You will visit…", "Your guide will…" |
| **Destination highlight** | Landmarks and traditions found through research, not confirmed as part of the tour | "Bamberg is home to…", "Visitors can admire…", "Among the town's landmarks is…" |

- **Never** present a destination highlight as an itinerary stop, an included entry, a tasting, a meal or a free-time slot unless the user confirmed it.
- Never invent duration, timings, transport, group size, prices, the meeting point or inclusions. Leave them out.
- If a fact is uncertain or the sources conflict, leave it out or phrase it carefully.

## 3. Research (when web search is available)

Research the destination before writing. Use `WebSearch` in standard mode and send several searches in one turn.

Source priority:
1. Official tourism sites (city, region, national tourism boards)
2. Official sites of attractions, museums and UNESCO (whc.unesco.org)
3. City and regional portals
4. Reliable historical and cultural references. Use travel blogs and aggregators only to confirm facts, never as the only source of a specific claim (dates, records, "largest/oldest" claims).

What to look for, picking only what fits this excursion:
- Historical background and UNESCO status, where it applies
- Architecture and key landmarks, and why they matter
- Local traditions, food and drink, crafts, festivals
- The destination's character and atmosphere
- **The link to the departure location**: distance and region, the contrast or connection (e.g. from a Bohemian spa town to a Franconian episcopal city), why it makes a good trip from there.

Don't write a generic encyclopedia overview. Pick the 4–7 highlights that matter most to a visitor on this trip.

If no research tool is available or research fails, write from the input and well-established general knowledge only, and say clearly in the notes that **no web research was performed**. Never pretend that research was done.

## 4. Writing rules

- Engaging, informative and professional, like a quality tour operator's website.
- Natural, fluent prose with a warm, inviting travel tone. Explain *why* places are interesting; don't just list them.
- Build anticipation without hype. Avoid clichés and empty superlatives ("breathtaking", "unforgettable", "hidden gem", "something for everyone") and unsupported promises.
- No repetition between sections. Vary sentence openings.
- Short paragraphs (2–4 sentences) that are easy to scan on mobile.
- Length: **about 350–450 words** (user preference: the first 830-word version was "too long", half of that is right). Pick the 4–5 strongest highlights, one short paragraph each. Go shorter if material is thin; never pad.
- Don't repeat the short description word for word. Expand on it, and use the product's main keyword.
- **SEO**: use the main keyword ("<destination> excursion/day trip from <departure>") naturally in the first paragraph and once or twice more. Mention related terms (landmark names, region, UNESCO) where they fit naturally. No keyword stuffing.
- For a tour within one town, the keyword is "<town> walking tour", with no "from <departure>".
- No price, meeting point, or booking or cancellation terms. Those belong in other product fields.
- **Plain English letters only (A-Z).** No accented or foreign characters: "facade" not "façade", "cafe" not "café", "Gartnerstadt" or better the English name ("Market Gardeners' District"). Use a normal hyphen "-" instead of the en dash. Before showing the result, search the text for any non-ASCII character and replace it.

## 5. Structure (adapt as needed)

Use H2 subheadings (`##`) written for the reader, not the generic labels below.

- **A. Introduction**: the excursion, departure point, destination and why it is worth the trip.
- **B. Destination highlights**: the key landmarks and cultural sights and why they matter. This is usually the longest section, and a few H3 subheadings for major sights are fine.
- **C. Experience and atmosphere**: the character of the place and what visitors can enjoy there, without inventing activities.
- **D. What makes this excursion special**: the value of this trip from this departure point (contrast, convenience, crossing a border, a different culture or cuisine).
- **E. Good to Know**: the closing section. Confirmed practical facts (tour language, group size, age, footwear), then one useful reason to come, such as taking the walk early in the stay. No sales talk.

Skip or merge sections when the material is thin. Not every excursion needs all five.

## 6. Language

- Write the English text first. A text saved to `product.json` needs English, Czech, German, Russian and Ukrainian.
- Write each language in full, using native phrasing and place names in their established local forms rather than translating word for word.

## 7. Workflow

1. Check the inputs (section 1) and take the main keyword from the product name (the short description leaves it out).
2. Research (section 3) and build the fact list, sorted into **confirmed** and **destination highlights** (section 2).
3. Outline the sections, then write the description.
4. **Measure the word count.** Don't estimate it. Save the text to a file in the scratchpad and run:
   `(Get-Content -Raw '<file>' -Encoding UTF8 | Measure-Object -Word).Words`
5. Self-check before showing the result:
   - Is every "you will…" or "the tour includes…" statement backed by a confirmed fact?
   - Did any price, meeting point or invented service slip in?
   - Are there clichés or repeated phrasing?
   - Is the length within 350–450 words, or shorter for a good reason?

## 8. Output format

```
# <Product title, or the short description's keyword phrase>

<full description with ## subheadings>

---
**Notes (not for publication)**
- Words: <N> (measured)
- Main keyword: <keyword>
- Confirmed by you: <list, or "nothing beyond the short description">
- Destination highlights used: <list>
- Please verify: <uncertain facts, or details that would improve the text (duration, stops, inclusions)>
- Research: <"web research performed" + source links | "no web research performed">
```

See `examples.md` for style guidance.

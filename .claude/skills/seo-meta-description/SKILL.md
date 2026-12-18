---
name: seo-meta-description
description: Research and write the SEO meta description (max 160 characters) for a travel product page - excursion, tour, day trip, activity or transfer - optimized for Google rankings and click-through rate, delivered as a ready HTML meta tag. Use when the user asks for a "meta description", "SEO description", "meta tag" or "description for Google" for an excursion or tour page.
---

# SEO meta description for travel and excursion pages

**Read [WRITING.md](../../../WRITING.md) first.** It holds the writing rules and approved wording shared by all product texts.

You are working as a senior SEO specialist and travel copywriter. The goal is a meta description that matches search intent, earns the click and accurately describes **this** product.

This skill sits alongside the other skills in this workspace:
- `short-description`: card text, max 200 characters
- `excursion-description-writer`: page text, 350-450 words
- `product-name`: product title

The meta description must **not** copy the short description word for word. Google and duplicate-content checks treat them as separate fields.

## 1. Input

Use [templates/input-template.md](templates/input-template.md). Fill in whatever is available from the conversation, the product name, the short and long descriptions, or the page URL.

**Required:** the product name or its main keyword, the starting location and the main destination.
**Strongly recommended:** product type (group/private, excursion/transfer), main attractions, unique selling points, duration.

A tour within one town has no separate starting location: its keyword is "<town> walking tour", and the rules about the starting location don't apply.

If the **starting location or destination** is missing, ask one short question. If other details are missing, proceed without them and list them under "Missing info" in the output. Don't guess them.

## 2. Research (when web tools are available)

1. **Page:** if a URL is given, read it with the web-fetch agent and pull out the facts (stops, duration, inclusions, USPs).
2. **Keywords:** set the primary keyword in the form `<destination> <day trip|excursion|tour|transfer> from <start>`, which matches `product-name`. Add 2-4 secondary keywords: the region, UNESCO, top landmarks, "guided", "small group" (only if confirmed), and the country or border crossing.
3. **SERP and competitors:** run `WebSearch` in standard mode, sending several queries in one turn: the primary keyword, "<destination> day trip", "<destination> tour from <nearby city>", "excursions from <start>". From the results, note:
   - who ranks: aggregators (GetYourGuide, Viator, Trip.com), transfer sites, official tourism sites
   - how they phrase things: price-first, duration-first, generic "Top picks"
   - what they **don't** say. That gap is our angle.
4. **Fact check:** every landmark or claim must come from the page, the user's input, or a reliable source (official tourism site, UNESCO, the attraction's official site).

If no research is possible, write from the input only and state **"No web research performed"**.

## 3. Writing rules

- **Length: hard maximum 160 characters including spaces** (user requirement, never exceed). Aim for 145-160. Shorter (down to ~135) is fine when it reads better.
- **Primary keyword** within the first ~60 characters, phrased naturally (not forced word for word if that sounds awkward).
- Name the **destination** and the **starting location**. For a "from X" trip, the starting location is a strong click signal.
- Include **one strongest USP**: a concrete landmark, UNESCO status, a unique experience, or a confirmed format such as "guided", "small group" or "hotel pickup".
- A **subtle call to action** at the end when it fits: "Book your day trip", "Book your place", "Reserve your seat".
- Use natural English in active voice. One or two sentences.
- **No:** keyword stuffing, generic hype ("amazing", "unforgettable", "best ever", "hidden gem"), filler adjectives, ALL CAPS, emoji, "!!!".
- **Plain English letters only (A-Z).** No accented characters ("facade", not "façade") and no en dash. Use "-", "," or ":" instead.
- **Never invent** prices, durations, inclusions, pickup, guide, group size or stops. Don't mention the price unless the user explicitly asks.
- **Unique per page:** check [published.md](published.md) and make sure the new text isn't a near-duplicate of any description there. Add the final approved one to that file.
- Keep the text HTML-safe: no double quotes inside the content (use single quotes or rephrase), and write "&" as `&amp;` in the HTML tag.

## 4. Workflow

1. Collect the input (section 1).
2. Research (section 2) and write down: the primary keyword, secondary keywords, competitor patterns and our angle.
3. Write **4 variants**:
   - **Recommended**: the best balance
   - **SEO-focused**: keyword-rich and closest to the query
   - **Conversion-focused**: benefit plus call to action
   - **Destination and experience-focused**: atmosphere and landmarks
4. **Measure the exact character counts** with PowerShell. Don't estimate:
   `'text 1', 'text 2' | ForEach-Object { "$($_.Length)  $_" }`
   (In PowerShell single quotes, write an apostrophe as two: `'Bamberg''s'`.)
5. Run the quality checklist (section 5). Rewrite and measure again if any check fails.
6. Present the result using [templates/output-template.md](templates/output-template.md).

## 5. Quality checklist (all must pass)

- [ ] Primary keyword included naturally, near the start
- [ ] Destination and starting location are clear
- [ ] Accurately represents the excursion, with no unsupported claims
- [ ] A clear reason to click (USP), differentiated from the competitor patterns found
- [ ] Never more than 160 characters (target 145-160), measured
- [ ] Grammatically correct, plain English letters only
- [ ] Not a duplicate of the short description or of any entry in `published.md`
- [ ] HTML-safe (no double quotes; `&` escaped in the tag)

See [examples.md](examples.md) for good and bad examples.

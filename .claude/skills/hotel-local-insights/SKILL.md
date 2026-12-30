---
name: hotel-local-insights
description: Write the "Local insights" of a hotel - 3-6 short tips with a light touch of humour, built on real facts that only people living in Karlovy Vary know - in EN, CS, DE, RU and UK. Use when the user asks for local insights, local tips or "what only locals know" about a hotel, names a hotel that has none, or gives rough notes to turn into tips.
---

# Local insights of a hotel

**Read [WRITING.md](../../../WRITING.md) first** (languages, words, facts) and [examples.md](examples.md) (the approved tone).

The hotel page shows the tips as cards under "Local insights - Tips from people who live in Karlovy Vary: what staying here is really like". They are the catalog's main selling point: booking sites don't have them. So each tip needs a real fact first. A smile comes second, and only where it fits.

## Input
The hotel's name or folder (`hotels/<slug>/`), with or without the user's rough notes in any language. If the hotel has no folder yet, say so: its `hotel.json` comes first.

## Workflow

### 1. Collect facts
1. Read the hotel's `hotel.json` and `notes.md`, and the insights of all other hotels (`hotels/*/hotel.json`), so nothing is repeated.
2. Take the user's notes as facts: they live there. Ask only when a note is unclear or contradicts a source.
3. Research what the hotel's own page does not say:
   - the real walk to the nearest springs and colonnades, and the way back: hills, stairs, shortcuts
   - street noise, night life, building work, early buses
   - where locals eat, drink coffee and buy food nearby
   - buses, funiculars, taxis and parking in practice
   - views, paths and quiet corners around the house
   - what guests often complain about or are surprised by (reviews)
4. Prefer Czech local sources, the town, the transport company, maps and several independent reviews. One review is a hint, not a fact. Measure walks with a map route, never by straight line, and count the climb separately.

### 2. Propose ideas and stop
Show 5-7 ideas in the chat, the most useful first:

| # | Category | Fact | What it means for the guest | Source | Status |
|---|---|---|---|---|---|

Status is **checked** (a reliable source, named) or **only you can confirm** (reviews, personal experience, anything seen on the spot). Never present the second as the first. Wait for the user: they keep, correct or drop each idea. Write nothing into `hotel.json` before that. Skip this step only when the user gave the tips themselves and asked for the texts straight away.

### 3. Write the tips
Write 3-6 tips from the approved ideas. The tip about water and springs always comes first, `Location` second (user, 2026-12-30; when the location is ordinary, say so honestly), then the most useful ones, in all five languages, and show EN and the user's language in the chat.

### 4. Save
1. Put them into `insights` of `hotel.json`, in display order: `{ "category", "title": { en, cs, de, ru, uk }, "text": { ... } }`. The list replaces the hotel's insights by position, so keep the existing tips the user did not ask to change.
2. In `notes.md`, under "Local insights", record for each tip the source or "confirmed by the user" with the date, and which lines are intended humour.
3. Check: `node tools/publish-hotel.cjs hotels/<slug> --dry-run`.
4. Publish only when the user asks.

## Categories
`Springs` (the springs, the way to them, the drinking cure in practice), `Treatment` (how spa days really run), `Location` (the hotel's own street and surroundings, the way to the centre), `Sights` (something to see or try nearby, such as a garden or the funicular; user, 2026-12-30: this is not Location), `Quiet` (noise, sleep), `Food` (eating in and around the house), `Rooms` (which side, floor, view), `Practical` (buses, parking, money, luggage). Two tips may share a category; don't fill categories for the sake of it.

## Rules

1. **Real facts only.** Never invent local knowledge, an anecdote or "locals say". What can't be checked is asked or left out.
2. **Only a local knows.** A fact from the hotel's own page, or one that fits any hotel in town, is not a tip, unless the tip adds what it means in practice.
3. **Form.** The title says the point ("4 minutes to the springs"). The text has 2-4 sentences, 170-330 characters: the fact, then what it means for the guest.
4. **A joke only where it comes naturally** (user, 2026-12-30): at most one light joke per tip, about the situation, and not always in the last sentence. In a hotel with three or more tips, at least one has no joke. When the joke needs effort, end on the useful fact. This is the one place where WRITING.md's plain style allows jokes. Never about the guest, their health, illness, weight or age, nationality, religion, or the hotel's staff. Cover the joke with your hand: the fact must still be complete.
5. **A joke that works in each language.** Rewrite it natively; use another joke when it doesn't carry over. The facts stay the same in all five.
6. **Honest about minuses.** Say it plainly, then give the way out. Be fair to the hotel: no mocking, and no complaint from a single review.
7. **An opinion is marked as ours** ("in our opinion").
8. **No medical promises or advice.** The doctor decides how much spring water to drink.
9. **Nothing that goes stale**: no prices, opening hours or timetables. Name a business only when it is well established or the user confirms it.
10. **Useful, not just curious** (user, 2026-12-30). A sight the guest can neither visit nor use, such as a closed spring, is not a tip.
11. **No repeats**: no joke, opening, ending or tip used for another hotel. Within a hotel, one situation is one tip (user, 2026-12-30): the walk down to the springs and the bus back up belong together, even when it takes up to about 400 characters.
12. **Letters.** Street and house names keep their Czech accents in English (Sadová), so guests can match them to signs. Everything else in English uses plain letters.

## Check before saving
- [ ] Would someone who has only read the hotel's website and booking sites learn something new from each tip?
- [ ] Is every fact checked or confirmed by the user, with the source in `notes.md`?
- [ ] Is the fact clear without the joke, and is the joke kind?
- [ ] Read all tips of the hotel in a row, then the first and last sentences of the other hotels' tips: is there a pattern (a joke at every end, "In our opinion" at every start)?
- [ ] Do all five languages say the same facts, and does none sound translated?
- [ ] Measured, not guessed: titles up to 200 characters, texts up to 2000 (aim for 170-330).

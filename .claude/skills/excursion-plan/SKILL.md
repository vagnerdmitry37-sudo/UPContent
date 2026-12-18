---
name: excursion-plan
description: Write the Plan (the programme or itinerary) and the Included / Not included lists for a group or individual excursion, walking tour or day trip, in English, Czech and Russian, and save them for publishing. Use when the user asks for a plan, programme, itinerary, stops, inclusions or exclusions of an excursion or tour. Not for transfers (use individual-transfer-plan and transfer-inclusions).
---

# Excursion Plan and lists

Read [WRITING.md](../../../WRITING.md) first: its rules apply to every line here. Approved example: `products/group-excursions/karlovy-vary-walking-tour/product.json`.

## 1. Input

- The product's `product.json` and `notes.md`, its meeting points, and the facts the user gives.
- Needed for a good Plan: start spot, stops in order, time per stop or in total, end spot, whether the group returns, what is visited inside and what only from outside.
- Ask for missing facts that change the text in **one** short message. Never invent a stop, a duration, free time, a tasting or an entry ticket.

## 2. Plan

1. **Meeting** (`users`): the same spot and name as the meeting point, in one sentence. A day trip with hotel pickup starts with the pickup instead.
2. **The programme**: the stops in the order they are visited.
   - With confirmed times per stop, one step per stop. Otherwise one step with the total time: never split a total by guessing.
   - Say what guests do there, not the history. The history belongs in the description.
   - Say "from outside" or "walk past" when the group does not go in.
3. **End** (`map-marker`, or `home` for a return home): the exact spot, what happens there, and that the group does not return to the start, when confirmed.

- Titles are short and name the action or place: "Meeting at the City Theatre", "End at Grandhotel Pupp", "Konec prohlídky u Grandhotelu Pupp".
- `durationMinutes` only when confirmed. The steps add up to the product's duration. No clock times: they come from the schedule.
- Each step has 1-3 sentences. Icons are listed under "Plan" in `CLAUDE.md`.

## 3. Included and Not included

- Only confirmed items. Each is a title of 1-4 words plus one line that says what the guest gets.
- **Included:** guide (language, certificate), tastings, tickets, transport, equipment.
- **Not included:** what guests must bring or pay for themselves. Say why they need it and what to do: "Spa cup: You need one for the water tasting. Bring your own or buy one yourself."
- Never put the same fact in both lists. No prices or cancellation terms.

## 4. Save

1. Write `plan`, `included` and `notIncluded` in `product.json`, with all three languages (format: see "Saved products" in `CLAUDE.md`).
2. Compare them with the description and the meeting point: same stops, same names, same end.
3. Put confirmed answers and open points in `notes.md`.
4. Run `node tools/publish-product.cjs <productDir> --dry-run`. Publish only when the user asks.

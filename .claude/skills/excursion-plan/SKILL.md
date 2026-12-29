---
name: excursion-plan
description: Write the Plan (the programme or itinerary) and the Included / Not included lists for a group or individual excursion, walking tour or day trip, in English, Czech, German, Russian and Ukrainian, and save them for publishing. Use when the user asks for a plan, programme, itinerary, stops, inclusions or exclusions of an excursion or tour. Not for transfers (use individual-transfer-plan and transfer-inclusions).
---

# Excursion Plan and lists

Read [WRITING.md](../../../WRITING.md) first: its rules apply to every line here. Approved examples: `products/group-excursions/karlovy-vary-walking-tour/product.json` (tour within one town) and `products/group-excursions/prague-excursion-from-karlovy-vary/product.json` (day trip by bus).

## 1. Input

- The product's `product.json` and `notes.md`, its meeting points, and the facts the user gives.
- Needed for a good Plan: start spot, stops in order, time per stop or in total, end spot, whether the group returns, what is visited inside and what only from outside, language of the tour. For a day trip also: whether free time comes before or after the guided part, breaks during a long walk, and where the group meets for the journey back.
- Ask for missing facts that change the text in **one** short message. Never invent a stop, a duration, free time, a tasting or an entry ticket.

## 2. Plan

1. **Meeting** (`users`): the same spot and name as the meeting point, in one sentence. A day trip with hotel pickup starts with the pickup instead.
   - A day trip then goes: journey (`car`), guided walk (`camera`), free time (`compass`), journey back (`car`). This is the order of the Prague day trip; confirm it for each product.
2. **The programme**: the stops in the order they are visited.
   - With confirmed times per stop, one step per stop. Otherwise one step with the total time: never split a total by guessing.
   - Say what guests do there, not the history. The history belongs in the description.
   - Say "from outside" or "walk past" when the group does not go in.
3. **End** (`map-marker`, or `home` for a return home): the exact spot, what happens there, and that the group does not return to the start, when confirmed.

- Titles are short and name the action or place: "Meeting at the City Theatre", "End at Grandhotel Pupp", "Konec prohlídky u Grandhotelu Pupp".
- The website works out each step's clock time from the departure time and the step lengths, for every departure. Check that the words fit all of them: free time at 17:30 is for "a meal", not "lunch".
- When the order of steps changes, reread the neighbouring steps and the description for "before", "afterwards" and "then".
- `durationMinutes` only when confirmed. The steps add up to the product's duration. No clock times: they come from the schedule.
- Each step has 1-3 sentences. Icons are listed under "Plan" in `CLAUDE.md`.

## 3. Included and Not included

- Only confirmed items. Each is a title of 1-4 words plus one line that says what the guest gets.
- **Included:** guide (language, certificate), tastings, tickets, transport, equipment.
- **Transport is one item**, pickup and return included ("One service, one item in the lists" in WRITING.md).
- **Time at the destination** is an item when guests spend it on their own and the Plan confirms it ("6 hours in Prague"). Use the same number as the Plan and the description, and no "about" when the time is confirmed as exact; "about" is for drive times, which depend on traffic.
- **Guide on the journey:** only in a Coach; in a Minivan the guide waits at the destination. See "Guide and vehicle" in WRITING.md.
- **Not included:** tickets to paid sights that are seen only from outside ("Castle tickets: The tour does not go inside the cathedral, the palace or the basilica."), and what guests must bring or pay for themselves. Say why they need it and what to do: "Spa cup: You need one for the water tasting. Bring your own or buy one yourself."
- Never put the same fact in both lists. No cancellation terms. No prices, except the confirmed amount of a large extra that the guest pays separately (a castle ticket, a dinner cruise), under Not included.

## 4. Save

1. Write `plan`, `included` and `notIncluded` in `product.json`, with all five languages (format: see "Saved products" in `CLAUDE.md`).
2. Compare them with the description and the meeting point: same stops, same names, same end.
3. Put confirmed answers and open points in `notes.md`.
4. Run `node tools/publish-product.cjs <productDir> --dry-run`. Publish only when the user asks.

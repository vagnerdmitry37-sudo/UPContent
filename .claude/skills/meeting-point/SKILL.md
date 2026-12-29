---
name: meeting-point
description: Create or improve a meeting point (the reusable place where a driver or guide meets the traveller, e.g. an airport arrivals hall or a hotel lobby) with its name, description, coordinates and photo, in English, Czech, German, Russian and Ukrainian, and save it to the database. Use when the user asks to create, check, review, translate or add a photo to a meeting point.
---

# Meeting point

**Read [WRITING.md](../../../WRITING.md) first.** It holds the writing rules and approved wording shared by all product texts.

A meeting point is one place that many products reuse (`api/meeting-points` in the UP API). It has a translatable **Name** and **Description**, **coordinates** and optional **photos**. Its only job is to get a traveller who has never been there to the exact spot. Every rule below serves that job.

A **drop-off point** (where a transfer ends, such as an airport's departures level) is the same kind of entry in the same `meeting-points/` folder; a product lists it in `dropoffPoints` instead of `meetingPoints`. Follow `meeting-points/prague-airport-terminal-1-departures/`: the description says where the driver drops the traveller off and helps them choose the right point, and nobody waits there. An arrivals spot is never reused for a drop-off.

## 1. Input

Ask in **one** short question for whatever is missing:
- The place (airport and terminal, station, hotel, square).
- The exact spot inside it (a café, a door, a sign, a column number).
- Who waits there (driver or guide) and how the traveller recognises them.
- The coordinates of that exact spot (see section 6).

To check an existing meeting point, read it from the API by its ID. The ID is the `id` in the UPAdmin editor URL (`/meeting-points/editor?id=<id>`). Compare it with the rules below, then report what to fix before changing anything.

## 2. Facts rule

- Use only facts from the user, the map, or a `confirmed` row of [service-standards.md](../individual-transfer-plan/service-standards.md). Never promise a `TBD` row, such as waiting time, the driver's phone or what to do if you can't find the driver. List it under "Please verify" instead.
- No times, prices, phone numbers or booking terms. They depend on the product, not the place.
- A useful fact the user did not give stays out of the text, even if it is true. Example: Terminal 1 in Prague handles flights from outside the Schengen area. Mention it to the user as a suggestion.

## 3. Name

Format: `<Place> – <exact spot>`, with an en dash (–). Aim for at most 70 characters (the API allows 200).

- The exact spot in the name is the **same landmark the map pin points to** and the description ends at. Never name one spot in the name and another in the description.
- Good: `Prague Airport Terminal 1 – Arrivals Hall, Mattoni Bar`
- Bad: `Prague Airport Terminal 1 - Arrivals exit` (hyphen, and the pin and description say Mattoni Bar)

## 4. Description

One short paragraph, 1–3 sentences, about 150–400 characters (the API allows 2000), plain text.

- Write the steps **in the order the traveller walks**: get off the plane or train, the signs to follow, the final spot.
- Name the final spot **once**, at the end, together with who waits there and how to recognise them.
- Write sign texts exactly as they appear on the signs, in capitals (`ARRIVALS / EXIT`), in every language, so the traveller can match them.
- Address the traveller as "you". Use "your driver" or "your guide", never a name.

- For a building, give its name in the traveller's language, the official local name in brackets, the street address, and whether to wait inside or outside.
- Use one term for the entrance. "Main entrance" and then "central entrance" sounds like two doors.

Example (building):
> The meeting point is in front of the main entrance of the Karlovy Vary City Theatre (Karlovarské městské divadlo), Divadelní náměstí 21. Please wait for your guide outside the building, by the entrance.

Example (airport):
> After you collect your luggage and pass through customs, follow the ARRIVALS / EXIT signs into the public arrivals hall. Your driver will be waiting in front of Mattoni Bar, holding a sign with your name.

## 5. Languages

Always English (`en`, the default language), Czech (`cs`), German (`de`), Russian (`ru`) and Ukrainian (`uk`). Translate the final English text; the meaning must be identical in all five.

| Item | English | Czech | German | Russian | Ukrainian |
|---|---|---|---|---|---|
| Prague Airport | Prague Airport | Letiště Praha | Flughafen Prag | Аэропорт Праги | Аеропорт Праги |
| Terminal 1 | Terminal 1 | Terminál 1 | Terminal 1 | Терминал 1 | Термінал 1 |
| Arrivals hall | arrivals hall | příletová hala | Ankunftshalle | зал прилёта | зал прильоту |
| Sign with your name | a sign with your name | cedulka s vaším jménem | ein Schild mit Ihrem Namen | табличка с вашим именем | табличка з вашим ім’ям |

- Keep brand and venue names in Latin letters (`Mattoni Bar`). Czech declines them naturally (`u Mattoni Baru`); Russian and Ukrainian keep them undeclined (`у Mattoni Bar`, `біля Mattoni Bar`).
- Sign texts stay as on the sign (usually English) in every language.

## 6. Coordinates

- `latitude` and `longitude` of the exact spot from the name, the only location data. UPAdmin and UPWeb build the map and the "Open in Google Maps" link from them.
- Get them from Google Maps: right-click the spot and copy the coordinates (`50.0909, 14.4005`). From a place link, take the `!3d<latitude>!4d<longitude>` values, never the `@` ones (the centre of the view).
- A point without a fixed spot (pickup at the client's hotel) has `null` for both and shows no map.
- If the coordinates are not from the user or an exact pin, say where they come from in `verify`.

## 7. Photos

A meeting point photo has one job: the traveller recognises the exact spot.

- **Only the exact spot** (the café front, the door, the sign). A generic airport, station or city photo doesn't help and is never used, not even as a placeholder. A building exterior is acceptable only if the meeting spot is outside it.
- **Completely free:** only from the approved sites in [product-images/sources.md](../product-images/sources.md), checked on the photo's own page (no payment, no required credit, commercial use allowed). Same exclusions as the `product-images` skill: no Unsplash+, sponsored results, people as the main subject or AI images.
- **The user's own photo** taken on site is the best source and is always allowed.
- 1 photo, at most 3. Crop to 4:3 with `node .claude/skills/product-images/scripts/crop-4x3.cjs` (see the `product-images` skill), at most 2400 px wide, at most 10 MB.
- If no photo of the exact spot exists, leave `images/` empty and tell the user what to photograph. Stock sites rarely have airport interiors (searched Nov–Dec 2026: no photo of Prague Terminal 1 arrivals or Mattoni Bar on Pexels, Unsplash, Pixabay or Burst).

## 8. Folder and saving

Each meeting point is one folder: `meeting-points/<slug>/` with `meeting-point.json` and `images/`. Follow `meeting-points/prague-airport-terminal-1-arrivals-mattoni-bar/`.

```json
{
  "name": { "en": "...", "cs": "...", "ru": "..." },
  "description": { "en": "...", "cs": "...", "ru": "..." },
  "latitude": 50.1079882,
  "longitude": 14.2681658,
  "images": [
    { "file": "01-<slug>.jpg", "source": "<photo page URL or 'own photo'>", "photographer": "...", "license": "<checked on photo page, date>" }
  ],
  "verify": ["..."]
}
```

Save with `node tools/publish-meeting-point.cjs meeting-points/<slug> [--env local|stage|production] [--dry-run]` (local by default: the UP API must be running at `https://localhost:7215`; see "Environments" in `CLAUDE.md`):
- **No ID for the environment yet:** creates the meeting point, uploads `images/` in file order, and saves the new ID in `database-ids/<environment>.json`.
- **ID present:** updates name, description and coordinates. Photos missing there (compared by file name) are uploaded and **added** to the existing ones. To replace a photo, give the new file a new name and delete the old one in UPAdmin.

## 9. Checklist before saving

- [ ] The name, the description's final spot and the map pin are the same landmark.
- [ ] The steps are in walking order and the final spot is named once.
- [ ] EN, CS, DE, RU and UK say the same thing. Sign texts are identical in all five.
- [ ] No `TBD` promises, times, prices or phone numbers.
- [ ] Photos show the exact spot and come from an approved site or the user.
- [ ] Report "Please verify" items and any useful facts left out (for example another terminal) to the user.

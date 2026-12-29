---
name: vehicle
description: Create or improve a vehicle class (the kind of car, van or coach a transfer or excursion uses, e.g. Standard Car, Minivan, Coach) with its name, description, passenger and luggage capacity and photo, in English, Czech, German, Russian and Ukrainian, and save it to the database. Use when the user asks to create, check, review, translate or add a photo to a vehicle.
---

# Vehicle

A vehicle is one **class** of transport that many products reuse (`api/vehicles` in the UP API), not one physical car. It has a translatable **Name** and **Description**, three numbers (**passenger capacity**, **large suitcases**, **small suitcases**) and optional **photos**. Its job is to let a traveller pick the class that fits their group and luggage. Every rule below serves that job.

**Read [WRITING.md](../../../WRITING.md) first.** It holds the writing rules and approved wording shared by all product texts.

## 1. Input

Ask in **one** short question for whatever is missing:
- The class (car, van, minibus, coach) and two or three example models, if there are any.
- Passengers and luggage it really takes: large suitcases (checked-in size) and small suitcases (cabin size).
- A photo of the real vehicle, if the user has one.

To check an existing vehicle, read it from the API by its ID (`GET /api/vehicles/by-ids?ids=<id>`); the ID is the `id` in the UPAdmin editor URL. Compare it with the rules below, then report what to fix before changing anything.

## 2. Facts rule

- Capacity is a business fact: use the user's numbers. If the user asks you to propose them, use conservative typical values (table below) and list them under `verify` as "a proposal, not confirmed".
- Never promise a `TBD` row of [service-standards.md](../individual-transfer-plan/service-standards.md), for example air conditioning, Wi-Fi, water or the driver's languages. List it under `verify` instead.
- No prices, times or booking terms. They depend on the product, not the vehicle.
- Don't repeat the capacity numbers in the description. They are separate fields, and UPWeb shows them next to the name, so a number in the text would drift out of date.

Typical values, used only as a proposal:

| Class | Example models | Passengers | Large | Small |
|---|---|---|---|---|
| Standard Car | Skoda Octavia, Volkswagen Passat, Skoda Superb | 3 | 2 | 2 |
| Minivan | Renault Trafic, Volkswagen Transporter, Mercedes-Benz Vito | 8 | 8 | 8 |
| Coach | none named | 49 | 49 | 49 |

## 3. Name

The class, not a model: 1-3 words, Title Case in English. Aim for at most 30 characters (the API allows 200).

- A model can't be promised, so it never goes in the name. Good: `Standard Car`. Bad: `Skoda Superb`.
- Use the word travellers know from other booking sites. `Sedan` is avoided because the Octavia and Superb are liftbacks or estates. `Minivan` is a passenger van with up to 8 seats; keep `Minibus` for a larger 16-20-seat vehicle (e.g. Mercedes-Benz Sprinter) if one is added later.
- Names in use: `Standard Car` / `Osobní vůz` / `Легковой автомобиль`, `Minivan` / `Minivan` / `Минивэн`, `Coach` / `Zájezdový autobus` / `Туристический автобус`.

## 4. Description

One short paragraph, 2-3 sentences, about 150-300 characters (the API allows 2000), plain text.

1. What it is, with the example models followed by "or a similar model".
2. Who it suits (solo travellers and couples, families and small groups, large groups).
3. Always end with "The exact model depends on availability."

- When the class has no example models (a hired coach), name none and describe the class only.
- Write model names exactly as the maker does: `Škoda` with the háček in Czech, German, Russian and Ukrainian (Russian and Ukrainian keep model names in Latin letters), `Skoda` in English; `Mercedes-Benz Vito`.

Example:
> A comfortable four-door car such as a Skoda Octavia, Volkswagen Passat or Skoda Superb, or a similar model. A good choice for solo travellers, couples and small families. The exact model depends on availability.

## 5. Languages

Always English (`en`, the default language), Czech (`cs`), German (`de`), Russian (`ru`) and Ukrainian (`uk`). Translate the final English text; the meaning must be identical in all five.

| English | Czech | German | Russian | Ukrainian |
|---|---|---|---|---|
| or a similar model | případně podobný model | oder ein ähnliches Modell | либо аналогичная модель | чи аналогічна модель |
| The exact model depends on availability. | Konkrétní model závisí na dostupnosti. | Das genaue Modell hängt von der Verfügbarkeit ab. | Конкретная модель зависит от наличия. | Конкретна модель залежить від наявності. |
| luggage compartment | zavazadlový prostor | Gepäckraum | багажный отсек | багажний відсік |

## 6. Photos

A vehicle photo shows the traveller what kind of vehicle arrives.

- **The user's own photo** of the real vehicle is best and always allowed.
- Otherwise **completely free** stock photos only, from the approved sites in [product-images/sources.md](../product-images/sources.md), checked on the photo's own page. Same exclusions as the `product-images` skill.
- The vehicle is the main subject, seen from the side or front three-quarter. **No readable number plate, no company logo or livery** (it would look like another company's vehicle), no people as the main subject, no AI images.
- A class with example models: a photo of one of those models, or a generic vehicle of the same class. A class with no models (Coach): a generic vehicle only.
- 1 photo, at most 3. Crop to 4:3 with `node .claude/skills/product-images/scripts/crop-4x3.cjs`, at most 2400 px wide, at most 10 MB.
- A cut-out vehicle on a white background is fine. Make it 4:3 by adding white space above and below instead of cutting off the vehicle.
- If no suitable photo exists, leave `images/` empty and tell the user what to photograph.
- Searched on 2026-12-04: Pexels has good Skoda Superb and Mercedes-Benz Vito / V-Class photos. Free photos of modern VW Transporters and Renault Trafics were not found (only vintage VW buses, or cargo and police vans). Coaches on stock sites usually show a company name, so check for logos.

## 7. Folder and saving

Each vehicle is one folder: `vehicles/<slug>/` with `vehicle.json` and `images/`. Follow `vehicles/standard-car/`.

```json
{
  "name": { "en": "...", "cs": "...", "ru": "..." },
  "description": { "en": "...", "cs": "...", "ru": "..." },
  "passengerCapacity": 3,
  "largeSuitcases": 2,
  "smallSuitcases": 2,
  "images": [
    { "file": "01-<slug>.jpg", "source": "<photo page URL or 'own photo'>", "photographer": "...", "license": "<checked on photo page, date>" }
  ],
  "verify": ["..."]
}
```

Save with `node tools/publish-vehicle.cjs vehicles/<slug> [--env local|stage|production] [--dry-run]` (local by default: the UP API must be running at `https://localhost:7215`; see "Environments" in `CLAUDE.md`):
- **No ID for the environment yet:** refuses a duplicate English name, creates the vehicle, uploads `images/` in file order, and saves the new ID in `database-ids/<environment>.json`.
- **ID present:** updates name, description and capacity. Photos missing there (compared by file name) are uploaded and **added** to the existing ones. To replace a photo, give the new file a new name and delete the old one in UPAdmin.

Products link to vehicles by slug in `vehicles` of their `product.json`, sent by `publish-product.cjs`. A vehicle used by a product can't be deleted.

## 8. Checklist before saving

- [ ] The name is a class, not a model, and matches the names in use.
- [ ] Capacity comes from the user, or is listed under `verify` as a proposal.
- [ ] The description has no numbers, no `TBD` promises and ends with "The exact model depends on availability."
- [ ] EN, CS, DE, RU and UK say the same thing.
- [ ] Photos have no readable plate or logo and come from an approved site or the user.
- [ ] Report the `verify` items to the user.

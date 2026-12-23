# Tour Product Workspace

This workspace helps create travel products (texts and data for product cards and pages).

- Product types: group excursions now; later individual excursions, group transfers, individual transfers.
- Language: every saved product has its texts in **English, Czech and Russian**. English is written first.
- Hard length limits (measured, never estimated): short description max **200** characters, SEO meta description max **160** characters.
- Never invent facts (prices, times, places, inclusions) that are not in the provided input.

## Writing rules
[WRITING.md](WRITING.md) holds the rules and approved wording for all product texts in EN, CS and RU. Read it before writing or reviewing any text, for every product type. Add to it whenever the user approves or corrects a wording that applies to more than one product.

## Saved products
Each product is one folder: `products/<type>/<slug>/` containing `product.json` (all data and texts), `notes.md` (sources, photo notes and open questions, not published) and `images/`. The `images/` folder holds only the final 6-8 photos, all cropped to 4:3 to fit the website gallery, at most 10 MB in total. The type folders are `group-excursions`, `individual-excursions`, `group-transfers` and `individual-transfers`. Follow `products/group-excursions/karlovy-vary-walking-tour/` for a tour within one town and `products/group-excursions/prague-excursion-from-karlovy-vary/` for a day trip.

**`product.json` fields.** Every text is an object with the languages side by side (`{ "en": "...", "cs": "...", "ru": "..." }`); the languages of `name` are the product's languages, and every other text must have the same ones. Texts are plain, with no markdown or HTML.

| Field | Content |
|---|---|
| `type` | `GroupExcursion`, `IndividualExcursion`, `GroupTransfer` or `IndividualTransfer` |
| `fromPlaces`, `toPlaces` | Place slugs from `places/`, in order |
| `meetingPoints` | Where the customer is met, slugs from `meeting-points/`; `[]` = the customer gives the pickup address |
| `dropoffPoints` | Where the trip ends, also slugs from `meeting-points/`; `[]` = the customer gives the drop-off address for a transfer, and nothing is asked for an excursion |
| `vehicles` | Slugs from `vehicles/`; `[]` = none |
| `attributes` | `[{ "slug": "flight-number", "isRequired": true }]` from `attributes/`; `[]` = none |
| `prices` | Fixed prices by currency code, e.g. `{ "EUR": 120, "USD": 133, "CZK": 3000 }`. A currency left out is converted from the base currency (EUR) by the API; leave the whole field out while the price is unknown |
| `schedule` | When the product runs, see Schedule |
| `mainKeyword` | SEO keyword per language, for the writing skills; not sent |
| `name`, `shortDescription` (max 200), `seoDescription` (max 160) | One text per language |
| `description` | Sections: `{ "title": {...}, "paragraphs": { "en": ["...", "..."], ... } }`; leave `title` out for the introduction |
| `plan` | Steps: `{ "icon", "durationMinutes", "title": {...}, "description": { "en": ["paragraph"], ... } }`, see Plan |
| `included`, `notIncluded` | Items: `{ "title": {...}, "text": {...} }` |
| `images` | One record per photo: `file`, `shows`, `alt`, `source`, `photographer`, `license`, `size`; not sent |

**Transfers are different:** the description is an SEO overview of 3-4 paragraphs without titles (`transfer-description`), the plan is "how your transfer works" (`individual-transfer-plan`), the lists are written with `transfer-inclusions`, and there is **exactly one photo of the starting point** (e.g. Prague Airport for a transfer from Prague Airport), not a destination gallery. Follow `products/individual-transfers/private-transfer-prague-airport-to-karlovy-vary/`.
**Plan:** each product type gets its own Plan skill, because a transfer Plan (service steps) and an excursion Plan (itinerary) mean different things. `durationMinutes` is the step's length; leave it out for a step that is a moment (an arrival) or has no known duration. Never write clock times in a title: start times belong to the schedule. `icon` is an Optimus icon name (without the `pi pi-` prefix), which UPAdmin draws and UPWeb maps to its own icons: `users` (meeting), `send` (flight), `briefcase` (luggage help), `car` (journey), `building` (hotel), `home` (start or end of the day at home base, e.g. leaving from and arriving back in Karlovy Vary), `clock` (time), `map-marker` (place), `ticket`, `camera` (sightseeing), `shop` (food), `compass` (walk), and `circle` (the default when none is given). Another Optimus name is accepted but shows the default icon on the website until UPWeb maps it.
**Schedule:** `schedule` uses the API's field names. `availability` is `EveryDay` (`dailyDepartureTimes`: `["09:00"]`, or an empty list for no fixed start, e.g. a private transfer), `DaysOfWeek` (`weekdayDepartures`: `[{ "day": "Thursday", "departureTime": "11:00" }]`) or `Dates` (only the dates in `overrides`). Optional: `activeFrom` / `activeTo` (season, not for `Dates`) and `overrides` (`[{ "from": "2026-12-24", "to": "2026-12-26", "departureTimes": [] }]`: the exact times on those dates, none = does not run). Dates are `YYYY-MM-DD`, times `HH:mm`, Prague time. Days and times must be confirmed by the user, never invented.
Images come only from the free stock sites approved in `.claude/skills/product-images/sources.md`, and each must be free for commercial use.

## Publishing to the database
`node tools/publish-product.cjs <productDir> [--env local|stage|production] [--dry-run]` sends the product through the UP API of one environment (`local` by default: `https://localhost:7215`, which must be running; see Environments). It checks `product.json` first (unknown fields, missing languages, lengths, icons, links, schedule) and sends nothing if something is wrong. Texts go as dictionaries keyed by language code; each language must exist in the database, and its default language must be among them. The script builds the `h3`/`p`/`br` HTML of the description and both lists; `--dry-run` prints everything that would be sent. On update, a `description`, `included`, `notIncluded`, `plan`, `schedule`, `meetingPoints`, `vehicles` or `attributes` field left out of the file keeps its database value, and an empty list clears it. When `plan` is there, the product's steps are replaced with the ones in the file, but a step without `durationMinutes` keeps the duration set in UPAdmin (matched by title in any language, or by position when the number of steps is the same). To remove a duration, delete it in UPAdmin and in the file. The schedule replaces the availability and departure times in the database, while `activeFrom`, `activeTo` and `overrides` left out of it keep their database values, so days cancelled in UPAdmin survive a publish. Linked places, meeting points, vehicles and attributes must be published to the same environment before the product. A product with no meeting points (`[]`) asks the customer for a pickup address when booking, so use `[]` for pickups at the customer's hotel.
- **No ID for the environment yet:** it creates the product as a **Draft** with its `prices` (0 in the base currency when there are none), refuses duplicates by name, saves the new ID in `database-ids/<environment>.json` right away, and uploads `images/` in file order (see Photos below). A Draft shows up in UPAdmin only and appears in UPWeb once its status is set to Published there.
- **ID present:** it updates that product's texts, Plan, schedule and route. It also replaces its meeting points, drop-off points, vehicles and attributes when the file has them. It keeps the current status and uploads the photos that are missing there (see Photos below). `prices` in the file overwrite the prices set in UPAdmin for those currencies; a currency left out keeps its database price.
- **ID present, but that environment no longer has it** (deleted in UPAdmin, database reset): the tool removes the ID from `database-ids/<environment>.json` and publishes the content as new. This works the same for places, vehicles, meeting points and attributes.

How long a product takes is the sum of its Plan steps; it is stored nowhere else. Alt texts have no database field yet.

### Environments
Every publish tool takes `--env local|stage|production`. Each database gives its own IDs, so they are kept per environment in `database-ids/<environment>.json` (content folder to ID), never in the content files. Commit these files: without them the next run refuses existing content as duplicates (and creates meeting points twice, because their tool has no duplicate check).

The login is in the home folder (never print or commit it): `.up-admin.json` for local, `.up-admin.stage.json` and `.up-admin.production.json` for the others. The last two also hold the API address: `{ "api": "https://...", "email": "...", "password": "..." }`.

`node tools/publish-all.cjs [<path> ...] [--all] [--env ...] [--dry-run]` publishes only the folders that are new or changed since their last successful publish to that environment, in order: currencies, company details, cancellation terms, places, vehicles, meeting points, attributes, hotels, products. After each success it saves a fingerprint of the folder's data file in `published/<environment>.json` (commit these files, like `database-ids/`); a failed folder is sent again next time. Only the data file counts: `notes.md`, edits made in UPAdmin and changes to the publish tools are not noticed. Photos are compared with the environment itself: an unchanged folder with photos missing there gets only those photos (`publish-images.cjs`), and its texts are not sent. `--all` sends everything, for example after a database reset or a change to a tool. With one or more paths it always publishes those, changed or not: one content folder (or a file in it), or a parent such as `products/individual-transfers`, relative to the current folder or to `content/`. A path without content stops it before anything is sent. From the workspace root: `npm run publish:stage` (`npm run publish:stage <path>` for only some content, `npm run publish:stage -- --all` for everything, `npm run publish:stage -- --dry-run` only checks the files). A folder that fails does not stop the others and is listed at the end; running it again updates what is already there and creates the rest. An update overwrites texts changed in that environment's UPAdmin. The environment's database needs its content languages (default `en`, plus `cs` and `ru`) first. If a photo upload fails, run the publish again: it sends what is missing.

### Photos
Every publish of a product, place, vehicle or meeting point compares the file names in `images/` with those in the environment and uploads only the missing ones (`tools/images.cjs`); they are added after the existing photos. Nothing is ever deleted or reordered. So a photo deleted only in UPAdmin comes back with the next publish (delete it from `images/` too), and a photo replaced under the same file name is not sent (give it a new name and delete the old one in UPAdmin). `node tools/publish-images.cjs <contentDir> [--env ...] [--dry-run]` sends only the missing photos of one folder.

## Skills
- `short-description`: card description of at most 200 characters for an excursion.
- `excursion-description-writer`: expands a short description into a researched 350-450-word page description. It keeps confirmed itinerary facts separate from destination highlights.
- `excursion-plan`: the Plan (programme) and the Included / Not included lists for an excursion or tour (EN, CS, RU), only from confirmed facts: exact start and end, what is seen from outside, what guests must bring.
- `product-name`: product name/title, 30-60 characters, keyword first ("<Destination> Day Trip from <Departure>").
- `seo-meta-description`: researched SEO meta description (max 160 characters) plus a ready HTML meta tag. Approved texts are logged in its `published.md`.
- `individual-transfer-plan`: the Plan for an individual transfer (EN, CS, RU). The client's steps (meeting the driver, journey, arrival). Service promises come only from the `confirmed` rows of its `service-standards.md`.
- `transfer-description`: the SEO Description for a transfer (EN, CS, RU): a 100-150-word overview with the route keyword first, with no "Important information" block. Only confirmed facts, nothing about the destination's sights, and no repeating of the Plan or lists.
- `transfer-inclusions`: the Included and Not included lists for a transfer (EN, CS, RU), each item a short title plus one line, only from `confirmed` rows of the same `service-standards.md`. Optional paid extras are a separate category with no field yet.
- `product-images`: finds, checks and downloads 6-8 of the best free commercial-use photos, crops them to 4:3, and writes alt texts and the license record.
- `meeting-point`: creates, checks and translates a meeting point (name, description, coordinates, photo of the exact spot) in EN, CS and RU. Each one lives in `meeting-points/<slug>/meeting-point.json` and is saved with `node tools/publish-meeting-point.cjs`.
- `vehicle`: creates, checks and translates a vehicle class (name, description, passenger and luggage capacity, photo) in EN, CS and RU. Each one lives in `vehicles/<slug>/vehicle.json` and is saved with `node tools/publish-vehicle.cjs`. Current classes: Standard Car, Minivan, Coach.

More skills (full product builder, other product types) will be added step by step.

## Places
A place is a town or sight that products start from (From) or visit (To). Each one lives in `places/<slug>/place.json` (name and description in EN, CS, RU, plus the photo's license record) with one 4:3 photo in `images/`, and is saved with `node tools/publish-place.cjs <placeDir> [--dry-run]` (built like `publish-vehicle.cjs`). Current places: Cheb, Frantiskovy Lazne, Karlovy Vary, Loket, Marianske Lazne, Munich, Nuremberg, Paris, Prague, Prague Airport.

## Currencies
All currencies are in one list, `currencies/currencies.json` (`code`, `name`, `symbol`, `rate` = units per one unit of the base currency), saved with `node tools/publish-currencies.cjs currencies [--env ...] [--dry-run]`. The first one is the base currency, with rate 1. They are matched by code, so they have no entry in `database-ids/`. `rate` is used only when a currency is created: existing rates are changed in UPAdmin and survive a publish. Nothing is deleted, and a different base currency in the database stops the publish. Current currencies: EUR (base), USD, CZK.

## Cancellation terms
All terms are in one list, `cancellation-terms/cancellation-terms.json`, saved with `node tools/publish-cancellation-terms.cjs cancellation-terms [--env ...] [--dry-run]`. Each entry has `productTypes` (every product type is listed exactly once), `shortDescription` (max 200 characters, shown under the price) and `description` (rich text: sections with a `title` and `paragraphs`, like a product's `description`, max 5000 characters of HTML per language). A publish overwrites the texts written in UPAdmin; they have no entry in `database-ids/`.
- Free cancellation: transfers up to 24 hours before departure, excursions up to 72 hours before the start. Later cancellations and no-shows are not refunded. If we cancel, the full price is refunded.
- Czech Civil Code: the 14-day withdrawal right does not apply to passenger transport (§ 1840 h) or to leisure services on an agreed date (§ 1837 j). A disproportionate penalty is not allowed (§ 1814 (1) l). Check the law again before changing a deadline or a refund rule.

## Company details
The name, company ID, address, email, phone and trade register entry shown on the site's legal page are in `company/company.json` and saved with `node tools/publish-company.cjs company [--env ...] [--dry-run]`. It overwrites the details written in UPAdmin and keeps the two legal texts. `vatNumber` is `null` for a non-payer.

## Privacy policy and terms
Both legal texts are in `company/legal-texts.json` (`privacyPolicy` and `termsAndConditions`, each a list of sections with a `title` and `paragraphs`), with open points in `company/notes.md`. Save them with `node tools/publish-legal-texts.cjs company [--only privacyPolicy|termsAndConditions] [--env ...] [--dry-run]`. It replaces only these two texts and keeps the other company details, which must be published first (see Company details). `publish-all.cjs` leaves them out on purpose: a lawyer must approve the texts before they go to production. The user decided to publish the privacy policy to production before that approval (2026-12-21); the terms still wait for it. The free cancellation deadlines are repeated there, so change them together with the cancellation terms.

## Attributes
An attribute is a question the customer answers when booking (for example the flight number), reused by every product that needs it. Each one lives in `attributes/<slug>/attribute.json` (`type`: `Booking`; `inputType`: `Text`, `LongText` or `Number`; `label` of at most 200 and `description` of at most 500 characters in EN, CS, RU) and is saved with `node tools/publish-attribute.cjs <attributeDir> [--env ...] [--dry-run]`. Current attributes: Flight number.

## Hotels
A hotel of the catalog lives in `hotels/<slug>/hotel.json`: `kind` (`SpaHotel`, `Sanatorium`, `SpaHouse`, `WellnessHotel`, `Hotel`), `place` (slug from `places/`), `stars` (1-5 or null), `address`, `latitude`/`longitude` (both or null), `website`, `phone`, `email` (null when unknown), `name`, `shortDescription` (max 200), `seoDescription` (max 160) and `description` (sections like a product's), plus `images` (license records) and `verify` (open points), which are not sent. `notes.md` lists the sources. Save it with `node tools/publish-hotel.cjs <hotelDir> [--env ...] [--dry-run]`: it creates a Draft, or updates the texts and keeps the status; the place must be published first. Only facts are taken from hotel and booking sites, and every text is our own. Photos of the property from Booking.com or the hotel's official site may be used when the property allows it (the user confirms this per hotel); `notes.md` records the permission and each image record its source. Photos of other properties or generic pictures on those sites are never used. Current hotels: Rezidence Sadová.

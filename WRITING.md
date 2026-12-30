# Writing rules for all product texts

Shared by every text skill: names, descriptions, Plans, lists and meeting points, for excursions and transfers. They come from the user's reviews of the Karlovy Vary walking tour and the Prague group day trip (December 2026). The approved references are `products/group-excursions/karlovy-vary-walking-tour/product.json` for a tour within one town and `products/group-excursions/prague-excursion-from-karlovy-vary/product.json` for a day trip. Follow their style; never copy their sentences into another product.

When the user approves or corrects a wording, add the general rule here, not only the fix in the product.

## 1. Write each language natively

Write English, Czech, German, Russian and Ukrainian from the same facts, not word for word. Read each version as a local editor would: if a phrase only makes sense when you know the original, rewrite it. A correction in one language changes the others only when the facts change or they have the same fault.

## 2. Say it plainly

- **Name the place or thing at once.** No teaser sentence about it first.
- **One idea, one wording.** No doubled words ("the filming of the film", "zdobená výzdobou").
- **A comparison describes the right thing:** the carvings look like lace, not the building.
- **No official or bureaucratic verbs** where a simple one works (not "absolvovat prohlídku").
- **Keep what is already good.** When reviewing a text, change only real problems and give the reason.
- **No figurative phrases for a view or a route.** Name what the guest sees: "the castle on the hill behind you and the towers of the Old Town ahead", not "both halves of the day".

### Sound like a person

From the writing guidelines the user shared (2026-12-30):

- **Write like a local who recommends something to a friend**, not like an advert. Not every sentence has to sell.
- **Every sentence gives a fact, a picture or a smile.** Otherwise delete it.
- **Each page has its own angle.** Before writing, look at the neighbouring texts, and don't repeat their openings, endings or favourite phrases.
- **Avoid advertising words:**

| Language | Not |
|---|---|
| EN | discover, unforgettable, magical, breathtaking, nestled, "experience" as praise ("an unforgettable experience") |
| CS | objevte, nezapomenutelný, kouzelný, dechberoucí, jedinečný zážitek |
| DE | entdecken Sie, unvergesslich, zauberhaft, atemberaubend, einzigartiges Erlebnis |
| RU | откройте для себя, незабываемый, волшебный, захватывающий дух, уникальный |
| UK | відкрийте для себе, незабутній, чарівний, що перехоплює подих, унікальний |

- **Last test:** if a sentence could stand on a thousand other websites, rewrite it or delete it.

## 3. Answer what the customer needs to know

- **Start:** when the product uses a meeting point (`meetingPoints`), the Plan does not name the spot (user, 2026-12-25): the page shows it with its map and description, and the text would go wrong when the point changes. Write "the meeting point in Karlovy Vary shown on the map", and word each product's meeting step differently, tied to its trip ("The long Saturday in Vienna starts early in the morning at the meeting point..."). The exact door or spot, inside or outside, belongs in the meeting point's own description.
- **End:** a precise end, never only the town: "ends back at the meeting point", not "in Karlovy Vary". If the tour ends elsewhere than it starts, name that spot and say that the group does not return.
- **Bring:** anything needed but not in the price (a spa cup for the tasting), with what to do about it.
- **Inside or outside:** say when a sight is only passed or seen from outside. "You see the cathedral" alone leaves the customer guessing. When a paid sight is seen only from outside, its tickets also go under Not included.
- **Audience:** language of the tour, group size, age and footwear, when confirmed.
- **Already on the website:** the product page shows the vehicle (without its number of seats), the duration, the price with its currency, the meeting point map and the cancellation terms. Don't repeat them in the texts to fill a gap. Group size goes into the texts only for a tour without a vehicle.
- **Guide and vehicle** (user, 2026-12-25): the guide travels with the group only in a Coach; in a Minivan the guide waits at the destination. For an excursion that offers both, explain it once, in the Included guide item (RU, approved: "При поездке на минивэне гид встречает группу в Вене, а при поездке на туристическом автобусе сопровождает её в пути и проводит экскурсию по прибытии."; use the vehicle names shown on the website, "минивэн", not "микроавтобус"). The meeting and journey steps stay neutral ("The group meets...", "You travel with the group"), and no other text promises the guide on the drive, except stories told on the way, marked "when you travel by coach".
- **Say each practical fact in one place.** Something the customer must bring or pay for goes under Not included, not under Included as well.
- **One service, one item in the lists** (user, 2026-12-29): each item under Included and Not included must tell the customer something new. A round trip by car, with pickup and return, is one item: "Private car with driver: Only for you and your travel companions, from your hotel or another address in Karlovy Vary to Prague and back", not three items for the car, the pickup and the way back. In a one-way transfer, pickup and drop-off may be separate items, because they are different places with different details (a name sign, the terminal). Test: remove the item; if the customer loses no fact, leave it out. A short list is better than a padded one.

## 4. Facts

- Never fill a gap with a guess. If the answer changes the text (return to the start, main entrance, type of equipment), ask the user one short question first, and record the answer with its date in `notes.md`.
- Measurements, opening and reconstruction can change: check them with an official source, or list them under "To verify".
- A reference page or an outside review is a source of questions, not of facts. Check each point against our texts, the website and the user before changing anything. A correct simplification is not an error.
- Name equipment by what the guest gets ("Audio receiver and earphones"), not by a vague or misleading term ("Audio guide system" sounds like a recording).
- **Audio receivers only by coach** (user, 2026-12-29): on trips by Minivan guests get none. An excursion that offers both vehicles says so in the Included audio item ("When you travel by coach, you get a small receiver with earphones, so you can hear your guide clearly even from a distance."; RU: "При поездке на туристическом автобусе вы получите небольшой приёмник с наушниками, чтобы хорошо слышать гида даже на расстоянии."), as a friendly full sentence about what the guest gets, not as a restriction ("Only when..."). An excursion by Minivan only never lists them. The Karlovy Vary walking tour has no vehicle and keeps them.

## 5. Words to use

| Language | Use | Not |
|---|---|---|
| EN | "tour" for a guided walk, "day trip" for another town; the site's labels are "Group tour" and "Private tour" | "excursion" for a city walk |
| EN | "along the way", "dates back to", "suitable for children aged 6 and over" | "on the way" for stops, "children from 6 years" |
| EN | "Book your tour", "Book your transfer", "Book your place" | "Book a place", "Book your trip" |
| EN | the English name with the local one in brackets once: "Hot Spring (Vridlo)" | "Hot Spring geyser" |
| CS | "prohlídka" for a walk in one town, "výlet" for a day trip | "výlet" for a city walk, "cesta" for either |
| CS | "Konec prohlídky u...", "je vhodná také pro děti od 6 let", "Doporučujeme ji hned na první den pobytu" | "Závěr u...", "hodí se i pro děti", "Ideální je..." |
| CS | "minerální prameny" for springs people drink from | "horké prameny" |
| RU | "экскурсия" for the tour, "пребывание" for the stay | "поездка" for either |
| RU | "завершается у...", "Возвращение к ... не предусмотрено" | an end point without saying there is no return |
| DE | polite "Sie"; the German town name, with the Czech one in brackets once: "Karlsbad (Karlovy Vary)", "Marienbad", "Franzensbad", "Eger (Cheb)", "Pilsen", "Prag"; Loket and Chyše keep their Czech names | "Karlovy Vary" throughout |
| DE | "Stadtrundgang" for a walk, "Stadtrundfahrt" for a bus tour, "Tagesausflug" or "Ausflug" for another town, "Reise" for several days, "Tour" in general | "Exkursion" |
| DE | "Guide" for the guide, "Reisebus" and "Kleinbus" for Coach and Minivan, "extra zu bezahlen" for paid separately | "Reiseführer" (also a book) |
| DE | "Mühlbrunnkolonnade", "Marktkolonnade", "Sprudel (Vřídlo)", "Altstädter Ring", "Veitsdom", "Moldau" | word-for-word names such as "Mühlenkolonnade" |
| RU | "Пражские куранты" for the Prague Astronomical Clock | "часы Орлой" |
| UK | "екскурсія" for the tour, "перебування" for the stay, "до" for a destination ("екскурсія до Праги") | "поїздка" for either, "в Прагу" |
| UK | "Карлові Вари", "Маріанські Лазні", "Франтішкові Лазні", "Празький Град", "Карлів міст", "Староміська площа", "Празькі куранти", "Млинська колонада", "Ринкова колонада", "Вржидло" | Russian forms of the names |
| UK | "мінівен" and "туристичний автобус" for Minivan and Coach, "за доплату", "просто до" for direct | "мікроавтобус" as the vehicle name, "прямо до" |

The shared labels ("Skupinový výlet", "Group tour") also cover day trips, so don't change them to suit one product.

## 6. Letters

English uses plain letters only (A-Z) and a normal hyphen. The one exception is meeting points: the official local name and the street address keep their accents, so travellers can match them to signs and maps. Czech, German, Russian and Ukrainian use their full spelling (ä, ö, ü, ß; і, ї, є, ґ), German quotes are „...“, and the Ukrainian apostrophe is ’.

## 7. Check before saving

- [ ] Read each language aloud: does anything sound translated, or like an advert?
- [ ] Can a first-time visitor tell where it starts, where it ends and what to bring?
- [ ] Is each practical fact said once, and the same in all five languages?
- [ ] Is every promise confirmed, and every open point in `notes.md`?
- [ ] Do the Plan, description, lists and meeting point use the same names for the same things?
- [ ] Do the description and the Plan give the same order of the day, including the free time?

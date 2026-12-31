---
name: product-images
description: Find, verify and download the best free, commercial-use photos for a tour product (6-8 for an excursion, exactly 1 of the starting point for a transfer) from the approved free stock sites only, and write their license record and SEO alt texts. Use when the user asks for "images", "photos" or "pictures" for an excursion or product.
---

# Product images

## Hard rules
1. **Only the approved sites** in [sources.md](sources.md). Never use Wikimedia, Google Images, Flickr, Tripadvisor, competitor sites or any site that isn't on the list.
2. **Completely free and allowed for commercial use.** No payment, no required attribution. Check this **on each photo's own page**, never from search results alone. Reject:
   - Unsplash+ photos
   - Pixabay sponsored (iStock/Shutterstock) results
   - rawpixel premium images
   - picjumbo Premium images
   - Stockvault images marked non-commercial
   - anything unclear. When in doubt, leave it out.
3. **6 to 8 photos per excursion** (transfers: exactly 1, see "Transfers" below). Minimum 6, maximum 8. Quality beats quantity: take 8 only if all 8 are really good, otherwise stop at 6.
4. **Only the real place.** Use the location tag, title and description, then **look at the image yourself** (download a small preview to the scratchpad and Read it). Reject look-alike towns and wrongly tagged photos (e.g. a different church sold as "the cathedral").
5. **No people as the main subject.** A crowd in the background is fine; a face or portrait is not, because it would need a model release. No logos or brands as the focus, and no AI-generated images.
6. **4:3 composition (the gallery shows 4:3).** Every final photo must look like this:
   ```
   +-------------------------------+
   |  top background    20-30%     |  sky / clouds / hills
   |- - - - - - - - - - - - - - - -|
   |                               |
   |  MAIN SUBJECT      50-60%     |  whole landmark: tower tip AND base visible
   |                               |
   |- - - - - - - - - - - - - - - -|
   |  bottom background 20-30%     |  water / street / greenery
   +-------------------------------+
   ```
   - **Best:** find photos that already have this composition (4:3, or a wider landscape shot with space around the subject). Then no crop or only a light side crop is needed.
   - **Reject** photos where the subject touches or nearly touches the top or bottom edge (the tower tip at the edge, the base cut off). Cropping can't add sky or ground. Close-ups and tight portrait shots of a building usually fail.
   - Wide-angle and panorama shots usually pass. A tall photo passes only if the subject sits in the middle with plenty of space above and below it.
7. **Variety:** one hero shot plus different highlights. Don't fill the set with several near-identical shots of the same landmark.

## Transfers (individual and group): one photo of the starting point
Transfers don't get a destination gallery. They get **exactly one photo, showing where the transfer starts**, so the traveller recognises the pickup place.
- From an airport: the airport itself, ideally the terminal exterior with readable signage (e.g. Prague: Terminal 1 with the "PRAHA" sign). From a station or city: that station or the city's most recognisable spot.
- **Never the same photo for two transfers** (user, 2026-12-28), also when they start at the same place, e.g. the private and the shared one. The cards stand side by side, so they must look clearly different: another subject, view or colours, not a second shot of the same scene. Check `images` of every product in `products/group-transfers/` and `products/individual-transfers/` first.
- Search `<airport/city> airport`, `<airport name>`, `<city> terminal` on the approved sites. Confirm the place from the location tag, title and the visible signage.
- Same license, 4:3 and quality rules as above. File name: `01-<start-place>-<subject>.jpg`. `images` has one record.
- Rule 3 (6-8 photos) does not apply to transfers.

## Art direction (quality bar for every photo)
Pick only photos that would fit a premium international travel magazine or a luxury travel agency website:
- **Light:** warm, natural light. Golden hour, soft sunlight, or dramatic natural light (blue hour, sunset clouds).
- **Colour:** rich but realistic, harmonious, professionally graded. Not oversaturated or HDR-looking.
- **Depth:** a clear foreground, main subject and background (flowers, water or a bridge in front; hills or sky behind). Leading lines (river, street, bridge) pull the eye to the subject.
- **Perspective:** an attractive, emotional viewpoint, like a professional architectural or landscape shot. Not a snapshot from the pavement.
- The **main attraction** is clearly visible and visually dominant.
- **Reject:** flat grey skies, dull or muddy colours, overexposed or blown-out skies, crooked horizons, noisy or blurry images, cluttered scenes (cars, bins, scaffolding, crowds), ordinary documentary shots, small files (under 1600 px wide after cropping).

Score each candidate 1-5 on **light, colour, composition and wow factor**. Use only photos that average **4 or more**. Beauty and atmosphere count more than covering every landmark. Six stunning photos are better than eight average ones.

Don't edit the pixels (no AI retouching, no heavy filters). The photo must show the real place honestly.

## Folder layout
```
products/<type>/<product-slug>/
├── product.json          # product data and texts; its "images" list records the photos
├── notes.md              # reserve photos and photo notes ("## Photos")
└── images/               # ONLY the final photos (6-8 JPEGs, all 4:3), nothing else
    ├── 01-<seo-name>.jpg   # 01 = hero
    ├── 02-<seo-name>.jpg
    └── ...
```
- No subfolders, WebP copies, crop files or previews in `images/`. Keep temporary files in the scratchpad.
- **Total size of `images/` is at most 10 MB.**
- Web optimization (WebP, responsive sizes) is done later in the app, not here.

## Workflow
1. Read `product.json`: the destination and highlights make the shot list (hero, main landmarks, river or panorama, street or atmosphere, food if relevant).
2. **Search the approved sites.** WebSearch indexes them poorly, so open their search pages with the **web-fetch agent**, e.g. `https://unsplash.com/s/photos/<place>`, `https://www.pexels.com/search/<place>/`, `https://pixabay.com/images/search/<place>/`. Run several agents in parallel, one per site group.
3. For each candidate, the agent opens the **photo page** and records: the license text, any premium/sponsored marker, photographer, location tag and direct image URL.
4. **Download small previews** (`?w=800`) to the scratchpad and look at every one. Pick the best 6-8 using rules 3-7.
   - For each pick, estimate where the subject's top and bottom edges fall (in preview pixels) and check the 20-30 / 50-60 / 20-30 split inside a 4:3 frame.
   - Pexels previews can be fetched by ID alone: `https://images.pexels.com/photos/<id>/pexels-photo-<id>.jpeg?auto=compress&w=800`.
   - **Search for beautiful light, not just the place.** Besides `<place>`, also search `<place> sunset`, `<place> golden hour`, `<place> autumn`, `<landmark> blue sky`, `<place> panorama`. The most beautiful shots are often not on the first results page.
   - Compare candidates side by side: `node .claude/skills/product-images/scripts/contact-sheet.cjs <previewDir> <scratchpad>/sheet.jpg <web> <name1> <name2> ...`, then Read the sheet and score each photo against the art direction.
5. **Download the finals** into `images/` (at most 2400 px on the long side; this keeps files small enough for web pages):
   - Unsplash: `https://images.unsplash.com/photo-<id>?w=2400&q=85&fm=jpg`
   - Pexels: `https://images.pexels.com/photos/<id>/pexels-photo-<id>.jpeg?auto=compress&cs=tinysrgb&w=2400`
   - Pixabay: the largest `cdn.pixabay.com` URL shown on the page
   - File names: `NN-<destination>-<subject>.jpg`, lowercase with hyphens, ASCII only.
6. Check every file: HTTP 200, opens as an image, and its pixel size (PowerShell `System.Drawing.Image`).
7. **Crop every photo to 4:3.** The web gallery (`web/app/products/[id]/_components/ProductGallery.tsx`) shows each slide in a **4:3 frame with `object-cover`**, so any other shape gets cut off by the browser. Tall photos suffer most.
   - Photos that are already 4:3 with a good composition need no crop.
   - For the others, choose a 4:3 crop box (`width / height = 1.333`) that keeps the whole subject and leaves **20-30% background above and below it** (rule 6). Usually: keep the full height and trim the sides, centred on the subject. Write the boxes to a `crops.json` **in the scratchpad**.
   - Run `node .claude/skills/product-images/scripts/crop-4x3.cjs <imagesDir> <scratchpad>/crops.json C:/Users/DmitryVagner/Projects/my-projects/up-travel-agency/web`. It overwrites the photos in place as high-quality JPEGs and prints the sizes and total MB. For very large originals, add `--width 2400` to scale the cropped photo down to 2400x1800.
   - **Photos the user adds by hand** (e.g. a file named like `pexels-<author>-<id>.jpg`) are handled the same way: rename the file to `NN-<destination>-<subject>.jpg`, choose its crop box, run the script, then add its record to `images`.
   - **Look at every result** (Read the jpg) and check the composition. If the subject touches an edge or there is no background below it, re-download that original and fix the box, or replace the photo with a better-composed one.
   - Check the total is at most 10 MB and that `images/` holds only the 6-8 photos.
8. Fill `images` in `product.json` with the records below, and list good extras as "Reserve" under `## Photos` in `notes.md`, with the date the licenses were checked.

## Image record format
```json
"images": [
  {
    "file": "01-prague-airport-terminal-1.jpg",
    "shows": "Terminal 1 facade with the PRAHA sign",
    "alt": "Prague Vaclav Havel Airport Terminal 1 with the large PRAHA sign on a sunny day",
    "source": "https://www.pexels.com/photo/...",
    "photographer": "YL Lew",
    "license": "Pexels License (Free)",
    "size": "2128x1596"
  }
]
```

The first record is the hero. The license is the one read on the photo's own page.

**Alt text:** plain ASCII, at most 125 characters (measured), describes what is visible, includes the destination naturally, no "image of", no keyword stuffing.

Crediting the photographer isn't required on these sites, but keep the photographer's name in the record. It's polite, and it gives proof of where each photo came from.

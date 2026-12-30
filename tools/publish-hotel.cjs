const fs = require("fs");
const path = require("path");
const { CONTENT_DIR, readConnection, databaseIdOf, saveDatabaseId, publishAgainWithoutId, notFoundAsNone } = require("./environment.cjs");
const { imageProblems, imagesSummary, uploadMissingImages } = require("./images.cjs");
const { sectionsHtml } = require("./rich-text.cjs");
const { LANGUAGES } = require("./languages.cjs");

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");
const KINDS = ["MedicalSpa", "WellnessHotel", "Hotel", "Aparthotel", "Apartment", "Guesthouse"];
const FIELDS = ["kind", "place", "stars", "address", "latitude", "longitude", "website", "phone", "email", "name", "shortDescription", "seoDescription", "description", "insights", "images", "verify"];
const TEXT_LIMITS = { name: 200, shortDescription: 90, seoDescription: 160 };
const DESCRIPTION_LIMIT = 20000;
const INSIGHT_CATEGORIES = ["Springs", "Treatment", "Location", "Quiet", "Food", "Rooms", "Practical", "Sights"];
const INSIGHT_LIMITS = { title: 200, text: 2000 };

const hotelDir = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--env");
if (!hotelDir) {
  console.error("Usage: node tools/publish-hotel.cjs <hotelDir> [--env local|stage|production] [--dry-run]");
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(path.join(hotelDir, "hotel.json"), "utf8"));
const databaseId = databaseIdOf(hotelDir);
const placeId = databaseIdOf(path.join(CONTENT_DIR, "places", data.place ?? ""));
const sections = data.description ?? [];
const description = Object.fromEntries(LANGUAGES.map((code) => [code, sectionsHtml(sections, code)]));

const problems = [];
for (const field of Object.keys(data)) if (!FIELDS.includes(field)) problems.push(`unknown field ${field}`);
if (!KINDS.includes(data.kind)) problems.push(`kind must be one of ${KINDS.join(", ")}`);
if (!data.place || !fs.existsSync(path.join(CONTENT_DIR, "places", data.place, "place.json"))) problems.push(`place "${data.place}" is not in places/`);
else if (!placeId) problems.push(`place "${data.place}" has no database ID in this environment: publish it first`);
if (data.stars !== null && !(Number.isInteger(data.stars) && data.stars >= 1 && data.stars <= 5)) problems.push("stars must be 1-5 or null");
if (typeof data.address !== "string" || data.address.length > 300) problems.push("address must be text of at most 300 characters");
const hasNoSpot = data.latitude === null && data.longitude === null;
const isWithin = (value, max) => typeof value === "number" && Math.abs(value) <= max;
if (!hasNoSpot && !(isWithin(data.latitude, 90) && isWithin(data.longitude, 180))) problems.push("latitude and longitude must both be numbers, or both null");
if (data.website !== null && !/^https?:\/\//.test(data.website ?? "")) problems.push("website must be an http(s) address or null");
for (const [field, max] of Object.entries(TEXT_LIMITS)) {
  for (const code of LANGUAGES) {
    const text = data[field]?.[code] ?? "";
    if (!text.trim()) problems.push(`${field}.${code} is empty`);
    if (text.length > max) problems.push(`${field}.${code} is longer than ${max} characters (${text.length})`);
  }
}
for (const [index, section] of sections.entries()) {
  for (const code of LANGUAGES) {
    if (section.title && !section.title[code]?.trim()) problems.push(`description[${index}].title.${code} is empty`);
    if (!section.paragraphs?.[code]?.length) problems.push(`description[${index}].paragraphs.${code} is empty`);
  }
}
for (const code of LANGUAGES) {
  if (!description[code].trim()) problems.push(`description.${code} is empty`);
  if (description[code].length > DESCRIPTION_LIMIT) problems.push(`description.${code} is longer than ${DESCRIPTION_LIMIT} characters of HTML`);
}
const insights = data.insights;
if (insights !== undefined && !Array.isArray(insights)) problems.push("insights must be a list");
for (const [index, insight] of (Array.isArray(insights) ? insights : []).entries()) {
  if (!INSIGHT_CATEGORIES.includes(insight.category)) problems.push(`insights[${index}].category must be one of ${INSIGHT_CATEGORIES.join(", ")}`);
  for (const [field, max] of Object.entries(INSIGHT_LIMITS)) {
    for (const code of LANGUAGES) {
      const text = insight[field]?.[code] ?? "";
      if (!text.trim()) problems.push(`insights[${index}].${field}.${code} is empty`);
      if (text.length > max) problems.push(`insights[${index}].${field}.${code} is longer than ${max} characters (${text.length})`);
    }
  }
}
problems.push(...imageProblems(hotelDir));
if (problems.length) {
  console.error(`Not sent:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}

const body = {
  kind: data.kind,
  name: data.name,
  seoDescription: data.seoDescription,
  shortDescription: data.shortDescription,
  description,
  stars: data.stars,
  placeId,
  address: data.address,
  latitude: data.latitude,
  longitude: data.longitude,
  website: data.website,
  phone: data.phone,
  email: data.email,
};
console.log(databaseId ? `Update hotel ${databaseId}` : "Create hotel (Draft)");
console.log(`  name: ${data.name.en}`);
console.log(`  place: ${data.place}`);
console.log(`  insights: ${insights === undefined ? "kept as they are" : insights.length}`);
console.log(`  images: ${imagesSummary(hotelDir)}`);
if (DRY_RUN) {
  console.log(JSON.stringify({ ...body, insights }, null, 2));
  console.log("Dry run: nothing sent.");
  process.exit(0);
}

let api;
const call = async (method, url, { token, json, form } = {}) => {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json) headers["Content-Type"] = "application/json";
  const res = await fetch(`${api}${url}`, { method, headers, body: json ? JSON.stringify(json) : form });
  const text = await res.text();
  if (!res.ok) throw Object.assign(new Error(`${method} ${url} -> ${res.status} ${text.slice(0, 500)}`), { status: res.status });
  return text ? JSON.parse(text) : null;
};

const replaceInsights = async (token, hotelId) => {
  if (insights === undefined) return;
  const base = `/api/hotels/${hotelId}/insights`;
  const { items: existing } = await call("GET", `${base}?rows=200`, { token });
  const toInsight = ({ category, title, text }) => ({ category, title, text });
  const updates = existing.slice(0, insights.length).map((current, index) => ({ id: current.id, ...toInsight(insights[index]) }));
  const additions = insights.slice(existing.length).map(toInsight);
  const surplusIds = existing.slice(insights.length).map((current) => current.id);
  if (updates.length) await call("PUT", base, { token, json: updates });
  if (additions.length) await call("POST", base, { token, json: additions });
  if (surplusIds.length) await call("DELETE", `${base}?${surplusIds.map((id) => `ids=${id}`).join("&")}`, { token });
  console.log(`Local insights: ${updates.length} updated, ${additions.length} added, ${surplusIds.length} removed.`);
};

(async () => {
  const { email, password, ...connection } = readConnection();
  api = connection.api;
  const { accessToken } = await call("POST", "/api/auth/login", { json: { email, password } });

  if (databaseId) {
    const [found] = await call("GET", `/api/hotels/by-ids?ids=${databaseId}`, { token: accessToken }).catch(notFoundAsNone);
    if (!found) return publishAgainWithoutId(hotelDir);
    const [updated] = await call("PUT", "/api/hotels", { token: accessToken, json: [{ id: databaseId, ...body }] });
    console.log(`Updated hotel ${updated.id} (status kept: ${updated.status}).`);
    await replaceInsights(accessToken, databaseId);
    await uploadMissingImages(call, accessToken, hotelDir, databaseId);
    return;
  }

  const [created] = await call("POST", "/api/hotels", { token: accessToken, json: [body] });
  console.log(`Created hotel ${created.id} as a Draft.`);
  saveDatabaseId(hotelDir, created.id);
  await replaceInsights(accessToken, created.id);
  await uploadMissingImages(call, accessToken, hotelDir, created.id);
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});

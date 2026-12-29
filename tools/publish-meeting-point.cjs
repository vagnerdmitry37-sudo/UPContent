const fs = require("fs");
const path = require("path");
const { readConnection, databaseIdOf, saveDatabaseId, publishAgainWithoutId, notFoundAsNone } = require("./environment.cjs");
const { imageProblems, imagesSummary, uploadMissingImages } = require("./images.cjs");
const { LANGUAGES } = require("./languages.cjs");

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");

const meetingPointDir = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--env");
if (!meetingPointDir) {
  console.error("Usage: node tools/publish-meeting-point.cjs <meetingPointDir> [--env local|stage|production] [--dry-run]");
  process.exit(1);
}

const dataFile = path.join(meetingPointDir, "meeting-point.json");
const data = JSON.parse(fs.readFileSync(dataFile, "utf8"));
const databaseId = databaseIdOf(meetingPointDir);

const problems = [];
for (const code of LANGUAGES) {
  if (!data.name?.[code]?.trim()) problems.push(`name.${code} is empty`);
  if (!data.description?.[code]?.trim()) problems.push(`description.${code} is empty`);
}
for (const [code, name] of Object.entries(data.name || {})) if (name.length > 200) problems.push(`name.${code} is longer than 200 characters`);
for (const [code, text] of Object.entries(data.description || {})) if (text.length > 2000) problems.push(`description.${code} is longer than 2000 characters`);
if (data.mapUrl !== undefined) problems.push("mapUrl is replaced by latitude and longitude");
const hasNoSpot = data.latitude === null && data.longitude === null;
const isWithin = (value, max) => typeof value === "number" && Math.abs(value) <= max;
if (!hasNoSpot && !(isWithin(data.latitude, 90) && isWithin(data.longitude, 180))) problems.push("latitude and longitude must both be numbers, or both null for a point without a fixed spot");
problems.push(...imageProblems(meetingPointDir));
if (problems.length) {
  console.error(`Not sent:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}

const body = { name: data.name, description: data.description, latitude: data.latitude, longitude: data.longitude };
console.log(databaseId ? `Update meeting point ${databaseId}` : "Create meeting point");
console.log(`  name: ${data.name.en}`);
console.log(`  images: ${imagesSummary(meetingPointDir)}`);
if (DRY_RUN) {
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

(async () => {
  const { email, password, ...connection } = readConnection();
  api = connection.api;
  const { accessToken } = await call("POST", "/api/auth/login", { json: { email, password } });

  if (databaseId) {
    const [found] = await call("GET", `/api/meeting-points/by-ids?ids=${databaseId}`, { token: accessToken }).catch(notFoundAsNone);
    if (!found) return publishAgainWithoutId(meetingPointDir);
    const [updated] = await call("PUT", "/api/meeting-points", { token: accessToken, json: [{ id: databaseId, ...body }] });
    console.log(`Updated meeting point ${updated.id} (languages: ${Object.keys(updated.name).join(", ")}).`);
    await uploadMissingImages(call, accessToken, meetingPointDir, databaseId);
    return;
  }

  const [created] = await call("POST", "/api/meeting-points", { token: accessToken, json: [body] });
  console.log(`Created meeting point ${created.id}.`);
  saveDatabaseId(meetingPointDir, created.id);
  await uploadMissingImages(call, accessToken, meetingPointDir, created.id);
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});

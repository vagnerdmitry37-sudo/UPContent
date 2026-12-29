const fs = require("fs");
const path = require("path");
const { idsFile, readConnection, databaseIdOf, saveDatabaseId, publishAgainWithoutId, notFoundAsNone } = require("./environment.cjs");
const { imageProblems, imagesSummary, uploadMissingImages } = require("./images.cjs");
const { LANGUAGES } = require("./languages.cjs");

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");

const placeDir = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--env");
if (!placeDir) {
  console.error("Usage: node tools/publish-place.cjs <placeDir> [--env local|stage|production] [--dry-run]");
  process.exit(1);
}

const dataFile = path.join(placeDir, "place.json");
const data = JSON.parse(fs.readFileSync(dataFile, "utf8"));
const databaseId = databaseIdOf(placeDir);

const problems = [];
for (const code of LANGUAGES) {
  if (!data.name?.[code]?.trim()) problems.push(`name.${code} is empty`);
  if (!data.description?.[code]?.trim()) problems.push(`description.${code} is empty`);
}
for (const [code, name] of Object.entries(data.name || {})) if (name.length > 200) problems.push(`name.${code} is longer than 200 characters`);
for (const [code, text] of Object.entries(data.description || {})) if (text.length > 2000) problems.push(`description.${code} is longer than 2000 characters`);
problems.push(...imageProblems(placeDir));
if (problems.length) {
  console.error(`Not sent:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}

const body = {
  name: data.name,
  description: data.description,
};
console.log(databaseId ? `Update place ${databaseId}` : "Create place");
console.log(`  name: ${data.name.en}`);
console.log(`  images: ${imagesSummary(placeDir)}`);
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
    const [found] = await call("GET", `/api/places/by-ids?ids=${databaseId}`, { token: accessToken }).catch(notFoundAsNone);
    if (!found) return publishAgainWithoutId(placeDir);
    const [updated] = await call("PUT", "/api/places", { token: accessToken, json: [{ id: databaseId, ...body }] });
    console.log(`Updated place ${updated.id} (languages: ${Object.keys(updated.name).join(", ")}).`);
    await uploadMissingImages(call, accessToken, placeDir, databaseId);
    return;
  }

  const existing = await call("GET", `/api/places?first=0&rows=100&globalFilter=${encodeURIComponent(data.name.en)}`, { token: accessToken });
  const duplicate = existing.items.find((place) => place.name === data.name.en);
  if (duplicate) throw new Error(`A place named "${data.name.en}" already exists (${duplicate.id}). Put its id in ${idsFile} to update it.`);

  const [created] = await call("POST", "/api/places", { token: accessToken, json: [body] });
  console.log(`Created place ${created.id}.`);
  saveDatabaseId(placeDir, created.id);
  await uploadMissingImages(call, accessToken, placeDir, created.id);
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});

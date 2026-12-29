const fs = require("fs");
const path = require("path");
const { idsFile, readConnection, databaseIdOf, saveDatabaseId, publishAgainWithoutId, notFoundAsNone } = require("./environment.cjs");
const { imageProblems, imagesSummary, uploadMissingImages } = require("./images.cjs");
const { LANGUAGES } = require("./languages.cjs");

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");

const vehicleDir = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--env");
if (!vehicleDir) {
  console.error("Usage: node tools/publish-vehicle.cjs <vehicleDir> [--env local|stage|production] [--dry-run]");
  process.exit(1);
}

const dataFile = path.join(vehicleDir, "vehicle.json");
const data = JSON.parse(fs.readFileSync(dataFile, "utf8"));
const databaseId = databaseIdOf(vehicleDir);

const isWholeNumber = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
const problems = [];
for (const code of LANGUAGES) {
  if (!data.name?.[code]?.trim()) problems.push(`name.${code} is empty`);
  if (!data.description?.[code]?.trim()) problems.push(`description.${code} is empty`);
}
for (const [code, name] of Object.entries(data.name || {})) if (name.length > 200) problems.push(`name.${code} is longer than 200 characters`);
for (const [code, text] of Object.entries(data.description || {})) if (text.length > 2000) problems.push(`description.${code} is longer than 2000 characters`);
if (!isWholeNumber(data.passengerCapacity, 1, 100)) problems.push("passengerCapacity must be a whole number from 1 to 100");
if (!isWholeNumber(data.largeSuitcases, 0, 100)) problems.push("largeSuitcases must be a whole number from 0 to 100");
if (!isWholeNumber(data.smallSuitcases, 0, 100)) problems.push("smallSuitcases must be a whole number from 0 to 100");
problems.push(...imageProblems(vehicleDir));
if (problems.length) {
  console.error(`Not sent:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}

const body = {
  name: data.name,
  description: data.description,
  passengerCapacity: data.passengerCapacity,
  largeSuitcases: data.largeSuitcases,
  smallSuitcases: data.smallSuitcases,
};
console.log(databaseId ? `Update vehicle ${databaseId}` : "Create vehicle");
console.log(`  name: ${data.name.en}`);
console.log(`  capacity: ${data.passengerCapacity} passengers, ${data.largeSuitcases} large and ${data.smallSuitcases} small suitcases`);
console.log(`  images: ${imagesSummary(vehicleDir)}`);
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
    const [found] = await call("GET", `/api/vehicles/by-ids?ids=${databaseId}`, { token: accessToken }).catch(notFoundAsNone);
    if (!found) return publishAgainWithoutId(vehicleDir);
    const [updated] = await call("PUT", "/api/vehicles", { token: accessToken, json: [{ id: databaseId, ...body }] });
    console.log(`Updated vehicle ${updated.id} (languages: ${Object.keys(updated.name).join(", ")}).`);
    await uploadMissingImages(call, accessToken, vehicleDir, databaseId);
    return;
  }

  const existing = await call("GET", `/api/vehicles?first=0&rows=100&globalFilter=${encodeURIComponent(data.name.en)}`, { token: accessToken });
  const duplicate = existing.items.find((vehicle) => vehicle.name === data.name.en);
  if (duplicate) throw new Error(`A vehicle named "${data.name.en}" already exists (${duplicate.id}). Put its id in ${idsFile} to update it.`);

  const [created] = await call("POST", "/api/vehicles", { token: accessToken, json: [body] });
  console.log(`Created vehicle ${created.id}.`);
  saveDatabaseId(vehicleDir, created.id);
  await uploadMissingImages(call, accessToken, vehicleDir, created.id);
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});

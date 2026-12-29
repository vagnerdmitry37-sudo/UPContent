const fs = require("fs");
const path = require("path");
const { idsFile, readConnection, databaseIdOf, saveDatabaseId, publishAgainWithoutId, notFoundAsNone } = require("./environment.cjs");
const { LANGUAGES } = require("./languages.cjs");

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");
const TYPES = ["Booking"];
const INPUT_TYPES = ["Text", "LongText", "Number"];

const attributeDir = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--env");
if (!attributeDir) {
  console.error("Usage: node tools/publish-attribute.cjs <attributeDir> [--env local|stage|production] [--dry-run]");
  process.exit(1);
}

const { type, inputType, label, description } = JSON.parse(fs.readFileSync(path.join(attributeDir, "attribute.json"), "utf8"));
const databaseId = databaseIdOf(attributeDir);

const problems = [];
if (!TYPES.includes(type)) problems.push(`type must be ${TYPES.join(", ")}`);
if (!INPUT_TYPES.includes(inputType)) problems.push(`inputType must be ${INPUT_TYPES.join(", ")}`);
for (const code of LANGUAGES) {
  if (!label?.[code]?.trim()) problems.push(`label.${code} is empty`);
  if (!description?.[code]?.trim()) problems.push(`description.${code} is empty`);
}
for (const [code, text] of Object.entries(label || {})) if (text.length > 200) problems.push(`label.${code} is longer than 200 characters`);
for (const [code, text] of Object.entries(description || {})) if (text.length > 500) problems.push(`description.${code} is longer than 500 characters`);
if (problems.length) {
  console.error(`Not sent:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}

const body = { type, inputType, label, description };
console.log(databaseId ? `Update attribute ${databaseId}` : "Create attribute");
console.log(`  label: ${label.en} (${type}, ${inputType})`);
if (DRY_RUN) {
  console.log("Dry run: nothing sent.");
  process.exit(0);
}

let api;
const call = async (method, url, { token, json } = {}) => {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json) headers["Content-Type"] = "application/json";
  const res = await fetch(`${api}${url}`, { method, headers, body: json && JSON.stringify(json) });
  const text = await res.text();
  if (!res.ok) throw Object.assign(new Error(`${method} ${url} -> ${res.status} ${text.slice(0, 500)}`), { status: res.status });
  return text ? JSON.parse(text) : null;
};

(async () => {
  const { email, password, ...connection } = readConnection();
  api = connection.api;
  const { accessToken } = await call("POST", "/api/auth/login", { json: { email, password } });

  if (databaseId) {
    const [found] = await call("GET", `/api/attributes/by-ids?ids=${databaseId}`, { token: accessToken }).catch(notFoundAsNone);
    if (!found) return publishAgainWithoutId(attributeDir);
    const [updated] = await call("PUT", "/api/attributes", { token: accessToken, json: [{ id: databaseId, ...body }] });
    console.log(`Updated attribute ${updated.id} (languages: ${Object.keys(updated.label).join(", ")}).`);
    return;
  }

  const existing = await call("GET", `/api/attributes?rows=200&globalFilter=${encodeURIComponent(label.en)}`, { token: accessToken });
  const duplicate = existing.items.find((attribute) => attribute.label === label.en);
  if (duplicate) throw new Error(`An attribute labelled "${label.en}" already exists (${duplicate.id}). Put its id in ${idsFile} to update it.`);

  const [created] = await call("POST", "/api/attributes", { token: accessToken, json: [body] });
  console.log(`Created attribute ${created.id}.`);
  saveDatabaseId(attributeDir, created.id);
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});

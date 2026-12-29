const fs = require("fs");
const path = require("path");
const { readConnection } = require("./environment.cjs");

const LANGUAGES_FILE = "languages.json";
const FIELDS = ["code", "name", "nativeName"];

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");

const languagesDir = args.find((arg, index) => !arg.startsWith("--") && args[index - 1] !== "--env");
if (!languagesDir) {
  console.error("Usage: node tools/publish-languages.cjs <languagesDir> [--env local|stage|production] [--dry-run]");
  process.exit(1);
}

const languages = JSON.parse(fs.readFileSync(path.join(languagesDir, LANGUAGES_FILE), "utf8"));

const isTextUpTo = (value, maxLength) => typeof value === "string" && value.trim() !== "" && value.length <= maxLength;
const languageProblems = (language, index) => {
  const { code, name, nativeName } = language;
  const label = code ?? `language ${index + 1}`;
  const problems = Object.keys(language).filter((field) => !FIELDS.includes(field)).map((field) => `${label}: unknown field "${field}"`);
  if (!/^[a-z]{2}$/.test(code)) problems.push(`${label}: code must be 2 small letters`);
  if (!isTextUpTo(name, 100)) problems.push(`${label}: name is empty or longer than 100`);
  if (!isTextUpTo(nativeName, 100)) problems.push(`${label}: nativeName is empty or longer than 100`);
  return problems;
};

const problems = languages.flatMap(languageProblems);
if (!languages.length) problems.push("the list is empty");
if (new Set(languages.map(({ code }) => code)).size !== languages.length) problems.push("a code is listed twice");
if (problems.length) {
  console.error(`Not sent:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}

console.log("Languages:");
for (const { code, name, nativeName } of languages) console.log(`  ${code}: ${name}, ${nativeName}`);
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
  if (!res.ok) throw new Error(`${method} ${url} -> ${res.status} ${text.slice(0, 500)}`);
  return text ? JSON.parse(text) : null;
};

(async () => {
  const { email, password, ...connection } = readConnection();
  api = connection.api;
  const { accessToken: token } = await call("POST", "/api/auth/login", { json: { email, password } });

  const { items: saved } = await call("GET", "/api/content-languages?rows=200", { token });
  const savedCodes = new Set(saved.map(({ code }) => code));
  const missing = languages.filter(({ code }) => !savedCodes.has(code));
  if (missing.length) await call("POST", "/api/content-languages", { token, json: missing });

  console.log(`Created: ${missing.map(({ code }) => code).join(", ") || "none"}. Existing languages were not changed.`);
})().catch((error) => {
  console.error(`FAILED: ${error.message}`);
  process.exit(1);
});

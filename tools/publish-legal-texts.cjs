const fs = require("fs");
const path = require("path");
const { environment, readConnection } = require("./environment.cjs");
const { sectionsHtml } = require("./rich-text.cjs");
const { LANGUAGES } = require("./languages.cjs");

const TEXTS_FILE = "legal-texts.json";
const TEXT_NAMES = ["privacyPolicy", "termsAndConditions"];
const SECTION_FIELDS = ["title", "paragraphs"];
const MAX_TEXT = 50000;

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");
const onlyIndex = args.indexOf("--only");
const selectedNames = onlyIndex === -1 ? TEXT_NAMES : TEXT_NAMES.filter((name) => name === args[onlyIndex + 1]);
if (!selectedNames.length) {
  console.error(`Use --only with one of: ${TEXT_NAMES.join(", ")}.`);
  process.exit(1);
}

const textsDir = args.find((arg, index) => !arg.startsWith("--") && !["--env", "--only"].includes(args[index - 1]));
if (!textsDir) {
  console.error("Usage: node tools/publish-legal-texts.cjs <textsDir> [--only privacyPolicy|termsAndConditions] [--env local|stage|production] [--dry-run]");
  process.exit(1);
}

const texts = JSON.parse(fs.readFileSync(path.join(textsDir, TEXTS_FILE), "utf8"));

const isText = (value) => typeof value === "string" && value.trim() !== "";
const isParagraphs = (value) => Array.isArray(value) && value.length > 0 && value.every(isText);
const unknownKeys = (value, allowed) => Object.keys(value ?? {}).filter((key) => !allowed.includes(key));

const translationProblems = (label, translations, isValid) => [
  ...unknownKeys(translations, LANGUAGES).map((code) => `${label}: unknown language "${code}"`),
  ...LANGUAGES.filter((code) => !isValid(translations?.[code])).map((code) => `${label}: "${code}" is missing or empty`),
];
const sectionProblems = (label, section) => [
  ...unknownKeys(section, SECTION_FIELDS).map((field) => `${label}: unknown field "${field}"`),
  ...translationProblems(`${label} title`, section.title, isText),
  ...translationProblems(`${label} paragraphs`, section.paragraphs, isParagraphs),
];
const textProblems = (name) => {
  const sections = texts[name];
  if (!Array.isArray(sections) || !sections.length) return [`${name} must be a list of sections`];
  const problems = sections.flatMap((section, index) => sectionProblems(`${name} ${index + 1}`, section));
  if (problems.length) return problems;
  return LANGUAGES
    .filter((code) => sectionsHtml(sections, code).length > MAX_TEXT)
    .map((code) => `${name}.${code} is longer than ${MAX_TEXT} characters`);
};

const problems = [
  ...unknownKeys(texts, TEXT_NAMES).map((name) => `unknown text "${name}"`),
  ...TEXT_NAMES.flatMap(textProblems),
];
if (problems.length) {
  console.error(`Not sent:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}

const legalTexts = Object.fromEntries(
  selectedNames.map((name) => [name, Object.fromEntries(LANGUAGES.map((code) => [code, sectionsHtml(texts[name], code)]))]),
);

for (const name of selectedNames) {
  const lengths = LANGUAGES.map((code) => `${code} ${legalTexts[name][code].length}`).join(", ");
  console.log(`${name}: ${texts[name].length} sections, characters of HTML: ${lengths}`);
}
if (DRY_RUN) {
  console.log("Dry run: nothing sent.");
  process.exit(0);
}

let api;
const call = async (method, url, { token, json } = {}) => {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${api}${url}`, { method, headers, body: JSON.stringify(json) });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${url} -> ${res.status} ${text.slice(0, 500)}`);
  return text ? JSON.parse(text) : null;
};

(async () => {
  const { email, password, ...connection } = readConnection();
  api = connection.api;
  const company = await call("GET", "/api/company");
  if (!company.name) throw new Error("Publish the company details first (tools/publish-company.cjs).");
  const { accessToken: token } = await call("POST", "/api/auth/login", { json: { email, password } });
  await call("PUT", "/api/company", { token, json: { ...company, ...legalTexts } });
  console.log(`Saved ${selectedNames.join(" and ")} (${environment}).`);
})().catch((error) => {
  console.error(`FAILED: ${error.message}`);
  process.exit(1);
});

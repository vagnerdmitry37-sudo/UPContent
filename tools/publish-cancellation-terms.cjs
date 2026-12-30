const fs = require("fs");
const path = require("path");
const { environment, readConnection } = require("./environment.cjs");
const { sectionsHtml } = require("./rich-text.cjs");
const { LANGUAGES } = require("./languages.cjs");

const TERMS_FILE = "cancellation-terms.json";
const FIELDS = ["productTypes", "freeCancellationHours", "shortDescription", "description"];
const SECTION_FIELDS = ["title", "paragraphs"];
const PRODUCT_TYPES = ["GroupExcursion", "IndividualExcursion", "GroupTransfer", "IndividualTransfer"];
const MAX_FREE_CANCELLATION_HOURS = 720;
const MAX_SHORT_DESCRIPTION = 200;
const MAX_DESCRIPTION = 5000;

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");

const termsDir = args.find((arg, index) => !arg.startsWith("--") && args[index - 1] !== "--env");
if (!termsDir) {
  console.error("Usage: node tools/publish-cancellation-terms.cjs <termsDir> [--env local|stage|production] [--dry-run]");
  process.exit(1);
}

const groups = JSON.parse(fs.readFileSync(path.join(termsDir, TERMS_FILE), "utf8"));

const isText = (value) => typeof value === "string" && value.trim() !== "";
const isParagraphs = (value) => Array.isArray(value) && value.length > 0 && value.every(isText);
const isFreeCancellationHours = (value) => Number.isInteger(value) && value >= 1 && value <= MAX_FREE_CANCELLATION_HOURS;
const unknownKeys = (value, allowed) => Object.keys(value ?? {}).filter((key) => !allowed.includes(key));

const translationProblems = (label, translations, isValid) => [
  ...unknownKeys(translations, LANGUAGES).map((code) => `${label}: unknown language "${code}"`),
  ...LANGUAGES.filter((code) => !isValid(translations?.[code])).map((code) => `${label}: "${code}" is missing or empty`),
];
const sectionProblems = (label, section) => [
  ...unknownKeys(section, SECTION_FIELDS).map((field) => `${label}: unknown field "${field}"`),
  ...(section.title === undefined ? [] : translationProblems(`${label} title`, section.title, isText)),
  ...translationProblems(`${label} paragraphs`, section.paragraphs, isParagraphs),
];
const tooLongTexts = (label, textIn, maxLength) =>
  LANGUAGES.filter((code) => textIn(code).length > maxLength).map((code) => `${label}.${code} is longer than ${maxLength} characters`);

const groupProblems = (group, index) => {
  const label = group.productTypes?.join(" + ") || `group ${index + 1}`;
  const structure = [
    ...unknownKeys(group, FIELDS).map((field) => `${label}: unknown field "${field}"`),
    ...(isFreeCancellationHours(group.freeCancellationHours)
      ? []
      : [`${label}: freeCancellationHours must be a whole number from 1 to ${MAX_FREE_CANCELLATION_HOURS}`]),
    ...translationProblems(`${label} shortDescription`, group.shortDescription, isText),
    ...(Array.isArray(group.description) && group.description.length
      ? group.description.flatMap((section, sectionIndex) => sectionProblems(`${label} description ${sectionIndex + 1}`, section))
      : [`${label}: description must be a list of sections`]),
  ];
  if (structure.length) return structure;
  return [
    ...tooLongTexts(`${label}: shortDescription`, (code) => group.shortDescription[code], MAX_SHORT_DESCRIPTION),
    ...tooLongTexts(`${label}: description HTML`, (code) => sectionsHtml(group.description, code), MAX_DESCRIPTION),
  ];
};

const listedTypes = groups.flatMap(({ productTypes }) => productTypes ?? []);
const problems = groups.flatMap(groupProblems);
for (const type of PRODUCT_TYPES) {
  const count = listedTypes.filter((listed) => listed === type).length;
  if (count !== 1) problems.push(`${type} must be listed exactly once, found ${count}`);
}
for (const type of listedTypes) if (!PRODUCT_TYPES.includes(type)) problems.push(`unknown product type "${type}"`);
if (problems.length) {
  console.error(`Not sent:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}

const terms = groups.flatMap(({ productTypes, freeCancellationHours, shortDescription, description }) =>
  productTypes.map((productType) => ({
    productType,
    freeCancellationHours,
    shortDescription,
    description: Object.fromEntries(LANGUAGES.map((code) => [code, sectionsHtml(description, code)])),
  })),
);

console.log("Cancellation terms:");
for (const { productType, shortDescription } of terms) console.log(`  ${productType}: ${shortDescription.en}`);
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
  const { accessToken: token } = await call("POST", "/api/auth/login", { json: { email, password } });
  const saved = await call("PUT", "/api/cancellation-terms", { token, json: terms });
  console.log(`Saved the terms of ${saved.length} product types (${environment}).`);
})().catch((error) => {
  console.error(`FAILED: ${error.message}`);
  process.exit(1);
});

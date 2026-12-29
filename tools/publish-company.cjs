const fs = require("fs");
const path = require("path");
const { environment, readConnection } = require("./environment.cjs");
const { LANGUAGES } = require("./languages.cjs");

const COMPANY_FILE = "company.json";
const REQUIRED_FIELDS = ["name", "registrationNumber", "address", "email", "phone"];
const FIELDS = [...REQUIRED_FIELDS, "vatNumber", "registerEntry"];

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");

const companyDir = args.find((arg, index) => !arg.startsWith("--") && args[index - 1] !== "--env");
if (!companyDir) {
  console.error("Usage: node tools/publish-company.cjs <companyDir> [--env local|stage|production] [--dry-run]");
  process.exit(1);
}

const details = JSON.parse(fs.readFileSync(path.join(companyDir, COMPANY_FILE), "utf8"));

const isText = (value) => typeof value === "string" && value.trim() !== "";
const problems = [
  ...Object.keys(details).filter((field) => !FIELDS.includes(field)).map((field) => `unknown field "${field}"`),
  ...REQUIRED_FIELDS.filter((field) => !isText(details[field])).map((field) => `"${field}" is missing or empty`),
  ...(details.vatNumber === undefined ? ['"vatNumber" is missing, use null for a non-payer'] : []),
  ...Object.keys(details.registerEntry ?? {}).filter((code) => !LANGUAGES.includes(code)).map((code) => `registerEntry: unknown language "${code}"`),
  ...LANGUAGES.filter((code) => !isText(details.registerEntry?.[code])).map((code) => `registerEntry: "${code}" is missing or empty`),
];
if (problems.length) {
  console.error(`Not sent:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}

console.log(`Company details: ${details.name}, ${details.registrationNumber}`);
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
  const { privacyPolicy, termsAndConditions } = await call("GET", "/api/company");
  const { accessToken: token } = await call("POST", "/api/auth/login", { json: { email, password } });
  await call("PUT", "/api/company", { token, json: { ...details, privacyPolicy, termsAndConditions } });
  console.log(`Saved the company details (${environment}).`);
})().catch((error) => {
  console.error(`FAILED: ${error.message}`);
  process.exit(1);
});

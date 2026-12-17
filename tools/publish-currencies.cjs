const fs = require("fs");
const path = require("path");
const { environment, readConnection } = require("./environment.cjs");

const CURRENCIES_FILE = "currencies.json";
const FIELDS = ["code", "name", "symbol", "rate"];

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");

const currenciesDir = args.find((arg, index) => !arg.startsWith("--") && args[index - 1] !== "--env");
if (!currenciesDir) {
  console.error("Usage: node tools/publish-currencies.cjs <currenciesDir> [--env local|stage|production] [--dry-run]");
  process.exit(1);
}

const currencies = JSON.parse(fs.readFileSync(path.join(currenciesDir, CURRENCIES_FILE), "utf8"));
const [baseCurrency] = currencies;

const isTextUpTo = (value, maxLength) => typeof value === "string" && value.trim() !== "" && value.length <= maxLength;
const currencyProblems = (currency, index) => {
  const { code, name, symbol, rate } = currency;
  const label = code ?? `currency ${index + 1}`;
  const problems = Object.keys(currency).filter((field) => !FIELDS.includes(field)).map((field) => `${label}: unknown field "${field}"`);
  if (!/^[A-Z]{3}$/.test(code)) problems.push(`${label}: code must be 3 capital letters`);
  if (!isTextUpTo(name, 100)) problems.push(`${label}: name is empty or longer than 100`);
  if (!isTextUpTo(symbol, 5)) problems.push(`${label}: symbol is empty or longer than 5`);
  if (!(typeof rate === "number" && rate >= 0.000001 && rate <= 1_000_000_000)) problems.push(`${label}: rate must be a positive number`);
  return problems;
};

const problems = currencies.flatMap(currencyProblems);
if (!currencies.length) problems.push("the list is empty");
if (new Set(currencies.map(({ code }) => code)).size !== currencies.length) problems.push("a code is listed twice");
if (baseCurrency && baseCurrency.rate !== 1) problems.push(`${baseCurrency.code} is first, so it is the base currency and its rate must be 1`);
if (problems.length) {
  console.error(`Not sent:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}

console.log(`Currencies (base ${baseCurrency.code}):`);
for (const { code, name, symbol, rate } of currencies) console.log(`  ${code}: ${name}, ${symbol}, rate ${rate}`);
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

  const { items: saved } = await call("GET", "/api/currencies?rows=200", { token });
  const savedBase = saved.find((currency) => currency.isBase);
  if (savedBase && savedBase.code !== baseCurrency.code) {
    throw new Error(`The base currency in ${environment} is ${savedBase.code}, but ${CURRENCIES_FILE} starts with ${baseCurrency.code}. Nothing was sent.`);
  }

  const savedByCode = new Map(saved.map((currency) => [currency.code, currency]));
  const renamed = currencies.flatMap(({ code, name, symbol }) => {
    const current = savedByCode.get(code);
    if (!current || (current.name === name && current.symbol === symbol)) return [];
    return [{ id: current.id, code, name, symbol, rate: current.rate }];
  });
  const missing = currencies.filter(({ code }) => !savedByCode.has(code));

  if (renamed.length) await call("PUT", "/api/currencies", { token, json: renamed });
  if (missing.length) await call("POST", "/api/currencies", { token, json: missing });

  const codes = (list) => list.map(({ code }) => code).join(", ") || "none";
  console.log(`Created: ${codes(missing)}. Updated name or symbol: ${codes(renamed)}. Rates of existing currencies were not changed.`);
})().catch((error) => {
  console.error(`FAILED: ${error.message}`);
  process.exit(1);
});

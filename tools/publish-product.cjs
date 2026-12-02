// Publish one product folder (products/<type>/<slug>/) to the UP database through the local UP API,
// so it shows up in the UPAdmin app and on the UPWeb site.
//
// What it sends (the API's product fields): type, name, shortDescription, seoDescription, the price in the base currency,
// the route (Start -> Destination fields) for transfers,
// and translations of name, shortDescription, seoDescription and (when both fields are there) the route
// from description.<code>.md files (e.g. description.cs.md).
// Then it uploads every photo in images/ in file-name order (01 = first slide in the gallery).
// Full description, duration, meeting point and alt texts have no database fields yet and stay in description.md.
//
// Usage:
//   node tools/publish-product.cjs <productDir> [--price 0] [--api https://localhost:7215] [--dry-run]
// Login: reads { "email": "...", "password": "..." } from %USERPROFILE%\.up-admin.json (never printed).
// Safety: refuses to run if a product with the same name already exists (no duplicates).
// After success it writes the new product's database ID into the field table of description.md.
const fs = require("fs");
const os = require("os");
const path = require("path");

const args = process.argv.slice(2);
const productDir = args[0];
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? def : args[i + 1];
};
const API = opt("api", "https://localhost:7215").replace(/\/$/, "");
const DRY_RUN = args.includes("--dry-run");
const CREDENTIALS = path.join(os.homedir(), ".up-admin.json");

if (!productDir || !fs.existsSync(path.join(productDir, "description.md"))) {
  console.error("Usage: node tools/publish-product.cjs <productDir> [--price 0] [--api https://localhost:7215] [--dry-run]");
  process.exit(1);
}
// The local dev API uses a self-signed certificate; only trust it for localhost.
if (/^https:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(API)) process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

const ROUTE_TYPES = ["IndividualTransfer"];
const TYPES = {
  "group excursion": "GroupExcursion",
  "individual excursion": "IndividualExcursion",
  "group transfer": "GroupTransfer",
  "individual transfer": "IndividualTransfer",
};

const descriptionFile = path.join(productDir, "description.md");
const readMarkdown = (file) => fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const md = readMarkdown(descriptionFile);
const fieldIn = (text, label) => {
  const m = text.match(new RegExp(`^\\| ${label} \\| (.+?) \\|$`, "m"));
  return m ? m[1].trim() : null;
};
const firstParagraphAfterIn = (text, heading) => {
  const m = text.match(new RegExp(`^## ${heading}[^\\n]*\\n+([^\\n]+)`, "m"));
  return m ? m[1].trim() : null;
};
const titleIn = (text) => (text.match(/^# (.+)$/m) || [])[1]?.trim();
const routeIn = (text) => {
  const from = fieldIn(text, "Start");
  const to = fieldIn(text, "Destination");
  return from && to ? { from, to } : null;
};
const field = (label) => fieldIn(md, label);
const firstParagraphAfter = (heading) => firstParagraphAfterIn(md, heading);

const name = titleIn(md);
const typeLabel = (field("Product type") || "").toLowerCase();
const product = {
  type: TYPES[typeLabel],
  name,
  shortDescription: firstParagraphAfter("Short description"),
  seoDescription: firstParagraphAfter("SEO meta description"),
  route: null,
  price: null,
};
const hasRoute = ROUTE_TYPES.includes(product.type);
if (hasRoute) product.route = routeIn(md);
const translationTexts = fs.readdirSync(productDir)
  .map((file) => file.match(/^description\.([a-z]{2,3})\.md$/))
  .filter(Boolean)
  .map(([file, code]) => {
    const text = readMarkdown(path.join(productDir, file));
    return {
      code,
      name: titleIn(text),
      shortDescription: firstParagraphAfterIn(text, "Short description"),
      seoDescription: firstParagraphAfterIn(text, "SEO meta description"),
      route: hasRoute ? routeIn(text) : null,
    };
  });
const priceArg = opt("price", null);
const priceField = (field("Price") || "").replace(/[^\d.]/g, "");
product.price = priceArg !== null ? Number(priceArg) : priceField ? Number(priceField) : null;

const problems = [];
if (!product.name || product.name.length > 200) problems.push("name missing or longer than 200");
if (!product.type) problems.push(`unknown product type "${typeLabel}"`);
if (hasRoute && !product.route) problems.push("transfer needs both Start and Destination fields");
for (const route of [product.route, ...translationTexts.map((t) => t.route)].filter(Boolean)) {
  if (route.from.length > 200 || route.to.length > 200) problems.push(`route location longer than 200: ${route.from} -> ${route.to}`);
}
if (!product.shortDescription || product.shortDescription.length > 200) problems.push("short description missing or longer than 200");
if (!product.seoDescription || product.seoDescription.length > 160) problems.push("SEO description missing or longer than 160");
if (product.price === null || !(product.price >= 0)) problems.push("price unknown: pass --price <number>");
const imagesDir = path.join(productDir, "images");
const images = fs.existsSync(imagesDir)
  ? fs.readdirSync(imagesDir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort()
  : [];
for (const t of translationTexts) {
  if (!t.name || t.name.length > 200) problems.push(`${t.code}: name missing or longer than 200`);
  if (!t.shortDescription || t.shortDescription.length > 200) problems.push(`${t.code}: short description missing or longer than 200`);
  if (!t.seoDescription || t.seoDescription.length > 160) problems.push(`${t.code}: SEO description missing or longer than 160`);
}
if (images.length > 10) problems.push("more than 10 images (API limit per upload)");
for (const f of images) if (fs.statSync(path.join(imagesDir, f)).size > 10 * 1024 * 1024) problems.push(`${f} is larger than 10 MB`);
if (problems.length) {
  console.error("Cannot publish:\n- " + problems.join("\n- "));
  process.exit(1);
}

console.log("Product to publish:");
console.log(`  type:  ${product.type}\n  name:  ${product.name} (${product.name.length})`);
console.log(`  short: ${product.shortDescription.length} chars\n  seo:   ${product.seoDescription.length} chars\n  price: ${product.price}`);
if (product.route) console.log(`  route: ${product.route.from} -> ${product.route.to}`);
for (const t of translationTexts) console.log(`  ${t.code}:    ${t.name} (short ${t.shortDescription.length}, seo ${t.seoDescription.length}${t.route ? ", route" : ""})`);
console.log(`  images (${images.length}): ${images.join(", ")}`);
if (DRY_RUN) {
  console.log("Dry run: nothing sent.");
  process.exit(0);
}

const call = async (method, url, { token, json, form } = {}) => {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json) headers["Content-Type"] = "application/json";
  const res = await fetch(`${API}${url}`, { method, headers, body: json ? JSON.stringify(json) : form });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${url} -> ${res.status} ${text.slice(0, 500)}`);
  return text ? JSON.parse(text) : null;
};

(async () => {
  if (!fs.existsSync(CREDENTIALS)) throw new Error(`Credentials file not found: ${CREDENTIALS}`);
  const { email, password } = JSON.parse(fs.readFileSync(CREDENTIALS, "utf8"));
  const { accessToken } = await call("POST", "/api/auth/login", { json: { email, password } });
  console.log("Logged in.");

  const existing = await call("GET", `/api/products?rows=200&globalFilter=${encodeURIComponent(product.name)}`, { token: accessToken });
  const duplicate = (existing.items || []).find((p) => p.name.trim().toLowerCase() === product.name.toLowerCase());
  if (duplicate) throw new Error(`A product with this name already exists (id ${duplicate.id}). Nothing was created.`);

  const currencies = await call("GET", "/api/currencies?rows=200", { token: accessToken });
  const baseCurrency = (currencies.items || []).find((c) => c.isBase);
  if (!baseCurrency) throw new Error("No base currency is set in the database. Nothing was created.");

  const languages = (await call("GET", "/api/languages?rows=200", { token: accessToken })).items || [];
  const translations = translationTexts.map((t) => {
    const language = languages.find((l) => l.code.toLowerCase() === t.code);
    if (!language) throw new Error(`Language "${t.code}" is not in the database. Nothing was created.`);
    if (language.isDefault) throw new Error(`"${t.code}" is the default language; its text belongs in description.md. Nothing was created.`);
    return { languageId: language.id, name: t.name, shortDescription: t.shortDescription, seoDescription: t.seoDescription, route: t.route };
  });

  const { price, ...productFields } = product;
  const request = { ...productFields, status: "Draft", prices: [{ currencyId: baseCurrency.id, amount: price }], translations };
  const [created] = await call("POST", "/api/products", { token: accessToken, json: [request] });
  const languageCodes = (created.translations || []).map((t) => t.languageCode).join(", ") || "none";
  console.log(`Created product ${created.id} (price ${price} ${baseCurrency.code}, translations: ${languageCodes})`);

  const form = new FormData();
  form.append("entityType", "Product");
  form.append("entityId", created.id);
  for (const f of images) {
    const buffer = fs.readFileSync(path.join(imagesDir, f));
    form.append("files", new Blob([buffer], { type: "image/jpeg" }), f);
  }
  const uploaded = images.length ? await call("POST", "/api/images", { token: accessToken, form }) : [];
  console.log(`Uploaded ${uploaded.length} images:`);
  for (const img of [...uploaded].sort((a, b) => a.sortOrder - b.sortOrder)) console.log(`  ${img.sortOrder}  ${img.fileName}`);

  // Record the database ID in description.md so later updates target the right product.
  const idRow = `| Database ID | ${created.id} |`;
  const updated = /^\| Database ID \| .+ \|$/m.test(md)
    ? md.replace(/^\| Database ID \| .+ \|$/m, idRow)
    : md.replace(/^(\| Status \| .+ \|)$/m, `$1\n${idRow}`);
  fs.writeFileSync(descriptionFile, updated);
  console.log(`Saved the database ID in ${descriptionFile}`);
})().catch((e) => {
  console.error(`FAILED: ${e.message}`);
  process.exit(1);
});

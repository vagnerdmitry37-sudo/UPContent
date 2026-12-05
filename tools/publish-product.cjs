const fs = require("fs");
const os = require("os");
const path = require("path");

const IMAGE_TYPES = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };
const imageType = (fileName) => IMAGE_TYPES[path.extname(fileName).toLowerCase()];

const args = process.argv.slice(2);
const productDir = args[0];
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? def : args[i + 1];
};
const API = opt("api", "https://localhost:7215").replace(/\/$/, "");
const DRY_RUN = args.includes("--dry-run");
const CREDENTIALS = path.join(os.homedir(), ".up-admin.json");
const DEFAULT_KEY = "default";

if (!productDir || !fs.existsSync(path.join(productDir, "description.md"))) {
  console.error("Usage: node tools/publish-product.cjs <productDir> [--price 0] [--api https://localhost:7215] [--dry-run]");
  process.exit(1);
}
if (/^https:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(API)) process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

const RICH_TEXT_FIELDS = ["description", "included", "notIncluded"];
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
const sectionIn = (text, heading) => {
  const m = text.match(new RegExp(`^## ${heading}[^\\n]*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, "m"));
  return m ? m[1].trim() : null;
};
const escapeHtml = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const richTextHtmlIn = (text, heading) => {
  const section = sectionIn(text, heading);
  if (section === null) return null;
  return section
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const heading = block.match(/^###\s+(.+)$/);
      if (heading) return `<h3>${escapeHtml(heading[1].trim())}</h3>`;
      return `<p>${block.split("\n").map((line) => escapeHtml(line.trim())).join("<br>")}</p>`;
    })
    .join("");
};
const DEFAULT_PLAN_ICON = "circle";
const PLAN_ICON_PATTERN = /^[a-z0-9-]+$/;
const PLAN_TIME_PATTERN = /^(\d{1,2}:\d{2})(?:\s*[–-]\s*(\d{1,2}:\d{2}))?\s+(.+)$/;
const timeOfDay = (time) => (time ? time.padStart(5, "0") : null);
const planStepTitleParts = (heading) => {
  const timed = heading.match(PLAN_TIME_PATTERN);
  if (!timed) return { title: heading, startTime: null, endTime: null };
  return { title: timed[3].trim(), startTime: timeOfDay(timed[1]), endTime: timeOfDay(timed[2]) };
};
const planStepTimeText = (step) => [step.startTime, step.endTime].filter(Boolean).join(" – ");
const planStepsIn = (text) => {
  const section = sectionIn(text, "Plan");
  if (section === null) return null;
  const steps = [];
  for (const block of section.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean)) {
    const heading = block.match(/^###\s+(.+?)(?:\s+\{([^}]+)\})?$/);
    if (heading) {
      steps.push({ ...planStepTitleParts(heading[1].trim()), icon: heading[2] || null, paragraphs: [] });
    } else if (steps.length) {
      steps[steps.length - 1].paragraphs.push(block.split("\n").map((line) => line.trim()).join("\n"));
    }
  }
  return steps.map(({ paragraphs, ...step }) => ({ ...step, description: paragraphs.join("\n\n") }));
};
const titleIn = (text) => (text.match(/^# (.+)$/m) || [])[1]?.trim();
const routeIn = (text) => {
  const from = fieldIn(text, "Start");
  const to = fieldIn(text, "Destination");
  return from && to ? { from, to } : null;
};
const textsIn = (text, code) => ({
  code,
  name: titleIn(text),
  shortDescription: firstParagraphAfterIn(text, "Short description"),
  seoDescription: firstParagraphAfterIn(text, "SEO meta description"),
  description: richTextHtmlIn(text, "Description"),
  planSteps: planStepsIn(text),
  included: richTextHtmlIn(text, "Included"),
  notIncluded: richTextHtmlIn(text, "Not included"),
  route: routeIn(text),
});

const typeLabel = (fieldIn(md, "Product type") || "").toLowerCase();
const type = TYPES[typeLabel];
const databaseId = fieldIn(md, "Database ID");
const defaultTexts = textsIn(md, DEFAULT_KEY);
const translationTexts = fs.readdirSync(productDir)
  .map((file) => file.match(/^description\.([a-z]{2,3})\.md$/))
  .filter(Boolean)
  .map(([file, code]) => textsIn(readMarkdown(path.join(productDir, file)), code));
const allTexts = [defaultTexts, ...translationTexts];
const hasPlan = allTexts.some((t) => t.planSteps !== null);

const durationMatch = (fieldIn(md, "Duration") || "").match(/(\d+)\s*min/);
const durationMinutes = durationMatch ? Number(durationMatch[1]) : null;

const priceArg = opt("price", null);
const priceField = (fieldIn(md, "Price") || "").replace(/[^\d.]/g, "");
const priceFromFile = databaseId ? null : priceField ? Number(priceField) : null;
const price = priceArg !== null ? Number(priceArg) : priceFromFile;

const problems = [];
if (!type) problems.push(`unknown product type "${typeLabel}"`);
for (const t of allTexts) if (!t.route) problems.push(`${t.code}: product needs both Start and Destination rows`);
for (const t of allTexts) {
  if (!t.name || t.name.length > 200) problems.push(`${t.code}: name missing or longer than 200`);
  if (!t.shortDescription || t.shortDescription.length > 200) problems.push(`${t.code}: short description missing or longer than 200`);
  if (!t.seoDescription || t.seoDescription.length > 160) problems.push(`${t.code}: SEO description missing or longer than 160`);
  for (const [index, step] of (t.planSteps || []).entries()) {
    if (step.title.length > 200) problems.push(`${t.code}: plan step ${index + 1} title longer than 200`);
    if (step.description.length > 2000) problems.push(`${t.code}: plan step ${index + 1} description longer than 2000`);
  }
  if (hasPlan && (t.planSteps || []).length !== (defaultTexts.planSteps || []).length) problems.push(`${t.code}: the Plan needs as many ### steps as description.md`);
  if (t !== defaultTexts && (t.planSteps || []).some((step) => step.icon)) problems.push(`${t.code}: plan step icons belong in description.md only`);
  if (t !== defaultTexts && (t.planSteps || []).some((step) => step.startTime)) problems.push(`${t.code}: plan step times belong in description.md only`);
  for (const [index, step] of (t.planSteps || []).entries()) if (step.endTime && step.endTime <= step.startTime) problems.push(`${t.code}: plan step ${index + 1} ends before it starts`);
  for (const step of t.planSteps || []) if (step.icon && (step.icon.length > 50 || !PLAN_ICON_PATTERN.test(step.icon))) problems.push(`${t.code}: plan step icon "${step.icon}" must be an Optimus icon name (lowercase letters, digits, hyphens)`);
  for (const field of RICH_TEXT_FIELDS) {
    if (t[field] && t[field].length > 20000) problems.push(`${t.code}: ${field} HTML longer than 20000`);
  }
  if (t.route && (t.route.from.length > 200 || t.route.to.length > 200)) problems.push(`${t.code}: route location longer than 200`);
}
if (durationMinutes !== null && !(durationMinutes >= 1 && durationMinutes <= 10080)) problems.push("Duration must be 1-10080 minutes");
if (!databaseId && (price === null || !(price >= 0))) problems.push("price unknown: pass --price <number>");
const imagesDir = path.join(productDir, "images");
const images = fs.existsSync(imagesDir)
  ? fs.readdirSync(imagesDir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort()
  : [];
if (images.length > 10) problems.push("more than 10 images (API limit per upload)");
for (const f of images) if (fs.statSync(path.join(imagesDir, f)).size > 10 * 1024 * 1024) problems.push(`${f} is larger than 10 MB`);
if (problems.length) {
  console.error("Cannot publish:\n- " + problems.join("\n- "));
  process.exit(1);
}

console.log(`${databaseId ? `Product to update (${databaseId})` : "Product to create"}:`);
for (const field of RICH_TEXT_FIELDS) {
  if (!allTexts.some((t) => t[field] !== null)) console.log(`  ${field}: no section in the files, ${databaseId ? "keeps the database value" : "sent empty"}`);
}
if (!hasPlan) console.log(`  plan: no section in the files, ${databaseId ? "keeps the database steps" : "no steps"}`);
const durationLabel = durationMinutes === null ? (databaseId ? "keep current" : "none") : `${durationMinutes} min`;
console.log(`  type:  ${type}\n  price: ${price ?? "keep current"}\n  duration: ${durationLabel}`);
for (const t of allTexts) {
  console.log(`  ${t.code}: ${t.name} (short ${t.shortDescription.length}, seo ${t.seoDescription.length}${t.planSteps ? `, plan ${t.planSteps.length} steps` : ""})`);
  for (const [index, step] of (t.planSteps || []).entries()) {
    const icon = defaultTexts.planSteps[index]?.icon || DEFAULT_PLAN_ICON;
    const time = planStepTimeText(defaultTexts.planSteps[index] || {});
    console.log(`    plan step ${index + 1} [${icon}]${time ? ` ${time}` : ""}: ${step.title} | ${step.description}`);
  }
  for (const field of RICH_TEXT_FIELDS) {
    if (t[field] !== null) console.log(`    ${field}: ${t[field] || "(empty, clears the field)"}`);
  }
}
if (!databaseId) console.log(`  images (${images.length}): ${images.join(", ")}`);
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

const localized = (texts, pick) => Object.fromEntries(
  texts.map((t) => [t.code, pick(t)]).filter(([, value]) => value),
);

const richTextFields = (texts, current) => Object.fromEntries(
  RICH_TEXT_FIELDS.map((field) => [
    field,
    texts.some((t) => t[field] !== null) ? localized(texts, (t) => t[field]) : current?.[field] ?? {},
  ]),
);

const productFields = (texts, current) => {
  return {
    ...richTextFields(texts, current),
    type,
    name: localized(texts, (t) => t.name),
    shortDescription: localized(texts, (t) => t.shortDescription),
    seoDescription: localized(texts, (t) => t.seoDescription),
    from: localized(texts, (t) => t.route.from),
    to: localized(texts, (t) => t.route.to),
  };
};

const planStepRequests = (texts) => (defaultTexts.planSteps || []).map((defaultStep, index) => ({
  sortOrder: index + 1,
  icon: defaultStep.icon || DEFAULT_PLAN_ICON,
  startTime: defaultStep.startTime,
  endTime: defaultStep.endTime,
  title: localized(texts, (t) => t.planSteps[index].title),
  description: localized(texts, (t) => t.planSteps[index].description),
}));

const replacePlanSteps = async (token, productId, texts) => {
  if (!hasPlan) return;
  const url = `/api/products/${productId}/plan-steps`;
  const current = await call("GET", `${url}?rows=200`, { token });
  const currentIds = (current.items || []).map((step) => step.id);
  if (currentIds.length) await call("DELETE", `${url}?${currentIds.map((id) => `ids=${id}`).join("&")}`, { token });
  const requests = planStepRequests(texts);
  if (requests.length) await call("POST", url, { token, json: requests });
  console.log(`Plan: replaced ${currentIds.length} steps with ${requests.length}.`);
};

const uploadImages = async (token, productId) => {
  if (!images.length) return;
  const form = new FormData();
  form.append("entityType", "Product");
  form.append("entityId", productId);
  for (const f of images) {
    const buffer = fs.readFileSync(path.join(imagesDir, f));
    form.append("files", new Blob([buffer], { type: imageType(f) }), f);
  }
  const uploaded = await call("POST", "/api/images", { token, form });
  console.log(`Uploaded ${uploaded.length} images:`);
  for (const img of [...uploaded].sort((a, b) => a.sortOrder - b.sortOrder)) console.log(`  ${img.sortOrder}  ${img.fileName}`);
};

const saveDatabaseId = (id) => {
  const idRow = `| Database ID | ${id} |`;
  const updated = /^\| Database ID \| .+ \|$/m.test(md)
    ? md.replace(/^\| Database ID \| .+ \|$/m, idRow)
    : md.replace(/^(\| Status \| .+ \|)$/m, `$1\n${idRow}`);
  fs.writeFileSync(descriptionFile, updated);
  console.log(`Saved the database ID in ${descriptionFile}`);
};

const EVERY_DAY = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const firstStartTime = (defaultTexts.planSteps || []).map((step) => step.startTime).find(Boolean) || null;
const everyDayDepartures = () => EVERY_DAY.map((day) => ({ day, startTime: firstStartTime }));

(async () => {
  if (!fs.existsSync(CREDENTIALS)) throw new Error(`Credentials file not found: ${CREDENTIALS}`);
  const { email, password } = JSON.parse(fs.readFileSync(CREDENTIALS, "utf8"));
  const { accessToken } = await call("POST", "/api/auth/login", { json: { email, password } });
  console.log("Logged in.");

  const languages = (await call("GET", "/api/languages?rows=200", { token: accessToken })).items || [];
  const defaultLanguage = languages.find((l) => l.isDefault);
  if (!defaultLanguage) throw new Error("No default language is set in the database. Nothing was sent.");
  for (const t of translationTexts) {
    const language = languages.find((l) => l.code.toLowerCase() === t.code);
    if (!language) throw new Error(`Language "${t.code}" is not in the database. Nothing was sent.`);
    if (language.isDefault) throw new Error(`"${t.code}" is the default language; its text belongs in description.md. Nothing was sent.`);
  }
  const texts = [{ ...defaultTexts, code: defaultLanguage.code.toLowerCase() }, ...translationTexts];

  const currencies = await call("GET", "/api/currencies?rows=200", { token: accessToken });
  const baseCurrency = (currencies.items || []).find((c) => c.isBase);
  if (!baseCurrency) throw new Error("No base currency is set in the database. Nothing was sent.");

  if (databaseId) {
    const [current] = await call("GET", `/api/products/by-ids?ids=${databaseId}`, { token: accessToken });
    const keptPrices = current.prices.filter((p) => !p.isCalculated).map((p) => ({ currencyId: p.currencyId, amount: p.amount }));
    const prices = price === null
      ? keptPrices
      : [{ currencyId: baseCurrency.id, amount: price }, ...keptPrices.filter((p) => p.currencyId !== baseCurrency.id)];
    const meetingPointIds = current.meetingPoints.map((m) => m.id);
    const request = { id: databaseId, status: current.status, durationMinutes: durationMinutes ?? current.durationMinutes, departures: current.departures, prices, meetingPointIds, ...productFields(texts, current) };
    const [updated] = await call("PUT", "/api/products", { token: accessToken, json: [request] });
    console.log(`Updated product ${updated.id} (status ${updated.status}, languages: ${Object.keys(updated.name).join(", ")}). Images were not changed.`);
    await replacePlanSteps(accessToken, updated.id, texts);
    return;
  }

  const defaultName = defaultTexts.name;
  const existing = await call("GET", `/api/products?rows=200&globalFilter=${encodeURIComponent(defaultName)}`, { token: accessToken });
  const duplicate = (existing.items || []).find((p) => p.name.trim().toLowerCase() === defaultName.toLowerCase());
  if (duplicate) throw new Error(`A product with this name already exists (id ${duplicate.id}). Nothing was created.`);

  const request = { status: "Draft", durationMinutes, departures: everyDayDepartures(), prices: [{ currencyId: baseCurrency.id, amount: price }], meetingPointIds: [], ...productFields(texts, null) };
  const [created] = await call("POST", "/api/products", { token: accessToken, json: [request] });
  console.log(`Created product ${created.id} (price ${price} ${baseCurrency.code}, languages: ${Object.keys(created.name).join(", ")})`);
  await replacePlanSteps(accessToken, created.id, texts);
  await uploadImages(accessToken, created.id);
  saveDatabaseId(created.id);
})().catch((e) => {
  console.error(`FAILED: ${e.message}`);
  process.exit(1);
});

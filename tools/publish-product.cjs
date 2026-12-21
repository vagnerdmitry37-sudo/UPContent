const fs = require("fs");
const path = require("path");
const { CONTENT_DIR, environment, idsFile, readConnection, databaseIdOf, saveDatabaseId, publishAgainWithoutId, notFoundAsNone } = require("./environment.cjs");
const { scheduleProblems, scheduleRequest, scheduleSummary } = require("./schedule.cjs");
const { titleHtml, paragraphHtml, sectionsHtml } = require("./rich-text.cjs");
const { imageProblems, imagesSummary, uploadMissingImages } = require("./images.cjs");

const args = process.argv.slice(2);
const productDir = args[0];
const DRY_RUN = args.includes("--dry-run");
const PRODUCT_FILE = "product.json";

if (!productDir || !fs.existsSync(path.join(productDir, PRODUCT_FILE))) {
  console.error("Usage: node tools/publish-product.cjs <productDir> [--env local|stage|production] [--dry-run]");
  process.exit(1);
}

const RICH_TEXT_FIELDS = ["description", "included", "notIncluded"];
const TYPES = ["GroupExcursion", "IndividualExcursion", "GroupTransfer", "IndividualTransfer"];
const FIELDS = [
  "type", "fromPlaces", "toPlaces", "meetingPoints", "dropoffPoints", "vehicles", "attributes", "prices", "schedule", "mainKeyword",
  "name", "shortDescription", "seoDescription", "description", "plan", "included", "notIncluded", "images",
];
const LIST_FIELDS = ["fromPlaces", "toPlaces", "meetingPoints", "dropoffPoints", "vehicles", "attributes", "description", "plan", "included", "notIncluded", "images"];
const DEFAULT_PLAN_ICON = "circle";
const PLAN_ICON_PATTERN = /^[a-z0-9-]+$/;
const MAX_PLAN_DURATION_MINUTES = 10080;

const exitWithProblems = (problems) => {
  if (!problems.length) return;
  console.error("Cannot publish:\n- " + problems.join("\n- "));
  process.exit(1);
};

const product = JSON.parse(fs.readFileSync(path.join(productDir, PRODUCT_FILE), "utf8"));
const languageCodes = Object.keys(product.name ?? {});
const databaseId = databaseIdOf(productDir);

const isText = (value) => typeof value === "string" && value.trim() !== "";
const isParagraphList = (value) => Array.isArray(value) && value.length > 0 && value.every(isText);
const translationProblems = (label, translations, isValid) => {
  const codes = Object.keys(translations ?? {});
  return [
    ...languageCodes.filter((code) => !isValid(translations?.[code])).map((code) => `${label}: "${code}" is missing or empty`),
    ...codes.filter((code) => !languageCodes.includes(code)).map((code) => `${label}: "${code}" is not a language of name`),
  ];
};
const entryProblems = (field, fieldChecks) => (product[field] ?? []).flatMap((entry, index) => {
  const label = `${field} ${index + 1}`;
  const unknown = Object.keys(entry).filter((key) => !(key in fieldChecks)).map((key) => `${label}: unknown field "${key}"`);
  const invalid = Object.entries(fieldChecks).flatMap(([key, check]) => check(`${label} ${key}`, entry[key]));
  return [...unknown, ...invalid];
});
const requiredTexts = (label, value) => translationProblems(label, value, isText);
const optionalTexts = (label, value) => (value === undefined ? [] : requiredTexts(label, value));
const requiredParagraphs = (label, value) => translationProblems(label, value, isParagraphList);
const planIcon = (label, value) => {
  if (value === undefined || (typeof value === "string" && value.length <= 50 && PLAN_ICON_PATTERN.test(value))) return [];
  return [`${label} "${value}" must be an Optimus icon name (lowercase letters, digits, hyphens)`];
};
const planDuration = (label, value) => {
  if (value === undefined || (Number.isInteger(value) && value >= 0 && value <= MAX_PLAN_DURATION_MINUTES)) return [];
  return [`${label} must be 0 to ${MAX_PLAN_DURATION_MINUTES} minutes`];
};
const structureProblems = () => {
  const unknown = Object.keys(product).filter((field) => !FIELDS.includes(field)).map((field) => `unknown field "${field}"`);
  const notLists = LIST_FIELDS.filter((field) => product[field] !== undefined && !Array.isArray(product[field])).map((field) => `${field} must be a list`);
  if (!languageCodes.length) return [...unknown, ...notLists, "name is missing"];
  if (notLists.length) return [...unknown, ...notLists];
  const listItem = { title: requiredTexts, text: requiredTexts };
  return [
    ...unknown,
    ...requiredTexts("name", product.name),
    ...requiredTexts("shortDescription", product.shortDescription),
    ...requiredTexts("seoDescription", product.seoDescription),
    ...entryProblems("description", { title: optionalTexts, paragraphs: requiredParagraphs }),
    ...entryProblems("plan", { icon: planIcon, durationMinutes: planDuration, title: requiredTexts, description: requiredParagraphs }),
    ...entryProblems("included", listItem),
    ...entryProblems("notIncluded", listItem),
  ];
};
exitWithProblems(structureProblems());

const listHtml = (items, code) => items.map(({ title, text }) => `${titleHtml(title[code])}${paragraphHtml(text[code])}`).join("");

const NO_LINKS = "none";
const linkIn = (folder, { slug, isRequired = false }) => {
  const link = { slug, isRequired };
  const dir = path.join(CONTENT_DIR, folder, String(slug));
  if (!slug || !fs.existsSync(dir)) return { ...link, problem: `"${slug}" has no folder ${folder}/${slug}/` };
  const id = databaseIdOf(dir);
  if (id || DRY_RUN) return { ...link, id };
  return { ...link, problem: `${folder}/${slug} is not published to ${environment} yet (no id in ${idsFile})` };
};
const slugLinks = (field, folder) => product[field]?.map((slug) => linkIn(folder, { slug })) ?? null;
const fromPlaces = slugLinks("fromPlaces", "places") ?? [];
const toPlaces = slugLinks("toPlaces", "places") ?? [];
const meetingPoints = slugLinks("meetingPoints", "meeting-points");
const dropoffPoints = slugLinks("dropoffPoints", "meeting-points");
const vehicles = slugLinks("vehicles", "vehicles");
const attributes = product.attributes?.map((attribute) => linkIn("attributes", attribute)) ?? null;
const linkSummary = (links) => {
  if (!links) return `not in ${PRODUCT_FILE}, ${databaseId ? "keeps the database value" : "none"}`;
  return links.map((link) => `${link.slug}${link.isRequired ? " (required)" : ""}`).join(", ") || NO_LINKS;
};
const textsIn = (code) => ({
  code,
  name: product.name[code],
  shortDescription: product.shortDescription[code],
  seoDescription: product.seoDescription[code],
  description: product.description ? sectionsHtml(product.description, code) : null,
  planSteps: (product.plan ?? []).map(({ title, description }) => ({ title: title[code], description: description[code].join("\n\n") })),
  included: product.included ? listHtml(product.included, code) : null,
  notIncluded: product.notIncluded ? listHtml(product.notIncluded, code) : null,
});

const { type, schedule } = product;
const allTexts = languageCodes.map(textsIn);
const planSteps = (product.plan ?? []).map(({ icon = DEFAULT_PLAN_ICON, durationMinutes = null }) => ({ icon, durationMinutes }));
const hasPlan = product.plan !== undefined;

const { prices } = product;
const pricesProblems = () => {
  if (prices === undefined) return [];
  if (prices === null || typeof prices !== "object" || Array.isArray(prices)) return ['prices must be amounts by currency code, e.g. { "EUR": 120 }'];
  return Object.entries(prices)
    .filter(([, amount]) => !Number.isFinite(amount) || amount < 0)
    .map(([code]) => `prices: "${code}" must be a number, 0 or more`);
};
const pricesSummary = () => Object.entries(prices ?? {}).map(([code, amount]) => `${amount} ${code}`).join(", ");
const priceRequests = (currencies, baseCurrency, current) => {
  const fromFile = Object.entries(prices ?? {}).map(([code, amount]) => {
    const currency = currencies.find((c) => c.code === code);
    if (!currency) throw new Error(`Currency "${code}" is not in the database. Nothing was sent.`);
    return { currencyId: currency.id, amount };
  });
  const kept = (current?.prices ?? [{ currencyId: baseCurrency.id, amount: 0 }])
    .filter((p) => !p.isCalculated && !fromFile.some((f) => f.currencyId === p.currencyId))
    .map(({ currencyId, amount }) => ({ currencyId, amount }));
  return [...fromFile, ...kept];
};

const problems = pricesProblems();
if (schedule) problems.push(...scheduleProblems(schedule));
if (!TYPES.includes(type)) problems.push(`type must be ${TYPES.join(", ")}`);
if (!fromPlaces.length) problems.push("fromPlaces needs at least one place slug");
if (!toPlaces.length) problems.push("toPlaces needs at least one place slug");
for (const links of [fromPlaces, toPlaces, meetingPoints, dropoffPoints, vehicles, attributes]) {
  for (const link of links ?? []) if (link.problem) problems.push(link.problem);
}
for (const t of allTexts) {
  if (t.name.length > 200) problems.push(`${t.code}: name longer than 200`);
  if (t.shortDescription.length > 200) problems.push(`${t.code}: short description longer than 200`);
  if (t.seoDescription.length > 160) problems.push(`${t.code}: SEO description longer than 160`);
  for (const [index, step] of t.planSteps.entries()) {
    if (step.title.length > 200) problems.push(`${t.code}: plan step ${index + 1} title longer than 200`);
    if (step.description.length > 2000) problems.push(`${t.code}: plan step ${index + 1} description longer than 2000`);
  }
  for (const field of RICH_TEXT_FIELDS) {
    if (t[field] && t[field].length > 20000) problems.push(`${t.code}: ${field} HTML longer than 20000`);
  }
}
problems.push(...imageProblems(productDir));
exitWithProblems(problems);

console.log(`${databaseId ? `Product to update (${databaseId})` : "Product to create"}:`);
for (const field of RICH_TEXT_FIELDS) {
  if (!allTexts.some((t) => t[field] !== null)) console.log(`  ${field}: not in ${PRODUCT_FILE}, ${databaseId ? "keeps the database value" : "sent empty"}`);
}
if (!hasPlan) console.log(`  plan: not in ${PRODUCT_FILE}, ${databaseId ? "keeps the database steps" : "no steps"}`);
console.log(`  type:  ${type}\n  prices: ${pricesSummary() || (databaseId ? "keep current" : "none, created with 0")}`);
console.log(`  schedule: ${schedule ? scheduleSummary(schedule) : `not in ${PRODUCT_FILE}, ${databaseId ? "keeps the database value" : "none"}`}`);
console.log(`  from:  ${fromPlaces.map((p) => p.slug).join(", ")}\n  to:    ${toPlaces.map((p) => p.slug).join(", ")}`);
console.log(`  meeting points: ${linkSummary(meetingPoints)}\n  drop-off points: ${linkSummary(dropoffPoints)}\n  vehicles: ${linkSummary(vehicles)}\n  attributes: ${linkSummary(attributes)}`);
for (const t of allTexts) {
  console.log(`  ${t.code}: ${t.name} (short ${t.shortDescription.length}, seo ${t.seoDescription.length}${hasPlan ? `, plan ${planSteps.length} steps` : ""})`);
  for (const [index, step] of t.planSteps.entries()) {
    const { icon, durationMinutes } = planSteps[index];
    console.log(`    plan step ${index + 1} [${icon}]${durationMinutes ? ` ${durationMinutes} min` : ""}: ${step.title} | ${step.description}`);
  }
  for (const field of RICH_TEXT_FIELDS) {
    if (t[field] !== null) console.log(`    ${field}: ${t[field] || "(empty, clears the field)"}`);
  }
}
console.log(`  images: ${imagesSummary(productDir)}`);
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

const localized = (pick) => Object.fromEntries(
  allTexts.map((t) => [t.code, pick(t)]).filter(([, value]) => value),
);

const richTextFields = (current) => Object.fromEntries(
  RICH_TEXT_FIELDS.map((field) => [
    field,
    allTexts.some((t) => t[field] !== null) ? localized((t) => t[field]) : current?.[field] ?? {},
  ]),
);

const productFields = (current) => {
  return {
    ...richTextFields(current),
    type,
    name: localized((t) => t.name),
    shortDescription: localized((t) => t.shortDescription),
    seoDescription: localized((t) => t.seoDescription),
    fromPlaceIds: fromPlaces.map((p) => p.id),
    toPlaceIds: toPlaces.map((p) => p.id),
    meetingPointIds: (meetingPoints ?? current?.meetingPoints ?? []).map((m) => m.id),
    dropoffPointIds: (dropoffPoints ?? current?.dropoffPoints ?? []).map((m) => m.id),
    vehicleIds: (vehicles ?? current?.vehicles ?? []).map((v) => v.id),
    attributes: (attributes ?? current?.attributes ?? []).map(({ id, isRequired }) => ({ id, isRequired })),
  };
};

const hasSameTitle = (databaseStep, fileStep) => languageCodes.some((code) => databaseStep.title[code] !== undefined && databaseStep.title[code] === fileStep.title[code]);
const databaseStepFor = (index, databaseSteps) => {
  const sameTitle = databaseSteps.find((step) => hasSameTitle(step, product.plan[index]));
  if (sameTitle) return sameTitle;
  const samePosition = databaseSteps.length === planSteps.length ? databaseSteps[index] : undefined;
  const isAnotherStep = samePosition && product.plan.some((fileStep) => hasSameTitle(samePosition, fileStep));
  return isAnotherStep ? undefined : samePosition;
};

const planStepRequests = (databaseSteps) => planSteps.map(({ icon, durationMinutes }, index) => ({
  sortOrder: index + 1,
  icon,
  durationMinutes: durationMinutes ?? databaseStepFor(index, databaseSteps)?.durationMinutes ?? null,
  title: localized((t) => t.planSteps[index].title),
  description: localized((t) => t.planSteps[index].description),
}));

const replacePlanSteps = async (token, productId) => {
  if (!hasPlan) return;
  const url = `/api/products/${productId}/plan-steps`;
  const current = await call("GET", `${url}?rows=200`, { token });
  const databaseSteps = (current.items || []).sort((a, b) => a.sortOrder - b.sortOrder);
  const currentIds = databaseSteps.map((step) => step.id);
  const requests = planStepRequests(databaseSteps);
  if (currentIds.length) await call("DELETE", `${url}?${currentIds.map((id) => `ids=${id}`).join("&")}`, { token });
  if (requests.length) await call("POST", url, { token, json: requests });
  const keptDurations = requests.filter((request, index) => request.durationMinutes !== null && planSteps[index].durationMinutes === null).length;
  console.log(`Plan: replaced ${currentIds.length} steps with ${requests.length}${keptDurations ? `, kept ${keptDurations} durations from the database` : ""}.`);
};

const saveSchedule = async (token, productId) => {
  if (!schedule) return;
  const url = `/api/products/${productId}/schedule`;
  const current = await call("GET", url, { token });
  await call("PUT", url, { token, json: scheduleRequest(schedule, current) });
  console.log(`Schedule: ${scheduleSummary(schedule)}.`);
};

(async () => {
  const { email, password, ...connection } = readConnection();
  api = connection.api;
  const { accessToken } = await call("POST", "/api/auth/login", { json: { email, password } });
  console.log("Logged in.");

  const languages = (await call("GET", "/api/content-languages?rows=200", { token: accessToken })).items || [];
  const defaultLanguage = languages.find((l) => l.isDefault);
  if (!defaultLanguage) throw new Error("No default language is set in the database. Nothing was sent.");
  for (const code of languageCodes) {
    if (!languages.some((l) => l.code.toLowerCase() === code)) throw new Error(`Language "${code}" is not in the database. Nothing was sent.`);
  }
  const defaultCode = defaultLanguage.code.toLowerCase();
  if (!languageCodes.includes(defaultCode)) throw new Error(`The texts need the database's default language "${defaultCode}". Nothing was sent.`);

  const currencies = await call("GET", "/api/currencies?rows=200", { token: accessToken });
  const currencyList = currencies.items || [];
  const baseCurrency = currencyList.find((c) => c.isBase);
  if (!baseCurrency) throw new Error("No base currency is set in the database. Nothing was sent.");

  if (databaseId) {
    const [current] = await call("GET", `/api/products/by-ids?ids=${databaseId}`, { token: accessToken }).catch(notFoundAsNone);
    if (!current) return publishAgainWithoutId(productDir);
    const request = { id: databaseId, prices: priceRequests(currencyList, baseCurrency, current), ...productFields(current) };
    const [updated] = await call("PUT", "/api/products", { token: accessToken, json: [request] });
    console.log(`Updated product ${updated.id} (status ${updated.status}, languages: ${Object.keys(updated.name).join(", ")}).`);
    await replacePlanSteps(accessToken, updated.id);
    await saveSchedule(accessToken, updated.id);
    await uploadMissingImages(call, accessToken, productDir, updated.id);
    return;
  }

  const defaultName = product.name[defaultCode];
  const existing = await call("GET", `/api/products?rows=200&globalFilter=${encodeURIComponent(defaultName)}`, { token: accessToken });
  const duplicate = (existing.items || []).find((p) => p.name.trim().toLowerCase() === defaultName.toLowerCase());
  if (duplicate) throw new Error(`A product with this name already exists (id ${duplicate.id}). Nothing was created. Put its id in ${idsFile} to update it.`);

  const request = { prices: priceRequests(currencyList, baseCurrency, null), ...productFields(null) };
  const [created] = await call("POST", "/api/products", { token: accessToken, json: [request] });
  console.log(`Created product ${created.id} (prices: ${pricesSummary() || `0 ${baseCurrency.code}`}, languages: ${Object.keys(created.name).join(", ")})`);
  saveDatabaseId(productDir, created.id);
  await replacePlanSteps(accessToken, created.id);
  await saveSchedule(accessToken, created.id);
  await uploadMissingImages(call, accessToken, productDir, created.id);
})().catch((e) => {
  console.error(`FAILED: ${e.message}`);
  process.exit(1);
});

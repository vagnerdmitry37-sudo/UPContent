const fs = require("fs");
const os = require("os");
const path = require("path");

const IMAGE_TYPES = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };
const imageType = (fileName) => IMAGE_TYPES[path.extname(fileName).toLowerCase()];

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : fallback;
};
const API = opt("api", "https://localhost:7215").replace(/\/$/, "");
const DRY_RUN = args.includes("--dry-run");
const UPLOAD_IMAGES = args.includes("--images");
const CREDENTIALS = path.join(os.homedir(), ".up-admin.json");
const LANGUAGES = ["en", "cs", "ru"];

const vehicleDir = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--api");
if (!vehicleDir) {
  console.error("Usage: node tools/publish-vehicle.cjs <vehicleDir> [--images] [--api https://localhost:7215] [--dry-run]");
  process.exit(1);
}
if (/^https:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(API)) process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

const dataFile = path.join(vehicleDir, "vehicle.json");
const data = JSON.parse(fs.readFileSync(dataFile, "utf8"));
const imagesDir = path.join(vehicleDir, "images");
const images = fs.existsSync(imagesDir)
  ? fs.readdirSync(imagesDir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort()
  : [];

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
if (images.length > 10) problems.push("more than 10 images (API limit per upload)");
for (const f of images) if (fs.statSync(path.join(imagesDir, f)).size > 10 * 1024 * 1024) problems.push(`${f} is larger than 10 MB`);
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
const sendsImages = images.length > 0 && (!data.id || UPLOAD_IMAGES);
console.log(data.id ? `Update vehicle ${data.id}` : "Create vehicle");
console.log(`  name: ${data.name.en}`);
console.log(`  capacity: ${data.passengerCapacity} passengers, ${data.largeSuitcases} large and ${data.smallSuitcases} small suitcases`);
console.log(`  images to upload: ${sendsImages ? images.join(", ") : "none"}`);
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

const uploadImages = async (token, vehicleId) => {
  const form = new FormData();
  form.append("entityType", "Vehicle");
  form.append("entityId", vehicleId);
  for (const f of images) form.append("files", new Blob([fs.readFileSync(path.join(imagesDir, f))], { type: imageType(f) }), f);
  const uploaded = await call("POST", "/api/images", { token, form });
  console.log(`Uploaded ${uploaded.length} images.`);
};

const saveId = (id) => {
  fs.writeFileSync(dataFile, `${JSON.stringify({ id, ...data }, null, 2)}\n`);
  console.log(`Saved the id in ${dataFile}`);
};

(async () => {
  if (!fs.existsSync(CREDENTIALS)) throw new Error(`Credentials file not found: ${CREDENTIALS}`);
  const { email, password } = JSON.parse(fs.readFileSync(CREDENTIALS, "utf8"));
  const { accessToken } = await call("POST", "/api/auth/login", { json: { email, password } });

  if (data.id) {
    const [updated] = await call("PUT", "/api/vehicles", { token: accessToken, json: [{ id: data.id, ...body }] });
    console.log(`Updated vehicle ${updated.id} (languages: ${Object.keys(updated.name).join(", ")}).`);
    if (sendsImages) await uploadImages(accessToken, data.id);
    return;
  }

  const existing = await call("GET", `/api/vehicles?first=0&rows=100&globalFilter=${encodeURIComponent(data.name.en)}`, { token: accessToken });
  const duplicate = existing.items.find((vehicle) => vehicle.name === data.name.en);
  if (duplicate) throw new Error(`A vehicle named "${data.name.en}" already exists (${duplicate.id}). Put its id in ${dataFile} to update it.`);

  const [created] = await call("POST", "/api/vehicles", { token: accessToken, json: [body] });
  console.log(`Created vehicle ${created.id}.`);
  saveId(created.id);
  if (sendsImages) await uploadImages(accessToken, created.id);
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});

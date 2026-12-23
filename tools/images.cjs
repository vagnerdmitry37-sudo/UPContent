const fs = require("fs");
const path = require("path");
const { idKey } = require("./environment.cjs");

const IMAGE_TYPES = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };
const ENTITY_TYPES = { products: "Product", places: "Place", vehicles: "Vehicle", "meeting-points": "MeetingPoint", hotels: "Hotel" };
const MAX_IMAGES = 10;
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

const extensionOf = (fileName) => path.extname(fileName).toLowerCase();
const imagePath = (dir, fileName) => path.join(dir, "images", fileName);
const entityTypeOf = (dir) => ENTITY_TYPES[idKey(dir).split("/")[0]];

const imagesIn = (dir) => {
  const imagesDir = path.join(dir, "images");
  if (!fs.existsSync(imagesDir)) return [];
  return fs.readdirSync(imagesDir).filter((fileName) => Object.hasOwn(IMAGE_TYPES, extensionOf(fileName))).sort();
};

const imageProblems = (dir) => {
  const images = imagesIn(dir);
  return [
    ...(images.length > MAX_IMAGES ? [`more than ${MAX_IMAGES} images (API limit per upload)`] : []),
    ...images
      .filter((fileName) => fs.statSync(imagePath(dir, fileName)).size > MAX_IMAGE_BYTES)
      .map((fileName) => `${fileName} is larger than 10 MB`),
  ];
};

const imagesSummary = (dir) => {
  const images = imagesIn(dir);
  return images.length ? `${images.join(", ")} (only those missing in the database are uploaded)` : "none";
};

const missingImages = async (call, dir, entityId) => {
  const images = entityTypeOf(dir) ? imagesIn(dir) : [];
  if (!images.length) return [];
  const saved = await call("GET", `/api/images?entityType=${entityTypeOf(dir)}&entityIds=${entityId}`);
  const savedNames = new Set(saved.map(({ fileName }) => fileName));
  return images.filter((fileName) => !savedNames.has(fileName));
};

const uploadMissingImages = async (call, token, dir, entityId) => {
  const missing = await missingImages(call, dir, entityId);
  if (!missing.length) {
    console.log("Images: none missing.");
    return;
  }
  const form = new FormData();
  form.append("entityType", entityTypeOf(dir));
  form.append("entityId", entityId);
  for (const fileName of missing) {
    form.append("files", new Blob([fs.readFileSync(imagePath(dir, fileName))], { type: IMAGE_TYPES[extensionOf(fileName)] }), fileName);
  }
  const uploaded = await call("POST", "/api/images", { token, form });
  console.log(`Uploaded ${uploaded.length} of ${imagesIn(dir).length} images: ${missing.join(", ")}`);
};

module.exports = { imageProblems, imagesSummary, missingImages, uploadMissingImages };

// Crop product photos to 4:3 so they fit the UPWeb ProductGallery frame (aspect-[4/3], object-cover)
// without being cut off by the browser. Crops the files IN PLACE: the images folder keeps only the
// final photos (high-quality JPEG, full crop resolution; further web optimization happens in the app).
//
// Usage: node crop-4x3.cjs <imagesDir> <crops.json> <path-to-UPWeb>
// crops.json: { "<file>.jpg": { "left": 0, "top": 0, "width": 1600, "height": 1200 } }
// Each box must be 4:3 and inside the source image. Uses sharp from UPWeb's node_modules.
const path = require("path");
const fs = require("fs");
const { createRequire } = require("module");

const [imagesDir, cropsFile, upweb] = process.argv.slice(2);
if (!imagesDir || !cropsFile || !upweb) {
  console.error("Usage: node crop-4x3.cjs <imagesDir> <crops.json> <path-to-UPWeb>");
  process.exit(1);
}
const sharp = createRequire(path.join(upweb, "package.json"))("sharp");
sharp.cache(false); // don't keep source files open, or Windows refuses to overwrite them
const crops = JSON.parse(fs.readFileSync(cropsFile, "utf8"));

(async () => {
  let totalBytes = 0;
  for (const [file, box] of Object.entries(crops)) {
    const ratio = box.width / box.height;
    if (Math.abs(ratio - 4 / 3) > 0.01) throw new Error(`${file}: crop ratio ${ratio.toFixed(3)} is not 4:3`);
    const target = path.join(imagesDir, file);
    const buffer = await sharp(fs.readFileSync(target))
      .extract(box)
      .jpeg({ quality: 88, mozjpeg: true, progressive: true })
      .toBuffer();
    fs.writeFileSync(target, buffer);
    totalBytes += buffer.length;
    console.log(`${file}  ${box.width}x${box.height}  ${Math.round(buffer.length / 1024)} KB`);
  }
  console.log(`TOTAL ${(totalBytes / 1024 / 1024).toFixed(2)} MB`);
})();

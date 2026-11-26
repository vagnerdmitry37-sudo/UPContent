// Crop product photos to 4:3 so they fit the UPWeb ProductGallery frame (aspect-[4/3], object-cover)
// without being cut off by the browser. Crops the files IN PLACE: the images folder keeps only the
// final photos (high-quality JPEG, full crop resolution; further web optimization happens in the app).
//
// Usage: node crop-4x3.cjs <imagesDir> <crops.json> <path-to-UPWeb> [--width 2400]
// crops.json: { "<file>.jpg": { "left": 0, "top": 0, "width": 1600, "height": 1200 } }
// Each box must be 4:3 and inside the source image. Uses sharp from UPWeb's node_modules.
// --width: optionally scale the cropped photo down to this width (height = width * 3/4), e.g. for very large originals.
const path = require("path");
const fs = require("fs");
const { createRequire } = require("module");

const [imagesDir, cropsFile, upweb] = process.argv.slice(2);
if (!imagesDir || !cropsFile || !upweb) {
  console.error("Usage: node crop-4x3.cjs <imagesDir> <crops.json> <path-to-UPWeb> [--width 2400]");
  process.exit(1);
}
const widthIndex = process.argv.indexOf("--width");
const outWidth = widthIndex === -1 ? null : Number(process.argv[widthIndex + 1]);
if (widthIndex !== -1 && !(outWidth > 0)) {
  console.error("--width needs a positive number, e.g. --width 2400");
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
    let pipeline = sharp(fs.readFileSync(target)).extract(box);
    const size = outWidth ? { w: outWidth, h: Math.round((outWidth * 3) / 4) } : { w: box.width, h: box.height };
    if (outWidth) pipeline = pipeline.resize(size.w, size.h, { kernel: "lanczos3" });
    const buffer = await pipeline.jpeg({ quality: 88, mozjpeg: true, progressive: true }).toBuffer();
    fs.writeFileSync(target, buffer);
    totalBytes += buffer.length;
    console.log(`${file}  ${size.w}x${size.h}  ${Math.round(buffer.length / 1024)} KB`);
  }
  console.log(`TOTAL ${(totalBytes / 1024 / 1024).toFixed(2)} MB`);
})();

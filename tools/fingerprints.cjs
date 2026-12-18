const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { CONTENT_DIR, environment, idKey } = require("./environment.cjs");

const fingerprintsFile = path.join(CONTENT_DIR, "published", `${environment}.json`);

const readFingerprints = () => (fs.existsSync(fingerprintsFile) ? JSON.parse(fs.readFileSync(fingerprintsFile, "utf8")) : {});

const fingerprintOf = (dataFile) => {
  const text = fs.readFileSync(dataFile, "utf8").replace(/\r\n/g, "\n");
  return crypto.createHash("sha256").update(text).digest("hex");
};

const publishedFingerprintOf = (dir) => readFingerprints()[idKey(dir)] ?? null;

const saveFingerprint = (dir, fingerprint) => {
  const fingerprints = Object.entries({ ...readFingerprints(), [idKey(dir)]: fingerprint }).sort(([a], [b]) => (a < b ? -1 : 1));
  fs.mkdirSync(path.dirname(fingerprintsFile), { recursive: true });
  fs.writeFileSync(fingerprintsFile, `${JSON.stringify(Object.fromEntries(fingerprints), null, 2)}\n`);
};

module.exports = { fingerprintOf, publishedFingerprintOf, saveFingerprint };

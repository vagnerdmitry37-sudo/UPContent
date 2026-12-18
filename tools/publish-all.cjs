const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { CONTENT_DIR, environment, databaseIdOf } = require("./environment.cjs");
const { fingerprintOf, publishedFingerprintOf, saveFingerprint } = require("./fingerprints.cjs");

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");
const SEND_ALL = args.includes("--all");
const selectedPaths = args.filter((arg, index) => !arg.startsWith("--") && args[index - 1] !== "--env");

const folderOf = (selectedPath) => {
  const found = [process.cwd(), CONTENT_DIR]
    .map((base) => path.resolve(base, selectedPath))
    .find((candidate) => fs.existsSync(candidate));
  if (!found) return null;
  return fs.statSync(found).isDirectory() ? found : path.dirname(found);
};
const isInside = (dir, folder) => {
  const relative = path.relative(folder, dir);
  return !path.isAbsolute(relative) && relative.split(path.sep)[0] !== "..";
};

const jobsIn = (parent, dataFile, tool) => {
  const parentDir = path.join(CONTENT_DIR, parent);
  if (!fs.existsSync(parentDir)) return [];
  return fs.readdirSync(parentDir)
    .sort()
    .map((name) => path.join(parentDir, name))
    .filter((dir) => fs.existsSync(path.join(dir, dataFile)))
    .map((dir) => ({ tool, dir, dataFile: path.join(dir, dataFile), hasDatabaseId: true }));
};
const listJob = (folder, tool) => {
  const dir = path.join(CONTENT_DIR, folder);
  return { tool, dir, dataFile: path.join(dir, `${folder}.json`), hasDatabaseId: false };
};

const productJobs = fs.readdirSync(path.join(CONTENT_DIR, "products"))
  .sort()
  .flatMap((type) => jobsIn(path.join("products", type), "product.json", "publish-product.cjs"));

const allJobs = [
  listJob("currencies", "publish-currencies.cjs"),
  listJob("cancellation-terms", "publish-cancellation-terms.cjs"),
  ...jobsIn("places", "place.json", "publish-place.cjs"),
  ...jobsIn("vehicles", "vehicle.json", "publish-vehicle.cjs"),
  ...jobsIn("meeting-points", "meeting-point.json", "publish-meeting-point.cjs"),
  ...jobsIn("attributes", "attribute.json", "publish-attribute.cjs"),
  ...productJobs,
];

const selections = selectedPaths.map((selectedPath) => ({ selectedPath, folder: folderOf(selectedPath) }));
const isSelected = ({ dir }, { folder }) => folder !== null && isInside(dir, folder);
const unmatched = selections.filter((selection) => !allJobs.some((job) => isSelected(job, selection)));
if (unmatched.length) {
  console.error(`No content found, nothing was sent:\n- ${unmatched.map(({ selectedPath }) => selectedPath).join("\n- ")}`);
  process.exit(1);
}
const isPublished = ({ dir, dataFile, hasDatabaseId }) =>
  publishedFingerprintOf(dir) === fingerprintOf(dataFile) && (!hasDatabaseId || databaseIdOf(dir) !== null);
const jobsToSend = () => {
  if (selections.length) return allJobs.filter((job) => selections.some((selection) => isSelected(job, selection)));
  return SEND_ALL ? allJobs : allJobs.filter((job) => !isPublished(job));
};
const jobs = jobsToSend();

if (!jobs.length) {
  console.log(`Nothing changed since the last publish (${environment}). Use --all to send everything.`);
  process.exit(0);
}
if (!selections.length && !SEND_ALL) console.log(`${jobs.length} of ${allJobs.length} folders are new or changed (${environment}).`);

const failedFolders = [];
for (const [index, { tool, dir, dataFile }] of jobs.entries()) {
  const folder = path.relative(CONTENT_DIR, dir);
  console.log(`\n[${index + 1}/${jobs.length}] ${folder} -> ${environment}`);
  const toolArgs = [path.join(__dirname, tool), dir, "--env", environment, ...(DRY_RUN ? ["--dry-run"] : [])];
  const fingerprint = fingerprintOf(dataFile);
  const { status } = spawnSync(process.execPath, toolArgs, { stdio: "inherit" });
  if (status !== 0) failedFolders.push(folder);
  else if (!DRY_RUN) saveFingerprint(dir, fingerprint);
}

console.log(`\n${DRY_RUN ? "Dry run: checked" : "Published"} ${jobs.length - failedFolders.length} of ${jobs.length} folders (${environment}).`);
if (failedFolders.length) {
  console.error(`Failed, see the messages above:\n- ${failedFolders.join("\n- ")}`);
  process.exit(1);
}

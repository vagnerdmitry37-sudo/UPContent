const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { CONTENT_DIR, environment, readConnection, databaseIdOf } = require("./environment.cjs");
const { fingerprintOf, publishedFingerprintOf, saveFingerprint } = require("./fingerprints.cjs");
const { missingImages } = require("./images.cjs");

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

const languagesJob = listJob("languages", "publish-languages.cjs");
const allJobs = [
  languagesJob,
  listJob("currencies", "publish-currencies.cjs"),
  listJob("company", "publish-company.cjs"),
  listJob("cancellation-terms", "publish-cancellation-terms.cjs"),
  ...jobsIn("places", "place.json", "publish-place.cjs"),
  ...jobsIn("vehicles", "vehicle.json", "publish-vehicle.cjs"),
  ...jobsIn("meeting-points", "meeting-point.json", "publish-meeting-point.cjs"),
  ...jobsIn("attributes", "attribute.json", "publish-attribute.cjs"),
  ...jobsIn("hotels", "hotel.json", "publish-hotel.cjs"),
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
const publicGet = async (method, url) => {
  const response = await fetch(`${readConnection().api}${url}`, { method });
  if (!response.ok) throw new Error(`${method} ${url} -> ${response.status}`);
  return response.json();
};
const photoJobsFor = async (jobs) => {
  const photoJobs = [];
  for (const job of jobs.filter(({ hasDatabaseId }) => hasDatabaseId)) {
    const missing = await missingImages(publicGet, job.dir, databaseIdOf(job.dir));
    if (missing.length) photoJobs.push({ ...job, tool: "publish-images.cjs" });
  }
  return photoJobs;
};
const jobsToSend = async () => {
  if (selections.length) return allJobs.filter((job) => selections.some((selection) => isSelected(job, selection)));
  if (SEND_ALL) return allJobs;
  const changedJobs = allJobs.filter((job) => !isPublished(job));
  const photoJobs = await photoJobsFor(allJobs.filter(isPublished));
  if (changedJobs.length) console.log(`${changedJobs.length} of ${allJobs.length} folders are new or changed (${environment}).`);
  if (photoJobs.length) console.log(`${photoJobs.length} unchanged folders have photos missing in ${environment}, only those photos are sent.`);
  return [...changedJobs, ...photoJobs];
};

const failureReason = (errorOutput) =>
  errorOutput
    .split(/\r?\n/)
    .filter((line) => line.trim() !== "" && !line.startsWith("(node:") && !line.startsWith("(Use `node"))
    .join("\n")
    .replace(/^FAILED: /, "") || "no error message";

const publish = ({ tool, dir, dataFile }) => {
  const toolArgs = [path.join(__dirname, tool), dir, "--env", environment, ...(DRY_RUN ? ["--dry-run"] : [])];
  const fingerprint = fingerprintOf(dataFile);
  const { status, stderr } = spawnSync(process.execPath, toolArgs, { stdio: ["inherit", "inherit", "pipe"], encoding: "utf8" });
  process.stderr.write(stderr);
  if (status !== 0) return { isPublished: false, reason: failureReason(stderr) };
  if (!DRY_RUN) saveFingerprint(dir, fingerprint);
  return { isPublished: true };
};

(async () => {
  const jobs = await jobsToSend();
  if (!jobs.length) {
    console.log(`Nothing changed and no photos are missing (${environment}). Use --all to send everything.`);
    return;
  }

  const failures = [];
  for (const [index, job] of jobs.entries()) {
    const folder = path.relative(CONTENT_DIR, job.dir);
    console.log(`\n[${index + 1}/${jobs.length}] ${folder} -> ${environment}`);
    const { isPublished: isSent, reason } = publish(job);
    if (isSent) continue;
    if (job === languagesJob) {
      console.error(`\nStopped: all texts need these languages in ${environment}, so nothing else was sent.`);
      process.exitCode = 1;
      return;
    }
    failures.push(`${folder}: ${reason}`);
  }

  console.log(`\n${DRY_RUN ? "Dry run: checked" : "Published"} ${jobs.length - failures.length} of ${jobs.length} folders (${environment}).`);
  if (failures.length) {
    console.error(`Failed:\n- ${failures.join("\n- ")}`);
    process.exitCode = 1;
  }
})().catch((error) => {
  console.error(`Nothing was sent, the photos in ${environment} could not be checked: ${error.message}`);
  process.exitCode = 1;
});

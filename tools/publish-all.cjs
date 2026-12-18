const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { CONTENT_DIR, environment } = require("./environment.cjs");

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");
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

const foldersWith = (parent, dataFile) => {
  const parentDir = path.join(CONTENT_DIR, parent);
  if (!fs.existsSync(parentDir)) return [];
  return fs.readdirSync(parentDir)
    .sort()
    .map((name) => path.join(parentDir, name))
    .filter((dir) => fs.existsSync(path.join(dir, dataFile)));
};

const productFolders = fs.readdirSync(path.join(CONTENT_DIR, "products"))
  .sort()
  .flatMap((type) => foldersWith(path.join("products", type), "product.json"));

const allJobs = [
  { tool: "publish-currencies.cjs", dir: path.join(CONTENT_DIR, "currencies") },
  { tool: "publish-cancellation-terms.cjs", dir: path.join(CONTENT_DIR, "cancellation-terms") },
  ...foldersWith("places", "place.json").map((dir) => ({ tool: "publish-place.cjs", dir })),
  ...foldersWith("vehicles", "vehicle.json").map((dir) => ({ tool: "publish-vehicle.cjs", dir })),
  ...foldersWith("meeting-points", "meeting-point.json").map((dir) => ({ tool: "publish-meeting-point.cjs", dir })),
  ...foldersWith("attributes", "attribute.json").map((dir) => ({ tool: "publish-attribute.cjs", dir })),
  ...productFolders.map((dir) => ({ tool: "publish-product.cjs", dir })),
];

const selections = selectedPaths.map((selectedPath) => ({ selectedPath, folder: folderOf(selectedPath) }));
const isSelected = ({ dir }, { folder }) => folder !== null && isInside(dir, folder);
const unmatched = selections.filter((selection) => !allJobs.some((job) => isSelected(job, selection)));
if (unmatched.length) {
  console.error(`No content found, nothing was sent:\n- ${unmatched.map(({ selectedPath }) => selectedPath).join("\n- ")}`);
  process.exit(1);
}
const jobs = selections.length ? allJobs.filter((job) => selections.some((selection) => isSelected(job, selection))) : allJobs;

const failedFolders = [];
for (const [index, { tool, dir }] of jobs.entries()) {
  const folder = path.relative(CONTENT_DIR, dir);
  console.log(`\n[${index + 1}/${jobs.length}] ${folder} -> ${environment}`);
  const toolArgs = [path.join(__dirname, tool), dir, "--env", environment, ...(DRY_RUN ? ["--dry-run"] : [])];
  const { status } = spawnSync(process.execPath, toolArgs, { stdio: "inherit" });
  if (status !== 0) failedFolders.push(folder);
}

console.log(`\n${DRY_RUN ? "Dry run: checked" : "Published"} ${jobs.length - failedFolders.length} of ${jobs.length} folders (${environment}).`);
if (failedFolders.length) {
  console.error(`Failed, see the messages above:\n- ${failedFolders.join("\n- ")}`);
  process.exit(1);
}

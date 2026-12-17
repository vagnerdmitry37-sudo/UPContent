const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { CONTENT_DIR, environment } = require("./environment.cjs");

const DRY_RUN = process.argv.includes("--dry-run");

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
  .flatMap((type) => foldersWith(path.join("products", type), "description.md"));

const jobs = [
  ...foldersWith("places", "place.json").map((dir) => ({ tool: "publish-place.cjs", dir })),
  ...foldersWith("vehicles", "vehicle.json").map((dir) => ({ tool: "publish-vehicle.cjs", dir })),
  ...foldersWith("meeting-points", "meeting-point.json").map((dir) => ({ tool: "publish-meeting-point.cjs", dir })),
  ...foldersWith("attributes", "attribute.json").map((dir) => ({ tool: "publish-attribute.cjs", dir })),
  ...productFolders.map((dir) => ({ tool: "publish-product.cjs", dir })),
];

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

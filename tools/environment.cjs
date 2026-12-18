const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const CONTENT_DIR = path.join(__dirname, "..");
const LOCAL_API = "https://localhost:7215";
const CREDENTIAL_FILES = {
  local: ".up-admin.json",
  stage: ".up-admin.stage.json",
  production: ".up-admin.production.json",
};

const args = process.argv.slice(2);
const envIndex = args.indexOf("--env");
const environment = envIndex === -1 ? "local" : args[envIndex + 1];

if (args.includes("--api")) {
  console.error("--api is replaced by --env <local|stage|production>.");
  process.exit(1);
}
if (!Object.hasOwn(CREDENTIAL_FILES, environment ?? "")) {
  console.error(`Unknown environment "${environment}". Use --env local, stage or production.`);
  process.exit(1);
}

const credentialsFile = path.join(os.homedir(), CREDENTIAL_FILES[environment]);
const idsFile = path.join(CONTENT_DIR, "database-ids", `${environment}.json`);

const readConnection = () => {
  if (!fs.existsSync(credentialsFile)) throw new Error(`Credentials file not found: ${credentialsFile}`);
  const { api, email, password } = JSON.parse(fs.readFileSync(credentialsFile, "utf8"));
  const address = environment === "local" ? LOCAL_API : api?.replace(/\/$/, "");
  if (!address?.startsWith("https://")) throw new Error(`"api" in ${credentialsFile} must be the https address of the ${environment} API.`);
  if (!email || !password) throw new Error(`"email" and "password" are required in ${credentialsFile}.`);
  if (environment === "local") process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
  return { api: address, email, password };
};

const readIds = () => (fs.existsSync(idsFile) ? JSON.parse(fs.readFileSync(idsFile, "utf8")) : {});
const idKey = (dir) => path.relative(CONTENT_DIR, path.resolve(dir)).split(path.sep).join("/");
const databaseIdOf = (dir) => readIds()[idKey(dir)] ?? null;
const saveDatabaseId = (dir, id) => {
  const ids = Object.entries({ ...readIds(), [idKey(dir)]: id }).sort(([a], [b]) => (a < b ? -1 : 1));
  fs.mkdirSync(path.dirname(idsFile), { recursive: true });
  fs.writeFileSync(idsFile, `${JSON.stringify(Object.fromEntries(ids), null, 2)}\n`);
  console.log(`Saved the database ID in ${idsFile}`);
};

const forgetDatabaseId = (dir) => {
  const ids = Object.entries(readIds()).filter(([key]) => key !== idKey(dir));
  fs.writeFileSync(idsFile, `${JSON.stringify(Object.fromEntries(ids), null, 2)}\n`);
};
const notFoundAsNone = (error) => (error.status === 404 ? [] : Promise.reject(error));
const publishAgainWithoutId = (dir) => {
  forgetDatabaseId(dir);
  console.log(`${idKey(dir)} is no longer in the ${environment} database: removed its ID from ${idsFile} and publishing it as new.`);
  const { status } = spawnSync(process.execPath, process.argv.slice(1), { stdio: "inherit" });
  process.exit(status ?? 1);
};

module.exports = { CONTENT_DIR, environment, idsFile, idKey, readConnection, databaseIdOf, saveDatabaseId, publishAgainWithoutId, notFoundAsNone };

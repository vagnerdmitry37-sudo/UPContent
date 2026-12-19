const { readConnection, databaseIdOf } = require("./environment.cjs");
const { imageProblems, missingImages, uploadMissingImages } = require("./images.cjs");

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");
const contentDir = args.find((arg, index) => !arg.startsWith("--") && args[index - 1] !== "--env");
if (!contentDir) {
  console.error("Usage: node tools/publish-images.cjs <contentDir> [--env local|stage|production] [--dry-run]");
  process.exit(1);
}

const databaseId = databaseIdOf(contentDir);
const problems = [...(databaseId ? [] : ["it has no database ID yet, publish the content itself first"]), ...imageProblems(contentDir)];
if (problems.length) {
  console.error(`Not sent:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}

(async () => {
  const { api, email, password } = readConnection();
  const call = async (method, url, { token, json, form } = {}) => {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (json) headers["Content-Type"] = "application/json";
    const res = await fetch(`${api}${url}`, { method, headers, body: json ? JSON.stringify(json) : form });
    const text = await res.text();
    if (!res.ok) throw new Error(`${method} ${url} -> ${res.status} ${text.slice(0, 500)}`);
    return text ? JSON.parse(text) : null;
  };

  if (DRY_RUN) {
    const missing = await missingImages(call, contentDir, databaseId);
    console.log(`Images to upload: ${missing.join(", ") || "none"}\nDry run: nothing sent.`);
    return;
  }
  const { accessToken } = await call("POST", "/api/auth/login", { json: { email, password } });
  await uploadMissingImages(call, accessToken, contentDir, databaseId);
})().catch((error) => {
  console.error(`FAILED: ${error.message}`);
  process.exit(1);
});

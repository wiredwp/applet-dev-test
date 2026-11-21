// Checks the files RightPlace reads when this Applet is added from its Git URL:
// applet.json at the root, release/index.json, and every package it lists.
// Plain Node, no dependencies. Exit code 1 on the first problem.
import { createHash } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
import path from "node:path";

const fail = (message) => {
  console.error(`check-release: ${message}`);
  process.exit(1);
};
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;
const APPLET_ID = /^@([a-z][a-z0-9-]*)\/([a-z0-9][a-z0-9-]*)$/;
const readJson = (file) => {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    return fail(`${file} is not valid JSON: ${error.message}`);
  }
};

const applet = readJson("applet.json");
const id = APPLET_ID.exec(String(applet.id ?? ""));
if (!id || id[1] === "dev") fail(`applet.json 'id' must look like @author/slug`);
if (typeof applet.name !== "string" || applet.name.trim() === "") fail("applet.json has no 'name'");
if (!SEMVER.test(String(applet.version ?? ""))) fail("applet.json 'version' is not a full semantic version");
const packageId = `${id[1]}.${id[2]}`;

const index = readJson(path.join("release", "index.json"));
if (index.schema !== 1) fail(`release/index.json 'schema' must be 1`);
if (index.appletId !== applet.id) fail(`release/index.json is for ${index.appletId}, applet.json is ${applet.id}`);
if (index.packageId !== packageId) fail(`release/index.json 'packageId' must be ${packageId}`);
const versions = index.versions ?? {};
if (!(index.current in versions)) fail(`release/index.json 'current' ${index.current} is not in 'versions'`);
for (const [version, entry] of Object.entries(versions)) {
  if (!SEMVER.test(version)) fail(`version '${version}' is not a full semantic version`);
  const file = String(entry.file ?? "");
  if (file.startsWith("/") || file.includes("\\") || file.split("/").some((s) => s === "" || s === "." || s === "..")) {
    fail(`version ${version}: file '${file}' must be a plain path inside release/`);
  }
  if (!file.endsWith(".rpbundle.zip")) fail(`version ${version}: file must end in .rpbundle.zip`);
  if (!/^[0-9a-f]{64}$/.test(String(entry.sha256 ?? ""))) fail(`version ${version}: 'sha256' must be 64 lowercase hex characters`);
  if (!Number.isSafeInteger(entry.size) || entry.size <= 0) fail(`version ${version}: 'size' must be a positive integer`);
  if (!SEMVER.test(String(entry.minHostVersion ?? ""))) fail(`version ${version}: 'minHostVersion' is not a full semantic version`);
  if (typeof entry.signed !== "boolean") fail(`version ${version}: 'signed' must be true or false`);
  const abs = path.join("release", ...file.split("/"));
  let size;
  try {
    size = statSync(abs).size;
  } catch {
    fail(`version ${version}: ${abs} does not exist`);
  }
  if (size !== entry.size) fail(`version ${version}: ${abs} is ${size} bytes, index says ${entry.size}`);
  const sha = createHash("sha256").update(readFileSync(abs)).digest("hex");
  if (sha !== entry.sha256) fail(`version ${version}: ${abs} has SHA-256 ${sha}, index says ${entry.sha256}`);
  console.log(`ok ${version} ${file} ${size} bytes${entry.signed ? ", signed" : ", not signed"}`);
}
console.log(`ok ${applet.id}, current ${index.current}`);

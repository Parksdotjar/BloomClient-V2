import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, delimiter, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readCatalog } from "./emotes.mjs";
import { check as checkWings } from "./delight-wings.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const wrapper = resolve(root, "bloom-cosmetics-mod", process.platform === "win32" ? "gradlew.bat" : "gradlew");
const project = resolve(root, "bloom-cosmetics-mod");
if (!existsSync(resolve(project, "gradle", "verification-metadata.xml"))) {
  throw new Error("The reviewed Gradle dependency checksums are required to build Delight Cosmetics.");
}
const emotes = readCatalog();
console.log("Validated", checkWings(), "wing revisions.");
console.log(`Preparing Delight Cosmetics for 1.21.11, 26.1, 26.2, 26.3 and 26.4. Emotes: ${emotes.length}${emotes.length ? ` (${emotes.map(({entry})=>entry.name).join(', ')})` : ' (empty library)'}.`);
// Validate the compiler before invoking the wrapper so a missing JDK has one
// actionable error, rather than a cascade of Windows batch errors.
const configuredHome = process.env.JAVA_HOME?.replace(/^"|"$/g, "");
const compiler = configuredHome
  ? resolve(configuredHome, "bin", process.platform === "win32" ? "javac.exe" : "javac")
  : "javac";
const javaVersion = spawnSync(compiler, ["-version"], { encoding: "utf8" });
const major = Number(`${javaVersion.stdout ?? ""} ${javaVersion.stderr ?? ""}`.match(/javac (\d+)/)?.[1]);
if (javaVersion.status !== 0 || major < 21 || !major) {
  console.error("Delight Cosmetics requires JDK 21 or newer. Install a JDK and set JAVA_HOME to its installation folder (not its bin folder), then reopen your terminal and retry npm run tauri:dev.");
  process.exit(1);
}
const buildEnv = { ...process.env };
if (configuredHome) {
  buildEnv.JAVA_HOME = configuredHome;
  buildEnv.PATH = `${resolve(configuredHome, "bin")}${delimiter}${process.env.PATH ?? ""}`;
}
const result = process.platform === "win32"
  ? spawnSync("powershell.exe", [
      "-NoProfile",
      "-NonInteractive",
      "-Command",
      `& '${wrapper.replaceAll("'", "''")}' -p '${project.replaceAll("'", "''")}' chiseledBuild --dependency-verification strict --no-daemon; exit $LASTEXITCODE`,
    ], {
      cwd: root,
      stdio: "inherit",
      env: buildEnv,
    })
  : spawnSync("sh", [wrapper, "-p", project, "chiseledBuild", "--dependency-verification", "strict", "--no-daemon"], {
      cwd: root,
      stdio: "inherit",
      env: buildEnv,
    });

if (result.status !== 0) process.exit(result.status ?? 1);

for (const minecraft of ["1.21.11", "26.1", "26.2", "26.3", "26.4"]) {
  const libraries = resolve(project, "versions", minecraft, "build", "libs");
  const version = readFileSync(resolve(project, "gradle.properties"), "utf8").match(/^mod_version=(.+)$/m)?.[1].trim();
  const source = resolve(libraries, `bloom-cosmetics-${minecraft}-${version}.jar`);
  const destination = resolve(root, "src-tauri", "resources", `bloom-cosmetics-${minecraft}.jar`);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(source, destination);
  writeFileSync(destination.replace(/\.jar$/, ".sha256"), createHash("sha256").update(readFileSync(source)).digest("hex"));
  console.log(`Delight Cosmetics ${minecraft} bundled at ${destination}`);
}
// Player Animation Library 1.3 must run as a top-level Fabric mod.
const animation = resolve(project, "versions/26.4/build/animation/player-animation-library.jar");
copyFileSync(animation, resolve(root, "src-tauri/resources/player-animation-library.jar"));
console.log(`Delight Cosmetics ready: all 5 versions bundled with ${emotes.length} emote${emotes.length===1?'':'s'}. Launch or restart Minecraft from the updated dev client to load them.`);

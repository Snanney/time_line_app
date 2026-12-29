// Decides whether a pull request needs the owner's approval because it changes existing tests or
// the settings that run them. Used by .github/workflows/test-guard.yml
import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import process from "node:process";
import { pathToFileURL } from "node:url";

const TEST_FILES = [/\.(test|spec)\.[cm]?[jt]sx?$/, /\.snap$/, /^tests\//];

// Any change here could weaken or switch off a check, including adding a file that overrides another
const CHECK_SETTINGS = [
  /^\.github\/(workflows|scripts|actions)\//,
  /(^|\/)(vite|vitest|playwright|eslint)\.(config|workspace)\.[^/]+$/,
  /(^|\/)tsconfig[^/]*\.json$/,
  /(^|\/)\.npmrc$/,
  /(^|\/)AGENTS\.md$/,
];

// Lines that stop tests from running, or make them pass by failing
const DISABLES_TESTS = /^\+.*\.(skip|only|todo|fixme|fails?|skipIf|runIf)\b/m;

const matches = (patterns, path) => patterns.some((pattern) => pattern.test(path));

/**
 * @param files Entries from GitHub's "list pull request files" API
 * @returns One reason for each file that needs approval
 */
export function findReasons(files) {
  const reasons = [];
  for (const { filename, previous_filename: previous, status, deletions, patch } of files) {
    const paths = previous ? [filename, previous] : [filename];

    if (paths.some((path) => matches(CHECK_SETTINGS, path))) {
      reasons.push({ file: filename, reason: "changes how checks run" });
    } else if (status === "renamed" && matches(TEST_FILES, previous)) {
      reasons.push({ file: previous, reason: "existing test file moved or renamed" });
    } else if (!matches(TEST_FILES, filename) || ["added", "copied", "renamed"].includes(status)) {
      continue;
    } else if (status === "removed") {
      reasons.push({ file: filename, reason: "existing test file deleted" });
    } else if (deletions > 0) {
      reasons.push({ file: filename, reason: "existing test lines changed or removed" });
    } else if (!patch) {
      reasons.push({
        file: filename,
        reason: "existing test file changed, but GitHub can't show how",
      });
    } else if (DISABLES_TESTS.test(patch)) {
      reasons.push({ file: filename, reason: "may stop existing tests from running" });
    }
  }
  return reasons;
}

/** Compares the commands in two versions of package.json, since `npm test` is defined there. */
export function scriptsChanged(before, after) {
  const commands = (text) => JSON.stringify(Object.entries(JSON.parse(text).scripts ?? {}).sort());
  return commands(before) !== commands(after);
}

function github(path, ...options) {
  return execFileSync("gh", ["api", path, ...options], {
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
  });
}

function main() {
  const { REPO, PR_NUMBER, GITHUB_OUTPUT, GITHUB_STEP_SUMMARY } = process.env;
  const pull = JSON.parse(github(`repos/${REPO}/pulls/${PR_NUMBER}`));
  const files = JSON.parse(
    github(`repos/${REPO}/pulls/${PR_NUMBER}/files?per_page=100`, "--paginate", "--slurp"),
  ).flat();

  const reasons = findReasons(files);
  if (files.length !== pull.changed_files) {
    reasons.push({ file: "(all files)", reason: "GitHub didn't list every changed file" });
  }
  if (files.some(({ filename, status }) => filename === "package.json" && status === "modified")) {
    const read = (sha) =>
      github(
        `repos/${REPO}/contents/package.json?ref=${sha}`,
        "-H",
        "Accept: application/vnd.github.raw+json",
      );
    if (scriptsChanged(read(pull.base.sha), read(pull.head.sha))) {
      reasons.push({ file: "package.json", reason: "changes the commands that run checks" });
    }
  }

  const summary =
    reasons.length === 0
      ? "No existing tests or check settings were changed."
      : [
          "### Approval needed",
          "Look at these files before approving:",
          "",
          ...reasons.map(({ file, reason }) => `- ${JSON.stringify(file)}: ${reason}`),
        ].join("\n");
  process.stdout.write(`${summary}\n`);
  appendFileSync(GITHUB_STEP_SUMMARY, `${summary}\n`);
  appendFileSync(GITHUB_OUTPUT, `needs-approval=${reasons.length > 0}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();

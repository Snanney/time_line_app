import assert from "node:assert/strict";
import { test } from "node:test";
import { findReasons, scriptsChanged } from "./test-guard.mjs";

const file = (filename, changes = {}) => ({
  filename,
  status: "modified",
  deletions: 0,
  patch: "@@ -1 +1,2 @@\n+added",
  ...changes,
});
const needsApproval = (...files) => findReasons(files).length > 0;

test("ordinary code changes pass", () => {
  assert.equal(needsApproval(file("src/core/eras.ts", { deletions: 4 })), false);
  assert.equal(needsApproval(file("src/core/eras.ts", { status: "removed" })), false);
  assert.equal(needsApproval(file("architecture/README.md", { deletions: 1 })), false);
  assert.equal(needsApproval(file("package.json", { deletions: 1 })), false);
});

test("new tests pass", () => {
  assert.equal(needsApproval(file("src/layout/rows.test.ts", { status: "added" })), false);
  assert.equal(needsApproval(file("tests/fixtures/v1.json", { status: "added" })), false);
  assert.equal(
    needsApproval(file("src/core/eras.test.ts", { patch: '+it("labels cycles", () => {' })),
    false,
  );
});

test("changing, deleting or moving existing tests needs approval", () => {
  assert.ok(needsApproval(file("src/core/eras.test.ts", { deletions: 1 })));
  assert.ok(needsApproval(file("src/app/App.test.tsx", { deletions: 1 })));
  assert.ok(needsApproval(file("tests/e2e/app.spec.ts", { status: "removed" })));
  assert.ok(needsApproval(file("tests/fixtures/v1.json", { deletions: 1 })));
  assert.ok(needsApproval(file("src/core/__snapshots__/eras.snap", { deletions: 1 })));
  assert.ok(
    needsApproval(
      file("src/core/eras.old.ts", {
        status: "renamed",
        previous_filename: "src/core/eras.test.ts",
      }),
    ),
  );
});

test("additions that stop existing tests from running need approval", () => {
  for (const call of [
    "it.only(",
    "describe.skip(",
    "test.fixme(",
    "it.skipIf(true)(",
    "it.fails(",
  ]) {
    assert.ok(needsApproval(file("src/core/eras.test.ts", { patch: `+  ${call}` })), call);
  }
});

test("an existing test change that GitHub can't show needs approval", () => {
  assert.ok(needsApproval(file("tests/fixtures/large.timelines", { patch: undefined })));
});

test("any change to how checks run needs approval, including new files", () => {
  for (const path of [
    ".github/workflows/ci.yml",
    ".github/scripts/test-guard.mjs",
    "vite.config.ts",
    "vite.config.js",
    "vitest.config.ts",
    "playwright.config.ts",
    "eslint.config.js",
    "tsconfig.core.json",
    ".npmrc",
    "AGENTS.md",
  ]) {
    assert.ok(needsApproval(file(path, { status: "added" })), path);
    assert.ok(needsApproval(file(path)), path);
  }
});

test("one protected file is enough, and each is listed", () => {
  const reasons = findReasons([
    file("src/core/eras.ts"),
    file("src/core/eras.test.ts", { deletions: 2 }),
    file("vite.config.ts"),
  ]);
  assert.deepEqual(
    reasons.map((reason) => reason.file),
    ["src/core/eras.test.ts", "vite.config.ts"],
  );
});

test("only the commands in package.json are protected", () => {
  const pkg = (changes) => JSON.stringify({ scripts: { test: "vitest run" }, ...changes });
  assert.equal(scriptsChanged(pkg({}), pkg({ dependencies: { zod: "1.0.0" } })), false);
  assert.equal(scriptsChanged(pkg({}), pkg({ scripts: { test: "echo ok" } })), true);
  assert.equal(scriptsChanged(pkg({}), pkg({ scripts: undefined })), true);
});

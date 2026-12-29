# Instructions for AI agents

Read [architecture/README.md](architecture/README.md) before making changes. It links to the design and the working rules.

## Existing tests need the owner's permission

- **Ask before you edit, move, delete, skip or weaken an existing test.** Explain which test and why, then wait for a clear yes in the chat. Permission covers only the tests that were discussed.
- The same applies to anything that decides how checks run: `.github/workflows/`, `.github/scripts/`, the Vite, Vitest, Playwright, ESLint and TypeScript config files, the scripts in `package.json`, and this file.
- Adding new tests is always fine.
- If a test fails, assume the code is wrong. If you think the test is wrong, stop and say so.
- Never approve the `Test changes approved` check, or work around it or the rules on `main`. Only the owner approves.

## Before you say work is finished

Run `npm run check`, then `npm run test:e2e`, and report the real results. Don't start work that depends on a pull request until its checks have passed and it is merged.

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("opens without errors", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });

  await page.goto("./");

  await expect(page.getByRole("heading", { level: 1, name: "time_line_app" })).toBeVisible();
  expect(problems).toEqual([]);
});

test("has no accessibility problems", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  const { violations } = await new AxeBuilder({ page }).analyze();

  expect(violations).toEqual([]);
});

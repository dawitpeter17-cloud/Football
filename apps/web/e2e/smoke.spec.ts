import { expect, test } from "@playwright/test";

test("login and create project", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Analyse New Video")).toBeVisible();
  await page.getByRole("button", { name: "Analyse New Video" }).click();
  await expect(page.getByText("ATTACKING")).toBeVisible();
});

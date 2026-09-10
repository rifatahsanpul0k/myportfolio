import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("phone homepage groups every chapter without changing desktop visibility", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const groups = page.locator(".home-chapter-toggle");
  await expect(groups).toHaveCount(3);
  for (const group of await groups.all())
    await expect(group).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(".home-chapter-content:visible")).toHaveCount(0);
  await page.screenshot({
    path: "test-results/home-phone-grouped.png",
    fullPage: true,
  });

  const work = page.getByRole("button", {
    name: "Work & projects",
    exact: true,
  });
  await work.focus();
  await page.keyboard.press("Enter");
  await expect(work).toHaveAttribute("aria-expanded", "true");
  for (const title of [
    "Eid Cricket Fest",
    "ShopyOnline",
    "Heart Disease Prediction & Analysis",
  ]) {
    await expect(
      page.getByRole("heading", { name: title, exact: true }),
    ).toBeVisible();
  }
  await page.keyboard.press("Space");
  await expect(work).toHaveAttribute("aria-expanded", "false");
  await expect(work).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Background & education", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  for (const title of [
    "Rangamati",
    "Mayeni, Chattogram",
    "Bandarban",
    "Mirinja Valley",
    "United International University",
  ]) {
    await expect(
      page.getByRole("heading", { name: title, exact: true }),
    ).toBeVisible();
  }
  await expect(page.getByText("3.06 / 4.00", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Life & interests", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Through my lens" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Kaavish. Atif Aslam." }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Chess", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Cricket", exact: true }),
  ).toBeVisible();
  for (const theme of ["light", "dark"]) {
    await page.evaluate((value) => {
      document.documentElement.dataset.theme = value;
    }, theme);
    const audit = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(audit.violations).toEqual([]);
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(page.locator(".home-chapter-toggle:visible")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Eid Cricket Fest", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".hero-journal")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(work).toHaveAttribute("aria-expanded", "false");
  await expect(
    page.getByRole("heading", { name: "Eid Cricket Fest", exact: true }),
  ).not.toBeVisible();
});

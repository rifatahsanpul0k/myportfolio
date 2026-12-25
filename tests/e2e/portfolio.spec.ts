import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("home, theme persistence, and navigation work without runtime errors", async ({
  page,
  isMobile,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Always curious",
  );
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page
    .getByRole("button", { name: "Toggle light and dark theme" })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  if (isMobile) {
    const menu = page.getByRole("button", { name: "Open navigation" });
    await menu.click();
    await page
      .getByRole("navigation", { name: "Mobile navigation" })
      .getByRole("link", { name: "Work", exact: true })
      .click();
    await expect(
      page.getByRole("button", { name: "Open navigation" }),
    ).toBeVisible();
  } else
    await page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: "Work", exact: true })
      .click();
  await expect(page).toHaveURL(/\/work$/);
  expect(errors).toEqual([]);
});
test("project filters and case studies preserve verified engineering content", async ({
  page,
}) => {
  await page.goto("/work");
  await expect(
    page.getByRole("button", { name: "Machine learning", exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Backend & real-time", exact: true })
    .click();
  await expect(page.getByRole("main").getByRole("status")).toHaveText(
    "2 projects",
  );
  await expect(
    page.getByRole("heading", { name: "KothaOps", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Live demo/ }),
  ).toHaveAttribute("href", "https://eid-cricket-fest.vercel.app/");
  await page.getByRole("link", { name: "Inside the project" }).first().click();
  await expect(
    page.getByText("Revision ordering resets", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Live demo" }),
  ).toHaveAttribute("href", "https://eid-cricket-fest.vercel.app/");
  const removed = await page.goto("/work/shopyonline");
  expect(removed?.status()).toBe(404);
});
test("journey switches between Life Journey and Education without certifications", async ({
  page,
}) => {
  await page.goto("/journey#mirinja");
  await expect(
    page.getByRole("button", { name: "Life Journey", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByRole("heading", { name: "Mirinja Valley", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("THE BANGLADESH NOTEBOOK")).toHaveCount(0);
  await expect(page.getByText("Undated", { exact: true })).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Learning & credentials" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Education", exact: true }).click();
  await expect(page.getByText("Expected", { exact: true })).toBeVisible();
  await expect(page.getByText("DeepLearning.AI")).toHaveCount(0);
  await expect(page.getByText("Udemy")).toHaveCount(0);
});
test("empty photography page returns 404 and resume downloads", async ({
  page,
}) => {
  const response = await page.goto("/photography");
  expect(response?.status()).toBe(404);
  await page.goto("/resume");
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download PDF" }).click();
  expect((await download).suggestedFilename()).toBe("Rifat-Pulock-Resume.pdf");
});
test("core routes have no horizontal overflow or serious accessibility violations", async ({
  page,
}) => {
  for (const route of [
    "/",
    "/about",
    "/work",
    "/work/kothaops",
    "/journey",
    "/resume",
  ]) {
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1,
      ),
      route,
    ).toBeTruthy();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(
      results.violations,
      `${route}: ${JSON.stringify(results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })))}`,
    ).toEqual([]);
  }
});
test("dark theme has accessible contrast and missing routes render a 404", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Toggle light and dark theme" })
    .click();
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
  const response = await page.goto("/this-page-does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "off the map",
  );
});

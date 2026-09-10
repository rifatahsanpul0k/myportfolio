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
  await page
    .getByRole("button", { name: "Machine learning", exact: true })
    .click();
  await expect(page.getByRole("main").getByRole("status")).toHaveText(
    "1 project",
  );
  await expect(
    page.getByRole("heading", { name: "Eid Cricket Fest", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("link", { name: "Inside the project" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Heart Disease Prediction & Analysis",
  );
  await expect(
    page.getByText("No clinical claims or unverified accuracy figures", {
      exact: false,
    }),
  ).toBeVisible();
  await page.goto("/work/eid-cricket-fest");
  await expect(
    page.getByText("Revision ordering resets", { exact: false }),
  ).toBeVisible();
});
test("journey filters separate unknown dates and place selection works", async ({
  page,
}) => {
  await page.goto("/journey#mirinja");
  await expect(
    page.getByRole("button", { name: "Mirinja Valley", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Places & travel" }).click();
  await expect(page.getByRole("main").getByRole("status")).toHaveText(
    "4 chapters",
  );
  await expect(
    page.getByText("Along the timeline", { exact: true }),
  ).toHaveCount(0);
  await expect(page.getByText("Undated", { exact: true })).toHaveCount(4);
  await page.getByRole("button", { name: "Education", exact: true }).click();
  await expect(page.getByText("Expected", { exact: true })).toBeVisible();
});
test("gallery has an honest filterable empty state and resume downloads", async ({
  page,
}) => {
  await page.goto("/photography");
  await page.getByRole("button", { name: "Landscape", exact: true }).click();
  await expect(page.getByRole("main").getByRole("status")).toHaveText(
    "0 photographs · Landscape",
  );
  await expect(
    page.getByText("This journal is waiting", { exact: false }),
  ).toBeVisible();
  await page.getByRole("button", { name: "View all frames" }).click();
  await expect(
    page.getByRole("button", { name: "All frames" }),
  ).toHaveAttribute("aria-pressed", "true");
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
    "/work/shopyonline",
    "/journey",
    "/photography",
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

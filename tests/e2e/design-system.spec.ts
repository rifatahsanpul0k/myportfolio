import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { build } from "esbuild";
import { readFile } from "node:fs/promises";

const routes = [
  "/",
  "/work",
  "/work/eid-cricket-fest",
  "/about",
  "/journey",
  "/resume",
];

test("text spacing and enlarged text reflow on every route in both themes", async ({
  page,
}, testInfo) => {
  test.setTimeout(120_000);
  await page.setViewportSize({
    width: testInfo.project.name === "mobile" ? 320 : 1280,
    height: 900,
  });
  for (const theme of ["light", "dark"]) {
    for (const route of routes) {
      await page.goto(route);
      await page.evaluate((value) => {
        document.documentElement.dataset.theme = value;
      }, theme);
      for (const toggle of await page
        .locator(".home-chapter-toggle:visible")
        .all()) {
        await toggle.click();
      }
      if (route === "/")
        await page.screenshot({
          path: `test-results/design-${testInfo.project.name}-${theme}.png`,
          fullPage: true,
        });
      await page.addStyleTag({
        content: `
        html { font-size: 200% !important; }
        * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
        p { margin-bottom: 2em !important; }
      `,
      });
      await page.locator("details").evaluateAll((items) =>
        items.forEach((item) => {
          (item as HTMLDetailsElement).open = true;
        }),
      );
      const overflow = await page.evaluate(() => {
        return Array.from(document.querySelectorAll<HTMLElement>("body *"))
          .filter((element) => {
            if (
              !element.getClientRects().length ||
              element.closest('[aria-hidden="true"], svg, nextjs-portal')
            )
              return false;
            const bounds = element.getBoundingClientRect();
            return bounds.right > window.innerWidth + 2 && bounds.width > 0;
          })
          .map((element) => `${element.tagName}.${element.className}`);
      });
      expect(overflow, `${route} / ${theme}`).toEqual([]);
      await page
        .getByRole("button", { name: "Toggle light and dark theme" })
        .focus();
      await expect(
        page.getByRole("button", { name: "Toggle light and dark theme" }),
      ).toBeInViewport();
    }
  }
});

test("disclosures and project card links work by keyboard", async ({
  page,
}) => {
  await page.goto("/work");
  const card = page.locator(".project-card").first();
  await expect(
    card.getByRole("link", { name: /Live demo/ }),
  ).toHaveAttribute("href", "https://eid-cricket-fest.vercel.app/");
  const caseLink = card.getByRole("link", { name: "Inside the project" });
  await caseLink.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/work\/eid-cricket-fest$/);
  const features = page.locator("summary", { hasText: "Explore all" });
  await features.focus();
  await page.keyboard.press("Space");
  await expect(
    page.getByText("Tournament management", { exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(
    page.getByText("Tournament management", { exact: true }),
  ).not.toBeVisible();
  await page.goto("/about");
  const skill = page.locator(".skill-group summary").first();
  await skill.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".skill-group").first()).toHaveAttribute(
    "open",
    "",
  );
});

test("shared fields and button states retain semantics and block duplicate actions", async ({
  page,
}) => {
  const bundle = await build({
    entryPoints: ["tests/fixtures/controls-harness.tsx"],
    bundle: true,
    write: false,
    format: "iife",
    platform: "browser",
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
  });
  await page.setContent(
    '<!doctype html><html lang="en"><head><title>Control verification</title></head><body><main id="controls-test"></main></body></html>',
  );
  await page.addStyleTag({
    content: await readFile("src/app/globals.css", "utf8"),
  });
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const email = page.getByLabel("Email address");
  await email.fill("invalid");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(email).toHaveAccessibleDescription(
    /Enter a valid email address/,
  );
  await email.fill("test@example.com");
  await expect(
    page.locator("label", { hasText: "Email address" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Save" }).click();
  const saving = page.getByRole("button", { name: "Saving…" });
  await expect(saving).toBeDisabled();
  await expect(saving).toHaveAttribute("aria-busy", "true");
  await saving.evaluate((element) => (element as HTMLButtonElement).click());
  await expect(page.getByRole("status")).toHaveText("1 action");
  await expect(page.getByLabel("Read-only note")).toHaveValue(
    "Available to read",
  );
  await expect(page.getByLabel("Unavailable field")).toBeDisabled();
  for (const theme of ["light", "dark"]) {
    await page.evaluate((value) => {
      document.documentElement.dataset.theme = value;
    }, theme);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(result.violations).toEqual([]);
  }
});

test("control targets and focus colors meet the design baseline on both themes", async ({
  page,
}) => {
  await page.goto("/work");
  for (const theme of ["light", "dark"]) {
    await page.evaluate((value) => {
      document.documentElement.dataset.theme = value;
    }, theme);
    const smallTargets = await page
      .locator("button:visible, a.button:visible")
      .evaluateAll((elements) =>
        elements
          .filter((element) => {
            const rect = element.getBoundingClientRect();
            return rect.width < 44 || rect.height < 44;
          })
          .map(
            (element) =>
              element.textContent || element.getAttribute("aria-label"),
          ),
      );
    expect(smallTargets).toEqual([]);
    const ratios = await page.evaluate(() => {
      const css = getComputedStyle(document.documentElement);
      const luminance = (token: string) => {
        const hex = css.getPropertyValue(token).trim().replace("#", "");
        const full =
          hex.length === 3
            ? [...hex].map((value) => value + value).join("")
            : hex;
        const channels = [0, 2, 4]
          .map((index) => parseInt(full.slice(index, index + 2), 16) / 255)
          .map((value) =>
            value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
          );
        return (
          channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
        );
      };
      const contrast = (a: string, b: string) => {
        const first = luminance(a),
          second = luminance(b);
        return (
          (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
        );
      };
      return ["--bg", "--soft", "--warm", "--accent-soft"].map((surface) => ({
        surface,
        focus: contrast("--focus", surface),
        border: contrast("--control-border", surface),
        text: contrast("--fg", surface),
        muted: contrast("--muted", surface),
      }));
    });
    for (const result of ratios) {
      expect(
        result.focus,
        `${theme} focus on ${result.surface}`,
      ).toBeGreaterThanOrEqual(3);
      expect(
        result.border,
        `${theme} boundary on ${result.surface}`,
      ).toBeGreaterThanOrEqual(3);
      expect(
        result.text,
        `${theme} text on ${result.surface}`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        result.muted,
        `${theme} metadata on ${result.surface}`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  }
});

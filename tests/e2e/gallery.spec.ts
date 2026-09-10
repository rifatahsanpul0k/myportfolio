import { test, expect } from "@playwright/test";
import { build } from "esbuild";
import { readFile } from "node:fs/promises";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";

test("populated gallery traps focus, changes frames, and restores focus on Escape", async ({
  page,
}) => {
  const bundle = await build({
    entryPoints: ["tests/fixtures/gallery-harness.tsx"],
    bundle: true,
    write: false,
    format: "iife",
    platform: "browser",
    jsx: "automatic",
    alias: {
      "next/image": path.resolve("tests/fixtures/image-stub.tsx"),
      "next-cloudinary": path.resolve(
        "tests/fixtures/next-cloudinary-stub.tsx",
      ),
    },
    define: {
      "process.env.NODE_ENV": '"production"',
      "process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME": '""',
    },
  });
  await page.setContent(
    '<!doctype html><html lang="en"><head><title>Isolated gallery test</title></head><body><div id="gallery-test"></div></body></html>',
  );
  await page.addStyleTag({
    content: await readFile("src/app/globals.css", "utf8"),
  });
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const trigger = page.getByRole("button", {
    name: "Open photograph: Test frame A",
  });
  await trigger.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Close photograph" }),
  ).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByRole("heading")).toHaveText("Test frame B");
  await page.getByRole("button", { name: "Next photograph" }).click();
  await expect(dialog.getByRole("heading")).toHaveText("Test frame A");
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press("Tab");
    expect(
      await dialog.evaluate((element) =>
        element.contains(document.activeElement),
      ),
    ).toBeTruthy();
  }
  const accessibility = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(accessibility.violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await page.getByRole("button", { name: "Landscape", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("1 photograph · Landscape");
});

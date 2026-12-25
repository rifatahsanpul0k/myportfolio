import { expect, test } from "@playwright/test";

test("photography admin is gated before a session exists", async ({ page }) => {
  const response = await page.goto("/admin/photography");
  expect(response?.ok()).toBeTruthy();
  await expect(
    page.getByRole("heading", { name: "Photography admin." }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Sign in with GitHub" }),
  ).toBeVisible();
  await expect(page.getByText("Published assets")).not.toBeVisible();
  await expect(page.locator("body")).not.toContainText("CLOUDINARY_API_SECRET");
});

test("photography admin API rejects unauthenticated reads", async ({
  request,
}) => {
  const response = await request.get("/api/admin/photography");
  expect(response.status()).toBe(401);
});

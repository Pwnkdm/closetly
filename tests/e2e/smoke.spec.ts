import { expect, test } from "@playwright/test";

test("homepage renders editorial hero with no horizontal overflow", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /Your wardrobe/i })
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Build My Wardrobe/i }).first()
  ).toBeVisible();

  const hasOverflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth
  );
  expect(hasOverflow).toBe(false);
});

test("public pages expose unique SEO metadata and robots rules", async ({
  request,
  page,
}) => {
  await page.goto("/features");
  await expect(page).toHaveTitle(/Features/i);

  const robotsRes = await request.get("/robots.txt");
  expect(robotsRes.ok()).toBe(true);
  const robotsText = await robotsRes.text();
  expect(robotsText).toContain("/dashboard");
  expect(robotsText).toContain("Disallow");

  const sitemapRes = await request.get("/sitemap.xml");
  expect(sitemapRes.ok()).toBe(true);
  const sitemapText = await sitemapRes.text();
  expect(sitemapText).toContain("/features");
  expect(sitemapText).not.toContain("/dashboard");
});

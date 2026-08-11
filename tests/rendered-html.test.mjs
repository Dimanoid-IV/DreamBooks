import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

test("ships the approved bilingual DreamBooks experience", async () => {
  const [page, experience, layout, styles, packageJson] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("app/ColoringExperience.tsx", root), "utf8"),
    readFile(new URL("app/layout.tsx", root), "utf8"),
    readFile(new URL("app/globals.css", root), "utf8"),
    readFile(new URL("package.json", root), "utf8"),
  ]);

  assert.match(page, /<ColoringExperience \/>/);
  assert.match(experience, /€7\.99/);
  assert.match(experience, /€16\.99/);
  assert.match(experience, /€19\.99/);
  assert.match(experience, /Unisend/);
  assert.match(experience, /language === "ru"/);
  assert.match(experience, /Loo tasuta eelvaade/);
  assert.match(experience, /Создать 2 превью/);
  assert.match(layout, /Персональная раскраска по фото/);
  assert.match(layout, /\/og\.png/);
  assert.match(styles, /--primary:\s*#6673e8/);
  assert.match(styles, /prefers-reduced-motion/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
});

test("includes durable order, preview, and parcel-locker adapters", async () => {
  const [schema, orderRoute, previewRoute, lockerRoute, hosting] = await Promise.all([
    readFile(new URL("db/schema.ts", root), "utf8"),
    readFile(new URL("app/api/orders/route.ts", root), "utf8"),
    readFile(new URL("app/api/preview/route.ts", root), "utf8"),
    readFile(new URL("app/api/lockers/route.ts", root), "utf8"),
    readFile(new URL(".openai/hosting.json", root), "utf8"),
  ]);

  assert.match(schema, /generationJobs/);
  assert.match(schema, /parcelLockers/);
  assert.match(orderRoute, /payment_pending/);
  assert.match(previewRoute, /gpt-image-2/);
  assert.match(previewRoute, /BOOK_ASSETS/);
  assert.match(lockerRoute, /UNISEND_LOCKERS_URL/);
  assert.match(hosting, /"d1": "DB"/);
  assert.match(hosting, /"r2": "BOOK_ASSETS"/);
});

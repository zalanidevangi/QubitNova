#!/usr/bin/env node
/**
 * Captures real Play Store screenshots from the running QuantumLab web app.
 *
 * The Android app is a WebView shell, so screenshots taken at phone dimensions
 * match what users see in the app. This script drives a real browser (Playwright)
 * against your deployed or local app — nothing is mocked or retouched.
 *
 * Usage:
 *   npm i -D playwright && npx playwright install chromium
 *   BASE_URL=http://localhost:3000 \
 *   QLAB_EMAIL=demo@example.com QLAB_PASSWORD=demo1234 \
 *   node scripts/capture-screenshots.mjs
 *
 * Output: play-store/screenshots/phone-01-onboarding.png … (1080x1920, 24-bit PNG)
 */
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const EMAIL = process.env.QLAB_EMAIL;
const PASSWORD = process.env.QLAB_PASSWORD;
const OUT = "play-store/screenshots";

const SHOTS = [
  { name: "01-landing", path: "/", wait: 900 },
  { name: "02-algorithm-library", path: "/algorithms", wait: 700 },
  { name: "03-shor-walkthrough", path: "/algorithms/shor", wait: 900 },
  { name: "04-workbench-grover", path: "/lab?algorithm=grover", wait: 1600 },
  { name: "05-workbench-teleportation", path: "/lab?algorithm=teleportation", wait: 1600 },
  { name: "06-diagnostics", path: "/diagnostics", wait: 900 },
  { name: "07-pricing", path: "/pricing", wait: 700 },
  { name: "08-dashboard", path: "/dashboard", wait: 900, auth: true },
];

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 540, height: 960 },
    deviceScaleFactor: 2, // → 1080 x 1920 PNG
    isMobile: true,
    hasTouch: true,
    userAgent:
      "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36 QuantumLabAndroid/1.0.0",
  });

  if (EMAIL && PASSWORD) {
    const page = await context.newPage();
    await page.goto(`${BASE_URL}/login`, { waitUntil: "networkidle" });
    await page.fill('input[type="email"]', EMAIL);
    await page.fill('input[type="password"]', PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForURL("**/dashboard", { timeout: 20000 }).catch(() => {});
    await page.close();
  }

  for (const shot of SHOTS) {
    if (shot.auth && !(EMAIL && PASSWORD)) {
      console.log(`skip ${shot.name} (set QLAB_EMAIL / QLAB_PASSWORD to capture signed-in screens)`);
      continue;
    }
    const page = await context.newPage();
    await page.goto(`${BASE_URL}${shot.path}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(shot.wait);
    if (shot.path.startsWith("/lab")) {
      // Press "Run" so the trace is visible in the screenshot.
      const run = page.getByRole("button", { name: "Run" }).first();
      if (await run.count()) {
        await run.click().catch(() => {});
        await page.waitForTimeout(1800);
      }
    }
    const file = `${OUT}/phone-${shot.name}.png`;
    await page.screenshot({ path: file });
    console.log(`captured ${file}`);
    await page.close();
  }

  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

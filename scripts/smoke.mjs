import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
});
const errors = [];
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on('pageerror', error => errors.push(error.message));
await mkdir('screenshots', { recursive: true });

try {
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
  await page.screenshot({ path: 'screenshots/start-desktop.png', fullPage: true });
  await page.getByTestId('start-career').click();
  await page.getByTestId('menu-board-open').click();
  const menuItemCount = await page.locator('.menu-board__item').count();
  await page.locator('.menu-board').evaluate(element => { element.scrollTop = 500; });
  const menuScrollBefore = await page.locator('.menu-board').evaluate(element => element.scrollTop);
  await page.waitForTimeout(1200);
  const menuScrollAfter = await page.locator('.menu-board').evaluate(element => element.scrollTop);
  await page.locator('[data-action="menu-board-close"]').click();
  const guest = page.locator('.customer[data-action="customer"]').first();
  await guest.waitFor({ timeout: 10000 });
  await guest.click();
  const ticket = page.getByTestId('active-ticket');
  await ticket.waitFor();
  const order = await ticket.locator('strong').first().textContent();
  const needsFryer = await ticket.locator('.ticket-steps').getByText('3. Fries').count() > 0;
  await page.getByTestId('station-storage').click();
  await page.getByTestId('station-grill').click();
  if (needsFryer) await page.getByTestId('station-fryer').click();
  await page.getByTestId('pause').click();
  await page.waitForTimeout(7000);
  await page.getByTestId('pause').click();
  const grillStayedCooking = await page.getByTestId('station-grill').evaluate(element => element.classList.contains('station--cooking'));
  await page.locator('.station--grill.station--ready').waitFor({ timeout: 12000 });
  if (needsFryer) await page.locator('.station--fryer.station--ready').waitFor({ timeout: 12000 });
  await page.getByTestId('assemble').click();
  await page.locator('.customer--active').click();
  await page.getByTestId('station-register').click();
  const afterPayment = await page.getByTestId('cash').textContent();
  await page.screenshot({ path: 'screenshots/gameplay-desktop.png', fullPage: true });
  await page.getByTestId('close-day').click();
  await page.getByTestId('day-summary').waitFor();
  const summary = await page.getByTestId('day-summary').innerText();
  const upgrade = page.locator('.upgrade-card:not([disabled])').first();
  let purchased = false;
  if (await upgrade.count()) { await upgrade.click(); purchased = true; }
  await page.screenshot({ path: 'screenshots/summary-desktop.png', fullPage: true });
  await page.getByTestId('next-day').click();
  await page.reload();
  const savedDay = await page.getByTestId('start-career').textContent();
  const mobile = await browser.newPage({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  mobile.on('pageerror', error => errors.push(error.message));
  await mobile.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
  await mobile.getByTestId('start-career').click();
  await mobile.locator('.customer[data-action="customer"]').first().waitFor({ timeout: 10000 });
  await mobile.screenshot({ path: 'screenshots/gameplay-mobile.png', fullPage: true });
  const overflow = await mobile.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  const rush = await browser.newPage();
  rush.on('pageerror', error => errors.push(error.message));
  await rush.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
  await rush.getByTestId('start-rush').click();
  const rushStarted = (await rush.getByTestId('timer').textContent())?.includes('95s') ?? false;
  await rush.getByTestId('pause').click();
  const pauseBefore = await rush.getByTestId('timer').textContent();
  await rush.waitForTimeout(1200);
  const pauseAfter = await rush.getByTestId('timer').textContent();
  console.log(JSON.stringify({ menuItemCount, menuScrollBefore, menuScrollAfter, order, needsFryer, grillStayedCooking, afterPayment, summary, purchased, savedDay, mobileOverflow: overflow, rushStarted, rushPaused: pauseBefore === pauseAfter, errors }, null, 2));
  if (menuItemCount !== 39 || menuScrollBefore !== menuScrollAfter || !grillStayedCooking || !summary.includes('1 served') || !savedDay?.includes('Day 2') || errors.length || overflow || !rushStarted || pauseBefore !== pauseAfter) process.exitCode = 1;
} finally {
  await browser.close();
}

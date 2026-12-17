import { expect, test } from './fixtures';

test.use({ webgl: true });

test('mobile hero: 3D keypad loads, nothing overflows, a tap navigates', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Go on, press a key.')).toBeHidden();
  await expect(page.locator('[data-hero] canvas')).toHaveCount(1, { timeout: 20_000 });
  expect(await page.evaluate(() => innerWidth)).toBe(390); // a wider page would zoom out
  // Nothing (such as a closed sheet) may take up space below the footer.
  const gap = await page.evaluate(() => document.documentElement.scrollHeight - scrollY - document.querySelector('footer')!.getBoundingClientRect().bottom);
  expect(gap).toBeLessThan(120);
  const box = (await page.locator('[data-hero] canvas').boundingBox())!;
  await page.waitForTimeout(1500);
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height * 0.68);
  await expect(page).toHaveURL(/\/playground\/?$/, { timeout: 10_000 });
});

test('mobile tab bar moves between pages', async ({ page }) => {
  await page.goto('/');
  const tabs = page.locator('nav').filter({ hasText: 'Playground' }).filter({ visible: true }).first();
  await tabs.getByRole('link', { name: 'Experience' }).click();
  await expect(page).toHaveURL(/\/timeline\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Career/);
});

test('mobile playground: the goal is shown and can be won by touch', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/playground/#viral');
  await expect(page.getByText(/Handle 10k requests/)).toBeVisible();
  await page.getByRole('slider', { name: /Traffic/ }).fill('10000');
  await page.getByRole('navigation', { name: 'Components' }).getByRole('button', { name: 'App servers' }).tap();
  const sheet = page.getByRole('dialog', { name: 'Component settings' });
  await sheet.getByRole('radio', { name: 'XL' }).tap();
  await sheet.getByRole('button', { name: 'Done' }).tap();
  await expect(sheet).toBeHidden();
  await expect(page.getByText('Your app survived going viral.')).toBeVisible({ timeout: 45_000 });
});

test('mobile playground: scenarios, slider and break something', async ({ page }) => {
  await page.goto('/playground/');
  await expect(page.getByText('Best on desktop')).toBeVisible();
  await page.getByRole('button', { name: /Your app goes viral/ }).click();
  await expect(page.getByRole('slider', { name: /Traffic/ })).toBeVisible();
  await page.getByRole('button', { name: /Break something/ }).click();
  await expect(page.getByRole('menuitem', { name: /Kill a server/ })).toBeVisible();
});

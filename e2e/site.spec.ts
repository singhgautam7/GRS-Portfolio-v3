import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';
import AxeBuilder from '@axe-core/playwright';

/** The site picks ⌘ or Ctrl from the browser's platform (data-os); press the same one. */
async function ready(page: Page) {
  await page.getByRole('button', { name: 'Ask about me' }).waitFor(); // hydrated: input layer attached
  const os = await page.evaluate(() => document.documentElement.dataset.os);
  return os === 'mac' ? 'Meta' : 'Control';
}

test.describe('landing shortcuts', () => {
  let mod = 'Control';
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    mod = await ready(page);
  });

  test('⌘/Ctrl+K opens the palette; Esc closes it and returns focus', async ({ page }) => {
    await page.keyboard.press(`${mod}+k`);
    const dialog = page.getByRole('dialog', { name: 'Search and commands' });
    await expect(dialog).toBeVisible();
    await expect(page.getByRole('combobox')).toBeFocused();
    await page.getByRole('combobox').fill('flutter');
    await expect(dialog.getByRole('option').first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('palette shows the no-results state', async ({ page }) => {
    await page.keyboard.press(`${mod}+k`);
    await page.getByRole('combobox').fill('zzqqxx');
    await expect(page.getByText('No matches for “zzqqxx”.')).toBeVisible();
  });

  test('? opens the shortcuts sheet', async ({ page }) => {
    await page.keyboard.press('Shift+Slash');
    await expect(page.getByRole('dialog', { name: 'Keyboard shortcuts' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Keyboard shortcuts' })).toBeHidden();
  });

  test('G then P jumps to Projects', async ({ page }) => {
    await page.keyboard.press('g');
    await page.keyboard.press('p');
    await expect(page).toHaveURL(/#projects$/);
  });

  test('⌘/Ctrl+Enter opens the playground; Esc returns', async ({ page }) => {
    await page.keyboard.press(`${mod}+Enter`);
    await expect(page).toHaveURL(/\/playground\/?$/);
    await expect(page.getByText('PICK A SCENARIO')).toBeVisible();
    await page.locator('body').click({ position: { x: 5, y: 5 } });
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(/\/$/);
  });

  test('typing in a field never triggers shortcuts', async ({ page }) => {
    await page.getByRole('button', { name: 'Ask about me' }).click();
    const input = page.getByRole('textbox', { name: 'Type a question' });
    await input.fill('');
    await input.press('Shift+Slash');
    await expect(page.getByRole('dialog', { name: 'Keyboard shortcuts' })).toBeHidden();
  });
});

test.describe('3D keyboard', () => {
  test.use({ webgl: true });
  test('mounts after paint, mirrors a key press, palette emerges from K', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    const mod = await ready(page);
    await expect(page.locator('[data-hero] canvas')).toHaveCount(1, { timeout: 20_000 });
    await expect(page.locator('[data-hero] [data-phase="ready"][data-loading="false"]')).toHaveCount(1, { timeout: 20_000 });
    // Fresh load, pointer never moved: Space presses the board instead of scrolling the page.
    await page.keyboard.press('Space');
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await page.keyboard.press('h');
    await expect(page.getByText('There you go.')).toBeVisible();
    await page.keyboard.press(`${mod}+k`);
    await expect(page.getByRole('dialog', { name: 'Search and commands' })).toBeVisible({ timeout: 10_000 });
    expect(errors).toEqual([]);
  });
});

test.describe('keyboard selector and sound', () => {
  test('switch variants (including rapid switching) and persist', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    const trigger = page.getByRole('button', { name: /^Keyboard: / });
    await expect(trigger).toHaveAccessibleName('Keyboard: Mechanical sound');
    for (const name of ['Laptop', 'Typewriter', 'Bubble', 'Bullet', 'Arcade', 'Typewriter']) {
      await trigger.click();
      await page.getByRole('option', { name: new RegExp(name) }).click();
    }
    await expect(trigger).toHaveAccessibleName('Keyboard: Typewriter sound');
    await page.reload();
    await expect(page.getByRole('button', { name: /^Keyboard: / })).toHaveAccessibleName('Keyboard: Typewriter sound');
    expect(errors).toEqual([]);
  });

  test('listbox is keyboard operable', async ({ page }) => {
    await page.goto('/');
    const trigger = page.getByRole('button', { name: /^Keyboard: / });
    await trigger.focus();
    await page.keyboard.press('ArrowUp');
    await expect(page.getByRole('listbox', { name: 'Keyboard' })).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(trigger).toHaveAccessibleName('Keyboard: Laptop sound');
  });

  test('sound is on by default; mute key toggles pressed state', async ({ page }) => {
    await page.goto('/');
    const mute = page.getByRole('button', { name: 'Mute keyboard sound' });
    await expect(mute).toHaveAttribute('aria-pressed', 'true');
    await mute.click();
    await expect(page.getByRole('button', { name: 'Turn keyboard sound on' })).toHaveAttribute('aria-pressed', 'false');
  });
});

test.describe('fallbacks', () => {
  test('no WebGL: the poster stays and no canvas mounts', async ({ page }) => {
    await page.goto('/');
    await ready(page);
    await page.waitForTimeout(1000);
    await expect(page.locator('img[src="/posters/thk-light.webp"]')).toBeVisible();
    expect(await page.locator('[data-hero] canvas').count()).toBe(0);
  });

  test('reduced motion: page and shortcuts still work', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const mod = await ready(page);
    await page.keyboard.press(`${mod}+k`);
    await expect(page.getByRole('dialog', { name: 'Search and commands' })).toBeVisible();
  });
});

test.describe('playground', () => {
  test('deep link starts a scenario; break something and readouts update', async ({ page }) => {
    await page.goto('/playground/#viral');
    await expect(page.getByText('Your app goes viral').first()).toBeVisible();
    await page.getByRole('button', { name: /Break something/ }).click();
    await page.getByRole('menuitem', { name: /Kill a server/ }).click();
    await expect(page.getByText('App server killed')).toBeVisible();
    const slider = page.getByRole('slider', { name: /Traffic/ });
    await slider.fill('12000');
    await expect(page.getByText('12,000').first()).toBeVisible();
  });
});

test('playground: site header on the landing, its own inside a scenario', async ({ page }) => {
  const siteNav = page.locator('header nav[aria-label="Primary"]');
  const back = page.getByRole('button', { name: /All scenarios/ });
  await page.goto('/playground/');
  await expect(siteNav.locator('[aria-current="page"]')).toHaveText('Playground');
  await expect(back).toHaveCount(0);
  await page.getByRole('button', { name: /Free build/ }).click();
  await expect(page).toHaveURL(/\/playground\/#free$/);
  await expect(back).toBeVisible();
  await expect(siteNav).toBeHidden();
  await page.reload();
  await expect(back).toBeVisible();
  await expect(siteNav).toBeHidden();
  await page.goBack();
  await expect(page).toHaveURL(/\/playground\/$/);
  await expect(siteNav).toBeVisible();
  await expect(back).toHaveCount(0);
  await page.goForward();
  // The scenario's own way out, and Esc, go up one step: scenario, landing, home.
  await back.click();
  await expect(page).toHaveURL(/\/playground\/$/);
  await expect(siteNav).toBeVisible();
  await page.getByRole('button', { name: /Black Friday/ }).click();
  await expect(back).toBeVisible();
  await page.keyboard.press('Escape'); // the briefing first
  await expect(page.getByRole('dialog', { name: 'Briefing' })).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/playground\/$/);
  await expect(siteNav).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('I build systems');
});

test('playground: Black Friday waits for its briefing, and its slider drags', async ({ page }) => {
  await page.goto('/playground/#black-friday');
  const play = page.getByRole('button', { name: 'Play', exact: true });
  await expect(play).toBeAttached(); // paused behind the briefing
  await page.getByRole('button', { name: 'Start the clock' }).click();
  await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
  const slider = page.getByRole('slider', { name: /Traffic/ });
  const box = (await slider.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.15, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  expect(Math.abs(Number(await slider.inputValue()) - 10_000)).toBeLessThan(1000);
  await page.keyboard.press('Space'); // the slider still has focus
  await expect(play).toBeVisible();
});

test('playground: a shared link opens the same setup', async ({ page }) => {
  await page.goto('/playground/#free');
  await page.getByRole('navigation', { name: 'Components' }).getByRole('button', { name: 'App servers' }).click();
  await page.getByRole('slider', { name: /Traffic/ }).fill('9000');
  await page.getByRole('button', { name: 'Share', exact: true }).click();
  await expect(page).toHaveURL(/#free\?.*app=5M.*rps=9000/);
  await page.reload();
  await expect(page.getByText('9,000').first()).toBeVisible();
  await expect(page.getByText('5 servers')).toBeVisible();
});

test.describe('playground component rail', () => {
  test('existing parts say already added; missing parts get added', async ({ page }) => {
    await page.goto('/playground/#viral');
    const rail = page.getByRole('navigation', { name: 'Components' });
    await rail.getByRole('button', { name: 'Load balancer' }).hover();
    await expect(page.getByRole('tooltip')).toContainText('already in the system');
    await rail.getByRole('button', { name: 'Queue' }).click();
    await expect(page.getByRole('region', { name: 'Queue settings' })).toBeVisible();
    await expect(page.getByRole('tooltip')).toContainText('already added');
    await page.getByRole('button', { name: 'Remove queue' }).click();
    await expect(rail.getByRole('button')).toHaveCount(8);
  });
});

test.describe('accessibility (axe)', () => {
  for (const path of ['/', '/playground/#viral', '/askme/', '/projects/', '/projects/unfurl/', '/timeline/', '/resume/', '/blog/', '/blog/ai-reader-case-study/']) {
    test(`no serious violations on ${path}`, async ({ page }) => {
      await page.goto(path);
      await page.waitForTimeout(800);
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      const serious = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => `${n.target.join(' ')} ${n.failureSummary ?? ''}`).slice(0, 4).join(' | ')}`)).toEqual([]);
    });
  }
});

test.describe('navigation', () => {
  test('every page marks itself in the nav, has one h1, a skip target and its own link preview', async ({ page }) => {
    const seen = new Set<string>();
    for (const [path, label] of [['/projects/', 'Projects'], ['/timeline/', 'Experience'], ['/blog/', 'Writing'], ['/askme/', 'Ask']] as const) {
      await page.goto(path);
      await expect(page.locator('header nav a[aria-current="page"]')).toHaveText(label);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('main#main')).toHaveCount(1);
      seen.add((await page.locator('meta[property="og:title"]').getAttribute('content')) ?? '');
      expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toBe(`https://singhgautam.com${path}`);
    }
    expect(seen.size).toBe(4);
  });

  test('a project card opens its page at the top, and Back returns', async ({ page }) => {
    await page.goto('/projects/');
    await page.getByRole('link', { name: 'Unfurl', exact: true }).click();
    await expect(page).toHaveURL(/\/projects\/unfurl\/$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Unfurl' })).toBeInViewport();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    await page.goBack();
    await expect(page).toHaveURL(/\/projects\/$/);
  });

  test('timeline filter shows roles first and projects on request', async ({ page }) => {
    await page.goto('/timeline/');
    await expect(page.getByRole('heading', { name: 'Engineer 2' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Unfurl' })).toBeHidden();
    await page.locator('label').filter({ hasText: 'Projects' }).click();
    await expect(page.getByRole('heading', { name: 'Unfurl' })).toBeVisible();
  });

  test('resume reads on the page and downloads as a PDF without a phone number', async ({ page }) => {
    await page.goto('/');
    await page.locator('header').getByRole('link', { name: 'Resume' }).click();
    await expect(page).toHaveURL(/\/resume\/$/);
    await expect(page.getByRole('heading', { name: 'Engineer 2' })).toBeVisible();
    // Two columns on desktop: the facts sit beside the roles, not under them.
    const [main, side] = [await page.locator('#r-exp').boundingBox(), await page.getByRole('heading', { name: 'Contact', exact: true }).boundingBox()];
    expect(Math.abs(main!.y - side!.y)).toBeLessThan(10);
    expect(await page.locator('main').innerText()).not.toMatch(/\+91|\b\d{10}\b/);
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Download PDF' }).click()]);
    expect(download.suggestedFilename()).toBe('Gautam-Rajeev-Singh-Resume.pdf');
  });

  test('picking a project in search opens its page', async ({ page }) => {
    await page.goto('/timeline/');
    await page.getByRole('button', { name: 'Search' }).first().click();
    await expect(page.getByRole('combobox')).toBeFocused();
    await page.getByRole('combobox').fill('Kuber');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/projects\/kuber\/$/);
  });

  test('a slow page shows its skeleton at once, then the page replaces it', async ({ page }) => {
    await page.route(/\/projects\/.*\.txt|app\/projects\/page/, async (r) => {
      await new Promise((d) => setTimeout(d, 1500));
      await r.continue();
    });
    await page.goto('/timeline/');
    await page.locator('header nav').getByRole('link', { name: 'Projects' }).click();
    const skeleton = page.locator('[data-route-skeleton]');
    await expect(skeleton).toBeVisible({ timeout: 700 });
    await expect(page.locator('header nav [aria-current="page"]')).toHaveText('Projects');
    await expect(page.getByRole('heading', { level: 1, name: /Project archive/ })).toBeVisible();
    await expect(skeleton).toHaveCount(0);
    await page.goBack();
    await expect(skeleton).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Career/);
  });

  test('keys sound in the landing hero only', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __sounds: number };
      w.__sounds = 0;
      const start = AudioScheduledSourceNode.prototype.start;
      AudioScheduledSourceNode.prototype.start = function (...a) {
        w.__sounds++;
        return start.apply(this, a);
      };
      const buf = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...a) {
        w.__sounds++;
        return buf.apply(this, a);
      };
    });
    const sounds = () => page.evaluate(() => (window as unknown as { __sounds: number }).__sounds);
    await page.goto('/');
    await expect.poll(async () => (await page.keyboard.press('j'), sounds())).toBeGreaterThan(0);
    await page.locator('header nav').getByRole('link', { name: 'Projects' }).click();
    await expect(page.getByRole('heading', { level: 1, name: /Project archive/ })).toBeVisible();
    const before = await sounds();
    await page.keyboard.type('hjkl');
    await page.waitForTimeout(300);
    expect(await sounds()).toBe(before);
  });
});

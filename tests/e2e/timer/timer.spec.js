// @ts-check
import { test, expect } from '@playwright/test';
import { PomodoroPage } from '../../pages/PomodoroPage.js';

test.describe('Timer Core', () => {
  /** @type {PomodoroPage} */
  let pom;

  test.beforeEach(async ({ page }) => {
    pom = new PomodoroPage(page);
    await pom.gotoClean();
  });

  test('should display initial state correctly', async () => {
    await expect(pom.timerDisplay).toHaveText('25:00');
    await expect(pom.timerLabel).toHaveText('Tập trung');
    await expect(pom.sessionInfo).toContainText('Session 1 / 4');
  });

  test('should start the timer and count down', async () => {
    await expect(pom.timerDisplay).toHaveText('25:00');
    await pom.start();

    // Wait for at least one tick
    await pom.waitForTimerChange('25:00');

    const text = await pom.getTimerText();
    expect(text).not.toBe('25:00');
    // Should be 24:59 or 24:58 depending on timing
    expect(text).toMatch(/^24:5[0-9]$/);
  });

  test('should pause the timer', async () => {
    await pom.start();
    await pom.waitForTimerChange('25:00');
    await pom.pause();

    const textAfterPause = await pom.getTimerText();
    // Wait 1.5s and verify it hasn't changed
    await pom.page.waitForTimeout(1500);
    await expect(pom.timerDisplay).toHaveText(textAfterPause);
  });

  test('should reset the timer to full time', async () => {
    await pom.start();
    await pom.waitForTimerChange('25:00');
    await pom.reset();

    await expect(pom.timerDisplay).toHaveText('25:00');
  });

  test('should update page title with timer', async () => {
    await expect(pom.page).toHaveTitle('25:00 — Pomodoro');
    await pom.start();
    await pom.waitForTimerChange('25:00');

    const title = await pom.page.title();
    expect(title).not.toBe('25:00 — Pomodoro');
    expect(title).toContain('— Pomodoro');
  });

  test('should show play icon when paused and pause icon when running', async () => {
    // Initially: play visible, pause hidden
    const playIcon = pom.page.locator('.play-icon');
    const pauseIcon = pom.page.locator('.pause-icon');

    await expect(playIcon).not.toHaveClass(/hidden/);
    await expect(pauseIcon).toHaveClass(/hidden/);

    await pom.start();

    await expect(playIcon).toHaveClass(/hidden/);
    await expect(pauseIcon).not.toHaveClass(/hidden/);

    await pom.pause();

    await expect(playIcon).not.toHaveClass(/hidden/);
    await expect(pauseIcon).toHaveClass(/hidden/);
  });
});

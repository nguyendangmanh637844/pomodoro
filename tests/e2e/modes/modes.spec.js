// @ts-check
import { test, expect } from '@playwright/test';
import { PomodoroPage } from '../../pages/PomodoroPage.js';

test.describe('Mode Switching', () => {
  /** @type {PomodoroPage} */
  let pom;

  test.beforeEach(async ({ page }) => {
    pom = new PomodoroPage(page);
    await pom.gotoClean();
  });

  test('should switch to Short Break mode', async () => {
    await pom.switchToShortBreak();

    await expect(pom.timerDisplay).toHaveText('05:00');
    await expect(pom.timerLabel).toHaveText('Nghỉ ngắn');
    await expect(pom.tabShortBreak).toHaveClass(/active/);
    await expect(pom.tabFocus).not.toHaveClass(/active/);
  });

  test('should switch to Long Break mode', async () => {
    await pom.switchToLongBreak();

    await expect(pom.timerDisplay).toHaveText('15:00');
    await expect(pom.timerLabel).toHaveText('Nghỉ dài');
    await expect(pom.tabLongBreak).toHaveClass(/active/);
  });

  test('should switch back to Focus mode', async () => {
    await pom.switchToShortBreak();
    await pom.switchToFocus();

    await expect(pom.timerDisplay).toHaveText('25:00');
    await expect(pom.timerLabel).toHaveText('Tập trung');
    await expect(pom.tabFocus).toHaveClass(/active/);
  });

  test('should stop running timer when switching modes', async () => {
    await pom.start();
    await pom.waitForTimerChange('25:00');

    await pom.switchToShortBreak();

    await expect(pom.timerDisplay).toHaveText('05:00');

    // Timer should be paused - verify no change after waiting
    await pom.page.waitForTimeout(1500);
    await expect(pom.timerDisplay).toHaveText('05:00');
  });

  test('should apply correct body class for each mode', async ({ page }) => {
    // Focus mode
    await expect(page.locator('body')).toHaveClass(/mode-pomodoro/);

    // Short break
    await pom.switchToShortBreak();
    await expect(page.locator('body')).toHaveClass(/mode-shortBreak/);

    // Long break
    await pom.switchToLongBreak();
    await expect(page.locator('body')).toHaveClass(/mode-longBreak/);
  });

  test('should skip timer and advance to next mode', async () => {
    // In pomodoro mode, skip should advance to short break
    await pom.skip();

    await expect(pom.timerDisplay).toHaveText('05:00');
    await expect(pom.timerLabel).toHaveText('Nghỉ ngắn');
  });
});

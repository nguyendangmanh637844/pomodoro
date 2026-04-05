// @ts-check
import { test, expect } from '@playwright/test';
import { PomodoroPage } from '../../pages/PomodoroPage.js';

test.describe('Keyboard Shortcuts', () => {
  /** @type {PomodoroPage} */
  let pom;

  test.beforeEach(async ({ page }) => {
    pom = new PomodoroPage(page);
    await pom.gotoClean();
  });

  test('Space should start and pause the timer', async () => {
    await pom.page.keyboard.press('Space');

    // Timer should start ticking
    await pom.waitForTimerChange('25:00');
    const afterStart = await pom.getTimerText();
    expect(afterStart).not.toBe('25:00');

    // Pause
    await pom.page.keyboard.press('Space');
    const afterPause = await pom.getTimerText();

    // Verify paused
    await pom.page.waitForTimeout(1500);
    await expect(pom.timerDisplay).toHaveText(afterPause);
  });

  test('R should reset the timer', async () => {
    await pom.start();
    await pom.waitForTimerChange('25:00');

    await pom.page.keyboard.press('r');
    await expect(pom.timerDisplay).toHaveText('25:00');
  });

  test('S should skip the timer', async () => {
    await pom.page.keyboard.press('s');

    // Should skip to short break
    await expect(pom.timerDisplay).toHaveText('05:00');
    await expect(pom.timerLabel).toHaveText('Nghỉ ngắn');
  });

  test('shortcuts should NOT fire when typing in task input', async () => {
    // Focus the task input
    await pom.taskInput.click();

    // Type 's' — should not skip
    await pom.page.keyboard.type('s');
    await expect(pom.timerDisplay).toHaveText('25:00');

    // Type space — should not start timer
    await pom.page.keyboard.press('Space');
    await pom.page.waitForTimeout(1500);
    await expect(pom.timerDisplay).toHaveText('25:00');
  });
});

// @ts-check
import { test, expect } from '@playwright/test';
import { PomodoroPage } from '../../pages/PomodoroPage.js';

test.describe('Settings', () => {
  /** @type {PomodoroPage} */
  let pom;

  test.beforeEach(async ({ page }) => {
    pom = new PomodoroPage(page);
    await pom.gotoClean();
  });

  test('should open and close settings modal', async () => {
    // Modal should be hidden initially
    await expect(pom.settingsModal).toHaveClass(/hidden/);

    await pom.openSettings();
    await expect(pom.settingsModal).not.toHaveClass(/hidden/);
    await expect(pom.settingsDialog).toBeVisible();

    await pom.closeSettings();
    await expect(pom.settingsModal).toHaveClass(/hidden/);
  });

  test('should close settings with Escape key', async () => {
    await pom.openSettings();
    await expect(pom.settingsModal).not.toHaveClass(/hidden/);

    await pom.page.keyboard.press('Escape');
    await expect(pom.settingsModal).toHaveClass(/hidden/);
  });

  test('should close settings by clicking backdrop', async () => {
    await pom.openSettings();
    await expect(pom.settingsModal).not.toHaveClass(/hidden/);

    // Click the overlay (outside the modal dialog)
    await pom.settingsModal.click({ position: { x: 10, y: 10 } });
    await expect(pom.settingsModal).toHaveClass(/hidden/);
  });

  test('should show current settings values in modal', async () => {
    await pom.openSettings();

    await expect(pom.settingPomodoro).toHaveValue('25');
    await expect(pom.settingShort).toHaveValue('5');
    await expect(pom.settingLong).toHaveValue('15');
    await expect(pom.settingSessions).toHaveValue('4');
  });

  test('should update Focus time', async () => {
    await pom.updateSettings({ pomodoro: 30 });

    // Timer should reflect the new value
    await expect(pom.timerDisplay).toHaveText('30:00');
    // Modal should be closed
    await expect(pom.settingsModal).toHaveClass(/hidden/);
  });

  test('should update Short Break time', async () => {
    await pom.updateSettings({ shortBreak: 10 });
    await pom.switchToShortBreak();

    await expect(pom.timerDisplay).toHaveText('10:00');
  });

  test('should update Long Break time', async () => {
    await pom.updateSettings({ longBreak: 20 });
    await pom.switchToLongBreak();

    await expect(pom.timerDisplay).toHaveText('20:00');
  });

  test('should update session count and reflect in dots', async () => {
    await pom.updateSettings({ sessions: 6 });

    const dotCount = await pom.sessionDots.locator('.dot').count();
    expect(dotCount).toBe(6);
    await expect(pom.sessionInfo).toContainText('/ 6');
  });

  test('should persist settings across page reload', async () => {
    await pom.updateSettings({ pomodoro: 45 });

    await pom.page.reload();
    await pom.page.waitForLoadState('domcontentloaded');

    await expect(pom.timerDisplay).toHaveText('45:00');
  });

  test('should toggle auto-start setting', async () => {
    await pom.openSettings();

    // Default: unchecked
    await expect(pom.settingAutoStart).not.toBeChecked();

    // Click the parent label to toggle (the label is the visible toggle-slider)
    await pom.page.locator('#setting-auto-start').evaluate(el => el.click());
    await expect(pom.settingAutoStart).toBeChecked();

    await pom.saveSettingsBtn.click();

    // Verify it persisted
    await pom.openSettings();
    await expect(pom.settingAutoStart).toBeChecked();
  });

  test('should toggle sound setting', async () => {
    await pom.openSettings();

    // Default: checked
    await expect(pom.settingSound).toBeChecked();

    // Click via JS to bypass opacity:0
    await pom.page.locator('#setting-sound').evaluate(el => el.click());
    await expect(pom.settingSound).not.toBeChecked();
  });
});

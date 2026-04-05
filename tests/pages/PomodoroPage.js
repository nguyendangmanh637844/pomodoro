// @ts-check
import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object Model for the Pomodoro Timer app.
 * Encapsulates all page interactions for clean, maintainable tests.
 */
export class PomodoroPage {
  /** @type {Page} */
  page;

  // --- Locators ---

  // Header
  /** @type {Locator} */ settingsBtn;

  // Mode Tabs
  /** @type {Locator} */ tabFocus;
  /** @type {Locator} */ tabShortBreak;
  /** @type {Locator} */ tabLongBreak;

  // Timer
  /** @type {Locator} */ timerDisplay;
  /** @type {Locator} */ timerLabel;

  // Controls
  /** @type {Locator} */ startBtn;
  /** @type {Locator} */ resetBtn;
  /** @type {Locator} */ skipBtn;

  // Session
  /** @type {Locator} */ sessionDots;
  /** @type {Locator} */ sessionInfo;

  // Tasks
  /** @type {Locator} */ taskInput;
  /** @type {Locator} */ addTaskBtn;
  /** @type {Locator} */ taskList;
  /** @type {Locator} */ taskItems;

  // Settings Modal
  /** @type {Locator} */ settingsModal;
  /** @type {Locator} */ settingsDialog;
  /** @type {Locator} */ closeModalBtn;
  /** @type {Locator} */ settingPomodoro;
  /** @type {Locator} */ settingShort;
  /** @type {Locator} */ settingLong;
  /** @type {Locator} */ settingSessions;
  /** @type {Locator} */ settingAutoStart;
  /** @type {Locator} */ settingSound;
  /** @type {Locator} */ saveSettingsBtn;

  /**
   * @param {Page} page
   */
  constructor(page) {
    this.page = page;

    // Header
    this.settingsBtn = page.locator('[data-testid="settings-btn"]');

    // Mode Tabs
    this.tabFocus = page.locator('[data-testid="tab-focus"]');
    this.tabShortBreak = page.locator('[data-testid="tab-short-break"]');
    this.tabLongBreak = page.locator('[data-testid="tab-long-break"]');

    // Timer
    this.timerDisplay = page.locator('[data-testid="timer-display"]');
    this.timerLabel = page.locator('[data-testid="timer-label"]');

    // Controls
    this.startBtn = page.locator('[data-testid="start-btn"]');
    this.resetBtn = page.locator('[data-testid="reset-btn"]');
    this.skipBtn = page.locator('[data-testid="skip-btn"]');

    // Session
    this.sessionDots = page.locator('[data-testid="session-dots"]');
    this.sessionInfo = page.locator('[data-testid="session-info"]');

    // Tasks
    this.taskInput = page.locator('[data-testid="task-input"]');
    this.addTaskBtn = page.locator('[data-testid="add-task-btn"]');
    this.taskList = page.locator('[data-testid="task-list"]');
    this.taskItems = page.locator('[data-testid="task-item"]');

    // Settings Modal
    this.settingsModal = page.locator('[data-testid="settings-modal"]');
    this.settingsDialog = page.locator('[data-testid="settings-dialog"]');
    this.closeModalBtn = page.locator('[data-testid="close-modal-btn"]');
    this.settingPomodoro = page.locator('[data-testid="setting-pomodoro"]');
    this.settingShort = page.locator('[data-testid="setting-short"]');
    this.settingLong = page.locator('[data-testid="setting-long"]');
    this.settingSessions = page.locator('[data-testid="setting-sessions"]');
    this.settingAutoStart = page.locator('[data-testid="setting-auto-start"]');
    this.settingSound = page.locator('[data-testid="setting-sound"]');
    this.saveSettingsBtn = page.locator('[data-testid="save-settings-btn"]');
  }

  // --- Navigation ---

  async goto() {
    await this.page.goto('/');
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Navigate and clear localStorage to ensure clean state.
   */
  async gotoClean() {
    await this.page.goto('/');
    await this.page.evaluate(() => {
      localStorage.clear();
    });
    await this.page.reload();
    await this.page.waitForLoadState('domcontentloaded');
  }

  // --- Timer Actions ---

  async start() {
    await this.startBtn.click();
  }

  async pause() {
    await this.startBtn.click();
  }

  async reset() {
    await this.resetBtn.click();
  }

  async skip() {
    await this.skipBtn.click();
  }

  /**
   * Get the current timer text, e.g. "25:00"
   */
  async getTimerText() {
    return await this.timerDisplay.textContent();
  }

  /**
   * Get the current label text, e.g. "Tập trung"
   */
  async getLabelText() {
    return await this.timerLabel.textContent();
  }

  /**
   * Wait for timer to tick down by observing text change.
   * @param {string} fromText - The timer text to wait to change from
   * @param {number} [timeout=3000]
   */
  async waitForTimerChange(fromText, timeout = 3000) {
    await expect(this.timerDisplay).not.toHaveText(fromText, { timeout });
  }

  // --- Mode Switching ---

  async switchToFocus() {
    await this.tabFocus.click();
  }

  async switchToShortBreak() {
    await this.tabShortBreak.click();
  }

  async switchToLongBreak() {
    await this.tabLongBreak.click();
  }

  // --- Task Actions ---

  /**
   * Add a task by typing text and clicking the add button.
   * @param {string} text
   */
  async addTask(text) {
    await this.taskInput.fill(text);
    await this.addTaskBtn.click();
  }

  /**
   * Add a task by typing text and pressing Enter.
   * @param {string} text
   */
  async addTaskWithEnter(text) {
    await this.taskInput.fill(text);
    await this.taskInput.press('Enter');
  }

  /**
   * Toggle task checked/unchecked by index (0-based).
   * @param {number} index
   */
  async toggleTask(index) {
    await this.taskItems.nth(index).locator('[data-testid="task-checkbox"]').click();
  }

  /**
   * Delete a task by index (0-based).
   * @param {number} index
   */
  async deleteTask(index) {
    // Hover to reveal delete button
    await this.taskItems.nth(index).hover();
    await this.taskItems.nth(index).locator('[data-testid="task-delete"]').click();
  }

  /**
   * Get task count.
   */
  async getTaskCount() {
    return await this.taskItems.count();
  }

  /**
   * Get task text by index.
   * @param {number} index
   */
  async getTaskText(index) {
    return await this.taskItems.nth(index).locator('[data-testid="task-text"]').textContent();
  }

  /**
   * Check if task is completed (has 'done' class).
   * @param {number} index
   */
  async isTaskDone(index) {
    const textEl = this.taskItems.nth(index).locator('[data-testid="task-text"]');
    return (await textEl.getAttribute('class')).includes('done');
  }

  // --- Settings Actions ---

  async openSettings() {
    await this.settingsBtn.click();
    await expect(this.settingsModal).not.toHaveClass(/hidden/);
  }

  async closeSettings() {
    await this.closeModalBtn.click();
    await expect(this.settingsModal).toHaveClass(/hidden/);
  }

  /**
   * Update settings and save.
   * @param {{ pomodoro?: number, shortBreak?: number, longBreak?: number, sessions?: number, autoStart?: boolean, sound?: boolean }} options
   */
  async updateSettings(options) {
    await this.openSettings();

    if (options.pomodoro !== undefined) {
      await this.settingPomodoro.fill(String(options.pomodoro));
    }
    if (options.shortBreak !== undefined) {
      await this.settingShort.fill(String(options.shortBreak));
    }
    if (options.longBreak !== undefined) {
      await this.settingLong.fill(String(options.longBreak));
    }
    if (options.sessions !== undefined) {
      await this.settingSessions.fill(String(options.sessions));
    }
    if (options.autoStart !== undefined) {
      const isChecked = await this.settingAutoStart.isChecked();
      if (isChecked !== options.autoStart) {
        await this.settingAutoStart.click({ force: true });
      }
    }
    if (options.sound !== undefined) {
      const isChecked = await this.settingSound.isChecked();
      if (isChecked !== options.sound) {
        await this.settingSound.click({ force: true });
      }
    }

    await this.saveSettingsBtn.click();
  }

  // --- Session Helpers ---

  /**
   * Get the number of completed session dots.
   */
  async getCompletedSessions() {
    return await this.sessionDots.locator('.dot.completed').count();
  }

  /**
   * Get the session info text, e.g. "Session 1 / 4".
   */
  async getSessionInfoText() {
    return await this.sessionInfo.textContent();
  }
}

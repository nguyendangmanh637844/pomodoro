// @ts-check
import { test, expect } from '@playwright/test';
import { PomodoroPage } from '../../pages/PomodoroPage.js';

test.describe('Task Management', () => {
  /** @type {PomodoroPage} */
  let pom;

  test.beforeEach(async ({ page }) => {
    pom = new PomodoroPage(page);
    await pom.gotoClean();
  });

  test('should add a task via button click', async () => {
    await pom.addTask('Write unit tests');

    expect(await pom.getTaskCount()).toBe(1);
    expect(await pom.getTaskText(0)).toBe('Write unit tests');
  });

  test('should add a task via Enter key', async () => {
    await pom.addTaskWithEnter('Review PR');

    expect(await pom.getTaskCount()).toBe(1);
    expect(await pom.getTaskText(0)).toBe('Review PR');
  });

  test('should add multiple tasks', async () => {
    await pom.addTask('Task 1');
    await pom.addTask('Task 2');
    await pom.addTask('Task 3');

    expect(await pom.getTaskCount()).toBe(3);
    expect(await pom.getTaskText(0)).toBe('Task 1');
    expect(await pom.getTaskText(1)).toBe('Task 2');
    expect(await pom.getTaskText(2)).toBe('Task 3');
  });

  test('should not add empty tasks', async () => {
    await pom.addTask('');
    await pom.addTask('   ');

    expect(await pom.getTaskCount()).toBe(0);
  });

  test('should toggle task completion', async () => {
    await pom.addTask('Complete feature');

    expect(await pom.isTaskDone(0)).toBe(false);

    await pom.toggleTask(0);
    expect(await pom.isTaskDone(0)).toBe(true);

    // Toggle back
    await pom.toggleTask(0);
    expect(await pom.isTaskDone(0)).toBe(false);
  });

  test('should delete a task', async () => {
    await pom.addTask('Task to delete');
    await pom.addTask('Task to keep');

    expect(await pom.getTaskCount()).toBe(2);

    await pom.deleteTask(0);
    expect(await pom.getTaskCount()).toBe(1);
    expect(await pom.getTaskText(0)).toBe('Task to keep');
  });

  test('should clear input after adding task', async () => {
    await pom.addTask('Some task');

    await expect(pom.taskInput).toHaveValue('');
  });

  test('should persist tasks across page reload', async () => {
    await pom.addTask('Persistent task');

    // Reload page
    await pom.page.reload();
    await pom.page.waitForLoadState('domcontentloaded');

    expect(await pom.getTaskCount()).toBe(1);
    expect(await pom.getTaskText(0)).toBe('Persistent task');
  });

  test('should escape HTML in task text', async () => {
    await pom.addTask('<script>alert("xss")</script>');

    const text = await pom.getTaskText(0);
    expect(text).toContain('<script>');
    // The text should be escaped, not executed
    expect(text).not.toBe('');
  });
});

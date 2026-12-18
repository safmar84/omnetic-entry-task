// Hidden acceptance test of the todo-counts eval task. The agent never sees it: the eval copies it
// into the worktree's e2e/ folder after the agent has finished.
import {expect, test} from '@playwright/test';
import {addTodo, registerNewUser} from './helpers';

test('shows the number of todos in the section headings', async ({page}) => {
  await registerNewUser(page);
  await addTodo(page, 'First');
  await addTodo(page, 'Second');
  await expect(page.getByRole('heading', {name: 'To-do (2)'})).toBeVisible();

  await page.getByRole('button', {name: 'More actions for First'}).click();
  await page.getByRole('menuitem', {name: 'Complete'}).click();
  await expect(page.getByRole('heading', {name: 'To-do (1)'})).toBeVisible();
  await expect(page.getByRole('heading', {name: 'Completed (1)'})).toBeVisible();
});

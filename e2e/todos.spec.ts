import {expect, test} from '@playwright/test';
import {addTodo, registerNewUser} from './helpers';

test.beforeEach(async ({page}) => {
  await registerNewUser(page);
});

test('creates, completes, edits and deletes todos', async ({page}) => {
  await expect(page.getByText('You are amazing!')).toBeVisible();
  await addTodo(page, 'Lunch with Eddie', 'At noon in the park');
  await addTodo(page, 'Meeting with Isabelle');
  await expect(page.getByText('ZEN00002')).toBeVisible();

  await page.getByRole('button', {name: 'More actions for Lunch with Eddie'}).click();
  await page.getByRole('menuitem', {name: 'Complete'}).click();
  await expect(page.getByRole('heading', {name: 'Completed'})).toBeVisible();

  await page.getByText('Meeting with Isabelle').click();
  await page.waitForURL('**/todos/ZEN00002');
  await expect(page.getByText('No description.')).toBeVisible();

  await page.getByRole('button', {name: 'Edit →'}).click();
  await page.getByLabel('Task name').fill('');
  await page.getByRole('button', {name: 'Save changes →'}).click();
  await expect(page.getByText('The field is mandatory')).toBeVisible();
  await page.getByLabel('Task name').fill('Meeting with the contributors');
  await page.getByLabel('Description (Optional)').fill('Room 4');
  await page.getByRole('button', {name: 'Save changes →'}).click();
  await page.waitForURL('**/todos/ZEN00002');
  await expect(page.getByText('Room 4')).toBeVisible();

  await page.getByRole('checkbox', {name: 'Mark as completed'}).click();
  await expect(page.getByText('Mark as incomplete')).toBeVisible();

  await page.getByRole('button', {name: 'Delete'}).click();
  await page.waitForURL('/');
  await expect(page.getByText('Meeting with the contributors')).toHaveCount(0);
});

test('never reuses the key of a deleted todo', async ({page}) => {
  await addTodo(page, 'First');
  await addTodo(page, 'Second');
  await page.getByText('Second').click();
  await page.waitForURL('**/todos/ZEN00002');
  await page.getByRole('button', {name: 'Delete'}).click();
  await page.waitForURL('/');

  await addTodo(page, 'Third');
  await expect(page.getByText('ZEN00003')).toBeVisible();
  await expect(page.getByText('ZEN00002')).toHaveCount(0);
});

test('shows a message for an unknown key', async ({page}) => {
  await page.goto('/todos/ZEN00099');
  await expect(page.getByText('This task does not exist.')).toBeVisible();
});

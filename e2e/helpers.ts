import {expect, type Page} from '@playwright/test';

export const password = 'correct horse';

// Every test registers its own user, so tests need no clean database and can run in parallel.
export async function registerNewUser(page: Page): Promise<string> {
  const username = `user${Date.now()}${Math.floor(Math.random() * 1000)}`;
  await page.goto('/register');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Password').first().fill(password);
  await page.getByRole('button', {name: 'Register →'}).click();
  await expect(page.getByRole('heading', {name: `Hello ${username}!`})).toBeVisible();
  return username;
}

export async function addTodo(page: Page, title: string, description = ''): Promise<void> {
  await page.getByRole('button', {name: 'Add task +'}).click();
  await expect(page.getByRole('heading', {name: 'New task'})).toBeVisible();
  await page.getByLabel('Task name').fill(title);
  await page.getByLabel('Description (Optional)').fill(description);
  await page.getByRole('button', {name: 'Create task →'}).click();
  await expect(page.getByText(title)).toBeVisible();
}

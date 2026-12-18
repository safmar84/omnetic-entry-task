import {expect, test} from '@playwright/test';
import {password, registerNewUser} from './helpers';

test('validates the login and registration forms', async ({page}) => {
  await page.goto('/');
  await page.waitForURL('**/login');
  await page.getByRole('button', {name: 'Log in →'}).click();
  await expect(page.getByText('The field is mandatory').first()).toBeVisible();

  await page.getByRole('link', {name: 'Register'}).click();
  await expect(page.getByRole('heading', {name: 'Create your account!'})).toBeVisible();
  await page.getByLabel('Username').fill('ab');
  await page.getByLabel('Password').first().fill('short');
  await page.getByRole('button', {name: 'Register →'}).click();
  await expect(page.getByText('This value is too short').first()).toBeVisible();
});

test('logs out, rejects a wrong password and keeps the session after a reload', async ({page}) => {
  const username = await registerNewUser(page);

  await page.getByRole('button', {name: 'Log out'}).click();
  await page.waitForURL('**/login');
  await expect(page.getByRole('heading', {name: 'It’s good to have you back!'})).toBeVisible();

  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Password').first().fill('wrong one');
  await page.getByRole('button', {name: 'Log in →'}).click();
  await expect(page.getByText('Invalid username or password.')).toBeVisible();

  await page.getByLabel('Password').first().fill(password);
  await page.getByRole('button', {name: 'Log in →'}).click();
  await expect(page.getByRole('heading', {name: `Hello ${username}!`})).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', {name: `Hello ${username}!`})).toBeVisible();
});

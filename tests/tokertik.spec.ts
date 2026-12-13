import { test, expect } from '@playwright/test';

test('sign up, log in, create a post, and comment on it', async ({ page }) => {
  const runId = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const username = `pw_user_${runId}`.slice(0, 24);
  const email = `playwright.${runId}@example.com`;
  const password = 'Playwright123!';
  const postTitle = `Playwright post ${runId}`;
  const postBody = 'This post was created by an automated Playwright test.';
  const commentBody = `Automated comment ${runId}`;

  await page.goto('/');

  await test.step('sign up', async () => {
    await page.getByRole('button', { name: 'Sign up' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByLabel('Username').fill(username);
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password').fill(password);
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page.getByText(username, { exact: true })).toBeVisible();
  });

  await test.step('log out and log in', async () => {
    await page.getByText(username, { exact: true }).click();
    await page.getByRole('button', { name: 'Log out' }).click();
    await expect(page.getByRole('button', { name: 'Log in' })).toBeVisible();

    await page.getByRole('button', { name: 'Log in' }).click();
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password').fill(password);
    await page.getByRole('dialog').getByRole('button', { name: 'Log in', exact: true }).click();
    await expect(page.getByText(username, { exact: true })).toBeVisible();
  });

  await test.step('create a post', async () => {
    await page.getByRole('button', { name: 'Share a post' }).click();
    const shareDialog = page.getByRole('dialog');
    await shareDialog.getByLabel('Title').fill(postTitle);
    await shareDialog.getByLabel('Your thoughts').fill(postBody);
    await shareDialog.getByRole('button', { name: 'Publish post' }).click();
    await expect(page.getByRole('heading', { name: postTitle })).toBeVisible();
  });

  await test.step('comment on the post', async () => {
    await page.getByRole('heading', { name: postTitle }).getByRole('button').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByLabel('Your comment').fill(commentBody);
    await page.getByRole('button', { name: 'Post comment' }).click();
    await expect(page.getByText(commentBody, { exact: true })).toBeVisible();
  });
});
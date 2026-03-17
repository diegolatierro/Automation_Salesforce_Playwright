/**
 * auth.setup.ts
 *
 * Runs ONCE before the test suite. Logs into Salesforce and saves the
 * browser storage state (cookies + localStorage) so every test can reuse
 * the session without going through login again.
 *
 * Handles both:
 *  - Standard username/password login
 *  - SSO/OAuth (opens the form, fills creds, lets SF redirect)
 */

import { test as setup, expect } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';

const SESSION_FILE = path.join(process.cwd(), 'config', 'session.json');

setup('authenticate with Salesforce', async ({ page }) => {
  // Ensure config directory exists
  // Si la sesión ya existe, no volver a loguearse
  if (fs.existsSync(SESSION_FILE)) {
    console.log('⚡ Existing Salesforce session found — skipping login');
    return;
  }
  fs.mkdirSync(path.dirname(SESSION_FILE), { recursive: true });

  const baseURL = process.env.SF_BASE_URL!;
  const username = process.env.SF_USERNAME!;
  const password = process.env.SF_PASSWORD!;

  console.log(`🔐 Logging in as ${username} to ${baseURL}`);
  await page.pause()
  // Navigate to login page
  await page.goto(`${baseURL}/lightning/page/home`);

  // ── Handle standard SF login form ─────────────────────────────────────
  const usernameField = page.locator('#username');
  const passwordField = page.locator('#password');

  if (await usernameField.isVisible({ timeout: 10_000 })) {
    await usernameField.fill(username);
    await passwordField.fill(password);
    await page.locator('#Login').click();
  }

  // ── Wait for successful login (Lightning home or app launcher) ─────────
  await expect(
    page.locator('.appLauncher, .slds-global-header, [data-id="AppLauncher"]').first()
  ).toBeVisible({ timeout: 30_000 });

  console.log('✅ Login successful — saving session');

  // Save the authenticated state
  await page.context().storageState({ path: SESSION_FILE });
});

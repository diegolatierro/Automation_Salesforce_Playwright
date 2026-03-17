import { Page, Locator, expect } from '@playwright/test';
import { SfLocators } from '../utils/SfLocators';

export abstract class BasePage {
  constructor(protected page: Page) {}

  // ── Navigation ──────────────────────────────────────────────────────────

  async navigateTo(lightningPath: string) {
    const base = process.env.SF_BASE_URL!.replace(/\/$/, '');
    await this.page.goto(`${base}${lightningPath}`);
    await this.waitForPageLoad();
  }

  async goToDetailsTab() {
    const tab = this.page.locator(SfLocators.RECORD.detailsTab);
    await tab.click();
  }

  // ── Wait helpers ────────────────────────────────────────────────────────

  async waitForPageLoad() {
    await this.page
      .locator(SfLocators.GLOBAL.spinner)
      .waitFor({ state: 'hidden', timeout: 30_000 })
      .catch(() => {});
  }

  // ── Toast ───────────────────────────────────────────────────────────────

  async waitForSuccessToast(expectedText?: string) {
    const toast = this.page.locator(SfLocators.GLOBAL.successToast);
    await expect(toast).toBeVisible({ timeout: 15_000 });
    if (expectedText) await expect(toast).toContainText(expectedText);
    return toast;
  }

  async closeToast() {
    const btn = this.page.locator(SfLocators.GLOBAL.toastCloseBtn).first();
    if (await btn.isVisible()) await btn.click();
  }

  // ── Picklist ────────────────────────────────────────────────────────────

  async selectPicklist(label: string, value: string) {
    await this.page.locator(SfLocators.FORM.picklistBtn(label)).first().click();
    await this.page.locator(SfLocators.FORM.picklistOption(value)).first().click();
  }

  // ── Lookup ──────────────────────────────────────────────────────────────

  async fillLookup(label: string, searchText: string) {
    const input = this.page.locator(SfLocators.FORM.lookupInput(label));
    await input.fill(searchText);
    const option = this.page
      .locator(SfLocators.FORM.lookupOption(searchText))
      .first();
    await expect(option).toBeVisible({ timeout: 10_000 });
    await option.click();
  }

  // ── Field input ─────────────────────────────────────────────────────────

  async fillField(apiName: string, value: string) {
    await this.page.locator(SfLocators.FORM.fieldInput(apiName)).fill(value);
  }

  async fillTextarea(apiName: string, value: string) {
    await this.page.locator(SfLocators.FORM.fieldTextarea(apiName)).fill(value);
  }

  // ── Read field value ────────────────────────────────────────────────────

  async getFieldValue(apiName: string): Promise<string> {
    return (
      await this.page.locator(SfLocators.RECORD.fieldValue(apiName)).textContent()
    )?.trim() ?? '';
  }

  async assertFieldValue(apiName: string, expected: string) {
    await expect(
      this.page.locator(SfLocators.RECORD.fieldValue(apiName))
    ).toHaveText(expected);
  }

  // ── Buttons ─────────────────────────────────────────────────────────────

  async clickButton(label: string) {
    await this.page
      .locator(SfLocators.GLOBAL.buttonByLabel(label))
      .first()
      .click();
    await this.waitForPageLoad();
  }

  async clickDiv(label: string) {
    await this.page
      .locator(SfLocators.GLOBAL.divByLabel(label))
      .first()
      .click();
    await this.waitForPageLoad();
  }

  async clickActionMenuOption(option: string) {
    await this.page.locator(SfLocators.RECORD.actionsMenu).click();
    await this.page.locator(SfLocators.RECORD.actionOption(option)).click();
    await this.waitForPageLoad();
  }

  // ── Modal ───────────────────────────────────────────────────────────────

  async waitForModal() {
    await expect(
      this.page.locator(SfLocators.MODAL.container)
    ).toBeVisible({ timeout: 10_000 });
  }
}

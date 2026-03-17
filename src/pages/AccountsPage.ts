import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { SfLocators } from '../utils/SfLocators';

export interface AccountData {
  name: string;
  phone?: string;
  website?: string;
  industry?: string;
  type?: string;
  numberOfEmployees?: string;
  description?: string;
}

export class AccountsPage extends BasePage {
  private readonly L = SfLocators.ACCOUNT;

  constructor(page: Page) { super(page); }

  async goToListView() { await this.navigateTo('/lightning/o/Account/list'); }
  async goToRecord(id: string) { await this.navigateTo(`/lightning/r/Account/${id}/view`); }

  async createAccount(data: AccountData): Promise<string | null> {
    await this.goToListView();
    await this.clickDiv('New');
    await this.waitForModal();
    await this._fillForm(data);
    await this.clickButton('Save');
    await this.waitForSuccessToast();
    await this.page.waitForURL(/\/lightning\/r\/Account\//);
    const match = this.page.url().match(/Account\/(\w+)\/view/);
    return match ? match[1] : null;
  }

  async editAccount(id: string, data: Partial<AccountData>) {
    await this.goToRecord(id);
    await this.clickButton('Edit');
    await this.waitForPageLoad();
    await this._fillForm(data);
    await this.clickButton('Save');
    await this.waitForSuccessToast();
  }

  async deleteAccount(id: string) {
    await this.goToRecord(id);
    await this.clickActionMenuOption('Delete');
    await this.page.locator(SfLocators.GLOBAL.deleteConfirm).last().click();
    await this.waitForPageLoad();
  }

  async getRelatedContacts(): Promise<string[]> {
    return this._getRelatedNames('Contacts');
  }

  async getRelatedOpportunities(): Promise<string[]> {
    return this._getRelatedNames('Opportunities');
  }

  private async _fillForm(data: Partial<AccountData>) {
    const { fields, picklists } = this.L;
    if (data.name)              await this.fillField(fields.name, data.name);
    if (data.phone)             await this.fillField(fields.phone, data.phone);
    if (data.website)           await this.fillField(fields.website, data.website);
    if (data.numberOfEmployees) await this.fillField(fields.numberOfEmployees, data.numberOfEmployees);
    if (data.description)       await this.fillTextarea(fields.description, data.description);
    if (data.industry)          await this.selectPicklist(picklists.industry, data.industry);
    if (data.type)              await this.selectPicklist(picklists.type, data.type);
  }

  private async _getRelatedNames(sectionTitle: string): Promise<string[]> {
    const container = this.page.locator(SfLocators.RELATED.listContainer(sectionTitle));
    const rows = container.locator(SfLocators.RELATED.recordLink);
    const count = await rows.count();
    const names: string[] = [];
    for (let i = 0; i < count; i++) {
      const name = await rows.nth(i).textContent();
      if (name) names.push(name.trim());
    }
    return names;
  }
}

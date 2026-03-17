import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { SfLocators } from '../utils/sfLocators';

export interface ContactData {
  firstName?: string;
  lastName: string;
  accountName?: string;
  email?: string;
  phone?: string;
  title?: string;
  department?: string;
}

export class ContactsPage extends BasePage {
  private readonly L = SfLocators.CONTACT;

  constructor(page: Page) { super(page); }

  async goToListView() { await this.navigateTo('/lightning/o/Contact/list'); }
  async goToRecord(id: string) { await this.navigateTo(`/lightning/r/Contact/${id}/view`); }

  async createContact(data: ContactData): Promise<string | null> {
    await this.goToListView();
    await this.clickDiv('New');
    await this.waitForModal();
    await this._fillForm(data);
    await this.clickButton('Save');
    await this.waitForSuccessToast();
    await this.page.waitForURL(/\/lightning\/r\/Contact\//);
    const match = this.page.url().match(/Contact\/(\w+)\/view/);
    return match ? match[1] : null;
  }

  async editContact(id: string, data: Partial<ContactData>) {
    await this.goToRecord(id);
    await this.clickButton('Edit');
    await this.waitForPageLoad();
    await this._fillForm(data);
    await this.clickButton('Save');
    await this.waitForSuccessToast();
  }

  async deleteContact(id: string) {
    await this.goToRecord(id);
    await this.clickActionMenuOption('Delete');
    await this.page.locator(SfLocators.GLOBAL.deleteConfirm).last().click();
    await this.waitForPageLoad();
  }

  async logCall(subject: string, description: string) {
    await this.page.locator(SfLocators.ACTIVITY.logCallBtn).click();
    await this.waitForPageLoad();
    await this.page.locator(SfLocators.ACTIVITY.subjectInput).fill(subject);
    await this.fillTextarea(SfLocators.CONTACT.fields.department, description);
    await this.clickButton('Save');
    await this.waitForSuccessToast();
  }

  private async _fillForm(data: Partial<ContactData>) {
    const { fields, lookups } = this.L;
    if (data.firstName)   await this.fillField(fields.firstName, data.firstName);
    if (data.lastName)    await this.fillField(fields.lastName, data.lastName);
    if (data.email)       await this.fillField(fields.email, data.email);
    if (data.phone)       await this.fillField(fields.phone, data.phone);
    if (data.title)       await this.fillField(fields.title, data.title);
    if (data.department)  await this.fillField(fields.department, data.department);
    if (data.accountName) await this.fillLookup(lookups.accountName, data.accountName);
  }
}

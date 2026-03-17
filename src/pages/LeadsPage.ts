import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { SfLocators } from '../utils/sfLocators';

export interface LeadData {
  firstName?: string;
  lastName: string;
  company: string;
  email?: string;
  phone?: string;
  leadSource?: string;
  status?: string;
}

export class LeadsPage extends BasePage {
  private readonly L = SfLocators.LEAD;

  constructor(page: Page) { super(page); }

  async goToListView() { await this.navigateTo('/lightning/o/Lead/list'); }
  async goToRecord(id: string) { await this.navigateTo(`/lightning/r/Lead/${id}/view`); }

  async clickNew() {
    await this.goToListView();
    await this.clickDiv('New');
    await this.waitForModal();
  }

  async fillNewLeadForm(data: LeadData) {
    const { fields, picklists } = this.L;
    if (data.firstName) await this.fillField(fields.firstName, data.firstName);
    await this.fillField(fields.lastName, data.lastName);
    await this.fillField(fields.company, data.company);
    if (data.email)      await this.fillField(fields.email, data.email);
    if (data.phone)      await this.fillField(fields.phone, data.phone);
    if (data.leadSource) await this.selectPicklist(picklists.leadSource, data.leadSource);
    if (data.status)     await this.selectPicklist(picklists.status, data.status);
  }

  async saveNewLead(): Promise<string | null> {
    await this.clickButton('Save');
    await this.waitForSuccessToast();
    await this.page.waitForURL(/\/lightning\/r\/Lead\//);
    const match = this.page.url().match(/Lead\/(\w+)\/view/);
    return match ? match[1] : null;
  }

  async createLead(data: LeadData): Promise<string | null> {
    await this.clickNew();
    await this.fillNewLeadForm(data);
    return this.saveNewLead();
  }

  async editLead(id: string, data: Partial<LeadData>) {
    await this.goToRecord(id);
    await this.clickButton('Edit');
    await this.waitForPageLoad();
    const { fields, picklists } = this.L;
    if (data.firstName)  await this.fillField(fields.firstName, data.firstName);
    if (data.lastName)   await this.fillField(fields.lastName, data.lastName);
    if (data.company)    await this.fillField(fields.company, data.company);
    if (data.status)     await this.selectPicklist(picklists.status, data.status);
    await this.clickButton('Save');
    await this.waitForSuccessToast();
  }

  async deleteLead(id: string) {
    await this.goToRecord(id);
    await this.clickActionMenuOption('Delete');
    await this.page.locator(SfLocators.GLOBAL.deleteConfirm).last().click();
    await this.waitForPageLoad();
  }

  async convertLead(id: string) {
    await this.goToRecord(id);
    await this.page.locator(this.L.convertBtn).first().click();
    await this.waitForPageLoad();
    await this.page.locator(this.L.convertConfirm).last().click();
    await this.waitForPageLoad();
  }

  async searchInListView(query: string) {
    await this.goToListView();
    const box = this.page.locator(SfLocators.LIST.searchBox).first();
    await box.fill(query);
    await box.press('Enter');
    await this.waitForPageLoad();
  }
}

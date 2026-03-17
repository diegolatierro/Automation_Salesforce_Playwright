import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { SfLocators } from '../utils/SfLocators';

export interface CaseData {
  subject: string;
  status?: string;
  priority?: string;
  origin?: string;
  type?: string;
  accountName?: string;
  contactName?: string;
  description?: string;
  internalComments?: string;
}

export class CasesPage extends BasePage {
  private readonly L = SfLocators.CASE;

  constructor(page: Page) { super(page); }

  async goToListView() { await this.navigateTo('/lightning/o/Case/list'); }
  async goToRecord(id: string) { await this.navigateTo(`/lightning/r/Case/${id}/view`); }

  async createCase(data: CaseData): Promise<string | null> {
    await this.goToListView();
    await this.clickDiv('New');
    await this.waitForModal();
    await this._fillForm(data);
    await this.clickButton('Save');
    await this.waitForSuccessToast();
    await this.page.waitForURL(/\/lightning\/r\/Case\//);
    const match = this.page.url().match(/Case\/(\w+)\/view/);
    return match ? match[1] : null;
  }

  async updateStatus(id: string, newStatus: string) {
    await this.goToRecord(id);
    await this.clickButton('Edit');
    await this.waitForPageLoad();
    await this.selectPicklist(this.L.picklists.status, newStatus);
    await this.clickButton('Save');
    await this.waitForSuccessToast();
  }

  async closeCase(id: string) {
    await this.updateStatus(id, 'Closed');
  }

  async escalateCase(id: string, reason: string) {
    await this.goToRecord(id);
    await this.clickButton('Edit');
    await this.waitForPageLoad();
    await this.selectPicklist(this.L.picklists.priority, 'High');
    await this.clickButton('Save');
    await this.waitForSuccessToast();
    await this.addComment(id, { body: reason, isPublic: false });
  }

  async addComment(id: string, comment: { body: string; isPublic?: boolean }) {
    await this.goToRecord(id);
    //const newBtn = 
    await this.page
    .locator(`lst-related-list-quick-link:has-text("Case Comments")`)
    .click();
    
    const newBtn = this.page.locator(SfLocators.RELATED.newBtnInList);
    await newBtn.click();

    await this.waitForPageLoad();
    await this.fillTextarea(this.L.fields.commentBody, comment.body);
    /*if (comment.isPublic !== undefined) {
      const cb = this.page.locator(this.L.isPublishedCheckbox);
      const checked = await cb.isChecked();
      if (comment.isPublic && !checked)  await cb.check();
      if (!comment.isPublic && checked)  await cb.uncheck();
    }*/
    await this.clickButton('Save');
    await this.waitForSuccessToast();
  }

  async deleteCase(id: string) {
    await this.goToRecord(id);
    await this.clickActionMenuOption('Delete');
    await this.page.locator(SfLocators.GLOBAL.deleteConfirm).last().click();
    await this.waitForPageLoad();
  }

  async getCaseNumber(): Promise<string> {
    return this.getFieldValue(this.L.displayFields.caseNumber);
  }

  async assertStatus(expected: string) {
    await this.goToDetailsTab();
    await expect(
      this.page.locator(SfLocators.RECORD.fieldValue(this.L.displayFields.status))
    ).toHaveText(expected);
  }

  async assertPriority(expected: string) {
    await this.goToDetailsTab();
    await expect(
      this.page.locator(SfLocators.RECORD.fieldValue(this.L.displayFields.priority))
    ).toHaveText(expected);
  }

  private async _fillForm(data: Partial<CaseData>) {
    const { fields, picklists, lookups } = this.L;
    await this.fillField(fields.subject, data.subject ?? '');
    if (data.status)           await this.selectPicklist(picklists.status, data.status);
    if (data.priority)         await this.selectPicklist(picklists.priority, data.priority);
    if (data.origin)           await this.selectPicklist(picklists.origin, data.origin);
    if (data.type)             await this.selectPicklist(picklists.type, data.type);
    if (data.accountName)      await this.fillLookup(lookups.accountName, data.accountName);
    if (data.contactName)      await this.fillLookup(lookups.contactName, data.contactName);
    if (data.description)      await this.fillTextarea(fields.description, data.description);
    if (data.internalComments) await this.fillTextarea(fields.internalComments, data.internalComments);
  }
}

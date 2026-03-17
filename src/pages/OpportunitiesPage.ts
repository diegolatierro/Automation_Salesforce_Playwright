import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { SfLocators } from '../utils/sfLocators';

export interface OpportunityData {
  name: string;
  stage: string;
  closeDate: string;
  amount?: string;
  accountName?: string;
  type?: string;
  description?: string;
}

export class OpportunitiesPage extends BasePage {
  private readonly L = SfLocators.OPPORTUNITY;

  constructor(page: Page) { super(page); }

  async goToListView() { await this.navigateTo('/lightning/o/Opportunity/list'); }
  async goToRecord(id: string) { await this.navigateTo(`/lightning/r/Opportunity/${id}/view`); }

  async createOpportunity(data: OpportunityData): Promise<string | null> {
    await this.goToListView();
    await this.clickDiv('New');
    await this.waitForModal();
    await this._fillForm(data);
    await this.clickButton('Save');
    await this.waitForSuccessToast();
    await this.page.waitForURL(/\/lightning\/r\/Opportunity\//);
    const match = this.page.url().match(/Opportunity\/(\w+)\/view/);
    return match ? match[1] : null;
  }

  async updateStage(id: string, newStage: string) {
    await this.goToRecord(id);
    const pathBtn = this.page.locator(SfLocators.RECORD.stagePathItem(newStage));
    if (await pathBtn.isVisible()) {
      await pathBtn.click();
      await this.clickButton('Mark Stage as Complete');
    } else {
      await this.clickButton('Edit');
      await this.selectPicklist(this.L.picklists.stage, newStage);
      await this.clickButton('Save');
    }
    await this.waitForSuccessToast();
  }

  private async _fillForm(data: Partial<OpportunityData>) {
    const { fields, picklists, lookups } = this.L;
    if (data.name)        await this.fillField(fields.name, data.name);
    if (data.closeDate)   await this.fillField(fields.closeDate, data.closeDate);
    if (data.amount)      await this.fillField(fields.amount, data.amount);
    if (data.description) await this.fillTextarea(fields.description, data.description);
    if (data.stage)       await this.selectPicklist(picklists.stage, data.stage);
    if (data.type)        await this.selectPicklist(picklists.type, data.type);
    if (data.accountName) await this.fillLookup(lookups.accountName, data.accountName);
  }
}

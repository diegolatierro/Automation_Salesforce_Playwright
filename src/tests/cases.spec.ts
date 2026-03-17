import { test, expect } from '../fixtures';
import { TestData } from '../utils/testData';
import { SfLocators } from '../utils/SfLocators';

test.describe('Cases — CRUD & Lifecycle', () => {
  test('CREATE: new case with required fields', async ({ casesPage }) => {
    const data = TestData.case();
    const id = await casesPage.createCase(data);
    expect(id).toBeTruthy();
    //const caseNumber = await casesPage.getCaseNumber();
    //expect(caseNumber).toMatch(/^\d+$/);
  });

  test('UPDATE: escalate case priority', async ({ casesPage }) => {
    const data = TestData.case({ priority: 'Medium' });
    const id = (await casesPage.createCase(data))!;

    await casesPage.escalateCase(id, 'Customer is blocked — escalating to High priority.');

    await casesPage.goToRecord(id);
    await casesPage.assertPriority('High');
    /*await expect(
      casesPage['page'].locator(SfLocators.RECORD.fieldValue('Priority'))
    ).toHaveText('High');*/
  });

  test('CLOSE: case status becomes Closed', async ({ casesPage }) => {
    const data = TestData.case({ status: 'New' });
    const id = (await casesPage.createCase(data))!;
    await casesPage.closeCase(id);
    await casesPage.goToRecord(id);
    await casesPage.assertStatus('Closed');
  });

  test('DELETE: case is removed', async ({ casesPage }) => {
    const data = TestData.case();
    const id = (await casesPage.createCase(data))!;
    await casesPage.deleteCase(id);
    await expect(casesPage['page']).toHaveURL(/\/lightning\/o\/Case\/list/);
  });
});

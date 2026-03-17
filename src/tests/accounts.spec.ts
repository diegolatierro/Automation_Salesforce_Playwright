import { test, expect } from '../fixtures';
import { TestData } from '../utils/testData';
import { SfLocators } from '../utils/SfLocators';

test.describe('Accounts — CRUD', () => {
  test('CREATE: new account', async ({ accountsPage }) => {
    const data = TestData.account();
    const id = await accountsPage.createAccount(data);
    expect(id).toBeTruthy();
  });

  test('UPDATE: change account industry', async ({ accountsPage }) => {
    const data = TestData.account({ industry: 'Technology' });
    const id = (await accountsPage.createAccount(data))!;

    await accountsPage.editAccount(id, { industry: 'Finance' });
    await accountsPage.goToRecord(id);
    await expect(
      accountsPage['page'].locator(SfLocators.RECORD.fieldValue('Industry'))
    ).toHaveText('Finance');
  });

  test('DELETE: account is removed', async ({ accountsPage }) => {
    const data = TestData.account();
    const id = (await accountsPage.createAccount(data))!;
    await accountsPage.deleteAccount(id);
    await expect(accountsPage['page']).toHaveURL(/\/lightning\/o\/Account\/list/);
  });
});

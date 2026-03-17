/**
 * contacts.spec.ts — CRUD tests for Contacts
 */

import { test, expect } from '../fixtures';
import { TestData } from '../utils/testData';

test.describe('Contacts — CRUD', () => {
  test('CREATE: new contact', async ({ contactsPage }) => {
    const data = TestData.contact();
    const id = await contactsPage.createContact(data);
    expect(id).toBeTruthy();
  });

  test('UPDATE: change contact title', async ({ contactsPage }) => {
    const data = TestData.contact({ title: 'Developer' });
    const id = (await contactsPage.createContact(data))!;

    await contactsPage.editContact(id, { title: 'Senior Developer' });

    await contactsPage.goToRecord(id);
    await contactsPage.assertFieldValue('Title', 'Senior Developer');
  });

  test('DELETE: contact is removed', async ({ contactsPage }) => {
    const data = TestData.contact();
    const id = (await contactsPage.createContact(data))!;

    await contactsPage.deleteContact(id);
    await expect(contactsPage['page']).toHaveURL(/\/lightning\/o\/Contact\/list/);
  });
});

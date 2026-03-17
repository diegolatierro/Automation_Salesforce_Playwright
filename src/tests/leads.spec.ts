/**
 * leads.spec.ts
 *
 * Full CRUD test suite for Salesforce Leads.
 * Demonstrates the framework in action.
 */

import { test, expect } from '../fixtures';
import { TestData } from '../utils/testData';

test.describe('Leads — CRUD', () => {
  let createdLeadId: string | null;

  test('CREATE: new lead appears in list view', async ({ leadsPage }) => {
    const data = TestData.lead({ leadSource: 'Web' });

    createdLeadId = await leadsPage.createLead(data);

    expect(createdLeadId).toBeTruthy();
    await leadsPage.assertFieldValue('LastName', data.lastName);
    await leadsPage.assertFieldValue('Company', data.company);
  });

  test('READ: lead detail shows correct data', async ({ leadsPage }) => {
    // Re-use id from previous test (or create a fresh one)
    const data = TestData.lead();
    const id = await leadsPage.createLead(data);

    await leadsPage.goToRecord(id!);

    await leadsPage.assertFieldValue('LastName', data.lastName);
    await leadsPage.assertFieldValue('Company', data.company);
  });

  test('UPDATE: change lead status', async ({ leadsPage }) => {
    const data = TestData.lead();
    const id = await leadsPage.createLead(data);

    await leadsPage.editLead(id!, { status: 'Working - Contacted' });

    await leadsPage.goToRecord(id!);
    await leadsPage.assertFieldValue('Status', 'Working - Contacted');
  });

  test('DELETE: lead is removed', async ({ leadsPage }) => {
    const data = TestData.lead();
    const id = await leadsPage.createLead(data);

    await leadsPage.deleteLead(id!);

    // After delete, should be back on list view — not on the record
    await expect(leadsPage['page']).toHaveURL(/\/lightning\/o\/Lead\/list/);
  });
});

/**
 * hybrid-lead-flow.spec.ts
 *
 * Demonstrates the 4 hybrid UI+API patterns:
 *
 *  Pattern A — API setup → UI validation
 *    Create a Lead via API (instant), open it in the browser and assert UI renders correctly.
 *    Use when: you want to test how SF displays data, not how you enter it.
 *
 *  Pattern B — UI action → API verification
 *    Fill the "New Lead" form in the browser, then query via API to confirm the record was
 *    actually saved with the right field values (not just that the UI showed a toast).
 *    Use when: you want to test the UI save path end-to-end.
 *
 *  Pattern C — Bulk API setup → single UI flow
 *    Create 20 leads via one API call, then test the list view / search / bulk actions in UI.
 *    Use when: you need volume data but don't want to click "New" 20 times.
 *
 *  Pattern D — Full E2E with API teardown
 *    Mix UI and API freely throughout the test; clean up everything at the end via API
 *    (no need to click Delete in the browser for teardown).
 *    Use when: full cycle tests where cleanup speed matters.
 */

import { test, expect } from '@playwright/test';
import { LeadsPage } from '../pages/LeadsPage';
import { SalesforceApiClient } from '../utils/sfApi';
import { TestData } from '../utils/testData';

const ts = () => Date.now();

// Each test gets its own API client so cleanup is scoped per test
test.describe('Hybrid UI + API patterns', () => {

  // ── Pattern A: API setup → UI validation ──────────────────────────────────
  test('A — create via API, validate in UI', async ({ page }) => {
    const api = new SalesforceApiClient();
    const leadsPage = new LeadsPage(page);

    // Create record instantly via API — no browser interaction needed
    const leadData = {
      FirstName: 'ApiFirst',
      LastName: `ApiLast_${ts()}`,
      Company: `ApiCo_${ts()}`,
      Email: `api_${ts()}@example.com`,
      LeadSource: 'Web',
      Status: 'Open - Not Contacted',
    };

    const id = await api.createRecord('Lead', leadData);

    // Navigate directly to the record in the browser
    await leadsPage.goToRecord(id);

    // Assert the UI renders the API-created data correctly
    await leadsPage.assertFieldValue('LastName', leadData.LastName);
    await leadsPage.assertFieldValue('Company', leadData.Company);

    // Cleanup via API — no browser clicks needed
    await api.cleanup();
  });

  // ── Pattern B: UI action → API verification ───────────────────────────────
  test('B — create via UI, verify field values via API', async ({ page }) => {
    const api = new SalesforceApiClient();
    const leadsPage = new LeadsPage(page);

    const data = TestData.lead({ leadSource: 'Phone' });
    const id = await leadsPage.createLead(data);
    expect(id).toBeTruthy();

    // Verify the actual saved values via API — not just what the UI shows
    const saved = await api.getById<{
      LastName: string;
      Company: string;
      LeadSource: string;
    }>('Lead', id!, ['Id', 'LastName', 'Company', 'LeadSource', 'Status']);

    expect(saved.LastName).toBe(data.lastName);
    expect(saved.Company).toBe(data.company);
    expect(saved.LeadSource).toBe('Phone');

    await api.deleteRecord('Lead', id!);
  });

  // ── Pattern C: Bulk API setup → UI list view test ─────────────────────────
  test('C — bulk create 10 leads via API, test list view search', async ({ page }) => {
    const api = new SalesforceApiClient();
    const leadsPage = new LeadsPage(page);

    const uniqueTag = `BulkTest_${ts()}`;

    // Create 10 leads in a single API call
    const bulkLeads = Array.from({ length: 10 }, (_, i) => ({
      FirstName: `Bulk${i}`,
      LastName: `${uniqueTag}_${i}`,
      Company: `BulkCo_${i}_${ts()}`,
      Status: 'Open - Not Contacted',
    }));

    const ids = await api.bulkCreate('Lead', bulkLeads);
    expect(ids).toHaveLength(10);

    // Now test the UI: search for our bulk tag
    await leadsPage.searchInListView(uniqueTag);

    // At least some of our records should appear
    const rows = page.locator(`tr:has-text("${uniqueTag}")`);
    await expect(rows.first()).toBeVisible({ timeout: 15_000 });

    // Cleanup all 10 at once
    await api.cleanup();
  });

  // ── Pattern D: Mixed E2E with API teardown ────────────────────────────────
  test('D — full cycle: API setup, UI update, API assert, API teardown', async ({ page }) => {
    const api = new SalesforceApiClient();
    const leadsPage = new LeadsPage(page);

    // 1. API: create Lead
    const id = await api.createRecord('Lead', {
      FirstName: 'CycleTest',
      LastName: `CycleLast_${ts()}`,
      Company: `CycleCo_${ts()}`,
      Status: 'Open - Not Contacted',
    });

    // 2. UI: open the record and change status
    await leadsPage.goToRecord(id);
    await leadsPage.editLead(id, { status: 'Working - Contacted' });

    // 3. API: verify the status change was persisted
    const updated = await api.getById<{ Status: string }>(
      'Lead', id, ['Id', 'Status']
    );
    expect(updated.Status).toBe('Working - Contacted');

    // 4. API: add a follow-up task linked to the lead
    await api.createRecord('Task', {
      WhoId: id,
      Subject: 'Follow up call',
      Status: 'Not Started',
      Priority: 'Normal',
      ActivityDate: new Date(Date.now() + 7 * 86400000)
        .toISOString()
        .split('T')[0],
    });

    // 5. UI: verify the task appears in the activity timeline
    await leadsPage.goToRecord(id);
    await expect(
      page.locator('.activityItem, [data-aura-class="forceActivityItem"]')
        .filter({ hasText: 'Follow up call' })
        .first()
    ).toBeVisible({ timeout: 10_000 });

    // 6. API teardown — deletes Lead + Task, no browser clicks
    await api.cleanup();
  });

});

// ── Utility: SOQL query example ───────────────────────────────────────────────
test.describe('API-only: SOQL queries', () => {
  test('query leads created today', async () => {
    const api = new SalesforceApiClient();

    const today = new Date().toISOString().split('T')[0];

    const leads = await api.query<{
      Id: string;
      LastName: string;
      Company: string;
      CreatedDate: string;
    }>(
      `SELECT Id, LastName, Company, CreatedDate
       FROM Lead
       WHERE CreatedDate >= ${today}T00:00:00Z
       ORDER BY CreatedDate DESC
       LIMIT 20`
    );

    console.log(`Found ${leads.length} leads created today`);
    // This is a read-only query — nothing to clean up
  });

  test('find open high-priority cases', async () => {
    const api = new SalesforceApiClient();

    const cases = await api.findBy<{
      Id: string;
      Subject: string;
      Priority: string;
    }>(
      'Case',
      { Status: 'New', Priority: 'High' },
      ['Id', 'Subject', 'Priority', 'CreatedDate'],
      10
    );

    console.log(`Found ${cases.length} open high-priority cases`);
    cases.forEach(c => console.log(`  [${c.Id}] ${c.Subject}`));
  });
});

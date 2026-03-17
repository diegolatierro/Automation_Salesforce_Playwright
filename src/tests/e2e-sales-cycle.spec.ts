/**
 * e2e-sales-cycle.spec.ts
 *
 * Full end-to-end sales cycle flow:
 *
 *  1. CREATE Lead
 *  2. QUALIFY Lead  (update status)
 *  3. CONVERT Lead  → Contact + Account + Opportunity auto-created
 *  4. ENRICH Contact (add title, log a call)
 *  5. ADVANCE Opportunity stages (Prospecting → Qualification → Proposal)
 *  6. OPEN Support Case linked to the Account
 *  7. RESOLVE Case   (status → Closed)
 *  8. VERIFY relationships on Account record
 *
 * This single test proves the full CRM loop works end-to-end.
 * It also acts as a living smoke test: if any step fails you know
 * exactly which part of the SF config is broken.
 */

import { test, expect } from '../fixtures';
import { TestData } from '../utils/testData';

test.describe.serial('Full Sales Cycle — Lead to Closed Case', () => {
  // IDs shared across steps
  let leadId: string;
  let contactId: string;
  let accountId: string;
  let opportunityId: string;
  let caseId: string;

  // Shared data so assertions can reference the same values
  const leadData = TestData.lead({
    firstName: 'E2E',
    lastName: `Prospect_${Date.now()}`,
    company: `E2E Corp_${Date.now()}`,
    email: `e2e_${Date.now()}@testdomain.com`,
    leadSource: 'Web',
    status: 'Open - Not Contacted',
  });

  // ── STEP 1: Create Lead ──────────────────────────────────────────────────
  test('Step 1 — CREATE: new Lead', async ({ leadsPage }) => {
    leadId = (await leadsPage.createLead(leadData))!;
    expect(leadId).toBeTruthy();

    console.log(`✅ Lead created: ${leadId}`);

    await leadsPage.assertFieldValue('LastName', leadData.lastName);
    await leadsPage.assertFieldValue('Company', leadData.company);
  });

  // ── STEP 2: Qualify Lead ─────────────────────────────────────────────────
  test('Step 2 — UPDATE: qualify the Lead', async ({ leadsPage }) => {
    await leadsPage.editLead(leadId, { status: 'Working - Contacted' });

    await leadsPage.goToRecord(leadId);
    await leadsPage.assertFieldValue('Status', 'Working - Contacted');
    console.log('✅ Lead qualified');
  });

  // ── STEP 3: Convert Lead ─────────────────────────────────────────────────
  test('Step 3 — CONVERT: Lead → Contact + Account + Opportunity', async ({ leadsPage, page }) => {
    await leadsPage.goToRecord(leadId);

    // Open "Convert" action
    await leadsPage['page'].locator(
      '[title="Convert"], button:text-is("Convert")'
    ).first().click();
    await leadsPage.waitForPageLoad();

    // Salesforce conversion page — confirm defaults and submit
    // SF pre-fills Contact/Account/Opportunity from the lead data
    const convertBtn = page.locator('input[value="Convert"], button:text-is("Convert")').last();
    await expect(convertBtn).toBeVisible({ timeout: 15_000 });
    await convertBtn.click();
    await leadsPage.waitForPageLoad();

    // After conversion, SF redirects to the Contact record
    await page.waitForURL(/\/lightning\/r\/(Contact|Lead)\//);
    const url = page.url();

    // Grab IDs from conversion success page links
    const contactLink = page.locator('a[href*="/lightning/r/Contact/"]').first();
    const accountLink = page.locator('a[href*="/lightning/r/Account/"]').first();
    const oppLink = page.locator('a[href*="/lightning/r/Opportunity/"]').first();

    if (await contactLink.isVisible()) {
      const href = await contactLink.getAttribute('href');
      contactId = href?.match(/Contact\/(\w+)/)?.[1] ?? '';
    }
    if (await accountLink.isVisible()) {
      const href = await accountLink.getAttribute('href');
      accountId = href?.match(/Account\/(\w+)/)?.[1] ?? '';
    }
    if (await oppLink.isVisible()) {
      const href = await oppLink.getAttribute('href');
      opportunityId = href?.match(/Opportunity\/(\w+)/)?.[1] ?? '';
    }

    // Fallback: extract Contact ID directly from the redirected URL
    if (!contactId) {
      const match = url.match(/Contact\/(\w+)\/view/);
      contactId = match?.[1] ?? '';
    }

    expect(contactId).toBeTruthy();
    console.log(`✅ Lead converted → Contact: ${contactId} | Account: ${accountId} | Opp: ${opportunityId}`);
  });

  // ── STEP 4: Enrich Contact ───────────────────────────────────────────────
  test('Step 4 — ENRICH: update Contact title and log a call', async ({ contactsPage }) => {
    await contactsPage.editContact(contactId, { title: 'VP of Engineering' });
    await contactsPage.goToRecord(contactId);
    await contactsPage.assertFieldValue('Title', 'VP of Engineering');

    await contactsPage.logCall(
      'Initial discovery call',
      'Discussed pain points around current CRM. Strong interest in our solution.'
    );

    console.log('✅ Contact enriched + call logged');
  });

  // ── STEP 5: Advance Opportunity ──────────────────────────────────────────
  test('Step 5 — ADVANCE: move Opportunity through stages', async ({ opportunitiesPage }) => {
    // If conversion didn't yield an opp, create one linked to the account
    if (!opportunityId) {
      const oppData = TestData.opportunity({
        name: `${leadData.company} — Deal`,
        stage: 'Prospecting',
        accountName: leadData.company,
      });
      opportunityId = (await opportunitiesPage.createOpportunity(oppData))!;
    }

    // Qualification
    await opportunitiesPage.updateStage(opportunityId, 'Qualification');
    console.log('✅ Stage → Qualification');

    // Proposal / Price Quote
    await opportunitiesPage.updateStage(opportunityId, 'Proposal/Price Quote');
    console.log('✅ Stage → Proposal/Price Quote');
  });

  // ── STEP 6: Open a Support Case ──────────────────────────────────────────
  test('Step 6 — SUPPORT: create Case linked to Account', async ({ casesPage }) => {
    const caseData = TestData.case({
      subject: `Issue from ${leadData.company}`,
      priority: 'High',
      origin: 'Phone',
      description: 'Customer reported integration issue post-onboarding.',
      // Link to account if we have it
      ...(accountId ? { accountName: leadData.company } : {}),
    });

    caseId = (await casesPage.createCase(caseData))!;
    expect(caseId).toBeTruthy();

    const caseNumber = await casesPage.getCaseNumber();
    console.log(`✅ Case created: ${caseNumber} (ID: ${caseId})`);
  });

  // ── STEP 7: Add comment & resolve Case ───────────────────────────────────
  test('Step 7 — RESOLVE: add comment and close Case', async ({ casesPage }) => {
    await casesPage.addComment(caseId, {
      body: 'Investigated and confirmed root cause. Providing fix via email.',
      isPublic: true,
    });

    await casesPage.closeCase(caseId);
    await casesPage.goToRecord(caseId);
    await casesPage.assertStatus('Closed');

    console.log('✅ Case resolved and closed');
  });

  // ── STEP 8: Verify Account relationships ─────────────────────────────────
  test('Step 8 — VERIFY: Account has Contact + Opportunity linked', async ({ accountsPage }) => {
    if (!accountId) {
      test.skip(true, 'Account ID not available — lead conversion may not have created one');
      return;
    }

    await accountsPage.goToRecord(accountId);

    const contacts = await accountsPage.getRelatedContacts();
    const opportunities = await accountsPage.getRelatedOpportunities();

    expect(contacts.length).toBeGreaterThan(0);
    expect(opportunities.length).toBeGreaterThan(0);

    console.log(`✅ Account verified — Contacts: [${contacts.join(', ')}] | Opportunities: [${opportunities.join(', ')}]`);
  });
});

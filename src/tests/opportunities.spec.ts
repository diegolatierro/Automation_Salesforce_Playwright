/**
 * opportunities.spec.ts
 *
 * Example tests for Salesforce Opportunities.
 */

import { test, expect } from '../fixtures';
import { TestData } from '../utils/testData';

test.describe('Opportunities', () => {
  test('CREATE: opportunity with required fields', async ({ opportunitiesPage }) => {
    const data = TestData.opportunity();
    const id = await opportunitiesPage.createOpportunity(data);

    expect(id).toBeTruthy();
  });

  test('UPDATE: move opportunity to next stage', async ({ opportunitiesPage }) => {
    const data = TestData.opportunity({ stage: 'Prospecting' });
    const id = await opportunitiesPage.createOpportunity(data);

    await opportunitiesPage.updateStage(id!, 'Qualification');

    await opportunitiesPage.goToRecord(id!);
    // Stage is visible in the path component
    const stagePath = opportunitiesPage['page'].locator(
      '.slds-path__item.slds-is-current, [data-path-item].slds-is-current'
    );
    await expect(stagePath).toContainText('Qualification');
  });
});

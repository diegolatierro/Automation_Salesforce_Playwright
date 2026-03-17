/**
 * fixtures/index.ts
 *
 * Playwright custom fixtures that inject all page objects into tests.
 * Usage:
 *   import { test, expect } from '@fixtures/index';
 *   test('...', async ({ leadsPage, opportunitiesPage }) => { ... });
 */

import { test as base } from '@playwright/test';
import { LeadsPage } from '../pages/LeadsPage';
import { ContactsPage } from '../pages/ContactsPage';
import { AccountsPage } from '../pages/AccountsPage';
import { OpportunitiesPage } from '../pages/OpportunitiesPage';
import { CasesPage } from '../pages/CasesPage';

type SalesforceFixtures = {
  leadsPage: LeadsPage;
  contactsPage: ContactsPage;
  accountsPage: AccountsPage;
  opportunitiesPage: OpportunitiesPage;
  casesPage: CasesPage;
};

export const test = base.extend<SalesforceFixtures>({
  leadsPage: async ({ page }, use) => use(new LeadsPage(page)),
  contactsPage: async ({ page }, use) => use(new ContactsPage(page)),
  accountsPage: async ({ page }, use) => use(new AccountsPage(page)),
  opportunitiesPage: async ({ page }, use) => use(new OpportunitiesPage(page)),
  casesPage: async ({ page }, use) => use(new CasesPage(page)),
});

export { expect } from '@playwright/test';


export { api } from '../utils/sfApi';

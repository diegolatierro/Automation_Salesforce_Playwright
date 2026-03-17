/**
 * testData.ts — factory functions for all SF objects
 */

import { LeadData } from '../pages/LeadsPage';
import { ContactData } from '../pages/ContactsPage';
import { AccountData } from '../pages/AccountsPage';
import { OpportunityData } from '../pages/OpportunitiesPage';
import { CaseData } from '../pages/CasesPage';

const ts = () => Date.now();

export const TestData = {
  lead: (overrides?: Partial<LeadData>): LeadData => ({
    firstName: 'TestFirst',
    lastName: `TestLast_${ts()}`,
    company: `TestCo_${ts()}`,
    email: `test_${ts()}@example.com`,
    phone: '555-0100',
    leadSource: 'Web',
    status: 'Open - Not Contacted',
    ...overrides,
  }),

  contact: (overrides?: Partial<ContactData>): ContactData => ({
    firstName: 'ContactFirst',
    lastName: `ContactLast_${ts()}`,
    email: `contact_${ts()}@example.com`,
    phone: '555-0200',
    title: 'QA Engineer',
    ...overrides,
  }),

  account: (overrides?: Partial<AccountData>): AccountData => ({
    name: `TestAccount_${ts()}`,
    phone: '555-0300',
    industry: 'Technology',
    type: 'Prospect',
    ...overrides,
  }),

  opportunity: (overrides?: Partial<OpportunityData>): OpportunityData => ({
    name: `Test Opp ${ts()}`,
    stage: 'Prospecting',
    closeDate: futureDate(30),
    amount: '10000',
    ...overrides,
  }),

  case: (overrides?: Partial<CaseData>): CaseData => ({
    subject: `Test Case ${ts()}`,
    status: 'New',
    priority: 'Medium',
    origin: 'Web',
    description: 'Automated test case — safe to delete',
    ...overrides,
  }),
};

function futureDate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${mm}/${dd}/${yyyy}`;
}

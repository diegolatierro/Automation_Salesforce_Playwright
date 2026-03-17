/**
 * SalesforceApiClient
 *
 * Thin wrapper around jsforce that provides:
 *  - Singleton connection (login once, reuse across the test suite)
 *  - Typed CRUD helpers for any SF object
 *  - SOQL query helper
 *  - Bulk create for large test data sets
 *  - afterAll cleanup tracker (auto-delete records created during a test)
 *
 * Usage in a test:
 *   import { api } from '@utils/sfApi';
 *   const id = await api.createRecord('Lead', { LastName: 'Foo', Company: 'Bar' });
 *   await api.deleteRecord('Lead', id);
 */

import * as jsforce from 'jsforce';
import * as dotenv from 'dotenv';

dotenv.config();

// ── Types ────────────────────────────────────────────────────────────────────

export type SObjectName =
  | 'Lead'
  | 'Contact'
  | 'Account'
  | 'Opportunity'
  | 'Case'
  | 'Task'
  | 'Event'
  | string; // allow custom objects

export interface ApiRecord {
  Id?: string;
  [field: string]: unknown;
}

// ── Connection singleton ─────────────────────────────────────────────────────

let _conn: jsforce.Connection | null = null;

async function getConnection(): Promise<jsforce.Connection> {
  if (_conn) return _conn;

  const loginUrl = process.env.SF_LOGIN_URL ?? 'https://login.salesforce.com';
  const username = process.env.SF_USERNAME!;
  const password = process.env.SF_PASSWORD!;
  // Security token is appended to password for standard auth outside a trusted IP range
  const token = process.env.SF_SECURITY_TOKEN ?? '';

  _conn = new jsforce.Connection({ loginUrl });
  await _conn.login(username, password + token);

  console.log(`🔌 jsforce connected to ${_conn.instanceUrl}`);
  return _conn;
}

// ── SalesforceApiClient ──────────────────────────────────────────────────────

export class SalesforceApiClient {
  /** Records created during this client's lifetime, tracked for cleanup */
  private _created: Array<{ type: SObjectName; id: string }> = [];

  // ── CRUD ───────────────────────────────────────────────────────────────

  /**
   * Create a single record. Returns the new record ID.
   */
  async createRecord(sobject: SObjectName, data: ApiRecord): Promise<string> {
    const conn = await getConnection();
    const result = await conn.sobject(sobject).create(data);

    if (!result.success) {
      throw new Error(
        `Failed to create ${sobject}: ${(result as any).errors?.join(', ')}`
      );
    }

    const id = result.id as string;
    this._created.push({ type: sobject, id });
    return id;
  }

  /**
   * Update fields on an existing record.
   */
  async updateRecord(
    sobject: SObjectName,
    id: string,
    data: ApiRecord
  ): Promise<void> {
    const conn = await getConnection();
    const result = await conn.sobject(sobject).update({ Id: id, ...data });

    if (!result.success) {
      throw new Error(
        `Failed to update ${sobject} ${id}: ${(result as any).errors?.join(', ')}`
      );
    }
  }

  /**
   * Delete a record by ID.
   */
  async deleteRecord(sobject: SObjectName, id: string): Promise<void> {
    const conn = await getConnection();
    await conn.sobject(sobject).delete(id);
  }

  /**
   * Fetch a single record by ID. Pass field names to retrieve.
   */
  async getById<T extends ApiRecord = ApiRecord>(
    sobject: SObjectName,
    id: string,
    fields: string[] = ['Id', 'Name']
  ): Promise<T> {
    const conn = await getConnection();
    return conn.sobject(sobject).retrieve(id) as Promise<T>;
  }

  // ── Query ─────────────────────────────────────────────────────────────

  /**
   * Run a SOQL query. Returns typed array of records.
   *
   * Example:
   *   await api.query<{ Id: string; Name: string }>(
   *     "SELECT Id, Name FROM Lead WHERE LastName LIKE 'Test%' LIMIT 10"
   *   );
   */
  async query<T extends ApiRecord = ApiRecord>(soql: string): Promise<T[]> {
    const conn = await getConnection();
    const result = await conn.query<T>(soql);
    return result.records;
  }

  /**
   * Convenience: find records by a simple field=value match.
   */
  async findBy<T extends ApiRecord = ApiRecord>(
    sobject: SObjectName,
    conditions: Record<string, string | number | boolean>,
    fields: string[] = ['Id', 'Name'],
    limit = 50
  ): Promise<T[]> {
    const where = Object.entries(conditions)
      .map(([k, v]) => `${k} = '${String(v).replace(/'/g, "\\'")}'`)
      .join(' AND ');
    const soql = `SELECT ${fields.join(', ')} FROM ${sobject} WHERE ${where} LIMIT ${limit}`;
    return this.query<T>(soql);
  }

  // ── Bulk helpers ──────────────────────────────────────────────────────

  /**
   * Create multiple records in one API call (max 200 per SF limit).
   * Returns array of new IDs in the same order as the input.
   */
  async bulkCreate(
    sobject: SObjectName,
    records: ApiRecord[]
  ): Promise<string[]> {
    const conn = await getConnection();
    const results = await conn.sobject(sobject).create(records as any[]);
    const resultArr = Array.isArray(results) ? results : [results];

    const ids: string[] = [];
    for (const r of resultArr) {
      if (!r.success) {
        throw new Error(`Bulk create failed: ${(r as any).errors?.join(', ')}`);
      }
      const id = r.id as string;
      ids.push(id);
      this._created.push({ type: sobject, id });
    }
    return ids;
  }

  /**
   * Delete multiple records at once.
   */
  async bulkDelete(sobject: SObjectName, ids: string[]): Promise<void> {
    const conn = await getConnection();
    await conn.sobject(sobject).delete(ids);
  }

  // ── Cleanup tracker ───────────────────────────────────────────────────

  /**
   * Delete all records that were created via this client instance.
   * Call in afterAll / afterEach to keep the org clean.
   *
   * Example:
   *   afterAll(async () => api.cleanup());
   */
  async cleanup(): Promise<void> {
    if (this._created.length === 0) return;

    // Group by object type for efficient bulk deletes
    const byType = new Map<SObjectName, string[]>();
    for (const { type, id } of this._created) {
      if (!byType.has(type)) byType.set(type, []);
      byType.get(type)!.push(id);
    }

    for (const [type, ids] of byType) {
      try {
        await this.bulkDelete(type, ids);
        console.log(`🗑️  Deleted ${ids.length} ${type} records`);
      } catch (err) {
        console.warn(`⚠️  Could not delete some ${type} records:`, err);
      }
    }

    this._created = [];
  }
}

/**
 * Pre-instantiated singleton for use in tests.
 * Shares the same tracked-records list across the file.
 */
export const api = new SalesforceApiClient();

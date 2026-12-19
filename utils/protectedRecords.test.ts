import { test, expect } from 'bun:test';
import { readFileSync } from 'node:fs';
import { protectedRecords } from '../core/persistence/protectedRecords';

// Test storage orchestration independently of device key management.
async function fixture() {
  const rows = new Map([['profile', 'Private example'], ['photo', 'A'.repeat(380000)], ['rc_user_id', 'rc_existing']]);
  const db = {
    async getAllKeys() { return [...rows.keys()]; },
    async getItem(k: string) { return rows.get(k) ?? null; },
    async setItem(k: string, value: string) { rows.set(k, value); },
    async removeItem(k: string) { rows.delete(k); },
    async multiRemove(names: readonly string[]) { names.forEach(k => rows.delete(k)); },
  };
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  const bytes = (s: string) => new TextEncoder().encode(s);
  const codec = {
    async seal(name: string, value: string) {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const sealed = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: bytes(name) }, key, bytes(value));
      return Buffer.concat([Buffer.from(iv), Buffer.from(sealed)]).toString('base64');
    },
    async open(name: string, raw: string) {
      const b = Buffer.from(raw, 'base64');
      const data = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0,12), additionalData: bytes(name) }, key, b.subarray(12));
      return new TextDecoder().decode(data);
    },
  };
  return { rows, db, codec };
}

test('upgrade serializes concurrent readers, retains subscriber ID and protects photo copies', async () => {
  const { rows, db, codec } = await fixture();
  let count = 0;
  const records = protectedRecords(db, async () => { count++; return codec; });
  expect(await Promise.all([records.getItem('profile'), records.getItem('rc_user_id')])).toEqual(['Private example','rc_existing']);
  expect(count).toBe(1);
  expect(await records.getItem('photo')).toHaveLength(380000);
  expect([...rows.values()].every(item => item.startsWith('rr:aes1:'))).toBe(true);
  await records.setItem('note', '日記 🌱');
  expect(rows.get('note')).not.toContain('日記');
  const restart = protectedRecords(db, async fresh => { expect(fresh).toBe(false); return codec; });
  expect(await restart.getItem('note')).toEqual('日記 🌱');
  await restart.multiRemove(await restart.getAllKeys());
  expect(await restart.getAllKeys()).toHaveLength(0);
  expect(await restart.getItem('profile')).toBeNull();
});

test('a failed migration resumes without replacing existing encrypted rows', async () => {
  const { db, codec, rows } = await fixture();
  const records = protectedRecords(db, async fresh => fresh ? { ...codec, seal: async (k,v) => {
    if (k === 'photo') throw Error('full');
    return codec.seal(k,v);
  } } : codec);
  await expect(records.setItem('new', 'private')).rejects.toThrow('full');
  expect(rows.has('new')).toBe(false);
  const existing = rows.get('profile');
  expect(await records.getItem('profile')).toBe('Private example');
  expect(rows.get('profile')).toBe(existing);
});

test('missing device key or misplaced ciphertext never yields a fallback write or plaintext', async () => {
  const { db, codec, rows } = await fixture();
  const records = protectedRecords(db, async () => codec);
  await records.setItem('lock', 'enabled');
  const before = rows.get('lock');
  const locked = protectedRecords(db, async fresh => { expect(fresh).toBe(false); throw Error('locked'); });
  await expect(locked.setItem('lock','disabled')).rejects.toThrow('locked');
  expect(rows.get('lock')).toBe(before);
  rows.set('lock', rows.get('profile')!);
  await expect(records.getItem('lock')).rejects.toThrow();
});

test('private defaults apply to both notification paths and risk logs', () => {
  for (const f of ['providers/NotificationProvider.tsx', 'utils/syncCheckInWindowReminders.ts']) {
    const src = readFileSync(f, 'utf8');
    expect(src).toContain("title: 'Reminder'");
    expect(src).toContain("body: 'Open the app when you’re ready.'");
  }
  expect(readFileSync('providers/RiskPredictionProvider.tsx', 'utf8')).not.toContain('console.');
});

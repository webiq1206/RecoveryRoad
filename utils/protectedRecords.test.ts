import { test, expect } from 'bun:test';
import { readFileSync } from 'node:fs';
import { decodeProtectedValue, protectedRecords } from '../core/persistence/protectedRecords';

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

test('Android 9 and exact-sized buffers decode the same authenticated bytes', () => {
  for (const value of ['ready', '', '日記 🌱', '{"user":"A"}', 'tail\0\0', '\0', 'x'.repeat(380000)]) {
    const bytes = new TextEncoder().encode(value);
    const sizes = { combinedSize: bytes.length + 28, ivSize: 12, tagSize: 16 };
    const padded = new Uint8Array(bytes.length + 16);
    padded.set(bytes);
    expect(decodeProtectedValue(bytes, sizes)).toBe(value);
    expect(decodeProtectedValue(padded, sizes)).toBe(value);
  }
});

test('unexpected lengths and extra nonzero bytes cannot become a saved value', () => {
  const sizes = { combinedSize: 33, ivSize: 12, tagSize: 16 };
  for (const length of [4, 6, 20, 22]) {
    expect(() => decodeProtectedValue(new Uint8Array(length), sizes)).toThrow('Unexpected record length');
  }
  const invalid = new Uint8Array(21);
  invalid[5] = 1;
  expect(() => decodeProtectedValue(invalid, sizes)).toThrow('Unexpected record length');
  expect(() => decodeProtectedValue(new Uint8Array(0), { ...sizes, combinedSize: 27 })).toThrow('Invalid record length');
});

test('a failed round trip keeps the original record and blocks new writes', async () => {
  const { rows, db, codec } = await fixture();
  const before = [...rows];
  const bad = protectedRecords(db, async () => ({ ...codec, open: async () => 'wrong' }));
  await expect(bad.setItem('profile', 'default')).rejects.toThrow('Record verification failed');
  expect([...rows]).toEqual(before);
});

test('migration reads the saved marker before opening, then safely resumes after a failed save', async () => {
  const { rows, db, codec } = await fixture();
  const original = db.setItem;
  db.setItem = async (name, value) => {
    if (name !== 'rr:protected-records:1') await original(name, value);
  };
  const storage = protectedRecords(db, async () => codec);
  await expect(storage.setItem('profile', 'default')).rejects.toThrow('Private storage unavailable');
  const migrated = rows.get('profile');
  db.setItem = original;
  expect(await storage.getItem('profile')).toBe('Private example');
  expect(rows.get('profile')).toBe(migrated);
  expect(await protectedRecords(db, async () => codec).getItem('profile')).toBe('Private example');
});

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

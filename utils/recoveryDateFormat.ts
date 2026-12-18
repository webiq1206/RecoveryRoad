import { getLocalDateKey } from './checkInDate';
import { parseSoberDate } from './previewRecovery';

export const RECOVERY_DATE_FORMATS = ['mm/dd/yyyy', 'dd/mm/yyyy', 'yyyy-mm-dd'] as const;
export type RecoveryDateFormat = typeof RECOVERY_DATE_FORMATS[number];
export const DEFAULT_RECOVERY_DATE_FORMAT: RecoveryDateFormat = 'mm/dd/yyyy';

export function normalizeRecoveryDateFormat(format: unknown): RecoveryDateFormat {
  return RECOVERY_DATE_FORMATS.find(option => option === format) ?? DEFAULT_RECOVERY_DATE_FORMAT;
}

/** A calendar date with no time zone stays on the day it represents. */
export function formatRecoveryDate(value: Date | string, preference?: RecoveryDateFormat): string {
  const date = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? value
    : getLocalDateKey(value instanceof Date ? value : new Date(value));
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!parts) return '';
  const [, yyyy, mm, dd] = parts;
  const format = normalizeRecoveryDateFormat(preference);
  if (format === 'dd/mm/yyyy') return `${dd}/${mm}/${yyyy}`;
  if (format === 'yyyy-mm-dd') return date;
  return `${mm}/${dd}/${yyyy}`;
}

/** Only interpret slashes in the selected order; never guess an ambiguous date. */
export function parseRecoveryDate(input: string, preference?: RecoveryDateFormat, now = new Date()): string | null {
  const value = input.trim();
  if (normalizeRecoveryDateFormat(preference) === 'yyyy-mm-dd') return parseSoberDate(value, now);
  const parts = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);
  if (!parts) return null;
  const [, first, second, year] = parts;
  const [mm, dd] = preference === 'dd/mm/yyyy' ? [second, first] : [first, second];
  return parseSoberDate(`${year}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`, now);
}

/** Insert separators during entry while allowing Backspace over an inserted separator. */
export function maskRecoveryDateInput(raw: string, previous: string, preference?: RecoveryDateFormat): string {
  const format = normalizeRecoveryDateFormat(preference);
  const iso = format === 'yyyy-mm-dd';
  const delimiter = iso ? '-' : '/';
  const limits = iso ? [4, 6, 8] : [2, 4, 8];
  // Preserve deliberate, already separated date pastes (including one-digit month/day).
  if (raw.length > previous.length + 1 && !iso && /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(raw)) return raw;
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (!digits) return '';
  const backspacing = raw.length < previous.length;
  const first = digits.slice(0, limits[0]);
  const second = digits.slice(limits[0], limits[1]);
  const third = digits.slice(limits[1]);
  return first
    + ((digits.length > limits[0] || (!backspacing && digits.length === limits[0])) ? delimiter + second : '')
    + ((digits.length > limits[1] || (!backspacing && digits.length === limits[1])) ? delimiter + third : '');
}

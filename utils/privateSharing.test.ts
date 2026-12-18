import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { MILESTONE_DATA } from '../constants/milestones';
import { MILESTONE_SHARE_MESSAGES, SHAREABLE_FOOTER } from '../constants/branding';
import { buildMilestoneShare } from './milestoneShare';

const daysToTest = new Set([...MILESTONE_DATA.map(m => m.days), ...Object.keys(MILESTONE_SHARE_MESSAGES).map(Number), 37]);

describe('milestone sharing', () => {
  test('each new share is private, including its subject and fallback text', () => {
    const draft = buildMilestoneShare(1);
    expect(draft.payload.title).toBe('A milestone worth celebrating');
    expect(draft.payload.message).toBe('A milestone worth celebrating\n\nI’m proud of the progress I’ve made. Thank you for being part of it.');
    expect(draft.countLine).toBeNull();
    expect(draft.footer).toBeNull();
    for (const days of daysToTest) {
      expect(buildMilestoneShare(days)).toEqual(draft);
      expect(buildMilestoneShare(days, { includeDayCount: false })).toEqual(draft);
    }
  });

  test('app attribution never reveals a hidden duration', () => {
    const base = buildMilestoneShare(1).payload;
    for (const days of daysToTest) {
      const draft = buildMilestoneShare(days, { includeApp: true });
      expect(draft.payload).toEqual({ title: base.title, message: base.message + '\n\n' + SHAREABLE_FOOTER });
    }
  });

  test('day count and attribution are independent, and the preview matches the outgoing text', () => {
    for (const days of daysToTest) {
      for (const includeDayCount of [false, true]) {
        for (const includeApp of [false, true]) {
          const { payload, body, countLine, footer } = buildMilestoneShare(days, { includeDayCount, includeApp });
          expect(countLine).toBe(includeDayCount ? `${days} ${days === 1 ? 'day' : 'days'} of recovery.` : null);
          expect(footer).toBe(includeApp ? SHAREABLE_FOOTER : null);
          expect(payload.message).toBe([payload.title, body, countLine, footer].filter(Boolean).join('\n\n'));
          if (includeDayCount && MILESTONE_SHARE_MESSAGES[days]) {
            expect(payload.title).toBe(MILESTONE_SHARE_MESSAGES[days].headline);
            expect(body).toBe(MILESTONE_SHARE_MESSAGES[days].body);
          }
          if (!includeApp) expect(payload.message).not.toContain('RecoveryRoad');
        }
      }
    }
  });

  test('invalid counts cannot introduce an unreviewed fallback', () => {
    for (const days of [0, -1, 2.5, NaN, Infinity]) {
      expect(buildMilestoneShare(days, { includeDayCount: true })).toEqual(buildMilestoneShare(1));
    }
  });
});

test('the two trusted contact SMS templates cannot interpolate names or aliases', () => {
  for (const path of ['../app/crisis-mode.tsx', '../app/(tabs)/connection/ConnectionHub.tsx']) {
    const screen = readFileSync(new URL(path, import.meta.url), 'utf8');
    const handler = screen.split('const handleSMSContact = useCallback(')[1].split('}, [')[0];
    expect(handler).not.toMatch(/profile|name|alias|identity/i);
    expect(handler).toMatch(/const message = encodeURIComponent\((?:"[^"\n]+"|'[^'\n]+')\);/);
    expect(handler).toContain('Linking.openURL(`sms:${cleaned}${separator}body=${message}`)');
  }
});

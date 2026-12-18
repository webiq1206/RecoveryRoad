export const DEFAULT_DAILY_PLEDGE = 'Today, I choose to stay sober and take my recovery one step at a time.';
export const DAILY_PLEDGE_MAX_LENGTH = 240;

export function getPledgeText(value?: string) {
  return value?.trim().slice(0, DAILY_PLEDGE_MAX_LENGTH) || DEFAULT_DAILY_PLEDGE;
}

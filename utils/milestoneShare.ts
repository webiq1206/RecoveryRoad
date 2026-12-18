import { MILESTONE_SHARE_MESSAGES, SHAREABLE_FOOTER } from '../constants/branding';

type ShareOptions = {
  includeDayCount?: boolean;
  includeApp?: boolean;
};

// Keep the default independent of milestone titles and templates. Either can spell out a duration.
const privateCopy = {
  headline: 'A milestone worth celebrating',
  body: 'I’m proud of the progress I’ve made. Thank you for being part of it.',
};

export function buildMilestoneShare(days: number, options: ShareOptions = {}) {
  const includeDays = options.includeDayCount === true && Number.isSafeInteger(days) && days > 0;
  const copy = includeDays ? MILESTONE_SHARE_MESSAGES[days] ?? privateCopy : privateCopy;
  const countLine = includeDays ? `${days} ${days === 1 ? 'day' : 'days'} of recovery.` : null;
  const footer = options.includeApp === true ? SHAREABLE_FOOTER : null;
  const message = [copy.headline, copy.body, countLine, footer].filter(Boolean).join('\n\n');

  // Only these two fields go to the OS. The same parts render the preview.
  return { body: copy.body, countLine, footer, payload: { title: copy.headline, message } };
}

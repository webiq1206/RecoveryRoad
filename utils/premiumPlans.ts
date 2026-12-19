import type { PurchasesPackage, SubscriptionOption } from 'react-native-purchases';

export const PREMIUM = {
  annual: { label: 'Annual', period: 'P1Y', usd: 3999, pkg: '$rc_annual', ios: 'PremiumID',
    android: 'recoveryroad_yearly:recoveryroad-baseplan-yearly' },
  monthly: { label: 'Monthly', period: 'P1M', usd: 799, pkg: '$rc_monthly', ios: 'RecoveryRoadPremium_Monthly',
    android: 'recoveryroad_monthly:recoveryroad-base-monthly' },
} as const;
export type PlanKey = keyof typeof PREMIUM;
export type StorePlan = {
  key: PlanKey;
  pkg: PurchasesPackage;
  option?: SubscriptionOption;
  trial: boolean;
  fingerprint: string;
};

const oneWeek = (period?: string) => period === 'P7D' || period === 'P1W';

export function planFromPackage(pkg: PurchasesPackage, platform: string, eligibleIOS = false): StorePlan | null {
  const key = (Object.keys(PREMIUM) as PlanKey[]).find(k => PREMIUM[k].pkg === pkg.identifier);
  if (!key || (platform !== 'android' && platform !== 'ios')) return null;
  const spec = PREMIUM[key];
  const p = pkg.product;
  const cents = Math.round(p.price * 100);
  if (p.identifier !== spec[platform] || !p.priceString || !p.currencyCode ||
      !Number.isFinite(cents) || cents <= 0 || (p.currencyCode === 'USD' && cents !== spec.usd) ||
      (p.subscriptionPeriod && p.subscriptionPeriod !== spec.period)) return null;
  let option: SubscriptionOption | undefined;
  let trial = false;
  if (platform === 'android') {
    const base = spec.android.split(':')[1];
    const valid = (p.subscriptionOptions ?? []).filter(o => {
      const full = o.fullPricePhase;
      return o.storeProductId === p.identifier && o.id.split(':')[0] === base && !o.isPrepaid && !o.installmentsInfo && full &&
        full.billingPeriod.iso8601 === spec.period && full.price.currencyCode === p.currencyCode &&
        Math.round(full.price.amountMicros / 10000) === cents;
    });
    // Play filters acquisition offers by eligibility. Bind the exact displayed
    // option to checkout so another discount cannot silently replace it.
    option = valid.find(o => !o.isBasePlan && o.id === base + ':rr-trial-7d' &&
      o.pricingPhases.length === 2 && o.freePhase?.billingCycleCount === 1 &&
      o.freePhase.price.amountMicros === 0 && oneWeek(o.freePhase.billingPeriod.iso8601));
    trial = !!option;
    option ??= valid.find(o => o.isBasePlan && o.pricingPhases.length === 1);
    if (!option) return null;
  } else {
    if (p.subscriptionPeriod !== spec.period) return null;
    if (eligibleIOS && p.introPrice) {
      if (p.introPrice.price !== 0 || !oneWeek(p.introPrice.period) || p.introPrice.cycles !== 1) return null;
      trial = true;
    }
  }
  return { key, pkg, option, trial, fingerprint: [p.identifier, option?.id, p.currencyCode, cents, trial].join('|') };
}

export function planSavings(year?: StorePlan, month?: StorePlan) {
  const a = year?.pkg.product, m = month?.pkg.product;
  if (!a || !m || a.currencyCode !== m.currencyCode) return 0;
  return Math.max(0, Math.round(100 * (1 - a.price / (12 * m.price))));
}

export function validAccess(tier: string, expiry?: string | null, now = Date.now()) {
  return tier === 'premium' && (expiry == null || Date.parse(expiry) > now);
}

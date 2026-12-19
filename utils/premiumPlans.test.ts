import { expect, test } from 'bun:test';
import type { PurchasesPackage } from 'react-native-purchases';
import { planFromPackage, planSavings, validAccess, PREMIUM, type PlanKey } from './premiumPlans';
import { chartWindow, canAddReminder, dailyTip, patterns, stability, trackerSelection, weekEntries } from './recoveryAccess';
import { canOpenWorkbookExercise } from '../constants/workbookAccess';
import { WORKBOOK_SECTIONS } from '../constants/workbook';
import { readFileSync } from 'node:fs';

function fixture(k:PlanKey,trial=true,price=PREMIUM[k].usd/100,currencyCode='USD') {
  const s=PREMIUM[k], base=s.android.split(':')[1];
  const fullPricePhase={price:{currencyCode,amountMicros:Math.round(price*1000000)},billingPeriod:{iso8601:s.period}};
  const freePhase={billingCycleCount:1,price:{amountMicros:0},billingPeriod:{iso8601:'P7D'}};
  const standard={id:base,storeProductId:s.android,fullPricePhase,pricingPhases:[fullPricePhase],isBasePlan:true};
  const offer={...standard,id:base+':rr-trial-7d',pricingPhases:[freePhase,fullPricePhase],freePhase,isBasePlan:false};
  return {identifier:s.pkg,product:{identifier:s.android,subscriptionPeriod:s.period,currencyCode,price,priceString:String(price),subscriptionOptions:trial?[standard,offer]:[standard]}} as unknown as PurchasesPackage;
}
for(const key of ['monthly','annual'] as const) {
  test(key+' binds the exact eligible Android offer rather than a generic package',()=>{
    const plan=planFromPackage(fixture(key),'android')!;
    expect(plan.trial).toBe(true);
    expect(plan.option?.id).toBe(PREMIUM[key].android.split(':')[1]+':rr-trial-7d');
    const ordinary=planFromPackage(fixture(key,false),'android')!;
    expect(ordinary.trial).toBe(false);
    expect(ordinary.option?.isBasePlan).toBe(true);
    expect(ordinary.fingerprint).not.toBe(plan.fingerprint);
  });
  test(key+' rejects a changed offer, other period or other price',()=>{
    const original=fixture(key);
    const offer=original.product.subscriptionOptions![1];
    const seven=planFromPackage(original,'android')!;
    for(const invalid of ['P1M','P14D','P3D']){
      Object.assign(offer.freePhase!.billingPeriod,{iso8601:invalid});
      const current=planFromPackage(original,'android')!;
      expect(current.trial).toBe(false);
      expect(current.fingerprint).not.toBe(seven.fingerprint);
    }
    expect(planFromPackage(fixture(key,true,49.99),'android')).toBeNull();
    expect(planFromPackage({...original,identifier:'$rc_lifetime'},'android')).toBeNull();
    Object.assign(original.product,{subscriptionPeriod:'P3M'});
    expect(planFromPackage(original,'android')).toBeNull();
  });
  test(key+' checks StoreKit free trial eligibility and duration',()=>{
    const original=fixture(key);
    Object.assign(original.product,{identifier:PREMIUM[key].ios,introPrice:{price:0,cycles:1,period:'P1W'}});
    expect(planFromPackage(original,'ios',false)?.trial).toBe(false);
    expect(planFromPackage(original,'ios',true)?.trial).toBe(true);
    Object.assign(original.product.introPrice!,{price:1.99});
    expect(planFromPackage(original,'ios',true)).toBeNull();
  });
}
test('approved US prices, currency separation and savings',()=>{
  expect(PREMIUM.annual.usd).toBe(3999);
  expect(PREMIUM.monthly.usd).toBe(799);
  const annual=planFromPackage(fixture('annual'),'android')!;
  expect(planSavings(annual,planFromPackage(fixture('monthly'),'android')!)).toBe(58);
  expect(planSavings(annual,planFromPackage(fixture('monthly',false,10.99,'CAD'),'android')!)).toBe(0);
  expect(planFromPackage(fixture('annual',false,68.99,'CAD'),'android')?.trial).toBe(false);
});
test('expiration is enforced offline and at the exact boundary',()=>{
  const end='2026-12-26T16:00:00Z', time=Date.parse(end);
  expect(validAccess('free',end,time-1)).toBe(false);
  expect(validAccess('premium',end,time-1)).toBe(true);
  expect(validAccess('premium',end,time)).toBe(false);
  expect(validAccess('premium','invalid',time)).toBe(false);
});
test('Free permits one reminder per kind, including edits after a downgrade',()=>{
  const entries=[{text:'Example'},{photo:true}];
  for (const kind of ['photo','text'] as const) {
    expect(canAddReminder(false,[],kind)).toBe(true);
    expect(canAddReminder(false,entries,kind)).toBe(false);
    expect(canAddReminder(false,entries,kind,true)).toBe(true);
    expect(canAddReminder(true,Array(30).fill(entries[1]),kind)).toBe(true);
  }
  expect(canAddReminder(false,[{photo:true}],'text')).toBe(true);
  expect(trackerSelection(['a'],'b',false)).toEqual(['b']);
  expect(trackerSelection(['a'],'b',true)).toEqual(['a','b']);
});
test('Free uses seven local calendar days even after downgrade and Premium can page through the entire archive',()=>{
  expect(chartWindow('2026-01-03',30,4,false)).toEqual({end:'2026-01-03',start:'2025-12-28',span:7});
  expect(chartWindow('2026-01-03',14,1,true)).toEqual({end:'2025-12-20',start:'2025-12-07',span:14});
  const entries=['2025-12-27','2025-12-28','2026-01-03','2026-01-04'].map(day=>({day}));
  expect(weekEntries(entries,'2026-01-03')).toEqual(entries.slice(1,3));
  expect(entries.length).toBe(4);
});
test('workbook has 25 sections with one free and all Premium',()=>{
  expect(WORKBOOK_SECTIONS.length).toBe(25);
  expect(WORKBOOK_SECTIONS.filter((_,i)=>canOpenWorkbookExercise(i,false))).toHaveLength(1);
  expect(WORKBOOK_SECTIONS.every((_,i)=>canOpenWorkbookExercise(i,true))).toBe(true);
});
test('reflections skip unanswered items and use the last week for repeated strong urges',()=>{
  expect(stability({day:'2026-01-01'})).toBeNull();
  expect(stability({day:'2026-01-01',urge:'None',mood:'Hard'})).toBe(50);
  const entries=[1,2,3].map(i=>({day:'2026-01-0'+i,urge:'Strong' as const,stress:'High' as const}));
  expect(patterns(entries,[],'2026-01-04')).toHaveLength(2);
  expect(patterns(entries,[],'2026-01-19')).toHaveLength(1);
  expect(dailyTip(entries[0])).toContain('breathing');
});
test('urgent help, the urge timer, and trusted contacts do not require an entitlement',()=>{
  for (const page of ['crisis-mode','tools/urge-timer','preview-trusted-contacts','tools/breathing']) {
    expect(readFileSync('app/'+page+'.tsx','utf8')).not.toMatch(/useSubscription|<PremiumGate|useOpenPremiumPaywall/);
  }
});

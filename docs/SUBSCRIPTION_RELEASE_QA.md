# RecoveryRoad Android 19 (1.0.6) subscription release checks

## Staged configuration

Build 19 uses the RecoveryRoad RevenueCat offering and the RecoveryRoad Premium entitlement. Android and iOS use their respective public SDK keys from the production EAS environment. Google Play handles eligibility, payment, cancellation and renewal. No card details enter RecoveryRoad.

| Package | Active Play product and plan | U.S. renewal price intended for 19 | Introductory offer |
| --- | --- | --- | --- |
| $rc_monthly | recoveryroad_monthly:recoveryroad-base-monthly | $7.99 per month | rr-trial-7d |
| $rc_annual | recoveryroad_yearly:recoveryroad-baseplan-yearly | $39.99 per year | rr-trial-7d |

Both Play offers were saved in Draft for the United States. Each has one free seven-day phase for people who have never subscribed to this app. Choosing a plan requires store confirmation. Eligible users pay at the end of the trial unless they cancel. Other users see regular pricing when the store returns only a base plan. Store renewal dates take precedence over any local reminder.

The active U.S. annual price is still $49.99. The app excludes an unexpected U.S. price from checkout. The new annual option is therefore unavailable until the store returns the approved price. The active monthly option can appear at its regular price while the trial is inactive. Do not advertise a trial until the offers are active. Canadian prices are store localized and the U.S. drafts exclude Canada.

## Release dependencies

1. Keep both offers in Draft while version 17 must remain unchanged. Shared Play catalog changes can affect earlier binaries. Do not activate these changes as part of a Git merge, EAS build or Data safety submission.
2. Before launch, obtain approval to change the shared catalog or provision separate version-specific products. For the shared route, update the U.S. annual price, review subscriber and regional price effects, and activate both approved offers. Never use the inactive monthly plan under the yearly product.
3. Confirm both packages are attached to the Premium entitlement and inspect the actual purchase sheet with Play license testers. Test a new account, a previously subscribed account, an active subscriber and a Canadian account. Check price, period, eligibility, cancellation, restoration and paid renewal. A store sandbox may accelerate the billing clock. Do not submit the unpublished build without approval.
4. In a separate iOS release, verify StoreKit introductory offer eligibility and localized prices for PremiumID and RecoveryRoadPremium_Monthly. Android staging does not change App Store Connect.

## Access regression checks

* Free works without store connectivity or a payment method. Verify urgent help, breathing, logs, journal, contacts, private sharing and milestones. Check one tracker, one photo and one statement, seven calendar days of charts, the first workbook section, daily goal and starter guides.
* Premium unlocks extra trackers with individual start dates, motivation reminders, the workbook, guided programs, personalized daily suggestions, patterns, older chart periods and partner tools. Verify notification permission, pause, opt-out and a trial reminder two days before the store-provided expiration. Partner prompts are local and never message another person.
* Let entitlement expire with a feature open. Verify limits return and saved notes, workbook answers, previous check-ins, goals and partner records remain readable. Restore via the original store account. Refuse checkout when the selected price or offer changes. A subscription does not create a cloud recovery backup.
* Run the test script, TypeScript checks and Android export before signing. Use EAS profile android19 only when the remote version code is 19 and auto-submit is off.

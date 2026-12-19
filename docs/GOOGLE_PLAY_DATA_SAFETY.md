# Google Play Data safety review

RecoveryRoad for Android, com.webiq.recoveryroad. Reviewed December 19, 2026 for build 19 (1.0.6). The declaration covers all versions currently distributed on eligible tracks. This document records the implementation rationale. Console approval and release status are separate.

## Collection and handling

Collection is enabled. Subscription requests use HTTPS. A local profile or PIN does not create an online account. Each row below describes collection without independent third-party sharing. These records can persist beyond a single request.

| Play data type | Collection | Purposes | Basis |
| :--- | :--- | :--- | :--- |
| Personal info, User IDs | Required | App functionality | The pseudonymous RevenueCat subscriber ID supports access and restoration, even before onboarding. |
| Device or other IDs | Required | App functionality | The same randomly generated value identifies an app installation across sessions. It is independent of the advertising ID, Android ID and display name. |
| Financial info, Purchase history | Required | App functionality and Analytics | The subscription processor checks entitlements and reports transaction history. |
| App activity, App interactions | Optional | Analytics | Opening the hosted premium screen can send paywall interactions. The personal tools and local onboarding can be used without opening it. |
| Location, Approximate location | Required | Analytics | The processor can infer and retain a country from the IP address at launch. The app does not request GPS. |

The app does not send personal recovery records, names, contact entries, photo content, lock credentials, check-ins, journal entries or workbook answers for the subscription checks. Sending a message is a separate user choice. Older Android version 17 may prefill a name or duration. Pay attention to this before sharing. A support request made separately on the website is governed by the website policy.

Treat RevenueCat as a processor for the subscription services described above. Recheck this classification before enabling any forwarding integrations. Reassess the declaration before enabling cloud accounts, social features, advertising, analytics SDKs or remote art. A declaration alone cannot establish resolution of a policy finding.

## Verification before rollout

Keep store submission separate from building. Check the signed bundle version, manifest, backup rules, production logging and bundled assets. On a Play-enabled device, check the upgrade and PIN, synthetic profiles, deletion, reminders, photos, billing purchase and restore, and compare observed traffic with the table. Check the separate version 5 Name finding in Policy status.

[Google Play definitions](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en) · [RevenueCat disclosure guidance](https://www.revenuecat.com/docs/platform-resources/google-platform-resources/google-plays-data-safety) · [Country handling](https://www.revenuecat.com/docs/dashboard-and-metrics/customer-profile)

export const IN_APP_LEGAL_LAST_UPDATED = 'April 16, 2026';
export const PRIVACY_POLICY_LAST_UPDATED = 'December 19, 2026';

/** https://recoveryroad.app/privacy — line after "This document describes our practices as of the date shown above." */
export const PRIVACY_POLICY_FOOTER_QUESTIONS_LINE =
  'Questions? Contact us via the developer support link on the RecoveryRoad page in the Apple App Store or Google Play.';

export type LegalSection = { heading: string; body: string };

export const PRIVACY_POLICY_SECTIONS: LegalSection[] = [
  {
    heading: "Who we are",
    body: "Brostco Apps LLC provides RecoveryRoad. This policy covers the mobile app. The website has separate practices for visits and support forms, described at https://recoveryroad.app/privacy.",
  },
  {
    heading: "Wellness support only",
    body: "RecoveryRoad is a self-help tool. It doesn’t provide medical advice, diagnosis, treatment, psychotherapy, telehealth or emergency care. It isn’t a medical device or a substitute for professional care.",
  },
  {
    heading: "Personal Information and On-Device Storage",
    body: "You can stay anonymous or choose a display name. Your local profile, recovery dates and progress, addiction information, journal entries, daily check-ins, pledges, goals, milestones, workbook and Field Guide answers, personal reminders and trusted contacts stay on your device for these features. The app uses them to show your progress, suggest tools and help you reach people you choose.\n\nWhere My Why is available, you can choose a picture or allow camera access to take one. The app keeps a local copy for your reminders. Removing it from the app doesn’t remove the original from your gallery or photo service.\n\nWe don’t upload these personal records to run your recovery tools, sell them or use them for advertising or marketing. Subscription checks are separate and can start before you enter anything.",
  },
  {
    heading: "Trusted Contacts and Voluntary Sharing",
    body: "You can save names, phone numbers and relationships on your device. Tapping Call or Text passes the number you select to the phone or messaging app. A text opens as a draft you can edit or discard. When you share a milestone, you choose a receiving app and recipient. If you use email, you choose the address in your email app.\n\nOn Android version 17 (1.0.4), a text draft may include your name or alias. A milestone title or message may reveal your recovery duration even if you turn off the day count. Check the entire message before sending.\n\nIn Android builds 18 and 19, Crisis Mode and Trusted Circle drafts omit your profile name and alias. Milestone previews start with day count and app name off. The preset title and message omit your recovery duration unless you include it.\n\nRecoveryRoad doesn’t contact anyone on its own or get a copy of your conversations. The receiving app may show your phone number, email address or sender name, even if you stay anonymous in RecoveryRoad. Its privacy settings govern drafts and messages. Review anything you copy, export or send.",
  },
  {
    heading: "Profile Security",
    body: "Your local profile doesn’t require a RecoveryRoad cloud account. An optional PIN protects access on your device. The app keeps a PIN verifier in protected device storage. If you enable biometrics, your device verifies your fingerprint or face and reports the result to the app. We don’t receive your PIN or biometric data on our servers.",
  },
  {
    heading: "Subscription checks and information we receive",
    body: "When you open the app, RevenueCat can receive a randomly generated ID for this installation, even if you stay anonymous or haven’t purchased anything. It identifies your subscription record and persists across launches. The ID is separate from your display name, contacts and recovery entries.\n\nRevenueCat receives network and technical details such as your IP address, device model, operating system, language, app and SDK versions and store. It may estimate your country from your IP address and retain the country for subscription reporting. This does not require GPS or precise location.\n\nApple or Google processes payment. RevenueCat processes product and transaction identifiers, purchase tokens or receipts, subscription status, prices, renewals and refunds as applicable. If you open a hosted subscription screen, RevenueCat may record views and actions such as starting or cancelling a purchase.\n\nIf you contact support, we receive the address and information you choose to send. Please leave out PINs, private recovery entries and contact lists.",
  },
  {
    heading: "Information we do not collect for these features",
    body: "The app doesn’t need your name, address book, journal, health history or photos for subscription checks. We don’t receive full payment card details through store purchases. We don’t use third-party advertising trackers in the mobile app.",
  },
  {
    heading: "How we use your information",
    body: "The app processes your recovery information locally to provide tools, progress summaries and reminders. We use subscription information to verify access, restore purchases and understand subscription performance, including results by country and how people use purchase screens. We use support messages to respond to requests.",
  },
  {
    heading: "Data storage and location",
    body: "Android build 19 (1.0.6) encrypts saved recovery records, contacts, My Why photo copies and security settings in app storage with a key protected by the device. It upgrades existing app records when storage first opens. The app disables standard Android cloud backup and requests exclusion of app files, databases and preferences from device transfers.\n\nEarlier versions may have stored records without this additional encryption and allowed backup of some preferences. Other platforms, device manufacturers, older backups, photo libraries and external apps may keep copies. Changing phones, clearing storage, uninstalling or losing access to your device may permanently remove access to local records. We can’t restore your journal from a server.",
  },
  {
    heading: "Notifications and local activity",
    body: "If you allow reminders, the app schedules them on your device. Android build 19 uses neutral reminder text. The system may still show the app name and icon. Older reminders may show more detail. Use device notification settings to hide previews or disable notifications. Earlier builds may have written risk or reminder details to local system logs. Avoid sharing unreviewed diagnostic reports.",
  },
  {
    heading: "Data sharing",
    body: "We use RevenueCat as a service provider for subscription management and reporting. Apple and Google handle payments under their own policies. We don’t sell your personal recovery information. If you open external links or share with another app, that service handles what it receives under its own policy.\n\nOlder builds contain a screen that may request stock artwork from Unsplash if opened. Such a request could reveal your IP address and the image requested. Android build 19 removes those requests. This is separate from choosing a personal photo.",
  },
  {
    heading: "Data retention",
    body: "Local records remain until you remove or overwrite them, clear the app’s storage or uninstall, subject to the backup limits above. Copies you’ve shared and earlier backups can remain elsewhere. Apple, Google and RevenueCat may retain subscription records after a local reset for purchase restoration, reporting and legal obligations. We keep support correspondence as needed to respond and meet applicable obligations.",
  },
  {
    heading: "Your rights and controls",
    body: "Review and edit entries in the app. To remove local data, go to Settings, choose Remove all app data or Delete account, depending on your version, and review the confirmation list. This does not cancel your subscription or automatically delete records held by the store or RevenueCat. Manage subscriptions in your store account.\n\nTo request access, correction or deletion of information we hold, including subscription records we can identify, email support@recoveryroad.app. We may ask for enough information to verify your request. Store records and transactions may also require a request to Apple or Google. Your rights depend on where you live.",
  },
  {
    heading: "Security",
    body: "The app uses private device storage and encrypted connections for subscription requests. No system can guarantee complete security. Keep your device updated, use a screen lock and check sharing previews before sending.",
  },
  {
    heading: "Children’s privacy",
    body: "RecoveryRoad isn’t directed to children under 13 or below the minimum age for independent consent where they live. If you believe a child has provided personal information to us, contact support@recoveryroad.app so we can review and delete it where required.",
  },
  {
    heading: "Third-party services",
    body: "You can review the privacy policies of RevenueCat, Apple, Google and any messaging, email, browser or photo service you use on their respective websites.",
  },
  {
    heading: "International users",
    body: "Subscription and support information may be processed in the United States or other countries where our service providers operate. Privacy laws may differ from those where you live.",
  },
  {
    heading: "Changes to this policy",
    body: "We update this policy when practices change. Check the date and your installed version. Descriptions of a numbered Android build apply only to that build and do not indicate that it is available in your store.",
  },
  {
    heading: "Contact us",
    body: "For privacy questions or requests, email support@recoveryroad.app or use the developer support link on the RecoveryRoad store listing.",
  },
];

/** https://recoveryroad.app/terms */
export const TERMS_OF_SERVICE_SECTIONS: LegalSection[] = [
  {
    heading: 'Terms',
    body:
      'This Terms of Use Agreement and our Privacy Statement (together, these "Terms") describe the terms and conditions on which RecoveryRoad offers you access to the website at https://www.recoveryroad.app (the \'website\') or our iOS and Android applications (the \'apps\') to which these Terms are linked or referenced (collectively, the "Services").\n\n' +
      'Before accessing and using the Services, please read these Terms carefully because they constitute a legal agreement between RecoveryRoad and you.\n\n' +
      'By accessing and using the services, you affirm that:\n\n' +
      'You have read and understand these terms; you will comply with the terms; and you are at least the age of legal majority in your place of residence and otherwise legally competent to enter into contracts.\n\n' +
      'If you do not agree to any of these Terms, please do not use the Services.',
  },
  {
    heading: 'Changes',
    body:
      'We reserve the right to modify these terms at any time. Changes and clarifications will take effect immediately upon their posting on the website. If we make material changes, we will notify you here that it has been updated. Your continued use of the Services after the Effective Date constitutes your acceptance of the amended Terms. The amended Terms supersede all previous versions of our agreements, notices or statements about the Terms.',
  },
  {
    heading: 'Not a medical device',
    body:
      'The Services, including all medically-related information, is for informational purposes only. RecoveryRoad does not warrant or guarantee any treatment, therapy, medication, device, diagnosis, action, recommendation, or strategy of any author or other person available through the Services.\n\n' +
      'We also cannot answer any medical-related questions either through the apps or via email or any other means.\n\n' +
      'RecoveryRoad services are for informational purposes only and are not intended as a substitute for, nor does it replace, professional medical advice, diagnosis or treatment. Do not disregard, avoid or delay obtaining medical advice from a qualified healthcare provider because of something you may have read through the services. Do not use the services for emergency medical needs. If you experience a medical emergency, immediately call a health care professional and 911.',
  },
  {
    heading: 'Accuracy of materials',
    body:
      'The materials appearing on the Services could include technical, typographical, or photographic errors. We do not warrant that any of the materials on its website or apps are accurate, complete or current. We may make changes to the materials contained on the Services at any time without notice. However we do not make any commitment to update the materials.',
  },
  {
    heading: 'External links',
    body:
      'The Services may contain links to third-party websites and services, including social media (collectively, "Linked Services"). Linked Services are not under the control of RecoveryRoad and RecoveryRoad is not responsible for Linked Services or for any information or materials on or any form of transmission received from any Linked Service. The inclusion of a link does not imply endorsement by RecoveryRoad of the Linked Service or any association with the operators of the Linked Service. RecoveryRoad does not investigate, verify or monitor the Linked Services. RecoveryRoad provides links to Linked Services for your convenience only. You access Linked Services at your own risk and subject to the privacy policies, terms and conditions of use and other legal provisions applicable to the Linked Services.',
  },
  {
    heading: 'App updates',
    body:
      'RecoveryRoad may from time to time, in its sole discretion, develop and provide updates for Apps, which may include upgrades, bug fixes, patches and other error corrections and/or new features (collectively, "Updates"). Updates may also modify or delete in their entirety certain features and functionality. You agree that RecoveryRoad has no obligation to provide any Updates or to continue to provide or enable any particular features or functionality.\n\n' +
      'Based on your mobile device settings, when your mobile device is connected to the Internet, then either: (a) the Updates will automatically download and install; or (b) you may receive notice of or be prompted to download and install available Updates.\n\n' +
      'Please promptly download and install all Updates. If you do not, portions of the Services may not properly operate. You further agree that all Updates will be deemed part of the Services and subject to all terms and conditions of these Terms.',
  },
  {
    heading: 'Use of the Services',
    body:
      'Eligibility: You must be the age of legal majority or older in your place of residence to use the Services. By using the Services, you represent to RecoveryRoad that you are at least the age of majority in your place of residence.\n\n' +
      'Your Responsibilities: You may use the Services for lawful purposes only. You may not use the Services in any manner that could damage, disable, overburden or impair RecoveryRoad\'s servers or networks or interfere with any other party\'s use and enjoyment of the Services.\n\n' +
      'You may not attempt to gain unauthorized access to the Services, other users\' Accounts or RecoveryRoad\'s computer systems or networks through hacking, password mining or any other means. Without limiting any of the foregoing, you agree that you shall not and you agree not to encourage or allow any third party to:\n\n' +
      '• copy, modify, adapt, translate, reverse engineer, decode or otherwise attempt to derive or gain access to any portion of the Services or RecoveryRoad Content;\n' +
      '• use any robot, spider, site search/retrieval application or other automated device, process or means to access, retrieve, scrape or index any portion of the Services;\n' +
      '• rent, lease, lend, sell, sublicense, assign, distribute, publish, transfer or otherwise make available the Services (or any features or functionality of the Services) to any third party for any reason;\n' +
      '• reformat or frame any portion of the web pages that are part of the Services; or\n' +
      '• create more than one Account by automated means or under false or fraudulent pretenses.\n\n' +
      'You are solely responsible for any and all charges, fees and other costs related to use of the Services. If you access and use the Services on your smartphone, tablet or other mobile device, you must have wireless service through Wi-Fi or a participating mobile service provider.',
  },
  {
    heading: 'No warranties',
    body:
      'RecoveryRoad warrants that RecoveryRoad has validly entered into these Terms and has the legal power to do so. You warrant that you have validly entered into these Terms and have the legal power to do so. Except as expressly provided above, the services are provided "as is" and "as available" without warranty of any kind, whether express or implied. RecoveryRoad specifically disclaims all warranties and conditions of any kind, including any implied warranty of merchantability, fitness for a particular purpose, title, non-infringement, freedom from defects, uninterrupted use and all warranties implied from any course of dealing or usage of trade. RecoveryRoad makes no warranty as to the accuracy, completeness, currency or reliability of any of the Services. RecoveryRoad does not warrant that (i) the Services will meet your requirements, (ii) operation of the Services will be uninterrupted or virus- or error-free or (iii) errors will be corrected. Any oral or written advice provided by RecoveryRoad or its agents does not and will not create any warranty.\n\n' +
      'Some jurisdictions do not allow the exclusion of implied warranties which means that some or all of the above exclusions may not apply to you.',
  },
  {
    heading: 'Limitation of liability',
    body:
      'Your use of the services is at your own risk.\n\n' +
      'RecoveryRoad specifically disclaims any liability, whether based in contract, tort, strict liability or otherwise, for any indirect, incidental, consequential or special damages arising out of or in any way connected with access to or use of the services, even if RecoveryRoad has been advised of the possibility of such damages, including but not limited to reliance by any party on any content obtained through the use of the services or that arises in connection with mistakes or omissions in, or delays in transmission of, information to or from the user, interruptions in telecommunications connections to the services or viruses, whether caused in whole or in part by negligence, acts of god, war, terrorism, telecommunications failure, theft or destruction of, or unauthorized access to the services.\n\n' +
      'If for any reason the disclaimers of warranties or limitations of liability set forth in this section is/are inapplicable or unenforceable for any reason, then RecoveryRoad\'s maximum liability for any type of damages hereunder shall be limited to the lesser of the total fees paid by you to RecoveryRoad during the six (6) months preceding the event giving rise to the liability and $1,000.\n\n' +
      'The foregoing disclaimer of liability will not apply to the extent prohibited by applicable law.\n\n' +
      'You acknowledge and agree that the above limitations of liability, together with the other provisions in these Terms that limit liability, are essential terms and that RecoveryRoad would not be willing to grant you the rights set forth in these Terms but for your agreement to the above limitations of liability.\n\n' +
      'If you are a California resident, you waive your rights with respect to California Civil Code Section 1542, which says "a general release does not extend to claims which the creditor does not know or suspect to exist in his favor at the time of executing the release, which, if known by him must have materially affected his settlement with the debtor."',
  },
  {
    heading: 'Indemnification',
    body:
      'You agree to defend, indemnify and hold harmless RecoveryRoad and affiliates and their respective officers, directors, employees, agents and licensees from any and all liability including costs, expenses, the costs of enforcing any right to indemnification hereunder and any insurance provider and attorneys\' fees brought against RecoveryRoad by any third party arising out of or are related to your violation of these Terms or use of the Services. RecoveryRoad reserves the right, at its own expense, to assume the exclusive defense and control of any matter subject to indemnification hereunder. No settlement that affects the rights or obligations of RecoveryRoad may be made without RecoveryRoad\'s prior written approval.\n\n' +
      'RecoveryRoad agrees to indemnify you for any direct damages that you suffer arising out of or related to any suit, action or proceeding by a third party to the extent such direct damages arise from a claim that your use of the Services in compliance with these Terms infringes a third party\'s U.S. patent, copyright or trademark right.',
  },
  {
    heading: 'Electronic contracting',
    body:
      'Your affirmative act of using and/or registering for the Services constitutes your consent to enter into agreements with RecoveryRoad electronically.',
  },
  {
    heading: 'Geographic restrictions',
    body:
      'The Services are based in the State of Idaho in the United States. You acknowledge that you may not be able to access the Services outside of the United States and that access thereto may not be legal by certain persons or in certain countries. If you access the Services from outside the United States, you are responsible for compliance with local laws.\n\n' +
      'Please note: By agreeing to these Terms, you explicitly agree that any claims or actions that you may otherwise have against RecoveryRoad under the laws of any jurisdiction outside the United States are hereby waived and that your sole location and applicable law for any dispute is in the United States according to the terms of the Governing Law section.',
  },
  {
    heading: 'Apple, Inc.',
    body:
      'This provision only applies in respect of the version of the RecoveryRoad App ("App") used on devices of Apple, Inc. This Agreement is an agreement between you and RecoveryRoad. Apple has no responsibility for the App or the content of the App, including in respect of claims of intellectual property infringement, product liability or that the App does not conform with applicable law. To the maximum extent permitted by applicable law, Apple provides no warranty in respect of the App and has no obligation to provide support in respect of the App. All claims in respect of the App must be directed to us and not to Apple. Your use of the App must be in compliance with the App Store Terms of Service, and you may only use the App on an iPhone or iPod that you own or control as permitted by such terms. In the event the App fails to conform to the warranty set forth herein, you may notify Apple, and Apple will refund the purchase price for the App to you. Apple shall be a third party beneficiary of this Agreement with the right to enforce this Agreement against you.\n\n' +
      'Consent to Share Consumption Data with Apple: By using our app and making in-app purchases, you consent to our sharing of data regarding your usage and consumption of purchased content with Apple, as part of our efforts to resolve refund requests. This information may include details about how you have accessed and interacted with the purchased content. The purpose of sharing this data is to help Apple make an informed decision regarding refund requests. We ensure that such data sharing is done in compliance with Apple\'s policies and only as necessary to process your requests.',
  },
  {
    heading: 'Governing law',
    body:
      'This Agreement shall be governed in all respects under the laws of the State of Idaho, exclusive of its choice of law or conflict of laws provisions. In any claim or action by you directly or indirectly arising under this Agreement or related to the Application, you irrevocably agree to submit to the exclusive jurisdiction of the courts located in Ada County, Idaho. You waive any jurisdictional, venue or inconvenient forum objections to any of these courts that may have jurisdiction.',
  },
  {
    heading: 'Data privacy',
    body:
      'Please make sure that you carefully read our Privacy Statement to learn about the information that RecoveryRoad collects through the Services and how we process it.\n\n' +
      'Without limiting the terms of RecoveryRoad\'s Privacy Statement, you understand that RecoveryRoad does not and cannot guarantee that your use of the Services and/or the information provided by you through the Services will be private or secure. Except as expressly required by law, RecoveryRoad is not responsible or liable to you for any lack of privacy or security you may experience. You are responsible for using the precautions and security measures best suited for your situation and intended use of the Services. RecoveryRoad reserves the right at all times to disclose any information as RecoveryRoad deems necessary to satisfy any applicable law, regulation, legal process or governmental request or protect the security of Personal Information and the Services.',
  },
  {
    heading: 'Content rights',
    body:
      'You retain your rights to any Content you submit, post or display on or through the Services. What\'s yours is yours — you own your Content.\n\n' +
      'By submitting, posting or displaying Content on or through the Services, you grant us a worldwide, non-exclusive, royalty-free license (with the right to sublicense) to use, copy, reproduce, process, adapt, modify, publish, transmit, display and distribute such Content in any and all media or distribution methods now known or later developed (for clarity, these rights include, for example, curating, transforming, and translating). This license authorizes us to make your Content available to the rest of the world and to let others do the same.\n\n' +
      'You represent and warrant that you have, or have obtained, all rights, licenses, consents, permissions, power and/or authority necessary to grant the rights granted herein for any Content that you submit, post or display on or through the Services. You agree that such Content will not contain material subject to copyright or other proprietary rights, unless you have necessary permission or are otherwise legally entitled to post the material and to grant RecoveryRoad the license described above.',
  },
];

export const DATA_AND_SHARING_SECTIONS: LegalSection[] = [
  PRIVACY_POLICY_SECTIONS[2],
  PRIVACY_POLICY_SECTIONS[3],
  PRIVACY_POLICY_SECTIONS[5],
  PRIVACY_POLICY_SECTIONS[8],
  PRIVACY_POLICY_SECTIONS[12],
];

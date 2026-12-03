---
layout: page
title: "MobilePush setup"
description: "How the MobilePush SDK creates and updates contacts with your contact key and device ID, a setup checklist for the Marketing Cloud and app teams, push consent, and what to check when devices are missing."
parent: Engagement
parent_url: /engagement/
permalink: /engagement/mobilepush/
platforms:
  - engagement
post_image: /assets/images/mobilepush.jpg
post_image_alt: "MobilePush setup: a fox detective with a magnifying glass inspects a phone showing a contact whose device ID is null"
---

This page is for Marketing Cloud architects who set up push notifications together with an app team. The goal is simple: when a user registers or logs in to the app, Marketing Cloud has **one contact with your own ID as the contact key, and the user's device attached to it**.

{% include callout.html type="note" title="Check method names against your SDK version" content="The Marketing Cloud mobile SDK was renamed several times (MobilePush SDK, Marketing Cloud SDK, Engagement Mobile SDK, unified SDK) and method names changed with it. The names below are the common ones; your app team must check them against the SDK version they use." %}

To check the result, this page ends with a small CloudPage for your app developers: they enter a contact key and see the devices Marketing Cloud knows for it. [Jump to the check page](#check-page-for-app-developers).

![The check page after a search for a contact key: a green note says the contact key was found with two devices, and a table lists both with device ID, app ID, platform, push opt-in, push token, SDK and app version and the times they were created and changed](/assets/images/code-samples/mobilepush-check.png)

- [How it works](#how-it-works)
- [Getting started](#getting-started)
- [How contacts and devices are created and updated](#how-contacts-and-devices-are-created-and-updated)
- [Push consent](#push-consent)
- [Troubleshooting: contact exists but has no device](#troubleshooting-contact-exists-but-has-no-device)
- [Check page for app developers](#check-page-for-app-developers)
- [Finding the official documentation](#finding-the-official-documentation)

## How it works

1. The app starts the SDK with the details of a **MobilePush app** that lives in one Marketing Cloud business unit.
2. The app sets the **contact key** (your ID, for example a global customer ID) in the SDK.
3. The SDK sends a **registration** to Marketing Cloud: contact key, a device ID the SDK generates per install (neither the push token nor the advertising ID), the push token from Apple or Google, the opt-in status, app ID, tags and attributes.
4. Marketing Cloud attaches this device to the contact with that key, or creates the contact if it does not exist yet.
5. After that, the SDK sends changes at most about once a minute, and retries failed sends with growing delays. The SDK is the source of truth; data only flows from the device to Marketing Cloud.

Plan on the SDK registration being the only thing that creates the MobilePush part of a contact (device, push token, opt-in). Adding a contact to a list, an automation or an email send does not create a device.

## Getting started

### Marketing Cloud team

1. **Create the MobilePush app** in [MobilePush Administration](https://mc.exacttarget.com/cloud/#app/MobilePush/mobilepush/%23!/administration), in the business unit that will send the pushes. The link works on every stack; if it lands on the start page after login, open it again.
2. **Add the push credentials** under *Sending Services*:
   - **iOS:** an APNs `.p8` auth key with its Key ID, Team ID and Bundle ID (recommended), or a `.p12` certificate. Choose *Production* or *Development* to match the app build. Expired certificates stop iOS sends.
   - **Android:** the Firebase config file (service account JSON) from the Firebase console.
   - Click **Test Configuration** before handing over.
3. **Hand over to the app team**: App ID, Access Token and App Endpoint from *App Details and SDK Configuration*, plus the business unit MID.
4. **Agree on the contact key**: which ID, in which exact format. It must match the subscriber key you use in email and elsewhere, character for character.
5. **Create attributes** in MobilePush Demographics (Contact Builder) before the app sends them.

The app settings page, so you know what to prepare (credentials replaced with placeholders). The optional settings at the bottom (custom keys, interactive notifications, OpenDirect, in-app limits, event tracking) can be switched on later.

![MobilePush app settings: App details with Access Token, App ID and App Endpoint; iOS sending with APNs .p8 key or .p12 certificate; Android sending with Firebase config file; Test Configuration; optional settings](img/mobilepush-app-settings.png)

Enabling an optional setting expands the form with its own fields:

- **Custom Keys:** key names, each with an optional note for the message wizard.
- **Interactive Notifications:** a category code, optional description, and button names for iOS and Android. At least one category is required. The app must register the same categories.
- **OpenDirect** and **Custom Sound:** no extra fields here; the screen or sound is chosen per message. The app must handle them.
- **In-App Display Limit:** maximum displays per session and minimum time between them (SDK 8.0 or later).
- **Inactive Devices:** number of days without app use before a device counts as inactive (default 180).

![MobilePush optional settings with all features enabled, showing the extra fields for custom keys, interactive notifications, in-app display limit and inactive devices](img/mobilepush-optional-settings-enabled.png)

### App team

1. **Add the SDK** and configure it with the four values from the Marketing Cloud team. Android also needs Firebase set up correctly, otherwise the SDK fails to start.
2. **Set the contact key** as soon as the user is known: `setProfileId(yourId)` in current SDKs, `setContactKey(yourId)` in older ones.
3. **Delay the registration until the key is set**: `delayRegistrationUntilContactKeyIsSet = true`. Without it, the first registration goes out with a generated key before login.
4. **Request notification permission** and pass the push token to the SDK (on iOS from `didRegisterForRemoteNotifications`).
5. **Turn on SDK logging** in test builds. The log shows whether the SDK started, which contact key and device ID were sent, and the server's response.

### Test together

1. Fresh install on a test phone (uninstall first), register or log in with a test user.
2. Wait about 15 minutes; registrations are not instant.
3. Look up the test user in Marketing Cloud:
   - **In the app:** open *Audience Builder > Contact Builder > All Contacts*, choose *MobilePush* under *Channel* on the left, and search for the contact key. The *Device ID* column shows the device. Open the contact for system token and opt-in status.
   - **Without Marketing Cloud access:** use the [check page for app developers](#check-page-for-app-developers).
4. Compare with the SDK log: same contact key, same device ID.

## How contacts and devices are created and updated

| Situation | Result in Marketing Cloud |
|---|---|
| Contact key set, contact **does not exist** | New contact with your key, device attached |
| Contact key set, contact **already exists** (from email, API, import) | Device attached to the existing contact. No duplicate. Email data, data extensions and other attributes stay as they are |
| **No** contact key set | Marketing Cloud first tries to match the device's push token to an existing contact. Without a match, it creates a contact with a generated key, which does not merge with your contact later |
| Key set **after** the first registration | Device moves to your contact; the generated contact stays behind without a device ("orphaned") |
| Second phone, same user | Second device under the same contact |
| Another user logs in on the same phone | Device moves to the other user's contact |
| No notification permission yet | Device exists, push token may be empty, status not opted in |

## Push consent

There are two kinds of consent, and they reach Marketing Cloud in different ways.

**Technical opt-in comes only from the SDK.** It reflects the OS notification permission and the SDK's own push switch, which the app can turn on and off (`setPushEnabled` on iOS, enable/disable push on the push message manager on Android; check the names for your SDK version). Apple and Google also report invalid tokens and opt-outs back to Marketing Cloud; this is best effort and can lag by a few sends. You cannot set this status from Marketing Cloud, an automation or the API. A MobilePush contact import can update attributes of contacts that already have a device, but it cannot create a device or grant opt-in.

**Marketing or legal consent** (from a consent tool, CRM or web form) is your own data:

- **Consent given in the app:** the app maps its consent switch to the SDK push switch. No consent means push disabled, and Marketing Cloud shows the device as not opted in. One source of truth.
- **Consent captured elsewhere:** load it into a data extension keyed on the contact key via automation or API, and filter on it in Journey Builder or use it as an exclusion list.

A contact only gets a push when the device is opted in **and** your consent data allows it. Both checks depend on the contact key matching; if devices sit under generated keys, consent filters on your ID miss them.

## Troubleshooting: contact exists but has no device

The contact and the device registration reach Marketing Cloud by different routes. A contact with your ID proves something created the contact, not that the SDK did.

| Symptom in the SDK log | Likely cause | What to check |
|---|---|---|
| SDK not started, init errors | Wrong configuration, Firebase missing (Android) | App ID, Access Token, App Endpoint, MID, Firebase setup |
| Nothing sent | Delayed registration and the key is never set, set through the wrong call, or set for one SDK module only instead of for push | `setProfileId` / `setContactKey` call and when it runs |
| Sent, but with another contact key | Key not set, set too late, different format (case, prefix, email instead of ID), shared test phone | Search Contact Builder for the key or device ID from the log |
| Sent with your exact key and accepted | You are looking in the wrong place | The contact's MobilePush section, the right business unit, waited 15 minutes |
| Sent and rejected, or retrying | Network blocked, wrong endpoint | Server response in the log; firewall or proxy on the test network |

Contacts can also come from your backend calling the API at sign-up, from email sends, imports, Marketing Cloud Connect or journey entries. That is fine, as long as the SDK then registers with exactly the same key.

## Check page for app developers

App developers usually have no Marketing Cloud login. This CloudPage lets them check their own registrations: they enter a contact key or a device ID and see whether the contact exists and which devices are attached to it.

{% include callout.html type="warning" title="Development business units only" content="The page shows contact keys and device data to anyone who has its address and password. Never publish it in a business unit that holds production data. Unpublish it when the test phase is over." %}

![The check page after a search for a contact key: a green note says the contact key was found with two devices, and a table lists both with device ID, app ID, platform, push opt-in, push token, SDK and app version and the times they were created and changed](/assets/images/code-samples/mobilepush-check.png)

The picture shows made-up devices, not real data.

What it shows:

- **Contact key found with devices:** the registration worked. One row per device with device ID, app ID, platform, push opt-in, whether a push token is present, SDK and app version, and when it was created and last changed (UTC).
- **Contact key found without a device:** something else created the contact, or the app registered under another key.
- **Device ID found:** the row shows which contact key the device sits under. This is how you find a device that registered under a generated or wrong key.
- **Nothing found:** the registration has not arrived (wait about 15 minutes) or was never sent.

The search matches exact values only. The page cannot list or browse contacts.

After a search, the address bar holds a link to it: the search term is added after `#`. Send that link to a colleague and the search runs for them as soon as they have entered the password. The password is never part of the link, and the part after `#` is not sent to the server.

### Set it up

1. **Create an installed package** in *Setup > Apps > Installed Packages* of the development business unit. Add an *API Integration* component of type *Server-to-Server*.
   - **Permission:** only *Contacts > List and Subscribers: Read*. The page reads contacts and their MobilePush attributes through the contact search API, and that permission alone is enough. MobilePush, Data Extensions or Journeys permissions are not needed and do not work in its place.
   - **Access:** this business unit only.
2. **Create a landing page** in *Web Studio > CloudPages*, open its code view and replace everything with the source below.
3. **Fill in the `SETTINGS` block** at the top of the source: a password of at least 16 characters, the package's Client ID, Client Secret and Authentication Base URI, and the MID of the business unit.
4. **Publish** the page. Send the address and the password to the app team separately.
5. **Unpublish** the page and delete the installed package after the test phase.

As long as a setting is missing or the password is too short, the page shows only a setup note and no search.

### Source

<details markdown="1">
<summary>Show the CloudPage source</summary>

```html
{% include mobilepush/check-page.html %}
```

</details>

## Finding the official documentation

The topic is spread across the SDK developer guides (app side) and Salesforce Help (Marketing Cloud side), and the important rules sit on pages with unexpected titles. These search terms get you there fastest:

- `setProfileId` and "Register Contacts" (MobilePush SDK): how the contact key is set and what happens without one
- "Contact Dissociation": orphaned contacts and `delayRegistrationUntilContactKeyIsSet`
- "Troubleshoot Initialization and Registration": SDK start and registration problems
- "MobilePush" in Salesforce Help, Mobile Studio section: the Marketing Cloud side (app setup, credentials, contacts)

Useful starting points:

- [MobilePush module overview](https://developer.salesforce.com/docs/marketing/mobile-unified-sdk/guide/overview.html)
- [Register contacts](https://developer.salesforce.com/docs/marketing/mobile-unified-sdk/guide/register-contacts-with-marketing-cloud.html)
- [Contact dissociation](https://developer.salesforce.com/docs/marketing/mobile-unified-sdk/guide/contact-dissociation.html)
- [Troubleshoot initialization and registration](https://developer.salesforce.com/docs/marketing/mobile-unified-sdk/guide/troubleshooting.html)
- [How the MobilePush module works](https://developer.salesforce.com/docs/marketing/mobile-unified-sdk/guide/how-the-sdk-works.html)

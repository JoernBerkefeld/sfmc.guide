---
layout: page
title: "Who Entered a Journey, and Which Journeys Is a Contact In"
description: "Ways to list the contacts that entered a Journey Builder journey and the journeys a contact entered: history, download API, data views and a CloudPage tool."
parent: Engagement
parent_url: /engagement/
permalink: /engagement/journey-contacts/
platforms:
  - engagement
---

Two questions come up again and again in Journey Builder:

- **A.** Which contacts entered this journey? You want subscriber key, email address, first and last name.
- **B.** Which journeys did this contact enter? You know the email address or the subscriber key.

Marketing Cloud Engagement has no single screen that answers either one in full. This page walks through the ways to get there and what each one cannot do. It ends with a CloudPage tool that combines them.

{% include callout.html type="note" title="What was tested" content="Statements marked as tested come from a live test on one business unit on 1 and 2 December 2026. The SQL query on this page was **not** run by us. The UI steps are taken from the Salesforce help and the linked articles." %}

## The short answer

| Way | Answers | Main limit |
|---|---|---|
| Journey Builder History tab | A and B | Last 30 days. Contact key only, no email or name. The CSV holds only the rows loaded on screen. |
| Contact path search in a journey | B, one journey at a time | Last 30 days. Needs the contact key. |
| Journey history download API | A and B | Last 30 days. Contact key only. Needs an API token. |
| Entry-source data extension | A, roughly | Shows who was offered to the journey, not who entered. |
| Data views with a SQL query | Who was sent an email by a journey | Sends, not entries. Runs in Automation Studio only. |
| [CloudPage tool](#the-complete-solution-a-cloudpage-tool) | A and B, with email and names | History part covers 30 days. Names come from the entry data extension. |

## Journey Builder UI

### The History tab

The History tab of Journey Builder lists what happened to contacts in all journeys of the business unit.

- Filter by journey version, activity type and status. Search by contact key.
- It covers the last 30 days. The default view is shorter, so widen the date range first.
- Deleted journeys and drafts are not included.
- A contact counts as entered when it has a row with the activity type `StartInteractionActivity`.
- The table can be downloaded as CSV, but the file holds only the rows currently loaded on screen. With thousands of rows you scroll for a long time.
- Rows show the contact key. Email address and names are not part of the history.

For question B, search the History tab for the contact key. If you only have an email address, look up the contact key first, for example in Contact Builder.

### Contact path in one journey

Open a running or stopped journey and use the contact search on the canvas. Enter the contact key. The path the contact took in the last 30 days is highlighted on the canvas. If the contact entered more than once, you pick the entry to show.

This answers "is this contact in this journey, and where". It does not list all journeys of a contact.

## Journey history download API

The same history is available over REST as a CSV file. The endpoint is part of the official Journey Builder API ([Download Journey History](https://developer.salesforce.com/docs/marketing/marketing-cloud/references/mc_rest_interaction/downloadJourneyHistory.html)).

```http
POST https://{subdomain}.rest.marketingcloudapis.com/interaction/v1/interactions/journeyhistory/download?format=csv&columns=TransactionTime,ContactKey,Status,DefinitionName,ActivityName,ActivityType
Authorization: Bearer {access token}
Content-Type: application/json
x-direct-pipe: true

{
    "start": "2026-11-25T00:00:00Z",
    "end": "2026-12-02T00:00:00Z",
    "definitionIds": ["{definitionId of the journey version}"]
}
```

What we saw in the test:

- **The header `x-direct-pipe: true` is required.** Without it the API answers HTTP 400 with "Journey History Download is only available through direct pipe".
- **The response is CSV** with a header row.
- **`columns`** in the query string picks the columns. Without it you get `TransactionTime`, `ContactKey`, `Status`, `DefinitionId`, `DefinitionName`, `ActivityId`, `ActivityName` and `ActivityType`.
- **Filters in the body:** `start` and `end` (ISO 8601), `definitionIds`, `contactKeys`, `activityTypes`, `statuses`, and also `activityIds` and `definitionInstanceIds`.
- **Rows show up fast.** They appeared about 15 to 70 seconds after the contacts entered.

For question A, pass the journey in `definitionIds`. For question B, pass the contact in `contactKeys` and leave `definitionIds` out. `DefinitionName` then tells you the journey.

### `DefinitionId` is the journey version

`DefinitionId` in the history is the id of one journey **version**. Read the journey with `GET /interaction/v1/interactions/key:{journeyKey}`:

- `definitionId` is the id of that version. This is the value the history uses.
- `id` stays the same across all versions. The history does not use it.

To cover a journey you must pass the `definitionId` of every version that ran in your period.

### What one entry looks like

One contact entering a journey with one email and one wait produced these rows, in this order:

| Step | `ActivityType` | `Status` |
|---|---|---|
| Event detected | (empty) | `ContactAttempted` |
| Entry event | `Trigger` | `MetCriteria` |
| Start | `StartInteractionActivity` | `Complete` |
| Email | `EMAILV2` | `Complete` or `Failed` |
| Wait | `WaitActivity` | `Waiting`, later `Complete` |
| Stop | `StopInteractionActivity` | `Complete` |

A contact whose email failed had no rows after the `Failed` row.

### Limits

- 30 days, like the History tab.
- Contact key only. For email address and names you have to look the keys up somewhere else.
- You need an access token, so this is for a script or an API client, not for a colleague in marketing.

Two articles by Nobuyuki Watanabe show more request examples: [failed sends](https://medium.com/@marketingcloudtips/how-to-identify-reasons-for-failed-email-sends-in-journey-builder-3731fde54ec5) and [compressed download](https://medium.com/@marketingcloudtips/how-to-download-compressed-journey-history-676042a5ac6d).

## The entry-source data extension

A journey whose entry source has an event definition takes its contacts from a data extension. Open it in Contact Builder or Email Studio and you see subscriber key, email address and whatever other fields it has.

This is the quickest way to get names. But be clear about what it shows:

- It shows who was **offered** to the journey. A contact can be in the data extension and still not enter, for example because of the entry filter or the re-entry setting.
- It only holds rows that were not deleted or overwritten since.
- Transactional journeys have no entry data extension at all.

To find the data extension of a journey over the API:

1. `GET /interaction/v1/interactions/key:{journeyKey}` and read `triggers[0].metaData.eventDefinitionKey`.
2. `GET /interaction/v1/eventDefinitions/key:{eventDefinitionKey}` and read `dataExtensionId` and `dataExtensionName`.

A transactional journey (entry type `transactional-api`) has no event definition.

## Data views with a SQL query

The data views `_Journey` and `_JourneyActivity` can be joined to the send data views. `_JourneyActivity.JourneyActivityObjectID` matches `TriggererSendDefinitionObjectID` in `_Sent`, `_Open`, `_Click` and `_Bounce`.

The query below lists the contacts that were sent an email by a journey. It is an untested example: we did not run it.

```sql
SELECT
    s.SubscriberKey,
    sub.EmailAddress,
    j.VersionNumber,
    ja.ActivityName,
    s.EventDate AS SentDate
FROM _Sent AS s
INNER JOIN _JourneyActivity AS ja
    ON s.TriggererSendDefinitionObjectID = ja.JourneyActivityObjectID
INNER JOIN _Journey AS j
    ON ja.VersionID = j.VersionID
LEFT JOIN _Subscribers AS sub
    ON s.SubscriberKey = sub.SubscriberKey
WHERE j.JourneyName = 'My journey'
```

Good for:

- "Who was sent what" by a journey, across all its versions.
- Looking back further than the 30 days of journey history.

Limits:

- The data views hold **sends**, not journey entries. A contact that entered and never reached an email, or whose email was not sent, is missing.
- Data views can only be read by a SQL query activity in Automation Studio. A CloudPage cannot query them. You write the result into a data extension first.
- `_Subscribers` has the email address but no names. For names, join your own data extension.

## The complete solution: a CloudPage tool

The tool is one login-protected CloudPage with two tabs:

![The tab "Who entered a journey": a journey is picked, and a table lists made-up contacts with subscriber key, email, name, when they last entered, the number of entries, their last step and its status](/assets/images/code-samples/journey-lookup-who-entered.png)

![The tab "Journeys of a contact": a search for a made-up email address lists five journeys the contact entered, each with the entry data extension it was found in and the time of the last entry](/assets/images/code-samples/journey-lookup-journeys-of-a-contact.png)

The pictures show made-up journeys and contacts, not real data.

- **Who entered a journey.** Pick a running journey. The tool lists the contacts with subscriber key, email, first name, last name, the time they last entered, how often they entered, their last step and its status.
- **Journeys of a contact.** Enter an email address or a subscriber key. The tool lists the journeys the contact is in.

It combines two of the ways above: the entry-source data extension for email and names, and the journey history download for what really happened.

### What the tool shows, and its limits

- The journey list holds running journeys only (status Published). If several versions of a journey run, it takes the newest running one.
- **Who entered:** the rows come from the entry data extension, 50 per page. For the rows on screen the tool reads the journey history of the last 30 days and adds the time of the last entry, the number of entries, the last step and its status. An entry is a history row of the entry event (activity type `Trigger`). So you see who was offered and, next to it, who entered.
- A row without any history shows "no history in the last 30 days". A row with history but without an entry event shows "more than 30 days ago".
- The history lookup covers the current journey version and up to nine versions before it.
- A contact that entered but is no longer in the entry data extension does not appear on the first tab.
- **Journeys of a contact:** the tool searches the entry data extension of every running journey for the email address or key. Then it reads the journey history for the subscriber keys it found. Journeys that appear only in the history are added and marked "Journey history only".
- A search by email address needs at least one entry data extension that holds this address. Otherwise the tool has no subscriber key to read the history with.
- Journeys without an entry data extension, such as transactional journeys, cannot be searched. The tool names them below the result.
- The tool finds the key, email and name fields by itself: the sendable field, the first field of type EmailAddress, and common field names. A data extension with unusual field names can end up with empty columns.
- Every result can be filtered and downloaded as CSV. The download holds all rows that match the filter. The tool reads the history for rows you have not opened yet before it writes the file.
- The tool only reads. It changes nothing in Marketing Cloud except its own session rows.

{% include journey-tools/setup.md tool_key="JourneyTools_JourneyLookup" tool_file="journey-lookup.html" %}

## Related

- [Finding failed journey sends and preparing a resend](/engagement/journey-failed-sends/): the second tool, built on the same two shared blocks
- [Where AMPscript, SSJS and JavaScript can be saved](/engagement/code-persistence/)
- [ssjs.guide](https://ssjs.guide) for the SSJS reference

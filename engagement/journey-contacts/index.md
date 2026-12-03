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

This is the tool at the end of the page. It answers both questions in the browser, for colleagues without API access. [Jump to the tool](#the-complete-solution-a-cloudpage-tool), or read on for the ways Marketing Cloud offers by itself.

![The tab "Who entered a journey": a journey is picked, and a table lists made-up contacts with subscriber key, email, name, when they last entered, the number of entries, their last step and its status](/assets/images/code-samples/journey-lookup-who-entered.png)

{% include callout.html type="note" title="What was tested" content="Everything on this page was checked live on 1 and 2 December 2026, on two business units: the API calls, the Journey Builder screens and the SQL query. The few statements we could not check say so. The screenshots on this page show a test business unit with made-up contacts." %}

## The short answer

| Way | Answers | Main limit |
|---|---|---|
| Journey Builder History tab | A and B | Last 30 days. Contact key only, no email or name. |
| Contact path search in a journey | B, one journey at a time | Last 30 days. Needs the contact key. |
| Journey history download API | A and B | Last 30 days. Contact key only. Needs an API token. |
| Entry-source data extension | A, roughly | Shows who was offered to the journey, not who entered. |
| Data views with a SQL query | Who was sent an email by a journey | Sends, not entries. Runs in Automation Studio only. |
| [CloudPage tool](#the-complete-solution-a-cloudpage-tool) | A and B, with email and names | History part covers 30 days. Names come from the entry data extension. |

## Journey Builder UI

### The History tab

**History > Journey History** in Journey Builder lists what happened to contacts in all journeys of the business unit.

- The filter button at the top right offers: journeys and their versions, activity type, status, a search by contact keys and a search by activity id.
- It covers the last 30 days. The default view is the last 24 hours, so widen the date range first. The choices are the last 12 hours, 24 hours, 7 days, 30 days, or a custom range.
- The table shows 100 rows per page: contact key, journey, activity type, activity name, activity id, status, status detail and time.
- The download button above the table offers three ways: copy the page to the clipboard, download the page as CSV, or **Download All Results as .csv** for everything the filter matches. We opened the dialog but did not download a file, so a row limit of the full download is not tested.

  ![The download dialog of Journey History: Copy Page to Clipboard, Download Page as .csv and Download All Results as .csv on the left, the columns to export on the right](/assets/images/journey-ui/history-download-dialog.png)
- Rows show the contact key. Email address and names are not part of the history.
- In the API data behind this screen, every entry writes a row of the entry event (activity type `Trigger`) and a row with the activity type `StartInteractionActivity`. The tool below counts the entry event.
- According to Salesforce help, deleted journeys and drafts are not included. We did not check that.

For question B, search the History tab for the contact key. If you only have an email address, look up the contact key first, for example in Contact Builder.

### Contact path in one journey

1. Open a running journey and click the button **Health** in the toolbar above the canvas.
2. Enter the contact key under **Find Contact Path**. The search lists the entries of that contact with date and time. Pick one.
3. The path of that entry is marked on the canvas, and the panel lists the steps. For a failed email it shows the status Failed with the reason, and the canvas says that the contact failed and was ejected at this step.

   ![Journey canvas with the Health panel: Find Contact Path shows the contact key and the step where this contact stopped, here an email with the status Failed and its reason](/assets/images/journey-ui/health-contact-path.png)

Only the last 30 days are available. This answers "is this contact in this journey, and where". It does not list all journeys of a contact.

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

Nobuyuki Watanabe shows more request examples on the Medium blog medium.com/@marketingcloudtips, in the posts [SFMC Tips #13: How to Identify Reasons for Failed Email Sends in Journey Builder](https://medium.com/@marketingcloudtips/how-to-identify-reasons-for-failed-email-sends-in-journey-builder-3731fde54ec5) and [SFMC Tips #61: How to Download Compressed Journey History](https://medium.com/@marketingcloudtips/how-to-download-compressed-journey-history-676042a5ac6d).

## The entry-source data extension

A journey whose entry source has an event definition takes its contacts from a data extension. Open it in Contact Builder or Email Studio and you see subscriber key, email address and whatever other fields it has.

This is the quickest way to get names. But be clear about what it shows:

- It shows who was **offered** to the journey. A contact can be in the data extension and still not enter, for example because of the entry filter or the re-entry setting.
- It only holds rows that were not deleted or overwritten since.
- Transactional journeys have no entry data extension. They can have a data extension that logs their sends (see below).

To find the data extension of a journey over the API:

1. `GET /interaction/v1/interactions/key:{journeyKey}` and read `triggers[0].metaData.eventDefinitionKey`.
2. `GET /interaction/v1/eventDefinitions/key:{eventDefinitionKey}` and read `dataExtensionId` and `dataExtensionName`.

A transactional journey (entry type `transactional-api`) has no event definition. Its email activity can name a data extension that logs every send (`metaData.highThroughput.dataExtensionId` in the journey, built from the template "TriggeredSendDataExtension" with the fields `SubscriberKey` and `EmailAddress`). This is optional in the journey's settings.

## Data views with a SQL query

The data views `_Journey` and `_JourneyActivity` can be joined to the send data views. `_JourneyActivity.JourneyActivityObjectID` matches `TriggererSendDefinitionObjectID` in `_Sent`, `_Open`, `_Click` and `_Bounce`.

The query below lists the contacts that were sent an email by a journey. Replace the journey name.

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
LEFT JOIN ENT._Subscribers AS sub
    ON s.SubscriberKey = sub.SubscriberKey
WHERE j.JourneyName = 'My journey'
```

We ran this query as a query activity on a child business unit, against a running journey:

- It returned 268 sends to 120 contacts, from three versions of the journey (2, 3 and 4), each with the name of the email activity.
- The oldest send was just under six months old. That is how far `_Sent` goes back.
- A contact whose email failed in that journey was not in the result.
- **`ENT._Subscribers` or `_Subscribers`?** The prefix `ENT.` reads the subscriber list of the whole account from a child business unit. On the parent business unit, leave the prefix away: the parent is the enterprise, and the prefix does not work there. On a child business unit that keeps its own subscriber list, plain `_Subscribers` reads that local list. In our run on a child business unit, plain `_Subscribers` left the email address empty in all 268 rows, and with `ENT.` every row had one. We did not run it on a parent business unit.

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

{% include journey-tools/setup.md part="get" tool_key="JourneyTools_JourneyLookup" tool_file="journey-lookup.html" %}

### What the tool shows, and its limits

- The journey list holds running journeys only (status Published). If several versions of a journey run, it takes the newest running one.
- **Who entered:** the rows come from the entry data extension, 50 per page. For the rows on screen the tool reads the journey history of the last 30 days and adds the time of the last entry, the number of entries, the last step and its status. An entry is a history row of the entry event (activity type `Trigger`). So you see who was offered and, next to it, who entered.
- A row without any history shows "no history in the last 30 days". A row with history but without an entry event shows "more than 30 days ago".
- The history lookup covers the current journey version and up to nine versions before it.
- A contact that entered but is no longer in the entry data extension does not appear on the first tab.
- **Journeys of a contact:** the tool searches the entry data extension of every running journey for the email address or key. Then it reads the journey history for the subscriber keys it found. Journeys that appear only in the history are added and marked "Journey history only".
- A search by email address needs at least one entry data extension that holds this address. Otherwise the tool has no subscriber key to read the history with.
- For a transactional journey the tool uses the data extension that logs its sends, if the journey has one.
- Journeys that cannot be searched are named below the result, in one list per reason: no data extension, no field of the wanted kind in it, or a search that failed.
- The tool finds the key, email and name fields by itself. For the email address it takes the field the journey names as its default email address (`defaults.email`), then the first field of type EmailAddress, then common field names. The key is the sendable field. A data extension with unusual field names can end up with empty columns.
- Every result can be filtered and downloaded as CSV. The download holds all rows that match the filter. The tool reads the history for rows you have not opened yet before it writes the file.
- The tool only reads. It changes nothing in Marketing Cloud except its own session rows.

{% include journey-tools/setup.md part="more" tool_key="JourneyTools_JourneyLookup" tool_file="journey-lookup.html" %}

## Related

- [Finding failed journey sends and preparing a resend](/engagement/journey-failed-sends/): the second tool, with the same login and setup
- [Where AMPscript, SSJS and JavaScript can be saved](/engagement/code-persistence/)
- [ssjs.guide](https://ssjs.guide) for the SSJS reference

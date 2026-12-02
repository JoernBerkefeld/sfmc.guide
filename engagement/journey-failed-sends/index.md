---
layout: page
title: "Finding Failed Journey Sends and Preparing a Resend"
description: "How to find the contacts a Journey Builder email was not sent to, the reason, and their entry data extension rows for a resend, plus a CloudPage tool."
parent: Engagement
parent_url: /engagement/
permalink: /engagement/journey-failed-sends/
platforms:
  - engagement
---

A Journey Builder email did not go out for some contacts. Now you need two things:

- the list of those contacts, with the reason, and
- their rows from the entry-source data extension, so they can be sent again once the cause is fixed.

Marketing Cloud Engagement shows the first in several places, each with gaps. It does not give you the second. This page walks through the ways and their limits. It ends with a CloudPage tool that delivers both lists.

{% include callout.html type="note" title="What was tested" content="Statements marked as tested come from a live test on one business unit on 1 and 2 December 2026. The SQL query on this page was **not** run by us. The UI steps and the Extract Not Sent details are taken from the linked articles." %}

## The short answer

| Way | Finds | Main limit |
|---|---|---|
| Email activity, contact details | Hard errors of one email activity, with reason | Last 30 days. No download. |
| Journey Builder History tab | Hard errors of a journey version | Last 30 days. The CSV holds only the rows loaded on screen. |
| Journey history download API | The same, as CSV | Last 30 days. Needs an API token. |
| Extract Not Sent | Every send that was skipped, with reason | About 90 days. A file on the SFTP, for the whole account. |
| Entry-source data extension | The rows to send again | Does not know who failed. |
| Data views with a SQL query | Contacts in the entry data extension without a send | No reason. Runs in Automation Studio only. |
| [CloudPage tool](#the-complete-solution-a-cloudpage-tool) | Failed sends with reason and entry rows | Hard errors of the last 30 days. |

## Failed is not the same as not sent

Journey Builder history knows two outcomes for an email activity that matter here:

- **Failed.** A hard error. Examples are an invalid or empty email address, an address on a suppression or auto-suppression list, a domain exclusion and a List Detective exclusion.
- **Complete, but nothing was sent.** A contact that is held or unsubscribed, or that an exclusion script filtered out, is counted as a success in the history. No email went out.

Everything on this page that is built on journey history finds the first group only. For the second group use [Extract Not Sent](#extract-not-sent).

The SOAP object `NotSentEvent` looks like a shortcut for the first group, but it is not one. In our test a journey email failed for two contacts with an invalid address. `SentEvent` for the same email listed the two contacts that got the email; `NotSentEvent` returned no row, neither for the email nor for the two contact keys (tested with WSProxy on 2 December 2026). Whether it lists held or unsubscribed contacts is not tested.

## Journey Builder UI

### Contact details of an email activity

For one email activity:

1. Click the number below the email activity on the canvas.
2. Click **View Contact Details**, then **View Details**.
3. The column **Status Details** in the hard bounce list shows why the send failed. You can search by contact key.

Limits: the last 30 days, hard errors only, and no download button. You can load all rows with **Load More** and copy them out by hand.

### The History tab

For a whole journey version:

1. Open the **History** tab of Journey Builder and click **Filter**.
2. Pick the journey version, set the activity to Email and the status to Failed.
3. Widen the date range. The default is the last 24 hours, the maximum is 30 days.

The result can be downloaded as CSV. The file holds only the rows currently loaded on screen, and the screen loads 100 rows per scroll. The smallest unit of the filter is a journey version, not a single email activity.

## Journey history download API

The REST API returns the same data as one CSV file, without scrolling. The endpoint is part of the official Journey Builder API ([Download Journey History](https://developer.salesforce.com/docs/marketing/marketing-cloud/references/mc_rest_interaction/downloadJourneyHistory.html)).

```http
POST https://{subdomain}.rest.marketingcloudapis.com/interaction/v1/interactions/journeyhistory/download?format=csv&columns=TransactionTime,ContactKey,Status,ActivityName,Result.Messages
Authorization: Bearer {access token}
Content-Type: application/json
x-direct-pipe: true

{
    "start": "2026-11-25T00:00:00Z",
    "end": "2026-12-02T00:00:00Z",
    "definitionIds": ["{definitionId of the journey version}"],
    "activityTypes": ["emailv2"],
    "statuses": ["Failed"]
}
```

What we saw in the test:

- **The header `x-direct-pipe: true` is required.** Without it the API answers HTTP 400 with "Journey History Download is only available through direct pipe".
- **The response is CSV** with a header row. `columns` in the query string picks the columns.
- **Filters in the body:** `start` and `end` (ISO 8601), `definitionIds`, `contactKeys`, `activityTypes`, `statuses`, and also `activityIds` and `definitionInstanceIds`.
- **Rows show up fast.** They appeared about 15 to 70 seconds after the contacts entered.
- **A failed contact stops there.** A contact whose email failed had no history rows after the `Failed` row.

### `DefinitionId` is the journey version

`definitionIds` takes ids of journey **versions**. Read the journey with `GET /interaction/v1/interactions/key:{journeyKey}`: the field `definitionId` is the id of that version. The field `id` stays the same across versions and is not what the history uses. Pass the `definitionId` of every version that ran in your period.

### Where the reason is

For a failed send the column `Message` was empty. The reason is in `Result.Messages`. With an invalid address the text ended in:

```
Error Code: 5 - The Email Address for this subscriber has invalid syntax.
```

The value of `Result.Messages` is a list of segments joined by a pipe character. Each segment looks like this:

```
Type:..;Level:..;ErrorCode:..;Message:<text>;Parameters:[..]
```

### Limits

- 30 days.
- Hard errors only (see above).
- You get contact keys and reasons. The entry rows for a resend are a second step.

More request examples: [How to Identify Reasons for Failed Email Sends in Journey Builder](https://medium.com/@marketingcloudtips/how-to-identify-reasons-for-failed-email-sends-in-journey-builder-3731fde54ec5) and [How to Download Compressed Journey History](https://medium.com/@marketingcloudtips/how-to-download-compressed-journey-history-676042a5ac6d) by Nobuyuki Watanabe.

## Extract Not Sent

Extract Not Sent is a tracking extract in Automation Studio. It lists every send that did not happen in the account, including Email Studio sends and transactional journeys, with a reason per row. This is the way to find held and unsubscribed contacts and exclusion-script skips.

Setup in short:

1. Create an automation with a **Data Extract** activity. Extract type **Tracking Extract**. If that type is missing, ask Salesforce support to enable it.
2. Use a file naming pattern that ends in `.zip`.
3. Set the date range and tick **Extract Not Sent**.
4. Add a **File Transfer** activity with **Move a File From Safehouse**, the same file name, and your SFTP folder as target.
5. Run the automation once. Download and unpack the file. The column **Reason** holds the cause.

Reasons you will meet:

| Reason | Meaning |
|---|---|
| Held | The subscriber is held (undeliverable) |
| Unsubscribed Master | The subscriber is unsubscribed |
| Account Level Opt Out | Unsubscribed at account, enterprise or business unit level. Often comes together with Unsubscribed Master. |
| Send Failure | The send failed, no cause given |
| Invalid Email Address | The address is not valid |
| Build Email Error | The email could not be built |
| Excluded by Send Time Filter | Filtered out by an exclusion script |
| Domain Exclusion | The domain is excluded |
| Suppression List Exclusion | On a suppression or auto-suppression list |
| List Detective Exclusion | Excluded by List Detective |

Limits and things to know, as reported in the [article on failed sends](https://medium.com/@marketingcloudtips/how-to-identify-reasons-for-failed-email-sends-in-journey-builder-3731fde54ec5):

- About 90 days can be extracted.
- The same send can appear more than once with different batch ids. Be careful when you count.
- `TriggeredSendExternalKey` is empty for Email Studio sends.
- If you import the file into a data extension, make the email address a text field. Some rows carry the subscriber key there.
- It is a file for the whole account. You filter it down to your journey yourself, and you still have no entry rows.

A [follow-up article](https://medium.com/@marketingcloudtips/marketing-cloud-app-for-searching-not-sent-records-a1b13ed4f196) by the same author shows a CloudPage that searches such a Not Sent data extension by subscriber key, email address or triggered send key.

## The entry-source data extension

The rows you need for a resend are in the data extension of the entry source. It does not tell you who failed, so you need the list of contact keys from one of the ways above first.

To find the data extension of a journey over the API:

1. `GET /interaction/v1/interactions/key:{journeyKey}` and read `triggers[0].metaData.eventDefinitionKey`.
2. `GET /interaction/v1/eventDefinitions/key:{eventDefinitionKey}` and read `dataExtensionId` and `dataExtensionName`.

Limits:

- The data extension only holds rows that were not deleted or overwritten since the contact entered.
- Transactional journeys (entry type `transactional-api`) have no event definition and no entry data extension.

### An API event lets invalid addresses in

One cause of failed sends showed up in our test. An API-event entry source accepted a syntactically invalid email address although the data extension field is of type EmailAddress. The row was written, the contact entered, and the email activity then failed. A direct insert of a row with the same value into that data extension was rejected.

So with an API event, the field type does not protect you. Check addresses before you fire the event.

## Data views with a SQL query

`_JourneyActivity.JourneyActivityObjectID` matches `TriggererSendDefinitionObjectID` in `_Sent`. With that you can list the contacts in the entry data extension that have no send for one email activity.

The query below is an untested example: we did not run it. Replace the data extension name, the fields, the journey name and the activity name.

```sql
SELECT
    e.SubscriberKey,
    e.EmailAddress
FROM [My entry data extension] AS e
WHERE NOT EXISTS (
    SELECT 1
    FROM _Sent AS s
    INNER JOIN _JourneyActivity AS ja
        ON s.TriggererSendDefinitionObjectID = ja.JourneyActivityObjectID
    INNER JOIN _Journey AS j
        ON ja.VersionID = j.VersionID
    WHERE s.SubscriberKey = e.SubscriberKey
        AND j.JourneyName = 'My journey'
        AND ja.ActivityName = 'My email activity'
)
```

Good for:

- A resend list that is already a data extension.
- Looking back further than the 30 days of journey history.

Limits:

- No reason. A missing `_Sent` row does not say why.
- It also returns contacts that never entered the journey, and contacts that entered but did not reach the email yet.
- Data views can only be read by a SQL query activity in Automation Studio. A CloudPage cannot query them.

## The complete solution: a CloudPage tool

![The tool with a journey, all email activities and three weeks selected: four failed sends are listed, each with subscriber key, email activity, time, the reason "invalid syntax" and the contact's row from the entry data extension, with two download buttons above](/assets/images/code-samples/journey-failed-sends.png)

The picture shows made-up journeys and contacts, not real data.

The tool is one login-protected CloudPage. You pick a running journey, optionally one email activity, and a date range. It then:

1. reads the failed email sends from the journey history, in a few requests,
2. reads the rows of these contacts from the entry-source data extension,
3. shows one line per failed send: subscriber key, email activity, time, reason, and the entry row next to it.

Two downloads come out of it:

- **Entry rows for resend (CSV).** The rows as they are in the entry data extension, with all fields.
- **List with reasons (CSV).** What you see on screen.

Fix the cause before you send again. An invalid address fails a second time. How you bring the rows back into the journey depends on your entry source and is not part of the tool.

### What the tool shows, and its limits

- The journey list holds running journeys only (status Published). If several versions of a journey run, it takes the newest running one.
- The date range is limited to the last 30 days, because journey history ends there. The default is the last seven days.
- It finds what journey history marks as **Failed**. Held, unsubscribed and exclusion-script skips are not in it. Use [Extract Not Sent](#extract-not-sent) for those.
- The history lookup covers the current journey version and up to nine versions before it.
- The reason is taken from `Result.Messages`: the text of the segment with the level Error.
- The email activity filter matches by activity name.
- If a failed contact is no longer in the entry data extension, the tool says how many are missing. Their lines keep the history columns.
- Journey history does not say which entry row a failed send belongs to. If a contact has several rows in the entry data extension, the resend file holds all of them and the tool tells you. Check these rows before you import the file.
- A journey without a readable entry data extension, such as a transactional journey, shows the history part only.
- The tool only reads. It does not resend anything and changes nothing in Marketing Cloud except its own session rows.

{% include journey-tools/setup.md tool_key="JourneyTools_FailedSends" tool_file="failed-sends.html" %}

## Related

- [Who entered a journey, and which journeys is a contact in](/engagement/journey-contacts/): the first tool, built on the same two shared blocks
- [Where AMPscript, SSJS and JavaScript can be saved](/engagement/code-persistence/)
- [ssjs.guide](https://ssjs.guide) for the SSJS reference

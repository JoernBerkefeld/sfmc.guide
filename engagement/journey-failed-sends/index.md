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

This is the tool at the end of the page: failed and skipped sends with their reason and the entry rows for a resend, in the browser. [Jump to the tool](#the-complete-solution-a-cloudpage-tool), or read on for the ways Marketing Cloud offers by itself.

![The tool with a journey, all email activities and three weeks selected: four failed sends with the reason "invalid syntax" and seven skipped sends with the send type "Not sent", their number of attempts and reasons such as Held and Unsubscribed, each with subscriber key and email activity, and two download buttons above](/assets/images/code-samples/journey-failed-sends.png)

{% include callout.html type="note" title="What was tested" content="Everything on this page was checked live between 1 and 3 December 2026, on two business units: the API calls, the Journey Builder screens, an Extract Not Sent automation with its data extension, and the SQL query. The few statements we could not check say so. The screenshots on this page show a test business unit with made-up contacts." %}

## The short answer

| Way | Finds | Main limit |
|---|---|---|
| Email activity, contact details | Hard errors of one email activity, with reason | Last 30 days. No download. |
| Journey Builder History tab | Hard errors of journeys, versions or one activity, with reason, as CSV | Last 30 days. |
| Journey history download API | The same, as CSV | Last 30 days. Needs an API token. |
| Extract Not Sent | Sends that did not go out, with reason: held, build error, invalid address and more | A file on the SFTP, for the whole business unit. In our runs it held the events of the day before. |
| SOAP object `NotSentEvent` | The same skipped sends, over the API | No reason. |
| SOAP object [`BounceEvent`](#bounceevent-over-the-api) | Emails that were sent and then bounced, with the server's reason | Bounces only. Not in the tool yet. |
| Entry-source data extension | The rows to send again | Does not know who failed. |
| Data views with a SQL query | Contacts in the entry data extension without a send | No reason. Runs in Automation Studio only. |
| [SQL over Not Sent data and entry rows](#combined-entry-rows-with-the-reason) | Skipped sends of one journey with reason and entry rows | Needs the Extract Not Sent automation. In our runs the newest day was missing. |
| [SQL over the SMS data view](#failed-sms-sends-with-a-sql-query) | Failed SMS sends of a journey, with reason | SMS only. Runs in Automation Studio only. Nothing comparable for push. |
| [CloudPage tool](#the-complete-solution-a-cloudpage-tool) | Failed and skipped email sends with entry rows | Hard errors of the last 30 days. The reason of a skipped send needs the Extract Not Sent automation. |

## Failed is not the same as not sent

Journey Builder history knows two outcomes for an email activity that matter here, and there is a third one it does not know at all:

- **Failed.** A hard error. We saw it for a syntactically invalid email address. Nobuyuki Watanabe's post SFMC Tips #13 (linked under [Extract Not Sent](#extract-not-sent)) also names an empty address, a suppression or auto-suppression list, a domain exclusion and a List Detective exclusion; those we did not provoke.
- **Complete, but nothing was sent.** The history counts the contact as a success although no email went out. We saw this for held contacts, and also for a contact whose email could not be built (reasons Build Email Error and Send Failure in the extract). The same post reports it for unsubscribed contacts and exclusion scripts; our test data had none of these.

- **Complete, sent, and then bounced.** The email went out and the receiving server refused it. Journey history shows Complete here too. These are in the SOAP object `BounceEvent`, see [`BounceEvent` over the API](#bounceevent-over-the-api).

Everything on this page that is built on journey history finds the first group only. The SOAP object `NotSentEvent` finds the second group only. [Extract Not Sent](#extract-not-sent) lists the first two, with a reason, but a day late. Bounces are in neither.

What we saw:

- A journey email failed for two contacts with an invalid address. `NotSentEvent` returned no row for them, neither by email nor by contact key. An Extract Not Sent on the same business unit did list both, with the reason "Invalid Email Address".
- This is not a matter of waiting. We asked `NotSentEvent` again for a failure that was 23 days old: still no row. On the same business unit, a row of a held contact was readable about twelve hours after its send.
- Four held contacts had 76 rows in the Extract Not Sent data extension. Journey history showed the email activity as Complete for all of them, never as Failed.

### `NotSentEvent` over the API

`NotSentEvent` can be read with a SOAP Retrieve, also with WSProxy on a CloudPage. For the four held contacts above it returned 360 rows, going back four and a half months. That is further than the seven days the extract's data extension kept.

A CloudPage can filter it by `TriggeredSendDefinitionObjectID`, which is `configurationArguments.triggeredSendId` of the email activity in the journey. Date filters are read as server time (UTC-6), and `EventDate` comes back exact to the minute. A row was readable about 40 seconds after the journey fired.

It has no reason. The fields you can read are `SubscriberKey`, `EventDate`, `EventType`, `SendID`, `BatchID`, `TriggeredSendDefinitionObjectID`, `ListID`, `SubscriberID`, `Client.ID` and `PartnerKey`. So it tells you who was skipped and for which send, and Extract Not Sent tells you why.

### `BounceEvent` over the API

Bounces are the same kind of object as `NotSentEvent` and are read the same way, with a SOAP Retrieve or with WSProxy on a CloudPage. Zuzanna Jarczynska describes this family of objects (`SentEvent`, `OpenEvent`, `ClickEvent`, `BounceEvent`, `UnsubEvent`) on the blog sfmarketing.cloud, in the post [Retrieve tracking data since account inception using WSProxy](https://sfmarketing.cloud/2019/11/09/retrieve-tracking-data-since-account-inception-using-wsproxy/).

What we saw on a business unit with real sends:

- **It has the reason.** The fields we read are `SubscriberKey`, `EventDate`, `SendID`, `BatchID`, `TriggeredSendDefinitionObjectID`, `BounceCategory`, `BounceType`, `SMTPCode` and `SMTPReason`. `SMTPReason` held the answer of the receiving server, for example that the mailbox does not exist.
- **It ties to the journey.** `TriggeredSendDefinitionObjectID` is `configurationArguments.triggeredSendId` of the email activity, as with `NotSentEvent`. All 75 bounces of the last 30 days belonged to seven email activities of running journeys.
- **It can be filtered** by `TriggeredSendDefinitionObjectID`, by `SubscriberKey` and by `EventDate`. Each read took well under a second.
- **It reaches far back.** The oldest bounce we got was 27 months old. Data views go back about six months; we saw that limit for `_Sent`.
- **Journey history does not show it.** For one bounced contact the email rows of the two days around the bounce all had the status Complete.

The tool below does not list bounces yet.

## Journey Builder UI

### Contact details of an email activity

For one email activity:

1. Open the running journey and click the number below the email activity on the canvas. A summary of the last 30 days opens, with counts for successes, soft errors and hard errors.

   ![Journey canvas with the summary of an email activity open: 9 contacts processed in the last 30 days, 7 successes, 0 soft errors, 2 hard errors, and the link View Contact Details](/assets/images/journey-ui/email-activity-summary.png)
2. Click **View Contact Details**, then **View Details**.
3. Open the tab **Hard Errors**. The column **Status Detail** shows why the send failed, for example "This contact has an invalid email address." You can search by contact key.

   ![Contact details of the email activity on the tab Hard Errors: two contacts with date, the status Hard Error and the status detail "This contact has an invalid email address."](/assets/images/journey-ui/email-activity-hard-errors.png)

Limits: the last 30 days, hard errors only, and no download button. You can load more rows with **Load More** and copy them out by hand.

### The History tab

Across journeys:

1. Open **History > Journey History** in Journey Builder and click the filter button at the top right.
2. Tick the journey, or open it and tick single versions. Set **Activity** to Email and **Status** to Failed. For one email activity, paste its id into **Search Activity ID**; the id is shown in the column Activity ID.

   ![Journey History with the filter panel open: searches for contact keys and activity id, the sections Journey, Activity and Status, and the status Failed ticked; the table behind it lists two failed email sends](/assets/images/journey-ui/history-filter-failed.png)
3. Widen the date range. The default is the last 24 hours. The choices are the last 12 hours, 24 hours, 7 days, 30 days, or a custom range.

The table shows contact key, journey, activity type, activity name, activity id, status, status detail and time, 100 rows per page. The download button above the table offers three ways: copy the page to the clipboard, download the page as CSV, or **Download All Results as .csv** for everything the filter matches. You pick the columns in the same dialog. We opened the dialog but did not download a file, so a row limit of the full download is not tested.

![Journey History filtered to failed sends: two records with contact key, journey, activity type Email, activity name, activity id, status Failed, the start of the status detail and the time](/assets/images/journey-ui/history-failed-result.png)

![The download dialog of Journey History: Copy Page to Clipboard, Download Page as .csv and Download All Results as .csv on the left, the columns to export on the right](/assets/images/journey-ui/history-download-dialog.png)

The menu at the end of a row filters by that contact key or opens Journey Health.

### One contact: the contact path

If you already know the contact, open the running journey, click **Health** in the toolbar above the canvas and enter the contact key under **Find Contact Path**. Pick one of the entries it lists. For a failed email the panel shows the status Failed with the reason, and the canvas marks the step where the contact was ejected. Only the last 30 days are available.

![Journey canvas with the Health panel: Find Contact Path shows the contact key, the email activity with the status Failed, the time and the error "This contact has an invalid email address."; the canvas marks the email with "Contact failed and was ejected at this step"](/assets/images/journey-ui/health-contact-path.png)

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

Nobuyuki Watanabe shows more request examples on the Medium blog medium.com/@marketingcloudtips, in the posts [SFMC Tips #13: How to Identify Reasons for Failed Email Sends in Journey Builder](https://medium.com/@marketingcloudtips/how-to-identify-reasons-for-failed-email-sends-in-journey-builder-3731fde54ec5) and [SFMC Tips #61: How to Download Compressed Journey History](https://medium.com/@marketingcloudtips/how-to-download-compressed-journey-history-676042a5ac6d).

## Extract Not Sent

Extract Not Sent is a tracking extract in Automation Studio. It lists sends that did not go out, with a reason per row. This is the way to find out why a contact with a Complete email activity got no email: held, unsubscribed, a build error or an exclusion script. Failed sends are in it as well. The whole set-up is also part of [the mcdev package](#the-mcdev-package).

Setup in short:

1. Create an automation with a **Data Extract** activity. Extract type **Tracking Extract**. If that type is missing, ask Salesforce support to enable it.
2. Use a file naming pattern that ends in `.zip`.
3. Set the date range and tick **Extract Not Sent**.
4. Add a **File Transfer** activity with **Move a File From Safehouse**, the same file name, and your SFTP folder as target.
5. Run the automation once. Download and unpack the file. The column **Reason** holds the cause.

![New Data Extract activity, step Properties: name, a file naming pattern ending in .zip and the extract type Tracking Extract](/assets/images/journey-ui/data-extract-tracking-extract.png)

![New Data Extract activity, step Configuration: the date range on the left and the list of extracts on the right, with Extract Not Sent ticked](/assets/images/journey-ui/data-extract-not-sent.png)

The two pictures are from a second business unit, where we opened the activity up to this step and did not save it. Several other extracts are ticked by default there (bounces, clicks, conversions, opens, send jobs, sent, survey responses, unsubscribes). Untick what you do not need, or the zip file holds one more file for each.

We did not build this from scratch. We looked at one that runs every hour on a business unit and at what it produces. It has four steps: the data extract, the file transfer to the SFTP, a second file transfer that unpacks the zip file, and an import into a data extension with a retention of seven days. So the newest skipped sends can be searched in a data extension at any time.

The columns of the file are `ClientID`, `SendID`, `SubscriberKey`, `EmailAddress`, `SubscriberID`, `ListID`, `EventDate`, `EventType`, `BatchID`, `TriggeredSendExternalKey` and `Reason`. `EventType` was "Not Sent" in every row.

Reasons you will meet. We saw Held (74 of 76 rows), Build Email Error and Send Failure. The others were first listed by Nobuyuki Watanabe on the Medium blog medium.com/@marketingcloudtips, in the post [SFMC Tips #13: How to Identify Reasons for Failed Email Sends in Journey Builder](https://medium.com/@marketingcloudtips/how-to-identify-reasons-for-failed-email-sends-in-journey-builder-3731fde54ec5):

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

What we saw:

- **The same contact appears many times.** Every send attempt is a row of its own, with its own batch id and the same `SendID`. One contact had 50 rows in nine days. Count contacts, not rows.
- **Journey sends carry `TriggeredSendExternalKey`.** It was filled in every row, so you can filter by the triggered send of an email activity.
- **A hard error of a journey is in it too.** Two journey sends that failed for an invalid address came with the reason "Invalid Email Address". We first believed the opposite, because an older failure was missing from a data extension that keeps only seven days.
- **It is a day behind.** We ran the extract twice shortly after midnight. Both files held the failures of the day before and none of the held sends that had happened 40 minutes earlier. That fits a file that covers the previous day in server time (UTC-6). We could not wait for the next day to confirm it, so take the exact window as an assumption.
- **It covers the whole business unit.** You filter it down to your journey yourself, and you still have no entry rows.

More things to know (first reported by Nobuyuki Watanabe in the same post, SFMC Tips #13, and not checked by us):

- About 90 days can be extracted.
- `TriggeredSendExternalKey` is empty for Email Studio sends.
- If you import the file into a data extension, make the email address a text field, because some rows carry the subscriber key there. In our 76 rows the field always held an email address; the data extension we looked at uses a text field all the same.

Nobuyuki Watanabe also built a CloudPage that searches such a Not Sent data extension by subscriber key, email address or triggered send key. The post [SFMC Tips #197: Marketing Cloud App for Searching Not Sent Records](https://medium.com/@marketingcloudtips/marketing-cloud-app-for-searching-not-sent-records-a1b13ed4f196) on the same blog shows it.

## The entry-source data extension

The rows you need for a resend are in the data extension of the entry source. It does not tell you who failed, so you need the list of contact keys from one of the ways above first.

To find the data extension of a journey over the API:

1. `GET /interaction/v1/interactions/key:{journeyKey}` and read `triggers[0].metaData.eventDefinitionKey`.
2. `GET /interaction/v1/eventDefinitions/key:{eventDefinitionKey}` and read `dataExtensionId` and `dataExtensionName`.

Limits:

- The data extension only holds rows that were not deleted or overwritten since the contact entered.
- Transactional journeys (entry type `transactional-api`) have no event definition and no entry data extension. They can have a data extension that logs their sends; the tool then uses that one.

### An API event lets invalid addresses in

One cause of failed sends showed up in our test. An API-event entry source accepted a syntactically invalid email address although the data extension field is of type EmailAddress. The row was written, the contact entered, and the email activity then failed. A direct insert of a row with the same value into that data extension was rejected.

So with an API event, the field type does not protect you. Check addresses before you fire the event.

## Data views with a SQL query

`_JourneyActivity.JourneyActivityObjectID` matches `TriggererSendDefinitionObjectID` in `_Sent`. With that you can list the contacts in the entry data extension that have no send for one email activity.

Replace the data extension name, the fields, the journey name and the activity name. `DISTINCT` is there because an entry data extension can hold several rows per contact.

```sql
SELECT DISTINCT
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

We ran this query, without `DISTINCT`, as a query activity against a running journey with two versions:

- It returned 16 rows for three contacts. Without `DISTINCT` you get one row per entry row.
- None of the three contacts had a `SentEvent` for the email activity. A control group of 20 other contacts from the entry data extension all had one.
- The join by name covers all versions of the journey: the email activity had one triggered send per version.
- Field names with a colon, as Salesforce entry sources create them, work in square brackets: `e.[Contact:Email]`.

Good for:

- A resend list that is already a data extension.
- Looking back further than the 30 days of journey history.

Limits:

- No reason. A missing `_Sent` row does not say why.
- It also returns contacts that never entered the journey, and contacts that entered but did not reach the email yet.
- `_Sent` does not go back forever (about six months according to Salesforce help). Entry rows older than that look like they were never sent.
- Data views can only be read by a SQL query activity in Automation Studio. A CloudPage cannot query them.

### Combined: entry rows with the reason

If an automation copies [Extract Not Sent](#extract-not-sent) into a data extension, one query gives you what none of the ways above gives alone: the contacts of one journey whose send was skipped, with the reason, joined to their entry rows.

The Not Sent data has no journey name. The bridge is the data view `_Job`: `SendID` of a Not Sent row is the `JobID`, and the job carries the triggered send of the email activity.

```sql
SELECT DISTINCT
    e.SubscriberKey,
    e.EmailAddress,
    n.Reason,
    ja.ActivityName
FROM [My Not Sent data extension] AS n
INNER JOIN _Job AS jb
    ON jb.JobID = n.SendID
INNER JOIN _JourneyActivity AS ja
    ON jb.TriggererSendDefinitionObjectID = ja.JourneyActivityObjectID
INNER JOIN _Journey AS j
    ON ja.VersionID = j.VersionID
INNER JOIN [My entry data extension] AS e
    ON e.SubscriberKey = n.SubscriberKey
WHERE j.JourneyName = 'My journey'
```

Replace the two data extension names, the fields of the entry data extension and the journey name. The name and columns of the Not Sent data extension are your own: they come from your import. Add more fields of `e` to the `SELECT` to get complete rows for a resend.

We ran this query against the hourly Not Sent data extension described above and a running journey. It returned three contacts, all with the reason Held and the name of the email activity. All three were held contacts we knew from the extract.

Limits:

- It is as current as the extract: in our runs the newest day was missing.
- It reaches back as far as your Not Sent data extension keeps rows.

## Other kinds of message: SMS, push and the rest

Everything above is about email. For the other message activities of a journey we looked at what Marketing Cloud records, on a business unit with push and SMS traffic.

| Kind | What we found |
|---|---|
| SMS | The data view `_SMSMessageTracking` holds failed sends with a reason. See the query below. |
| Push notification | Journey history lists the activity (`PUSHNOTIFICATIONACTIVITY`), but all 72 rows of 30 days had the status `Complete` and an empty result text. There is no data view of push sends, only `_PushAddress` and `_PushTag` for devices. So a failed push cannot be found this way. |
| In-app, inbox, LINE, WhatsApp | No traffic on our business units. Not tested. |

A search of journey history for the status `Failed` over all activity types returned email rows only.

### Failed SMS sends with a SQL query

`_SMSMessageTracking` has one row per message. Two columns tie a row to a journey: `JBActivityID` matches `_JourneyActivity.ActivityID`, and `JBDefinitionID` matches `_Journey.VersionID`. The activity type of an SMS in `_JourneyActivity` is `SMSSYNC`.

```sql
SELECT
    t.SubscriberKey,
    t.Mobile,
    t.ActionDateTime,
    t.SMSStandardStatusCodeId AS StatusCode,
    t.Description AS Reason,
    ja.ActivityName,
    j.VersionNumber
FROM _SMSMessageTracking AS t
INNER JOIN _JourneyActivity AS ja
    ON ja.ActivityID = t.JBActivityID
INNER JOIN _Journey AS j
    ON j.VersionID = ja.VersionID
WHERE j.JourneyName = 'My journey'
    AND t.Outbound = 1
    AND t.Undelivered = 1
```

What we tested, with query activities that only counted rows:

- Rows with `Outbound = 1` and `Undelivered = 1` carried a status code and a text: 37 rows with 4504 "Unknown Subscriber". Delivered rows had 4000 "Delivered to handset".
- The join works: all seven SMS rows that came from a journey joined to `_JourneyActivity` and `_Journey`, and `JBDefinitionID` matched the version id in each.
- **Not** tested as one query: the query above. No SMS sent by a journey had failed on that business unit, so it is the combination of the two results.
- The data view `_ReconcilableDispositionView`, which has columns for channel, disposition and error, is not available on every account. On ours the query check answered that it "is not a known data extension or system data view".

The column lists of these data views are easy to look up on [dataviews.io](https://dataviews.io/) by Zuzanna Jarczynska.

The tool below covers email only.

## The complete solution: a CloudPage tool

![The tool with a journey, all email activities and three weeks selected: four failed sends with the reason "invalid syntax" and seven skipped sends with the send type "Not sent", their number of attempts and reasons such as Held and Unsubscribed, each with subscriber key and email activity, and two download buttons above](/assets/images/code-samples/journey-failed-sends.png)

The picture shows made-up journeys and contacts, not real data.

The tool is one login-protected CloudPage. You pick a running journey, optionally one email activity, and a date range. It then:

1. reads the failed email sends from the journey history, in a few requests,
2. reads the skipped sends of the journey's email activities from `NotSentEvent`,
3. reads the rows of these contacts from the entry-source data extension,
4. shows one line per failed send and one line per skipped contact and email activity: subscriber key, email activity, send type, time, attempts, reason, and the entry row next to it.

So it covers both groups from [Failed is not the same as not sent](#failed-is-not-the-same-as-not-sent): the send type **Failed** is a hard error, the send type **Not sent** is a send that Marketing Cloud skipped.

Two downloads come out of it:

- **Entry rows for resend (CSV).** The rows as they are in the entry data extension, with all fields, plus the send type as last column. Take the send type into account before you import the file: a held or unsubscribed contact should not simply be sent again.
- **List with reasons (CSV).** What you see on screen.

Fix the cause before you send again. An invalid address fails a second time. How you bring the rows back into the journey depends on your entry source and is not part of the tool.

{% include journey-tools/setup.md part="get" tool_key="sfmcguide_FailedSends" tool_file="failed-sends.html" %}

### What the tool shows, and its limits

- The journey list holds running journeys only (status Published). If several versions of a journey run, it takes the newest running one.
- **Find journey** in front of the journey list narrows it while you type part of a name or key.
- The date range is limited to the last 30 days, because journey history ends there. The default is the last seven days.
- **Cancel** ends a running search at once. The tool then shows nothing: a part of the list would look complete in the resend file. A request that gets no answer is sent again up to two times.
- **Failed** is what journey history marks as failed, within the last 30 days.
- **Not sent** comes from `NotSentEvent`, for the triggered sends of the journey's email activities. Every send attempt is a row there, so the tool shows one line per contact and email activity with the number of attempts and the first and last time. These times are exact to the minute.
- `NotSentEvent` has no reason. Without further setup the reason column says "no reason available: no Not Sent data extension configured". See [Reasons for skipped sends](#reasons-for-skipped-sends) below.
- A contact can have a failed and a skipped send of the same email activity. The tool then shows both lines and says so above the table.
- The history lookup covers the current journey version and up to nine versions before it.
- The reason of a failed send is taken from `Result.Messages`: the text of the segment with the level Error.
- The email activity filter matches by activity name.
- If a failed contact is no longer in the entry data extension, the tool says how many are missing. Their lines keep the history columns.
- Journey history does not say which entry row a failed send belongs to. If a contact has several rows in the entry data extension, the resend file holds all of them and the tool tells you. Check these rows before you import the file.
- For a transactional journey the resend rows come from the data extension that logs its sends. We did not see that part live.
- A journey without a readable data extension, such as a transactional journey that logs no sends, shows the history part only.
- The tool only reads. It does not resend anything and changes nothing in Marketing Cloud except its own session rows.

### Reasons for skipped sends

This part is optional. To see why a send was skipped, the tool needs the data of [Extract Not Sent](#extract-not-sent) in a data extension:

1. **With [SFMC DevTools](https://github.com/Accenture/sfmc-devtools) (mcdev):** deploy the automation part of [the mcdev package](#the-mcdev-package) with `mcdev deploy <credential>/<business unit> -m dataExtension dataExtract fileTransfer importFile automation`. It creates the automation `sfmcguide_NotSent` with its four steps and the data extension `sfmcguide_NotSent`, which keeps rows for 30 days. The automation is created with an hourly schedule that is paused: activate it in Automation Studio. mcdev also has the option `--schedule` for that; we did not try it.
   **By hand:** build the automation described under [Extract Not Sent](#extract-not-sent) and add two steps: a file transfer that unpacks the zip file, and an import of the file `NotSent.csv` into a data extension with the columns of that file ([sfmcguide_NotSent.dataExtension-meta.json](/assets/downloads/journey-tools/sfmcguide_NotSent.dataExtension-meta.json) shows them). You can also use a data extension you already have: the tool reads the columns `SubscriberKey`, `SendID`, `EventDate` and `Reason`.
2. Enter the external key of that data extension as `notSentDe` in the config of the tool: `sfmcguide_NotSent` if you used the package.

One thing to know about the Enhanced FTP: the unpacked file is always called `NotSent.csv`. If several business units share one FTP account and each runs such an automation, they overwrite each other's file. Let them run at different minutes of the hour. Rows of another business unit do no harm in the tool, because it only reads rows of the journey's own sends.

The tool then shows, per contact and email activity, the reason of the newest row that belongs to a send of this activity. In our runs the extract was a day behind. If that holds for you too, a send skipped today shows up in the tool at once, and its reason follows the next day. A skipped send without a row shows "not in the Not Sent data extension". That happens when the automation has not run since, or the row is older than the data extension keeps. If the data extension cannot be read at all, for example because the key in `notSentDe` is wrong, the tool still lists everything, writes "reason could not be read" and names the error above the table (tested with a key that does not exist).

What we tested for the skipped sends, on a test business unit with five held contacts:

- The five contacts gave eight `NotSentEvent` rows. The tool showed five lines with one, two or three attempts and the correct first and last times. The rows were readable about 40 seconds after the journey fired.
- The reason came from a data extension with hand-written rows in the format of the extract: the newest row of the matching send won, rows of other sends were ignored.
- A read of `NotSentEvent` that does not finish in one request continues in the next one. We forced that with a batch size of two rows. A real read of many thousands of rows is not tested.
- The mcdev package deployed in one go: data extension, data extract, both file transfers, import and automation. A one-time run of the automation, started in Automation Studio, finished in about three minutes and imported two real rows, with client id, send id, event date, reason and the triggered send key. These were the two failed sends of the day before; the held contacts of the same evening were not in the file yet, so the tool showing a reason from a real extract row for a skipped send is **not** tested.
- `mcdev execute` reported the automation as executed, but Automation Studio showed that it had not run. We started it with **Run Once** in the UI. The reason: Marketing Cloud accepts the start request for an automation that has never run and then starts nothing. So do the first run in Automation Studio. This is tracked as [Accenture/sfmc-devtools#2792](https://github.com/Accenture/sfmc-devtools/issues/2792).
- **Not** tested in the tool: unsubscribed contacts and exclusion scripts, a journey with several email activities or versions, and how far back `NotSentEvent` reaches there. Read directly over the API on another business unit it reached back four and a half months.

{% include journey-tools/setup.md part="more" tool_key="sfmcguide_FailedSends" tool_file="failed-sends.html" %}

## Related

- [Who entered a journey, and which journeys is a contact in](/engagement/journey-contacts/): the first tool, with the same login and setup
- [Where AMPscript, SSJS and JavaScript can be saved](/engagement/code-persistence/)
- [Writing Marketing Cloud code with an AI assistant](/tools/mcp-server-sfmc/): how the code of this tool was written and checked
- [ssjs.guide](https://ssjs.guide) for the SSJS reference

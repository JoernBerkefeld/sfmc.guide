---
layout: page
title: "SFMC UX Tools for Chrome"
description: "Chrome extension with quiet fixes inside Marketing Cloud's own screens: a calendar of all automations, who gets an email when one fails, several automations or users changed at once, the settings and business rules of all business units side by side, the Audit Trail on screen, search data extension records on any field, delete in Mobile Studio, links to send to a coworker, warnings before Content Builder throws code away, and code help for AMPscript, SSJS and Handlebars. For Engagement and for the content editor of Marketing Cloud Next."
parent: Tools
parent_url: /tools/
permalink: /tools/chrome-sfmc-ux-tools/
logo: /assets/images/logos/sfmc-ux-tools.svg
platforms:
  - engagement
  - next
post_image: /assets/images/chrome-sfmc-ux-tools.jpg
post_image_alt: "A fox in white and blue armour and a Santa hat stands above snowy clouds with open arms; around it float speech bubbles that say hello in English, German, Spanish, French, Italian, Japanese and Portuguese, and a glass panel with red and green bells, with the Salesforce Marketing Cloud and Chrome Web Store logos and the words SFMC UX Tools 5.0"
---

Install it and Marketing Cloud's own screens do what you always expected them to do. Nothing to set up, nothing to log in to.

<a href="https://chromewebstore.google.com/detail/icngdchkbniamebbmhebciohjimfmjej" target="_blank" rel="noopener"><img src="/assets/images/chrome-sfmc-ux-tools/chrome-web-store-badge.png" alt="Available in the Chrome Web Store" width="206" height="58"></a>

Free, from the Chrome Web Store.

![The Records tab of a made-up data extension in Contact Builder: the field menu of the search is open and lists the primary key field SubscriberKey on top, marked as primary key, then every other field from A to Z below a line; the search box says "Starts with… (% = any text)" and has the extension's icon next to it; after Clear Record is the extension's small reload button](/assets/images/chrome-sfmc-ux-tools/record-search.png)

## What you get

- **Search data extension records on every field:** in Contact Builder, the search above the records works on any field, also without a primary key.
- **Search in Preview and Test:** find the row for your preview by any field, newest rows first.
- **Delete in Mobile Studio:** MobileConnect and MobilePush get a way to delete one message or many, after a question that names each of them.
- **Links you can send to a coworker:** for Content Builder assets, for data extensions, lists and folders in Email Studio and Contact Builder, for roles, users and business units in Setup, and for the extension's own windows. A link from another business unit offers to switch first.
- **The Audit Trail on screen:** a new entry in your user menu lists what was changed in the account and who signed in. Marketing Cloud records this but has no screen for it.
- **Business rules on screen:** the switches and limits of your account in plain words.
- **All business units side by side:** security settings, Account Settings, Login IP Allowlist and business rules of every business unit you have access to, with the differences marked.
- **A calendar of your automations:** what ran and what is planned, for one business unit or for all of them. Automation Studio's list also says how often each automation runs and when next.
- **Many automations at once:** see who gets an email when an automation fails, change the addresses of many in one go, and pause, activate or delete several together.
- **Many users at once:** add or remove several people of a role or a business unit, with a preview first.
- **Dates and times in your own time zone:** lists that show US Central time or your computer's time zone now follow your Marketing Cloud user.
- **In your language:** everything the extension writes is there in English, German, Spanish, French, Italian, Japanese and Portuguese.
- **Old logins and expiring secrets stand out:** coloured bubbles in Setup's lists of users and installed packages.
- **Faster in Email Studio:** jump from one data extension to another of the same folder, make the folder menu wider, and copy a data extension into the folder it came from.
- **Retention and synchronization explained:** an open data extension shows its retention in Email Studio, and a synchronized one says what Marketing Cloud Connect means for it.
- **Warnings before Content Builder throws code away:** a `<script>` for the browser that will be removed on save, and an HTML tag typed into the text editor of a block, which is stored as plain text.
- **Help while you type:** suggestions, explanations when you point at code, and mistakes underlined before you save, for AMPscript and SSJS, for SQL in the query activity, and for Handlebars in Marketing Cloud Next.
- **Code editors you can read:** AMPscript and SSJS in colour, in a light or dark theme, and tidy code with one click.
- **Transactional SMS, push and OTT messages in a list:** a new entry in the Mobile Studio menu shows them and lets you create, change and delete them. Transactional emails are there too, to look at only.
- **Readable keys and real journey names:** new automations, data extensions, journeys and more get a key made from their name, and Journey Builder asks for a real name before a new journey is saved.
- **Small fixes for everyday annoyances:** select all scopes of an installed package with one click, and a pasted name or key that Marketing Cloud would ignore is used.
- **Private:** nothing is collected and nothing leaves Marketing Cloud.

## Where it works

- **Marketing Cloud Engagement:** Content Builder, Email Studio, CloudPages, Automation Studio, Journey Builder, Contact Builder, Mobile Studio, Setup, and your user menu at the top right (Audit Trail and Business Rules & Settings).
- **Marketing Cloud Next:** the code of an email made with **Create with HTML**, and the **HTML** component in emails, landing pages and content blocks. There the extension helps with AMPscript and Handlebars; the colours are left to Salesforce.

## In your language

- **Everything the extension writes** is in the language of your Marketing Cloud user: English, German, Spanish, French, Italian, Japanese or Portuguese.
- **No setting needed:** it follows the Culture Code of your Marketing Cloud user.
- **Other languages show English,** the same as Marketing Cloud itself.
- **Names stay in English:** Business Rules, and the types of items, such as Data Extension, Journey or Asset.
- **Made with AI,** not by native speakers. If a text sounds wrong, please [open an issue](https://github.com/JoernBerkefeld/chrome-sfmc-ux-tools/issues).

## Search data extension records on every field

In Contact Builder, the **Records** tab of a data extension only searches its primary key fields, and a data extension without a primary key cannot be searched at all.

- **Any field:** the menu next to the search box lists every field, primary key fields on top.
- **Without a primary key:** the extension adds the menu and switches the search box on.
- **How it searches:** values that start with your text. `%` stands for any text. Dates take a year, a month or a day, such as `2026-01`.
- **Read only:** the search writes nothing.
- **A current record count:** Contact Builder keeps showing the count from before when you open a data extension again. The extension reads it anew each time.
- **A reload button:** the small ↻ after **Clear Record** reads the rows and the count again and keeps your search and page. Right after rows were added, Marketing Cloud can still answer with the earlier ones for a moment.

## Search in Preview and Test

When you pick a subscriber for a preview in Content Builder, Marketing Cloud lists the oldest rows of a data extension first and searches one field only, the sendable one.

![The Select a Subscriber picker of Preview and Test on the made-up data extension Demo_Subscribers: the field menu next to the search box is open and lists every field from A to Z, with SubscriberKey marked as sendable; the search box says "Starts with… (% = any text)" with the extension's icon next to it, and the rows are listed newest first, from a sign-up on 2026-06-12 down to 2026-01-15](/assets/images/chrome-sfmc-ux-tools/preview-search.png)

- **Newest first:** the newest row is on top, page after page.
- **Any field:** pick it in the menu next to the search box, type the start of a value and press Enter. It searches like the records in Contact Builder.
- **The right row:** the preview shows the row you picked, also when several rows share one subscriber key.
- **Lists and groups** stay as they are.

## Automation schedules and a calendar

Automation Studio's list says when an automation ran last, but not how often it runs or when next. To see which automations run at the same time, you had to open them one by one.

### How often, and when next

![Automation Studio's list with six made-up automations; under each description a line says how often it runs and when next, such as Daily at 7:00 AM · next Dec 17, 2026, 7:00 AM, Every hour, Every 5 minutes, Paused · Weekly on Mon at 8:00 AM and Once · next Dec 31, 2026, 10:00 AM; a file drop automation without a schedule has no line](/assets/images/chrome-sfmc-ux-tools/automation-schedule.png)

- **One line under every scheduled automation:** how often it runs and Marketing Cloud's own time for the next run.
- **Paused** schedules say so and show no next run.
- **Your time zone and date format:** as set up for your Marketing Cloud user. The column **Last Run** is written the same way; point at a date to read what Marketing Cloud wrote.

### The calendar of one business unit

The button **Calendar** next to **New Automation** opens it.

![The day view of the automation calendar for a made-up business unit on December 16, 2026: coloured runs of several automations, a failed run of Daily_Import_Demo with a red border, a dashed outline where an hourly run was expected but not found, the red line of now, the plan after it, and the striped blocks of Five_Minute_Feed_Demo, which runs every 5 minutes, marked with ⚠ and labelled with its 116 runs so far and its planned runs after now](/assets/images/chrome-sfmc-ux-tools/automation-calendar-day.png)

- **Day, week and month:** what really happened before now, what is planned after it. A red line marks now.
- **What went differently** is shown: a late run, a run started by hand, a failed run and a run that was expected but is not there.
- **⚠ for more than once an hour:** such automations can quickly use up the automation runs of your account.
- **Click a run** to open its automation.
- **More than 10 scheduled automations?** Day and week count the runs per start time instead. Click a count to see the automations.
- **Only automations with a schedule** are in it.

![The month view of December 2026 with made-up automations: the three that run several times a day stand above the grid, each day lists up to three runs and +2 more, and two days carry a red 1 failed badge](/assets/images/chrome-sfmc-ux-tools/automation-calendar-month.png)

### All business units in one calendar

![The automation calendar for all business units, week of December 14 to 20, 2026, with six made-up business units ticked: a strip estimates 39,598 automation runs per year, 2.6 times what Pro includes, 87% of Corporate and 39% of Enterprise; the week counts the runs per start time, with ⚠ 15 runs at 6:00 AM on working days and ⚠ 15 runs · 1 failed on Wednesday, and a panel on the right lists the 15 automations of Wednesday 6:00 AM by business unit, one of them marked Error](/assets/images/chrome-sfmc-ux-tools/automation-calendar-all.png)

- **Where the runs pile up:** the number of runs that start at the same time, across all business units you have access to. Click a count to see which automations they are.
- **Runs per year against the editions:** an estimate from the current month, next to what Pro, Corporate and Enterprise include.
- **How it reads them:** the tab switches to each business unit, one after another, and back. Save open work first; nothing happens before you click **Start**.
- **Read only:** no automation is changed.

## Many automations at once

Marketing Cloud shows who gets an email about a run only on each automation's own page. Pausing, activating and deleting also work on one automation at a time only.

### Who gets an email about a run

![Automation Studio's list of made-up automations with a checkbox and two bells in front of each: red and green, only red, only green or both grey; above it Select all 14 shown, 2 selected, Edit notifications, Pause, Activate and Delete; the box under the mouse lists who gets an email about a runtime error or skipped run and about a completed run, with a note](/assets/images/chrome-sfmc-ux-tools/automation-notifications.png)

- **Two bells in front of each automation:** the left one is red when somebody gets an email about errors and skipped runs, the right one is green when somebody gets one about completed runs. Grey means nobody does.
- **Point at the bells** to read the addresses and notes.
- **Edit notifications** of all automations you ticked: add an address to all, remove one from all, or write a new note.
- **Paste many addresses at once.** What is not an email address is marked.
- **See it before it is saved:** the window lists what each automation has now and what it will have.
- **Undo** brings the earlier notifications back, as long as the window is open.
- **Thanks to** [Yuliia Likhytska](https://www.linkedin.com/in/yuliia-likhytska) for the idea.

![The window Edit notifications for four made-up automations: under Runtime Error or Skipped Run a row per address with in how many automations it is and the buttons Add to all 4 and Remove from all, oncall@example.com in green because the other three will get it, Remove all above the list, the field for a further address with Add, and the same for Run Completion](/assets/images/chrome-sfmc-ux-tools/automation-notifications-form.png)

### Pause, activate or delete several

![The window Pause before anything happens: three made-up automations will be paused, one is already paused, and three are left alone with their reason: no schedule, schedule ended, and made by Marketing Cloud; below it the button Pause 3 automations](/assets/images/chrome-sfmc-ux-tools/automation-bulk-actions.png)

- **Pause** stops the schedules of the automations you ticked, **Activate** turns them back on as they are set.
- **Delete** cannot be undone. Automations that are running or still active are left alone; pause them first.
- **See it first:** a window lists what will happen to which automation, and which are left alone and why. Nothing happens before you confirm.
- **Marketing Cloud's own automations,** such as those for Einstein, are never touched.
- **Only the open business unit:** if you switch to another one meanwhile, the run stops.

## Dates and times in your own time zone

Marketing Cloud shows many dates in another time zone than yours, or always the American way. The extension writes them as set up for your Marketing Cloud user.

![Contact Builder's list of data extensions in a made-up folder Newsletters for a user in the time zone of Central Europe: the summer dates are an hour later than Marketing Cloud wrote them, such as 24/07/2026, 13:41, the winter dates such as 10/12/2026, 9:15 stay as they are, and the box under the mouse at 01/06/2026, 0:30 says that Marketing Cloud wrote 31/05/2026, 23:30](/assets/images/chrome-sfmc-ux-tools/dates-corrected.png)

- **Wrong times are corrected:**
    - **Contact Builder:** the list of data extensions and the properties of one are an hour off for dates in the other half of the year (summer time or winter time).
    - **Email Studio, Recent Items:** Marketing Cloud shows US Central time.
    - **Journey Builder's list and Automation Studio's activities:** these follow the time zone of your computer.
- **Right times are written your way** in Automation Studio's **History** and on an automation's own page, in CloudPages and in MobileConnect.
- **Point at a date** to read what Marketing Cloud wrote.
- **No guessing:** if the extension is not sure which moment a date stands for, it leaves the date alone.
- **Your data is never touched:** dates inside the records of a data extension stay as they are.

## Delete in Mobile Studio

MobileConnect has no way to delete a message once it exists, and MobilePush only has one on the page of a single message. The extension adds the buttons.

![MobileConnect's message list with five messages ticked and the extension's Delete messages dialog: three messages will be deleted, two will not, each with its reason (one belongs to a transactional SMS message, one was made by a journey)](/assets/images/chrome-sfmc-ux-tools/mobile-delete.png)

- **Tick and delete:** a checkbox in front of each message in the list, and a **Delete selected** button.
- **A question first:** a dialog names every message that will be deleted and every one that will not, with the reason.
- **Safe by default:** a message that a transactional message or a journey still uses is not deleted. A link takes you to that transactional message or journey.
- **This deletes data:** a deleted message cannot be brought back.

## Links you can send to a coworker

Content Builder, Email Studio and Contact Builder keep the same address whatever you open, so nothing in them could be sent as a link. With the extension, the address names what is open.

- **Content Builder:** an open asset.
- **Email Studio:** an open data extension or list, and folders of data extensions, lists, groups and data filters.
- **Contact Builder:** wherever you are, such as an open data extension. These links also work for a coworker without the extension.
- **Setup:** the details of a role, a user or a business unit. These links work from any business unit.
- **The extension's own windows:** a button with the share sign copies a link to **Transactional Messages**, **Business Rules & Settings**, the automation calendar or the **Audit Trail**. It opens the same tab or view, and in Transactional Messages also the open message.
- **Back and Forward** step through what you opened.
- **Another business unit:** when a link belongs to a business unit other than yours, a dialog names both and offers to switch first.

![A dialog over the greyed-out Marketing Cloud page says the link belongs to the business unit Demo Brand EU while you are in Demo Brand US, with the buttons Switch and open and Stay here](/assets/images/chrome-sfmc-ux-tools/link-dialog.png)

![The header of the panel Transactional Messages on its Push tab: next to SFMC UX Tools the share button now reads Link copied, beside the close button](/assets/images/chrome-sfmc-ux-tools/copy-link.png)

## Faster in Email Studio

Three small things that save clicks around data extensions in Email Studio.

- **Jump between the data extensions of a folder:** an open data extension fills the page, and to open another one of the same folder you had to go back to the folder first.
    - Click the name of the open data extension in the path above it. A list of the data extensions of the same folder opens, sorted by name.
    - Type to narrow the list down, and pick one to open it.
    - Subfolders are not listed, and at most 1,000 data extensions are shown.
- **A wider folder menu:** the menu on the left cuts off long folder names.
    - Drag its right edge to make it wider or narrower. The width is remembered on your computer.
    - Double-click the edge to get the original width back.
    - With the keyboard, press Tab until the edge is chosen and use the arrow keys.
- **Copy into the folder it came from:** the **Copy** dialog of an open data extension or list selects no folder, so you had to find it again every time.
    - Now the folder of the original is selected when the dialog opens. Another folder is still one click away.
    - The **External Key** of the copy follows the name you type, where Marketing Cloud would give it a random one.

## Retention and synchronization of a data extension

Marketing Cloud hides two things about a data extension that matter before you rely on its rows: what its retention policy deletes, and what it means that it is synchronized from Salesforce.

- **A Data Retention box in Email Studio,** below **Used for Sending**: what is deleted (records, all records or the whole data extension), the period or date, and whether an import starts the period again. Without retention, it says that no rows are deleted by themselves.
- **Edit** opens Email Studio's own **Manage Policies**.
- **What is deleted is gone:** not in the Recycle Bin, and Salesforce Support cannot restore it either.

![The made-up data extension Demo_Newsletter_Subscribers in Email Studio, with the Data Retention box below Used for Sending: Delete Data Individual Records, Retention Period 6 months, Reset Period on Import Yes, and the button Edit](/assets/images/chrome-sfmc-ux-tools/data-retention.png)

- **Synchronized data extensions** (Marketing Cloud Connect), in Email Studio and Contact Builder, get a box with three facts:
    - Contact, Lead and User records count as contacts from their first synchronization on.
    - One object cannot be unsynchronized by itself; only disconnecting Marketing Cloud Connect removes them, all at once.
    - Date/time values arrive in US Central time.
- **Read only:** the data extension is read once when you open it.

![The made-up synchronized data extension Contact_Salesforce in Email Studio, with the blue box Synchronized from Salesforce (Marketing Cloud Connect) above External Key, telling its three facts; there is no retention box](/assets/images/chrome-sfmc-ux-tools/synced-data-extension.png)

## Warnings before Content Builder throws code away

Content Builder says the save worked in both cases below, although your code is gone or does nothing.

- **A `<script>` that will be lost:** Marketing Cloud removes JavaScript for the browser from emails, email templates and content blocks when it saves them. The extension underlines the opening tag: red in an email or template, yellow in a content block on its own. Server-side scripts (`runat="server"`) and CloudPages are not marked.

![A made-up email in the code view: the opening &lt;script&gt; tag of a script for the browser is underlined in red, and the box above it says that Marketing Cloud removes this script, tag and content, when you save, that the editor may still show it afterwards, and that runat=&quot;server&quot; may be missing](/assets/images/chrome-sfmc-ux-tools/lost-script.png)

- **A tag typed into the text editor:** the **Content** tab of a free form block and a text block is a text editor. A tag typed there is saved as plain text: readers see it as written, and code in it never runs. A note above the editor says so, and every such tag gets a yellow underline.

![The Content tab of a made-up free form block: a note above the text editor says that &quot;&lt;script&gt;&quot; and one more look like HTML tags, are saved as plain text and belong in the HTML Editor tab; in the text, the typed &lt;script&gt; and &lt;/script&gt; are underlined in yellow](/assets/images/chrome-sfmc-ux-tools/rich-text.png)

## Help while you type

- **Suggestions:** functions, keywords and your own variables, each with a short description.

![Animation: while "SET @lastName = Look" is typed, a list offers Lookup, LookupOrderedRows, LookupRows and more, each with a short description; Lookup is picked and a box shows what it needs](/assets/images/chrome-sfmc-ux-tools/completion.gif)

- **Explanations:** rest the mouse on a function and a box says what it does, what it needs and shows an example.

![Animation: the mouse comes to rest on the function AttributeValue and a box opens that explains it, with its input, a link to sfmc.guide, an example and whether Marketing Cloud Next has it](/assets/images/chrome-sfmc-ux-tools/hover.gif)

- **Mistakes underlined before you save:** a misspelt function, a missing bracket, or something that will not work in the place you are writing it.

![A misspelt function, ProperCse, is underlined in red; the box above it says that AMPscript has no such function](/assets/images/chrome-sfmc-ux-tools/diagnostics.png)

- **One-click fixes:** where the extension knows the fix, the box offers it as a button.

![A comment written with // in AMPscript is underlined in yellow; the box above it explains why and offers the button "Convert to AMPscript block comment"](/assets/images/chrome-sfmc-ux-tools/quick-fix.png)

- **SQL query activity:** your query is checked while you type, by the same check as **Validate Syntax**. A status next to the **{ }** button says how many errors there are.

![The SQL query activity in Automation Studio: an unknown field is underlined in red, a box under the mouse says the column name is invalid, and "1 error" is shown next to the { } button instead of Validate Syntax](/assets/images/chrome-sfmc-ux-tools/sql-check.png)

{% raw %}
- **Handlebars in Marketing Cloud Next:** inside `{{ }}` the extension suggests and explains the helpers Marketing Cloud Next has. It underlines a helper it does not have, a helper in the wrong case (`properCase` instead of `propercase`), and a block closed with the wrong name, with a one-click fix for the case.

![The HTML component of Marketing Cloud Next's content editor with made-up Handlebars: the closing tag {{/each}} is underlined in red, and the box above it says that it does not close {{#if}} from line 1 and that {{/if}} is expected; on the next line, {{properCase FirstName}} is underlined in yellow](/assets/images/chrome-sfmc-ux-tools/next-handlebars.png)
{% endraw %}

## Code you can read

Marketing Cloud colours HTML but shows AMPscript as plain black text. The extension gives AMPscript and SSJS their own colours.

![A code editor with made-up AMPscript, HTML and server-side JavaScript in colour: keywords, functions, variables, texts and comments each have their own colour](/assets/images/chrome-sfmc-ux-tools/colours.png)

- **Light or dark:** pick the theme in the options; the code editors follow.

![The same made-up code in the dark theme: light text and colours on a dark background](/assets/images/chrome-sfmc-ux-tools/theme-dark.png)

- **Tidy code with one click:** the **{ }** button or **Shift+Alt+F** indents and spaces your code the same way every time.
- **A browser script written by AMPscript keeps working:** when the `<script>` tags are built like `%%=Concat("<", "script>")=%%`, the code between them is tidied as JavaScript, instead of being run together onto one line.
- **Ctrl+S** saves, like everywhere else, and keeps your last change also right after typing.

![Made-up code before and after a click on { }: first crammed onto a few long lines, then neatly indented, one statement and one HTML tag per line](/assets/images/chrome-sfmc-ux-tools/format.png)

## Transactional messages in a list

Transactional SMS, push and OTT messages exist in Marketing Cloud, but only its API shows them. The extension adds **Transactional Messages** to the Mobile Studio menu.

![The panel Transactional Messages on its SMS tab: six made-up messages with name, key, status, code, keyword and dates, a search box and the list "All (6)" to show one status only](/assets/images/chrome-sfmc-ux-tools/panel-list.png)

- **One tab per channel:** SMS, push and OTT, each with search and a filter by status.
- **Create, change and delete:** in forms that know your account's codes, keywords, apps and contents.
- **Details that explain themselves:** a push message shows its app and its content by name, with links to both.

![The details of a made-up push message: its app by name with a link to its settings, the title, subtitle and message of its content, and its two custom keys with their values](/assets/images/chrome-sfmc-ux-tools/push-details.png)

### The Email tab: to look at only

Transactional emails belong to a transactional send journey in Journey Builder. A change made outside that journey could break it, so the **Email** tab only shows them.

![The Email tab with made-up transactional emails: Order_Receipt_Email and Password_Reset_Email active, Account_Closed_Email inactive, each with its key, status and dates; above the list a yellow note that transactional emails are managed in Journey Builder and that this tab only shows them](/assets/images/chrome-sfmc-ux-tools/email-list.png)

- **The list and the details** work as on the other tabs: name, key, status, dates, search and every field of one message.
- **Links in the details:** open the email's content in Content Builder, the data extension it sends to in Contact Builder, and the folder of its list in Email Studio.
- **No New, no change, no delete:** the extension never sends a change for a transactional email. A note on the tab says to manage them in Journey Builder.
- **The ID in grey:** on every tab, since only the API needs it.

![The details of the made-up Order_Receipt_Email: its content Order Receipt with the link Open in Content Builder, its data extension Demo_Order_Receipts with the link Open in Contact Builder, its list All Subscribers with the link Open its folder in Email Studio, and the copy address orders@example.com](/assets/images/chrome-sfmc-ux-tools/email-details.png)

## The Audit Trail on screen

Marketing Cloud keeps a record of what is changed in an account and of who signs in, its **Audit Trail**. It has no screen for it: the records can only be read through the API or exported to a file. The extension adds that screen.

![The Audit Trail panel on the tab Changes, with made-up events: a list of who created a role, changed its permissions or gave a user roles, with the time, the user, the action, the object type, the object and the business unit; above it the days, filters for user, action and object type, a search box and the button Download CSV](/assets/images/chrome-sfmc-ux-tools/audit-changes.png)

- **Where:** click your name at the top right of Marketing Cloud. Below **Setup** you find **Audit Trail**.
- **Two tabs:** **Changes** (who changed what, and when) and **Sign-ins** (who signed in, whether it worked, from where).
- **Choose the days:** the last 3 days at first, up to 60 days back.
- **No waiting:** the first events show at once, and the rest is read in the background.
- **Filters and search** on user, action, object type, result, source and any text. Untick actions you never want to see, such as View; the extension remembers it.
- **Started by automation** where Marketing Cloud only says "Unavailable".
- **What was changed, with a link:** a changed query, file transfer, automation, data extension or Content Builder asset opens from the event's details.
- **One business unit at a time,** with business unit names instead of bare MIDs.
- **Download CSV** saves what the filters let through.
- **Basic and Advanced Audit Trail** both work; Advanced only brings more events.
- **A clear message** instead of an empty table when your user lacks the role, or when Audit Trail is not switched on.

![The Audit Trail panel on the tab Sign-ins, with made-up events: who signed in or out and when, whether it worked or failed, where it came from and from which IP address; above it filters for user, event, result and source](/assets/images/chrome-sfmc-ux-tools/audit-sign-ins.png)

## Business rules and settings on screen

Marketing Cloud's **business rules** are the switches and limits of an account: which features are on, how many users or business units it may have, and many settings that only Salesforce Support can change. Marketing Cloud shows them nowhere.

![The Business Rules panel of a made-up business unit, Demo Business Unit with MID 100000001: a table of five rules with their state, default, date of the last change and description; states changed from the default in yellow, LIBRARY_UPLOAD_METHOD in grey as not decoded, the extension's notes marked with its icon, What Salesforce says folded away and Improve this description below each rule; above it the search box, the filter, Download CSV and Compare all business units](/assets/images/chrome-sfmc-ux-tools/business-rules.png)

- **Where:** click your name at the top right of Marketing Cloud. Below **Setup** you find **Business Rules & Settings**.
- **One table of all rules:** the state in plain words, such as **On, 10 business units**, the default, the date of the last change and the description.
- **Changed from the default** is yellow; values the extension cannot explain yet are grey, as **not decoded**, instead of a guess.
- **Is rule X on?** Search by name or description, or filter: on, off, changed from the default, and more.
- **Better descriptions:** some of Marketing Cloud's descriptions are wrong or say too little. Where the extension knows better, its note comes first, and Salesforce's text is one click away.
- **In your language:** most descriptions are Salesforce's own text, translated; more than 50 are rewritten in plain words. Rest the mouse on one to read Marketing Cloud's own English text.
- **Improve this description:** a link on every rule opens a new GitHub issue, so what you know becomes a note for everyone.
- **Download CSV** for this business unit or for the comparison, with MIDs that Salesforce Support understands.
- **Read only:** only Salesforce Support can change business rules.

### All business units side by side

Business rules and settings can differ between business units, and Marketing Cloud only shows you the one you are in. **Compare all business units** reads them all in one run and lists them in two tables.

![The tab Business rules of all business units with four made-up business units, Demo Business Unit, Demo Brand North, Demo Brand South and Demo Testing, each with its MID: Show only differences is ticked, so two rules show, ForwardToAFriend, which is Off in Demo Testing, and WrapHttpGetUrls, which allows 10 HTTPGet calls per email in Demo Brand South instead of 5; the differing values are marked blue, with the default and the description in the last two columns](/assets/images/chrome-sfmc-ux-tools/business-rules-all.png)

- **Business rules of all business units:** the rules that differ, with the differing values marked.
- **Settings of all business units:** the security settings, such as session timeout, lockout and password rules, the Login IP Allowlist, and the Account Settings, such as reply address, time zone and sender domain.
- **Your own changes are picked up:** the business unit you are in is read again when you open the panel or save its settings. Changes made by others need **Read again**.
- **Only the differences** at first; untick the box to see everything.
- **Also from Marketing Cloud's own pages:** the button **Compare business units** is on Security Settings, Login IP Allowlist and Account Settings in Setup.
- **How long:** about 12 seconds per business unit. The tab switches to each one and back, so save open work first. Nothing happens before you click **Start**.
- **Search and Download CSV** work here too.
- **Read only:** nothing is changed, and the result is kept only until you close the browser tab.

![The tab Settings of all business units with the same four made-up business units: Show only differences is ticked, so six of nine settings show, grouped under Session Settings, Username and Logins, Password Policies and General Settings; Demo Brand South has a session timeout of 30 minutes, 5 invalid logins before lockout and another time zone, Demo Testing a minimum password length of 12 characters; the row Login IP Allowlist, right under IP Allowlisting List Source, lists two entries for Demo Brand North with an empty line between them, 192.0.2.0 – 192.0.2.255 (API+GUI) Demo office and 198.51.100.10 – 198.51.100.10 (API+GUI) Demo VPN, No entries for Demo Testing, and Uses the enterprise list in grey for the other two](/assets/images/chrome-sfmc-ux-tools/security-settings-all.png)

## Several users of a role or a business unit

Marketing Cloud lists who has a role and who is in a business unit, but to change it you have to open each user.

![Setup → Roles → Manage Users for the made-up role Demo Content Editor: Select all is ticked, with the buttons Remove selected (4) and Add users; each person has the username behind the name, the disabled Robin Demo is grey, Demo Sync App User carries the label installed package and is not ticked, and Jamie Test has the role only in Demo Sales](/assets/images/chrome-sfmc-ux-tools/manage-assignments.png)

- **Where:** **View Assignments** in **Setup → Roles** and **View Users** in **Setup → Business Units** are now called **Manage Users**. The buttons are also on the page of a role, a business unit or a user.
- **Add or remove several people** in one go. Usernames are shown, and disabled users are grey.
- **Everywhere or in one business unit:** when you add a role, you choose where it counts.
- **A new default business unit** is chosen once for everybody who needs one when you remove them.
- **Nothing is saved without your OK:** a window lists every change first. Then the people are saved one after another, and each one is checked.
- **It never removes** your own access or the last administrator of an administrator role.
- **Deleting a role or a business unit:** the question now names what you ticked and says who still uses it. Marketing Cloud deletes a role without asking again, even while someone still has it.
- **Back to the list:** a click on **Roles**, **Users** or **Business Units** in the menu leads back to the list while one of them is open.

![The window Change business unit users before saving: Kim Placeholder needs a new default business unit and gets Demo Sales, Sam Sample will be removed, and your own user Alex Example is not changed, with the reason; below it the button Save 2 changes](/assets/images/chrome-sfmc-ux-tools/manage-users-preview.png)

## Users and installed packages at a glance

Setup lists your users and your API integrations, but nothing in these lists catches the eye. Coloured bubbles now show what needs attention.

![Setup's list of users with six made-up users: Last Login in green, orange and red bubbles, two enabled users with a red Not Enrolled for MFA and a yellow alert sign, and the disabled user Robin Demo greyed out without bubbles](/assets/images/chrome-sfmc-ux-tools/users.png)

- **Last Login** of a user: green within 2 months, orange within 6 months, red when longer ago.
- **MFA Not Enrolled** is red with an alert sign.
- **Disabled users** are greyed out.

![Setup's list of installed packages with six made-up packages: Last Auth Call and Client Secret Expires in green, orange, red and grey bubbles; Demo Legacy Import has a red secret that expired 2 months ago with a yellow alert sign, and the web app Demo Newsletter Signup and the public app Demo Mobile Companion show a time where Marketing Cloud writes N/A](/assets/images/chrome-sfmc-ux-tools/installed-packages.png)

- **Client Secret Expires:** green when more than 3 months are left, orange from 2 weeks to 3 months, red within 2 weeks. An expired secret also gets an alert sign, unless a staged secret is still valid.
- **Last Auth Call** of an installed package: green within 4 weeks, orange within 3 months, red when longer ago.
- **Web and public apps** show their real last call, where Marketing Cloud writes **N/A**.
- **Sorting** by either column follows the real times.
- **Point at a bubble** in this list for the exact date and time, and what to do.

## Readable keys and real journey names

- **Readable keys:** Marketing Cloud gives most new things a random key. The extension fills in a key made from the name while you type it, such as `Welcome_series`, and you can still change it.
- **Where:** automations and their activities, data extensions and their copies, data filters, triggered sends, journeys and their API events, content blocks and emails, sender profiles, send classifications, delivery profiles, file locations, roles and users.
- **A real name for every journey:** Journey Builder calls every new journey "New Journey" with a date. The extension asks for a name of your own before the journey is saved.

## Small fixes

- **Select all scopes:** the scope list of an installed package gets a **Select all** button, for every integration type.

![Animation: the mouse clicks Select all in the Scope bar of a package dialog; every box is ticked, the button now says Deselect all, and the list scrolls down to show that the scopes further down are ticked too](/assets/images/chrome-sfmc-ux-tools/scopes.gif)

- **Pasting with the mouse works:** a name or key pasted from the right-click menu is used, where Marketing Cloud would ignore it.

## Privacy

Nothing is collected and nothing leaves Marketing Cloud. The extension only talks to the Marketing Cloud pages you are signed in to.

## Related

The language help comes from the same catalogs as the [SFMC Language Service](/tools/vscode-sfmc-language/) for VS Code and [prettier-plugin-sfmc](/tools/prettier-plugin-sfmc/).

## Links

- [Chrome Web Store](https://chromewebstore.google.com/detail/icngdchkbniamebbmhebciohjimfmjej)
- [Full feature list on GitHub](https://github.com/JoernBerkefeld/chrome-sfmc-ux-tools#readme)

[← All tools](/tools/)

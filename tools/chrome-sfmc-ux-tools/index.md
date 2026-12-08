---
layout: page
title: "SFMC UX Tools for Chrome"
description: "Chrome extension with quiet fixes inside Marketing Cloud's own screens: the Audit Trail and the business rules on screen, search data extension records on any field, delete in Mobile Studio, links to send to a coworker, warnings before Content Builder throws code away, and code help for AMPscript, SSJS and Handlebars. For Engagement and for the content editor of Marketing Cloud Next."
parent: Tools
parent_url: /tools/
permalink: /tools/chrome-sfmc-ux-tools/
platforms:
  - engagement
  - next
post_image: /assets/images/chrome-sfmc-ux-tools.jpg
post_image_alt: "A cartoon fox in a blue and orange armoured suit pulls a cloud aside like a curtain and points at hidden panels with an audit log, switches and a database, with the Salesforce Marketing Cloud, Chrome Web Store and SFMC UX Tools logos and the words SFMC UX Tools 3.0"
---

Install it and Marketing Cloud's own screens do what you always expected them to do. Nothing to set up, nothing to log in to.

<a href="https://chromewebstore.google.com/detail/icngdchkbniamebbmhebciohjimfmjej" target="_blank" rel="noopener"><img src="/assets/images/chrome-sfmc-ux-tools/chrome-web-store-badge.png" alt="Available in the Chrome Web Store" width="206" height="58"></a>

Free, from the Chrome Web Store.

![The Records tab of a made-up data extension in Contact Builder: the field menu of the search is open and lists the primary key field SubscriberKey on top, marked as primary key, then every other field from A to Z below a line; the search box says "Starts with… (% = any text)" and has the extension's icon next to it](/assets/images/chrome-sfmc-ux-tools/record-search.png)

## What you get

- **Search data extension records on every field:** in Contact Builder, the search above the records works on any field, also without a primary key.
- **Delete in Mobile Studio:** MobileConnect and MobilePush get a way to delete one message or many, after a question that names each of them.
- **Links you can send to a coworker:** for Content Builder assets, and for data extensions, lists and folders in Email Studio and Contact Builder. A link from another business unit offers to switch first.
- **The Audit Trail on screen:** a new entry in your user menu lists what was changed in the account and who signed in. Marketing Cloud records this but has no screen for it.
- **Business rules on screen:** the switches and limits of your account in plain words, and a comparison of all your business units.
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

- **Marketing Cloud Engagement:** Content Builder, Email Studio, CloudPages, Automation Studio, Journey Builder, Contact Builder, Mobile Studio, Setup, and your user menu at the top right (Audit Trail and Business Rules).
- **Marketing Cloud Next:** the code of an email made with **Create with HTML**, and the **HTML** component in emails, landing pages and content blocks. There the extension helps with AMPscript and Handlebars; the colours are left to Salesforce.

## Search data extension records on every field

In Contact Builder, the **Records** tab of a data extension only searches its primary key fields, and a data extension without a primary key cannot be searched at all.

- **Any field:** the menu next to the search box lists every field, primary key fields on top.
- **Without a primary key:** the extension adds the menu and switches the search box on.
- **How it searches:** values that start with your text. `%` stands for any text. Dates take a year, a month or a day, such as `2026-01`.
- **Read only:** the search writes nothing.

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
- **Back and Forward** step through what you opened.
- **Another business unit:** when a link belongs to a business unit other than yours, a dialog names both and offers to switch first.

![A dialog over the greyed-out Marketing Cloud page says the link belongs to the business unit Demo Brand EU while you are in Demo Brand US, with the buttons Switch and open and Stay here](/assets/images/chrome-sfmc-ux-tools/link-dialog.png)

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

![A made-up email in the code view: the opening <script> tag of a script for the browser is underlined in red, and the box above it says that Marketing Cloud removes this script, tag and content, when you save, that the editor may still show it afterwards, and that runat="server" may be missing](/assets/images/chrome-sfmc-ux-tools/lost-script.png)

- **A tag typed into the text editor:** the **Content** tab of a free form block and a text block is a text editor. A tag typed there is saved as plain text: readers see it as written, and code in it never runs. A note above the editor says so, and every such tag gets a yellow underline.

![The Content tab of a made-up free form block: a note above the text editor says that "<script>" and one more look like HTML tags, are saved as plain text and belong in the HTML Editor tab; in the text, the typed <script> and </script> are underlined in yellow](/assets/images/chrome-sfmc-ux-tools/rich-text.png)

## Help while you type

- **Suggestions:** functions, keywords and your own variables, each with a short description.

![Animation: while "SET @lastName = Look" is typed, a list offers Lookup, LookupOrderedRows, LookupRows and more, each with a short description](/assets/images/chrome-sfmc-ux-tools/completion.gif)

- **Explanations:** rest the mouse on a function and a box says what it does, what it needs and shows an example.

![Animation: the mouse comes to rest on the function AttributeValue and a box opens that explains it, with its input, an example, a link to sfmc.guide and whether Marketing Cloud Next has it](/assets/images/chrome-sfmc-ux-tools/hover.gif)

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

![Made-up code before and after a click on the button: first crammed onto a few long lines, then neatly indented, one statement and one HTML tag per line](/assets/images/chrome-sfmc-ux-tools/format.png)

## Transactional messages in a list

Transactional SMS, push and OTT messages exist in Marketing Cloud, but only its API shows them. The extension adds **Transactional Messages** to the Mobile Studio menu.

![The panel Transactional Messages on its SMS tab: made-up messages with name, key, status, code, keyword and dates, a search box and a list to show one status only](/assets/images/chrome-sfmc-ux-tools/panel-list.png)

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

## Business rules on screen

Marketing Cloud's **business rules** are the switches and limits of an account: which features are on, how many users or business units it may have, and many settings that only Salesforce Support can change. Marketing Cloud shows them nowhere.

![The Business Rules panel of a made-up business unit, Demo Business Unit with MID 100000001: a table of five rules with their state, default, date of the last change and description; states changed from the default in yellow, LIBRARY_UPLOAD_METHOD in grey as not decoded, the extension's notes marked with its icon, What Salesforce says folded away and Improve this description below each rule; above it the search box, the filter, Download CSV and Compare all business units](/assets/images/chrome-sfmc-ux-tools/business-rules.png)

- **Where:** click your name at the top right of Marketing Cloud. Below **Setup** you find **Business Rules**.
- **One table of all rules:** the state in plain words, such as **On, 10 business units**, the default, the date of the last change and the description.
- **Changed from the default** is yellow; values the extension cannot explain yet are grey, as **not decoded**, instead of a guess.
- **Is rule X on?** Search by name or description, or filter: on, off, changed from the default, and more.
- **Better descriptions:** some of Marketing Cloud's descriptions are wrong or say too little. Where the extension knows better, its note comes first, and Salesforce's text is one click away.
- **Improve this description:** a link on every rule opens a new GitHub issue, so what you know becomes a note for everyone.
- **Compare all business units:** the rules can differ between business units. One click reads them all, one business unit after another, and shows only the rules that differ. Save open work first: each switch reloads the Marketing Cloud tabs.
- **Download CSV** for this business unit or for the comparison, with MIDs that Salesforce Support understands.
- **Read only:** only Salesforce Support can change business rules.

## Readable keys and real journey names

- **Readable keys:** Marketing Cloud gives most new things a random key. The extension fills in a key made from the name while you type it, such as `Welcome_series`, and you can still change it.
- **Where:** automations and their activities, data extensions and their copies, data filters, triggered sends, journeys and their API events, content blocks and emails, sender profiles, send classifications, delivery profiles, file locations, roles and users.
- **A real name for every journey:** Journey Builder calls every new journey "New Journey" with a date. The extension asks for a name of your own before the journey is saved.

## Small fixes

- **Select all scopes:** the scope list of an installed package gets a **Select all** button, for every integration type.

![Animation: the mouse clicks Select all in the Scope bar of a package dialog; every box is ticked and the button now says Deselect all](/assets/images/chrome-sfmc-ux-tools/scopes.gif)

- **Pasting with the mouse works:** a name or key pasted from the right-click menu is used, where Marketing Cloud would ignore it.

## Privacy

Nothing is collected and nothing leaves Marketing Cloud. The extension only talks to the Marketing Cloud pages you are signed in to.

## Related

The language help comes from the same catalogs as the [SFMC Language Service](/tools/vscode-sfmc-language/) for VS Code and [prettier-plugin-sfmc](/tools/prettier-plugin-sfmc/).

## Links

- [Chrome Web Store](https://chromewebstore.google.com/detail/icngdchkbniamebbmhebciohjimfmjej)
- [Full feature list on GitHub](https://github.com/JoernBerkefeld/chrome-sfmc-ux-tools#readme)

[← All tools](/tools/)

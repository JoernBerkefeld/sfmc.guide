---
layout: page
title: "SFMC Data Loader App"
description: "Cross-platform desktop app for bulk Data Extension imports and exports."
parent: Tools
parent_url: /tools/
permalink: /tools/sfmc-dataloader-app/
platforms:
  - engagement
---

A desktop app for moving rows in and out of Data Extensions, for everyone who does not want to use a command line or VS Code. It runs on Windows, macOS and Linux and needs nothing else installed. All pictures on this page show made-up data.

## Connect once

- Choose a project folder and add a connection with the details of an installed package.
- The app fetches the Business Units of the account for you.
- **Test / list DEs** checks a Business Unit and tells you how many Data Extensions it found.

![The Connections screen with a project folder and two saved connections, DemoBrand and DemoSandbox; each lists its Business Units with their MID and a Test / list DEs button, and Demo_Brand_EU shows "OK — 12 Data Extensions"](/assets/images/sfmc-dataloader-app/connections.png)

## Export

- Pick the Business Unit, search the list of its Data Extensions and tick the ones you need.
- Export as CSV, TSV or JSON; large Data Extensions can be split into several files.

![The Export screen: Demo_Brand_EU is the source, the searchable list shows 12 Data Extensions and three of them are ticked (Loyalty Members, Newsletter Subscribers, Order History); the format is CSV](/assets/images/sfmc-dataloader-app/export.png)

## Import: four ways

The Import screen starts with four cards. Each one says in a picture and a sentence what it does:

- **Latest export → one Business Unit**: choose Data Extensions; their latest exported files are imported.
- **Your files → one Business Unit**: choose or drop files; each file name must match the External Key of its Data Extension.
- **One Business Unit → several Business Units**: copy rows directly between Business Units, without files.
- **Your files → several Business Units**: import the same files into every Business Unit you select.

![The Import screen with the four import type cards, each with a small drawing: a folder or files on the left, an arrow, and one or several Business Units on the right; the first card is selected](/assets/images/sfmc-dataloader-app/import-types.png)

### Your own files

- **Browse…** adds CSV, TSV and JSON files. Every file is listed with its size and a **Remove** button.
- You can also drop files anywhere in the window while the Import screen is open.
- If the selected import type does not use files, the app asks where the dropped files should go.

![The Import screen with "Your files → one Business Unit" selected: four CSV files are listed with their size and a Remove button each, 3.43 MB in total, next to Browse… and Clear files](/assets/images/sfmc-dataloader-app/import-files-selected.png)

![Files are dragged over the app window: a blue dashed frame covers the Import screen and says "Drop your files to import them"](/assets/images/sfmc-dataloader-app/import-drop-files.png)

![A dialog asks "Where do you want to import these 3 files?" and offers two cards, "Your files → one Business Unit" and "Your files → several Business Units", plus Cancel](/assets/images/sfmc-dataloader-app/import-drop-choose-type.png)

### From one Business Unit to others

- Choose the source Business Unit and tick every target, also across connections.

![The Import screen with "One Business Unit → several Business Units" selected: Demo_Brand_EU is the source, and Demo_Brand_US and the QA Business Unit of a second connection are ticked in the searchable list of targets](/assets/images/sfmc-dataloader-app/import-cross-bu.png)

### Deleting old rows first

- **Clear all rows before import** deletes everything in the target Data Extensions before the new rows are added.
- Because this cannot be undone, the app names the target and the Data Extensions and asks you to type a confirmation.
- A backup of the Data Extension before the import is switched on by default.

![A dialog "Clear all rows before import?" warns that all rows will be deleted, names the target Demo_Brand_EU and the keys Newsletter_Subscribers and Order_History, and has the confirmation text typed in so that "Clear and import" can be clicked](/assets/images/sfmc-dataloader-app/import-clear-confirmation.png)

## What worked and what did not

When a job runs, two areas above the log fill up:

- **What did not work** lists every import with a problem, with the reason and what to do about it.
- **What worked** lists every import that completed, with its row count.
- Both stay visible if the job stops early or is cancelled.

A file whose name matches no Data Extension is skipped before anything is cleared or imported for it. The other files of the same job are still imported.

![A finished import: the red area "What did not work" says that Product_Catalog_2026 was skipped because no Data Extension has this External Key and that the file should be renamed; the green area "What worked" lists three Data Extensions with 48210, 12480 and 6125 rows; the log below ends with the totals](/assets/images/sfmc-dataloader-app/import-result.png)

### Files that are not UTF-8

Marketing Cloud expects UTF-8. A file in another encoding would lose its special characters (such as ä, é or ł) on import. The app checks every file first and stops before anything is changed. The message names the file and explains how to get a correct one: export it again, and do not open it in Excel before importing.

![An import stopped by the check: "What did not work" says "Import stopped: not all files are saved as UTF-8", names the file Customer_Master.csv and lists the steps to fix it; there is no "What worked" area](/assets/images/sfmc-dataloader-app/import-not-utf8.png)

## Settings and updates

- Set your defaults once: export format, import mode and the checkboxes for backup, clearing and empty lines.
- Usage statistics are only sent if you agree; you can change this in the settings at any time.
- After an update, **What's new** shows the changes of the new version inside the app.

![The Settings screen with the card "Transfer defaults": export format CSV, import write mode upsert, four checkboxes and the button "Save transfer defaults"](/assets/images/sfmc-dataloader-app/settings.png)

![The dialog "What's new" for version 0.10.0 with the sections Added and Changed of the release notes](/assets/images/sfmc-dataloader-app/whats-new.png)

## Install

- Download the installer for your system from the [latest release](https://github.com/JoernBerkefeld/sfmc-dataloader-app/releases/latest).
- On Windows you can also use `winget install JoernBerkefeld.SFMCDataLoader`.

See also the [command line](/tools/sfmc-dataloader/) and [VS Code](/tools/vscode-sfmc-dataloader/) variants.

## Links

- [GitHub](https://github.com/JoernBerkefeld/sfmc-dataloader-app)

[← All tools](/tools/)

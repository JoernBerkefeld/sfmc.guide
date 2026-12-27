---
layout: page
title: "SFMC Data Loader"
description: "Export and import Data Extension rows: desktop app, VS Code extension and command line tool."
parent: Tools
parent_url: /tools/
permalink: /tools/sfmc-dataloader/
redirect_from:
  - /tools/sfmc-dataloader-app/
  - /tools/vscode-sfmc-dataloader/
platforms:
  - engagement
---

SFMC Data Loader moves rows in and out of Marketing Cloud Engagement Data Extensions. It comes in three forms that do the same job:

| You want to… | Use |
|---|---|
| click through it, without a command line or VS Code | the [desktop app](#desktop-app) (Windows, macOS, Linux) |
| work next to your code in VS Code | the [VS Code extension](#vscode) |
| script it, or run it in CI | the [command line tool](#cli) `mcdata` |

All three can:

- **Export** the rows of one or many Data Extensions as CSV, TSV or JSON, also from several Business Units at once.
- **Import** files back, either updating existing rows and adding new ones (upsert) or only adding new rows (insert).
- **Copy** rows from one Business Unit to one or several others.
- **Back up** the target Data Extension before an import, and **delete all its rows** first if you ask for it — always with an extra confirmation.
- **Check every file** before anything is changed: a file that is not UTF-8 stops the import, and a Data Extension that does not exist is skipped while the others are still imported.

All pictures on this page show made-up data.

## Empty a Data Extension and fill it again {#empty-and-refill}

Some changes to a Data Extension are only possible while it holds no rows, for example changing its primary key. The data loader keeps the rows safe in between:

1. **Export** the Data Extension. Keep the file — it is your copy of the rows.
2. **Delete all rows**: import the same file with **clear all rows before import** switched on, or empty the Data Extension in Marketing Cloud.
3. **Change** the Data Extension, for example with a deployment.
4. **Import** the exported file again. Check that its columns still fit the changed Data Extension.

With the command line tool this looks like this:

```bash
mcdata export MyCred/MyBU --de Customer_Master --format csv
# … change the Data Extension …
mcdata import MyCred/MyBU --de Customer_Master --mode upsert
```

`mcdata import` with `--de` picks the latest export of that Data Extension from the `data` folder.

## Desktop app {#desktop-app}

{% include video.html id="I2UjbzWN8Mo" poster="data-loader-intro" title="SFMC Data Loader app: your data in and out in a few clicks" length="0:45" more_id="RLLsMyTlLZE" more_length="1:54" %}

A desktop app for everyone who does not want to use a command line or VS Code. It runs on Windows, macOS and Linux and needs nothing else installed.

### Install

- Download the installer for your system from the [latest release](https://github.com/JoernBerkefeld/sfmc-dataloader-app/releases/latest).
- On Windows you can also use `winget install JoernBerkefeld.SFMCDataLoader`.

### Connect once

- Choose a project folder and add a connection with the details of an installed package.
- The app fetches the Business Units of the account for you.
- **Test / list DEs** checks a Business Unit and tells you how many Data Extensions it found.

![The Connections screen with a project folder and two saved connections, DemoBrand and DemoSandbox; each lists its Business Units with their MID and a Test / list DEs button, and Demo_Brand_EU shows "OK — 12 Data Extensions"](/assets/images/sfmc-dataloader-app/connections.png)

### Export

- Pick the Business Unit, search the list of its Data Extensions and tick the ones you need.
- Export as CSV, TSV or JSON; large Data Extensions can be split into several files.

![The Export screen: Demo_Brand_EU is the source, the searchable list shows 12 Data Extensions and three of them are ticked (Loyalty Members, Newsletter Subscribers, Order History); the format is CSV](/assets/images/sfmc-dataloader-app/export.png)

### Import: four ways

The Import screen starts with four cards. Each one says in a picture and a sentence what it does:

- **Latest export → one Business Unit**: choose Data Extensions; their latest exported files are imported.
- **Your files → one Business Unit**: choose or drop files; each file name must match the External Key of its Data Extension.
- **One Business Unit → several Business Units**: copy rows directly between Business Units, without files.
- **Your files → several Business Units**: import the same files into every Business Unit you select.

![The Import screen with the four import type cards, each with a small drawing: a folder or files on the left, an arrow, and one or several Business Units on the right; the first card is selected](/assets/images/sfmc-dataloader-app/import-types.png)

#### Your own files

- **Browse…** adds CSV, TSV and JSON files. Every file is listed with its size and a **Remove** button.
- You can also drop files anywhere in the window while the Import screen is open.
- If the selected import type does not use files, the app asks where the dropped files should go.

![The Import screen with "Your files → one Business Unit" selected: four CSV files are listed with their size and a Remove button each, 3.43 MB in total, next to Browse… and Clear files](/assets/images/sfmc-dataloader-app/import-files-selected.png)

![Files are dragged over the app window: a blue dashed frame covers the Import screen and says "Drop your files to import them"](/assets/images/sfmc-dataloader-app/import-drop-files.png)

![A dialog asks "Where do you want to import these 3 files?" and offers two cards, "Your files → one Business Unit" and "Your files → several Business Units", plus Cancel](/assets/images/sfmc-dataloader-app/import-drop-choose-type.png)

#### From one Business Unit to others

- Choose the source Business Unit and tick every target, also across connections.

![The Import screen with "One Business Unit → several Business Units" selected: Demo_Brand_EU is the source, and Demo_Brand_US and the QA Business Unit of a second connection are ticked in the searchable list of targets](/assets/images/sfmc-dataloader-app/import-cross-bu.png)

#### Deleting old rows first

- **Clear all rows before import** deletes everything in the target Data Extensions before the new rows are added.
- Because this cannot be undone, the app names the target and the Data Extensions and asks you to type a confirmation.
- A backup of the Data Extension before the import is switched on by default.

![A dialog "Clear all rows before import?" warns that all rows will be deleted, names the target Demo_Brand_EU and the keys Newsletter_Subscribers and Order_History, and has the confirmation text typed in so that "Clear and import" can be clicked](/assets/images/sfmc-dataloader-app/import-clear-confirmation.png)

### What worked and what did not

When a job runs, two areas above the log fill up:

- **What did not work** lists every import with a problem, with the reason and what to do about it.
- **What worked** lists every import that completed, with its row count.
- Both stay visible if the job stops early or is cancelled.

A file whose name matches no Data Extension is skipped before anything is cleared or imported for it. The other files of the same job are still imported.

![A finished import: the red area "What did not work" says that Product_Catalog_2026 was skipped because no Data Extension has this External Key and that the file should be renamed; the green area "What worked" lists three Data Extensions with 48210, 12480 and 6125 rows; the log below ends with the totals](/assets/images/sfmc-dataloader-app/import-result.png)

#### Files that are not UTF-8

Marketing Cloud expects UTF-8. A file in another encoding would lose its special characters (such as ä, é or ł) on import. The app checks every file first and stops before anything is changed. The message names the file and explains how to get a correct one: export it again, and do not open it in Excel before importing.

![An import stopped by the check: "What did not work" says "Import stopped: not all files are saved as UTF-8", names the file Customer_Master.csv and lists the steps to fix it; there is no "What worked" area](/assets/images/sfmc-dataloader-app/import-not-utf8.png)

### Settings and updates

- Set your defaults once: export format, import mode and the checkboxes for backup, clearing and empty lines.
- Usage statistics are only sent if you agree; you can change this in the settings at any time.
- After an update, **What's new** shows the changes of the new version inside the app.

![The Settings screen with the card "Transfer defaults": export format CSV, import write mode upsert, four checkboxes and the button "Save transfer defaults"](/assets/images/sfmc-dataloader-app/settings.png)

![The dialog "What's new" for version 0.10.0 with the sections Added and Changed of the release notes](/assets/images/sfmc-dataloader-app/whats-new.png)

### Links

- [GitHub](https://github.com/JoernBerkefeld/sfmc-dataloader-app)

## VS Code extension {#vscode}

{% include video.html id="AUb4JDuerQo" poster="data-loader-vscode-intro" title="SFMC Data Loader for VS Code: your data in and out" length="0:41" more_id="JVr7a9Gh-qo" more_length="1:36" %}

Export and import Data Extension rows without leaving VS Code. The extension works in your project folder, next to your code, and brings its own copy of the [command line tool](#cli).

### Install

- Install **SFMC Data Loader** from the [Marketplace](https://marketplace.visualstudio.com/items?itemName=joernberkefeld.sfmc-data), or search for it in the Extensions view of VS Code.

### Everything in the Command Palette

Type "SFMC Data" in the Command Palette to see all commands:

- Export from one Business Unit or from several at once.
- Import into one Business Unit, or copy rows from one Business Unit to others.
- Set up a project, refresh the list of Data Extensions, open the log.

![The Command Palette filtered with "SFMC Data" lists eight commands: Export DE Data, Export DE Data (Multi-BU), Import DE Data, Import DE Data (Cross-BU), Initialize Project, Refresh DE Cache, Show Output and Show What's New](/assets/images/vscode-sfmc-dataloader/command-palette.png)

### Export

- Pick the Business Unit.
- Tick the Data Extensions in a list that shows name and key. Type to filter by either.
- The files land in the `data` folder of your project, sorted by connection and Business Unit.

![A list titled "SFMC Data — Export" asks to select a Business Unit and offers _ParentBU_, Demo_Brand_EU and Demo_Brand_US](/assets/images/vscode-sfmc-dataloader/export-select-business-unit.png)

![A list of ten Data Extensions, each shown as name and key, with checkboxes; Loyalty Members, Newsletter Subscribers and Order History are ticked and a badge says "3 Selected"](/assets/images/vscode-sfmc-dataloader/export-data-extension-list.png)

![The same list after typing "journey": only Welcome_Journey_Entry is left, and the three ticked entries stay selected](/assets/images/vscode-sfmc-dataloader/export-data-extension-list-filtered.png)

#### Several Business Units at once

- **Export DE Data (Multi-BU)** exports the same Data Extensions from every Business Unit you tick.
- The Data Extension list comes from the first selected Business Unit.

![A list titled "SFMC Data — Export (Multi-BU)" with checkboxes: Demo_Brand_EU and Demo_Brand_US are ticked, _ParentBU_ is not](/assets/images/vscode-sfmc-dataloader/export-multi-bu-select-business-units.png)

### Import

#### From the Explorer

Right-click a data file in the Explorer, or its editor tab, and use the **SFMC Data Loader** menu. The extension reads the Business Unit and the Data Extension from the place and name of the file.

![The Explorer shows data, DemoBrand, Demo_Brand_EU and four exported CSV files; the context menu of one file is open, and its submenu "SFMC Data Loader" offers Export Data, Export from BUs..., Import Data and Import to BU...](/assets/images/vscode-sfmc-dataloader/explorer-context-menu.png)

#### From the Command Palette

A few short questions lead you through the import:

- Import the latest export of a Data Extension, or choose files yourself.
- Update existing rows and add new ones (upsert), or only add new rows (insert).
- Keep the rows that are already there, or delete them first.

![A list titled "SFMC Data — Import method" offers "By DE key", which takes the latest matching file from the data folder, and "By file path", which lets you select files](/assets/images/vscode-sfmc-dataloader/import-method.png)

![A list titled "SFMC Data — Import row write mode" offers Upsert (update if the primary key exists, else insert) and Insert (new rows only)](/assets/images/vscode-sfmc-dataloader/import-write-mode.png)

#### Deleting old rows first

Deleting all rows of a Data Extension cannot be undone. So the extension asks twice: first whether to delete at all, with "No" preselected, then for the word CLEAR. Before any import starts, a last dialog names the Business Unit it goes into.

![A list titled "Clear target Data Extension rows first?" with "No (keep existing rows)" preselected and "Yes, delete existing rows before import" below it](/assets/images/vscode-sfmc-dataloader/import-clear-rows-prompt.png)

![An input box titled "Acknowledge target row deletion" with CLEAR typed in; the line below says to type CLEAR to acknowledge that all existing target rows are deleted for good](/assets/images/vscode-sfmc-dataloader/import-type-clear.png)

![A dialog "Import Confirmation" with a warning sign says "Commence import into BU: DemoBrand/Demo_Brand_EU" and has the buttons Continue and Cancel](/assets/images/vscode-sfmc-dataloader/import-confirmation.png)

### While it runs

A notification shows the current step, for example the batch that is being uploaded, and has a **Cancel** button. The status bar shows how many runs are active.

![A progress notification "SFMC Data — Import" for run 1 of the project demo-marketing-project and the Business Unit Demo_Brand_US, currently "Uploading batch 3", and has a Cancel button; the status bar shows "mcdata (1 active)"](/assets/images/vscode-sfmc-dataloader/import-progress.png)

### What worked and what did not {#vscode-results}

When a run ends, you get two separate notifications:

- **What worked** lists every import that completed, with its row count.
- **What did not work** lists every import with a problem and the reason.
- **More Details** opens the full log.

A Data Extension that does not exist is skipped before anything is cleared or imported for it. The other imports of the same run still happen.

![Two notifications of the same run: the first says what worked, Newsletter_Subscribers with 12480 rows and Order_History with 4215 rows; the second, marked as an error, says what did not work: Loyalty_Members was skipped because no Data Extension with this External Key was found in the Business Unit; both have a More Details button](/assets/images/vscode-sfmc-dataloader/import-result-notifications.png)

#### Files that are not UTF-8 {#vscode-not-utf8}

Marketing Cloud expects UTF-8. A file in another encoding would lose its special characters on import. The extension checks every file first and stops before anything is changed.

![An error notification says what did not work: "Import stopped: not all files are saved as UTF-8. Special characters (such as ä, é, ł or Cyrillic letters) would be damaged. No data was changed."; it has a More Details button](/assets/images/vscode-sfmc-dataloader/import-stopped-not-utf8.png)

### Links {#vscode-links}

- [Marketplace](https://marketplace.visualstudio.com/items?itemName=joernberkefeld.sfmc-data)
- [GitHub](https://github.com/JoernBerkefeld/vscode-sfmc-dataloader)

## Command line tool {#cli}

The npm package `sfmc-dataloader` installs the command `mcdata`. It works on its own, and it also reads the configuration of an existing [mcdev](/tools/mcdev/) project.

### Install {#cli-install}

```bash
npm install -g sfmc-dataloader
```

You need Node.js `^22.22.2 || >=24.15.0` and an installed package with access to Data Extensions.

### Set up a project

In an mcdev project, `mcdata` uses `.mcdevrc.json` and `.mcdev-auth.json` — there is nothing to set up. Otherwise run:

```bash
mcdata init
```

It asks for a credential name, the Client ID and Client Secret of the installed package, the Auth URL and the Enterprise MID. It then fetches your Business Units, writes `.mcdatarc.json` and `.mcdata-auth.json`, and adds the auth file to `.gitignore`. In CI, pass `--credential`, `--client-id`, `--client-secret`, `--auth-url` and `--enterprise-id` instead of answering the questions.

### Export {#cli-export}

```bash
mcdata export MyCred/MyBU --de Customer_Master --format csv
```

- The file lands in `./data/MyCred/MyBU/`, with a timestamp in its name. Add `--git` for a stable name without a timestamp, for files you keep in Git.
- `--format` takes `csv` (default), `tsv` or `json`.
- Repeat `--from` to export the same Data Extensions from several Business Units:

```bash
mcdata export --from MyCred/Dev --from MyCred/QA --de Contact_DE --de Order_DE
```

### Import {#cli-import}

```bash
mcdata import MyCred/MyBU --de Customer_Master --mode upsert
```

- `--de` imports the latest export of that Data Extension from `./data/MyCred/MyBU/`; `--file` imports files you name. The format follows the file extension.
- `--mode upsert` (default) updates rows with a matching primary key and adds the rest. A Data Extension without a primary key needs `--mode insert`, which only adds rows — running it twice adds the rows twice.
- Copy rows live from one Business Unit to others:

```bash
mcdata import --from MyCred/Dev --to MyCred/QA --to MyCred/Prod --de Contact_DE
```

- Or import exported files into several Business Units:

```bash
mcdata import --to MyCred/QA --to MyCred/Prod --file ./data/MyCred/Dev/Contact_DE.mcdata.csv
```

### Backup and deleting old rows first

- `--backup-before-import` exports the current rows of the target as a timestamped backup first; `--no-backup-before-import` skips the question.
- `--clear-before-import` deletes all rows of the target Data Extensions before the import. You confirm by typing `YES`; in CI, add `--i-accept-clear-data-risk` once you have checked what will be deleted.

Before the first row is deleted or uploaded, `mcdata` checks every selected file and Data Extension. A file that is not UTF-8 stops the run; a Data Extension that does not exist is reported and skipped. These checks do not make the import a transaction: if the API fails later, rows that were already deleted or uploaded stay that way. The command ends with exit code 1 when any import was not confirmed as successful.

The [README on GitHub](https://github.com/JoernBerkefeld/sfmc-dataloader#readme) lists every option and the Node.js API the VS Code extension uses.

### Links {#cli-links}

- [npm](https://www.npmjs.com/package/sfmc-dataloader)
- [GitHub](https://github.com/JoernBerkefeld/sfmc-dataloader)

[← All tools](/tools/)

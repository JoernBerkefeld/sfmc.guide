---
layout: page
title: "SFMC Data Loader for VS Code"
description: "Load and export Data Extension records from the VS Code editor."
parent: Tools
parent_url: /tools/
permalink: /tools/vscode-sfmc-dataloader/
platforms:
  - engagement
---

Export and import Data Extension rows without leaving VS Code. The extension works in your project folder, next to your code, and brings its own copy of the [command line tool](/tools/sfmc-dataloader/). All pictures on this page show made-up data.

## Everything in the Command Palette

Type "SFMC Data" in the Command Palette to see all commands:

- Export from one Business Unit or from several at once.
- Import into one Business Unit, or copy rows from one Business Unit to others.
- Set up a project, refresh the list of Data Extensions, open the log.

![The Command Palette filtered with "SFMC Data" lists eight commands: Export DE Data, Export DE Data (Multi-BU), Import DE Data, Import DE Data (Cross-BU), Initialize Project, Refresh DE Cache, Show Output and Show What's New](/assets/images/vscode-sfmc-dataloader/command-palette.png)

## Export

- Pick the Business Unit.
- Tick the Data Extensions in a list that shows name and key. Type to filter by either.
- The files land in the `data` folder of your project, sorted by connection and Business Unit.

![A list titled "SFMC Data — Export" asks to select a Business Unit and offers _ParentBU_, Demo_Brand_EU and Demo_Brand_US](/assets/images/vscode-sfmc-dataloader/export-select-business-unit.png)

![A list of ten Data Extensions, each shown as name and key, with checkboxes; Loyalty Members, Newsletter Subscribers and Order History are ticked and a badge says "3 Selected"](/assets/images/vscode-sfmc-dataloader/export-data-extension-list.png)

![The same list after typing "journey": only Welcome_Journey_Entry is left, and the three ticked entries stay selected](/assets/images/vscode-sfmc-dataloader/export-data-extension-list-filtered.png)

### Several Business Units at once

- **Export DE Data (Multi-BU)** exports the same Data Extensions from every Business Unit you tick.
- The Data Extension list comes from the first selected Business Unit.

![A list titled "SFMC Data — Export (Multi-BU)" with checkboxes: Demo_Brand_EU and Demo_Brand_US are ticked, _ParentBU_ is not](/assets/images/vscode-sfmc-dataloader/export-multi-bu-select-business-units.png)

## Import

### From the Explorer

Right-click a data file in the Explorer, or its editor tab, and use the **SFMC Data Loader** menu. The extension reads the Business Unit and the Data Extension from the place and name of the file.

![The Explorer shows data, DemoBrand, Demo_Brand_EU and four exported CSV files; the context menu of one file is open, and its submenu "SFMC Data Loader" offers Export Data, Export from BUs..., Import Data and Import to BU...](/assets/images/vscode-sfmc-dataloader/explorer-context-menu.png)

### From the Command Palette

A few short questions lead you through the import:

- Import the latest export of a Data Extension, or choose files yourself.
- Update existing rows and add new ones (upsert), or only add new rows (insert).
- Keep the rows that are already there, or delete them first.

![A list titled "SFMC Data — Import method" offers "By DE key", which takes the latest matching file from the data folder, and "By file path", which lets you select files](/assets/images/vscode-sfmc-dataloader/import-method.png)

![A list titled "SFMC Data — Import row write mode" offers Upsert (update if the primary key exists, else insert) and Insert (new rows only)](/assets/images/vscode-sfmc-dataloader/import-write-mode.png)

### Deleting old rows first

Deleting all rows of a Data Extension cannot be undone. So the extension asks twice: first whether to delete at all, with "No" preselected, then for the word CLEAR. Before any import starts, a last dialog names the Business Unit it goes into.

![A list titled "Clear target Data Extension rows first?" with "No (keep existing rows)" preselected and "Yes, delete existing rows before import" below it](/assets/images/vscode-sfmc-dataloader/import-clear-rows-prompt.png)

![An input box titled "Acknowledge target row deletion" with CLEAR typed in; the line below says to type CLEAR to acknowledge that all existing target rows are deleted for good](/assets/images/vscode-sfmc-dataloader/import-type-clear.png)

![A dialog "Import Confirmation" with a warning sign says "Commence import into BU: DemoBrand/Demo_Brand_EU" and has the buttons Continue and Cancel](/assets/images/vscode-sfmc-dataloader/import-confirmation.png)

## While it runs

A notification shows the current step, for example the batch that is being uploaded, and has a **Cancel** button. The status bar shows how many runs are active.

![A progress notification "SFMC Data — Import" for run 1 of the project demo-marketing-project and the Business Unit Demo_Brand_US, currently "Uploading batch 3", and has a Cancel button; the status bar shows "mcdata (1 active)"](/assets/images/vscode-sfmc-dataloader/import-progress.png)

## What worked and what did not

When a run ends, you get two separate notifications:

- **What worked** lists every import that completed, with its row count.
- **What did not work** lists every import with a problem and the reason.
- **More Details** opens the full log.

A Data Extension that does not exist is skipped before anything is cleared or imported for it. The other imports of the same run still happen.

![Two notifications of the same run: the first says what worked, Newsletter_Subscribers with 12480 rows and Order_History with 4215 rows; the second, marked as an error, says what did not work: Loyalty_Members was skipped because no Data Extension with this External Key was found in the Business Unit; both have a More Details button](/assets/images/vscode-sfmc-dataloader/import-result-notifications.png)

### Files that are not UTF-8

Marketing Cloud expects UTF-8. A file in another encoding would lose its special characters on import. The extension checks every file first and stops before anything is changed.

![An error notification says what did not work: "Import stopped: not all files are saved as UTF-8. Special characters (such as ä, é, ł or Cyrillic letters) would be damaged. No data was changed."; it has a More Details button](/assets/images/vscode-sfmc-dataloader/import-stopped-not-utf8.png)

See also the [desktop app](/tools/sfmc-dataloader-app/) for everyone who does not work in VS Code.

## Links

- [Marketplace](https://marketplace.visualstudio.com/items?itemName=joernberkefeld.sfmc-data)
- [GitHub](https://github.com/JoernBerkefeld/vscode-sfmc-dataloader)

[← All tools](/tools/)

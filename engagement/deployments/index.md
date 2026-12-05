---
layout: page
title: "Deploying Engagement with SFMC DevTools: DEV, SIT, UAT and PROD"
description: "How a team moves Marketing Cloud Engagement changes from DEV through SIT and UAT to production with mcdev, Git and one branch per environment, why every business unit is stored in Git, how hotfixes work, and which alternatives exist."
parent: Engagement
parent_url: /engagement/
permalink: /engagement/deployments/
platforms:
  - engagement
---

A change in Marketing Cloud Engagement is built in a development business unit (BU) and then has to reach production without anyone copying it by hand. This page shows one proven way to do that with [SFMC DevTools (`mcdev`)](/tools/mcdev/), Git and four environments: **DEV, SIT, UAT and PROD**.

It first explains the process teams use today, and why it stores every BU in Git. The last section looks at ways to store less, and what each would need.

{% include callout.html type="note" title="What this page assumes" content="One Engagement instance with the parent BU and four child BUs, a Git host with pull requests, a CI runner that can call `mcdev`, and mcdev 10 or later. The names `MyCompany`, `DailySync` and `Subscribers` are examples. Swap in your own." %}

## The four environments

| Environment | BU | Used for |
|---|---|---|
| DEV | `MyCompany/DEV` | Developers build and change things here, in the Marketing Cloud UI or with mcdev. |
| SIT | `MyCompany/SIT` | System integration test: does it work together with the other systems? |
| UAT | `MyCompany/UAT` | User acceptance test: the business checks and signs off. |
| PROD | `MyCompany/PROD` | Live sends to real customers. |

The parent BU, `_ParentBU_` in mcdev, sits above all four. It holds the items every BU shares, most importantly **shared Data Extensions**. A change moves one environment at a time, DEV → SIT → UAT → PROD, and never skips one.

{% include diagram.html set="deployments" name="environments" caption="Each BU has its own folder in the repository. `mcdev retrieve` downloads a BU into its folder." %}

## Why every BU is stored in Git

In most Salesforce products, one copy of the source code is deployed to every org, because each org is separate. Engagement is different. All BUs live in **one instance**, and they share the parent BU. That has consequences:

- **Some keys must differ per environment, which is why keys get a suffix.** Most items only need a key that is unique within their BU, but two kinds do not:
  - **Items in the parent BU.** A shared Data Extension lives in the parent BU, which all four environments share. So DEV, SIT, UAT and PROD each need their own copy, for example `Subscribers_DEV`, `Subscribers_SIT`, `Subscribers_UAT` and `Subscribers_PRD`. Everything that uses it, such as a query, has to point to the right copy in each BU.
  - **Content Builder assets.** An asset key has to be unique on the whole server, not just within one BU. The same email cannot have the same key in DEV and in PROD.

  So give **every BU its own suffix, PROD included,** and put it on every key, not only on these. A key then always tells you which environment it belongs to. Without a PROD suffix, PROD could not be the source of a build, so nothing that is live on PROD could be deployed back down to a lower environment.

  Give all suffixes the **same length**, ideally three characters: `_DEV`, `_SIT`, `_UAT`, `_PRD`. Keys have a maximum length, so a key that fits on DEV then also fits on every other environment, and it stays the same apart from the suffix.
- **Other values differ too.** MIDs, sender profiles, folder paths and keys of synchronized Data Extensions are not the same in every BU.
- **A BU's folder is the truth for that BU.** `retrieve/MyCompany/UAT/` shows what UAT should contain. A pull request into `uat` shows exactly what will change on the UAT BU, line by line, before it happens.
- **Each environment is the source of the next step.** `mcdev createDeltaPkg` finds what changed by comparing **one BU folder** between two branches: the SIT folder for the step to UAT, the UAT folder for the step to PROD. That folder must be in Git.
- **Hand changes stay visible.** If someone fixes something directly in a BU, the next retrieve shows it as a change, and it gets committed instead of being lost.

So every branch holds the same five folders. On the `uat` branch, they describe what each BU looks like once UAT has the latest release.

### Templating: how one change becomes four versions

You build a change once, in DEV. mcdev turns it into the SIT, UAT and PROD versions by templating:

1. `buildTemplate` takes the DEV item and replaces DEV-specific values with placeholders. You configure these values as **markets**, one per environment.
2. `buildDefinition` fills the placeholders with the values of each target market.

{% include diagram.html set="deployments" name="templating" caption="Only the suffix changes: the query `DailySync_DEV` becomes `DailySync_SIT`, `DailySync_UAT` and `DailySync_PRD`, and each reads its own copy of the shared Data Extension." %}

You rarely run these two commands yourself. `createDeltaPkg` runs both for every item that changed. The settings it needs in `.mcdevrc.json` look like this:

```json
{
  "credentials": {
    "MyCompany": {
      "businessUnits": {
        "_ParentBU_": "100000000",
        "DEV": "100000001",
        "SIT": "100000002",
        "UAT": "100000003",
        "PROD": "100000004"
      }
    }
  },
  "markets": {
    "dev": { "suffix": "_DEV" },
    "sit": { "suffix": "_SIT" },
    "uat": { "suffix": "_UAT" },
    "prod": { "suffix": "_PRD" }
  },
  "marketList": {
    "dev": { "MyCompany/DEV": "dev" },
    "sit": { "MyCompany/SIT": "sit" },
    "uat": { "MyCompany/UAT": "uat" },
    "prod": { "MyCompany/PROD": "prod" },
    "dev-parent-source": {
      "filter": { "include": { "key": { "*": ["%[_]DEV", "%[_]DEV[_][_]s%"] } } },
      "MyCompany/_ParentBU_": "dev"
    },
    "sit-parent-source": {
      "filter": { "include": { "key": { "*": ["%[_]SIT", "%[_]SIT[_][_]s%"] } } },
      "MyCompany/_ParentBU_": "sit"
    },
    "uat-parent-source": {
      "filter": { "include": { "key": { "*": ["%[_]UAT", "%[_]UAT[_][_]s%"] } } },
      "MyCompany/_ParentBU_": "uat"
    },
    "sit-parent": { "MyCompany/_ParentBU_": "sit" },
    "uat-parent": { "MyCompany/_ParentBU_": "uat" },
    "prod-parent": { "MyCompany/_ParentBU_": "prod" }
  },
  "options": {
    "deployment": {
      "branchSourceTargetMapping": {
        "sit": { "dev": "sit", "dev-parent-source": "sit-parent" },
        "uat": { "sit": "uat", "sit-parent-source": "uat-parent" },
        "prod": { "uat": "prod", "uat-parent-source": "prod-parent" }
      }
    }
  }
}
```

How to read it:

- **`branchSourceTargetMapping`** says which BU is the source and which is the target, per environment. `"sit": { "dev": "sit" }` means: for `--range sit`, compare the DEV folder and build the SIT version.
- **Each step needs a second pair for the parent BU,** because shared items live only there.
- **The parent pairs also need filters.** All four environments share the one parent folder, so it holds `Subscribers_DEV`, `Subscribers_SIT`, `Subscribers_UAT` and `Subscribers_PRD` side by side. Without a filter, the UAT build would take every changed item in that folder, including DEV and PROD copies, and build a UAT version of each. The `filter.include.key` on the source list keeps only the keys that match. Here, the UAT build only picks up keys that end in `_SIT`, plus the data verifications of automations whose key ends in `_SIT`. mcdev builds a verification's key from the automation key plus its step and position, for example `Daily_Import_SIT__s1.2`, so the suffix ends up in the middle. The second pattern, `%[_]SIT[_][_]s%`, catches exactly those. A broader `%[_]SIT[_]%` would also catch keys of other environments that merely contain `_SIT_`, such as `Load_SIT_Backfill_UAT`. `"*"` means "all types". The patterns work like SQL `LIKE`, ignoring upper and lower case: `%` matches any text.
  - Side note on `[_]`: in SQL `LIKE`, a bare `_` is a wildcard for exactly one character, so `%_SIT` would also match a key like `DEPOSIT`. Wrapping it in brackets, `[_]`, is how SQL escapes it to mean a real underscore.
- **The filter belongs on the source list only.** That is why the parent has separate `…-parent-source` lists with a filter and plain `…-parent` lists as targets.
- **Parent items without a suffix are never promoted.** No filter matches them. That suits a truly global item in the parent BU, one copy for all environments: change it by hand and list it in the manual steps.
- The [Pipeline Builder](/tools/mcdev-pipeline-builder/) writes these lists and filters for you from your existing `.mcdevrc.json`.

### More than one BU per environment

This page uses one BU per environment to keep the examples short. Larger setups often have several: one DEV BU, but several PROD BUs for different brands or countries, with matching BUs in SIT and UAT. mcdev supports that with two rules:

- **A source list holds exactly one BU with one market.** mcdev stops with an error otherwise.
- **A target list can hold several BUs, and a BU can get several markets.** One build then writes a version for each of them.

How the BUs of one environment feed the next is the architect's decision. There are two basic patterns, and they can be mixed:

- **Branch out.** One lower BU is the source for several higher BUs. For example, the single UAT BU feeds three PROD BUs: one pair, with three BUs in the target list.
- **One line per BU.** Each higher BU has its own BU on the level below, for example UAT-A → PROD-A and UAT-B → PROD-B. Each line gets its own source-target pair in `branchSourceTargetMapping`.

Either way, every BU needs its own suffix of the same length, and each environment branch still holds the folders of all BUs.

## Branches

| Branch | Holds | Who writes to it |
|---|---|---|
| `feature/*` | One ticket's work | The developer, one branch per ticket, cut from `dev` |
| `dev` | What is in the DEV BU | Merged feature branches |
| `release/2026-12` | One release on its way up | Cut from `dev` at the end of a sprint or month |
| `sit`, `uat`, `prod` | What is in that BU | Only pull requests. Every merge triggers a deployment. |
| `hotfix/*` | One urgent fix | Cut from the environment branch that has the problem |

{% include diagram.html set="deployments" name="release-flow" caption="A release climbs one branch at a time. After each step, the environment branch is merged back down so `dev` always contains everything that is live." %}

## Promoting a release, step by step

The same eight steps repeat for every environment: DEV → SIT, then SIT → UAT, then UAT → PROD. Here is the first step, to SIT:

{% include diagram.html set="deployments" name="promotion" caption="One promotion. For UAT and PROD, replace `sit` with `uat` or `prod`." %}

1. **Pull the target branch.** `git switch sit` and `git pull`. `createDeltaPkg` compares against your **local** `sit` branch. If it is out of date, the package is wrong.
2. **Switch to the release branch.** Create it from `dev` if it is a new release, for example `git switch -c release/2026-12 dev`. Otherwise `git switch release/2026-12`.
3. **Build the package.** Run `mcdev createDeltaPkg --range sit --purge` while you are **on the release branch**. `--purge` empties the deploy folders first, so nothing from an earlier run slips into the package. That matters here, because each step has two source → target pairs. Use the plain branch name. mcdev looks up exactly that text in `branchSourceTargetMapping`, so `sit..HEAD` would not find the `sit` entry. Running it while on `sit` itself would compare `sit` with itself and find nothing.
4. **Review and commit.** Look at the new and changed files in `deploy/MyCompany/SIT/` and `retrieve/MyCompany/SIT/`, and in the `_ParentBU_` folders next to them, then commit them all to the release branch. mcdev also prints a `mcdev delete …` command for items it believes were removed. Check it, because a renamed item shows up there too. Take extra care with the command for the parent BU: the include filter is not applied to this list, so a copy deleted in another environment can show up in it.
5. **Open a pull request** from `release/2026-12` into `sit`. Reviewers see the exact changes for the SIT BU.
6. **Merge** once the review passes. If the release has [manual steps](#changes-mcdev-cannot-do-alone), run the "before the deployment" part on the SIT BU first.
7. **Deploy.** The pipeline runs `mcdev deploy` for each target BU of the `sit` mapping: first `mcdev deploy MyCompany/_ParentBU_`, so shared Data Extensions exist, then `mcdev deploy MyCompany/SIT`. Useful options are `--validate` to check deployed journeys without publishing them, `--publish` to publish them, and `--refresh` to refresh triggered sends that use changed emails or content blocks. Without a pipeline, run the same commands by hand. Then work through the "after the deployment" part of the manual steps.
8. **Merge down.** Merge `sit` into `dev`, or into every lower branch, so the lower branches have what is now live above them.

For the next environment, start again at step 1 with `uat`. The release branch now has the SIT version committed, and the step to UAT compares the SIT folder.

### Changes mcdev cannot do alone

Some changes need a manual step before or after the deployment. Keep **one file per release** in the repository, for example `manual-release-steps/2026-12.md`. Whenever a ticket needs such a step, the developer adds it to that file in the same pull request. The file is then worked through once per environment, with `<BU>` replaced by `MyCompany/SIT`, `MyCompany/UAT` and finally `MyCompany/PROD`.

In practice, most of the file is written during the first deployment, the one to SIT. That deployment is the dry run for UAT and PROD. If it goes well, the pipeline needs no changes and the file is complete. Usually it does not go perfectly: a step is missing, in the wrong order, or a BU differs from what was expected. Fix the file on the release branch each time, so the next environment gets the corrected version. Treat it as a living document until the release branch is merged into `prod`.

Typical reasons for an entry:

- **Changing a key.** Without help, mcdev sees a new item and a deleted one. Instead, rename the key in the target BU **before** the deployment with `--changeKeyValue`, so the deployment updates the item instead of creating a copy.
- **Deleting items and fields.** `createDeltaPkg` ends with a `mcdev delete …` command for items it believes were removed. Check it before running it, because a renamed item shows up there too. Fields of a Data Extension are deleted one by one with `-m dataExtensionField:<DE key>.<field name>`.
- **Renaming a field.** Add `"Name_new"` next to the field's `"Name"` in the deploy folder. mcdev renames the field during the deployment ([details](https://github.com/Accenture/sfmc-devtools/wiki/08.-Metadata-specific-settings-&-options#renaming-fields-of-a-data-extensions)).
- **Changes that need an empty Data Extension,** such as a new primary key field or a different field type. Export the data first, empty the Data Extension, deploy, then import the data again. On PROD, keep the export somewhere safe.
- **Things that are created in the UI.** Examples are file locations, attribute groups in Contact Builder, MobilePush apps, new CloudPages and landing pages. Create them in the target BU, then retrieve and commit them. Keep CloudPage code in a content block, as shown in [CloudPages that are easy to deploy](/engagement/cloudpage-code-in-content-block/).
- **Settings mcdev does not deploy,** such as Data Extension retention, sender domains, or how a sender profile forwards replies.
- **After the deployment:** publish journeys, start automations again on their schedule, and refresh triggered sends so they use the new email content.

A template for that file:

```text
# Release 2026-12: manual steps
# replace <BU> with MyCompany/SIT, MyCompany/UAT, MyCompany/PROD
# and <SFX> with _SIT, _UAT, _PRD

## Before the deployment

mcdev createDeltaPkg --range <environment branch> --purge
  (--purge empties the deploy folders first, so files from an earlier run are not deployed again)

TODO: check the delete command printed at the end of createDeltaPkg, then run it
mcdev delete <BU> -m dataExtension:Old_Table<SFX>

TODO: rename keys before deploying, so the deployment updates instead of creating copies
mcdev deploy <BU> -m dataExtension:"Subscriber List" --changeKeyValue=Subscriber_List<SFX> --fromRetrieve
mcdev deploy <BU> -m asset:Footer_Old<SFX> --changeKeyValue=Footer<SFX> --fromRetrieve

TODO: rename a field: in deploy/MyCompany/_ParentBU_/, add "Name_new": "brandName"
      next to "Name": "brand" in the file of dataExtension:Subscribers<SFX>

TODO: delete fields that are no longer used (make sure the table is empty or exported first)
mcdev delete MyCompany/_ParentBU_ -m dataExtensionField:Subscribers<SFX>.OldField

TODO: create in the UI, then retrieve and commit
- file location "Reporting_Export"
- attribute group "Subscriber Consent" in Contact Builder

## Deployment

mcdev deploy MyCompany/_ParentBU_
mcdev deploy <BU> --validate

## After the deployment

mcdev publish <BU> -m journey:Welcome_Journey<SFX> -m journey:Order_Confirmation<SFX>
mcdev schedule <BU> -m automation:Daily_Import<SFX>
mcdev refresh <BU> -m triggeredSend

TODO: set the retention of dataExtension:Send_Log<SFX> in the UI, then retrieve it
TODO: on PROD only: import the exported rows back into dataExtension:Subscribers_PRD
```

The mcdev wiki has more cases in [components that need pre- or post-deployment steps](https://github.com/Accenture/sfmc-devtools/wiki/06.d-~-Git-based-deployments-and-CICD#components-that-require-pre--or-post-deployment-steps). Adding a new field to a Data Extension needs no entry.

## Hotfixes

Sometimes a problem in SIT, UAT or PROD cannot wait for the next release. A hotfix starts on the branch of the environment that has the problem, is fixed and tested there, and then flows **down** to the lower environments instead of up.

{% include diagram.html set="deployments" name="hotfix" caption="A hotfix for a production issue. Production is never changed by hand: the fix is made and tested on UAT first." %}

1. **Branch** `hotfix/1234-short-name` from the environment branch that has the problem.
2. **Fix and test** directly in the BU, then retrieve only the fixed items (`-m type:key`) and commit them to the hotfix branch. For a PROD issue, make the fix on UAT. Retrieving the whole UAT BU would also bring in work that is not released yet.
3. **Pull request** from the hotfix branch into the branch of the BU where you fixed it (`uat` for a PROD issue), so Git matches the fixed BU.
4. **After approval, build the other versions.** Use `mcdev build` with a market list that holds the other BUs, for example:

   ```bash
   mcdev build --buFrom MyCompany/UAT --marketFrom uat --marketTo hotfix-from-uat --bulk -m query:DailySync_UAT
   ```

   Here `hotfix-from-uat` is a market list such as `{ "MyCompany/PROD": "prod", "MyCompany/SIT": "sit", "MyCompany/DEV": "dev" }`. Deploy the lower BUs, for example `mcdev deploy MyCompany/SIT -m query:DailySync_SIT`, and commit.
5. **Pull request** with these builds into the branch of the environment that has the problem. For a PROD issue, this one goes into `prod`, and the pipeline deploys PROD. For a SIT or UAT issue, it is a second pull request into the same branch as in step 3.
6. **Merge down** into every lower environment branch, for example `prod` → `uat` → `sit` → `dev`.
7. **Update releases in flight.** Merge the environment branch into any release branch that was last deployed to it, so the next promotion does not undo the fix. Releases already above that environment need nothing. Releases still being prepared get the fix from `dev`.

| Problem in | Branch from | Fix and test on | Build for | Merge down |
|---|---|---|---|---|
| SIT | `sit` | SIT | DEV | `sit` → `dev` |
| UAT | `uat` | UAT | SIT, DEV | `uat` → `sit` → `dev` |
| PROD | `prod` | UAT | PROD, SIT, DEV | `prod` → `uat` → `sit` → `dev` |

## Alternatives: storing less in Git

Storing five folders on every branch works, but it is a lot of files, and reviewers have to understand which folder matters for which step. Could Git hold less? Two options come up. A common assumption is that at least the parent BU and one child BU have to stay in Git; the analysis below agrees.

{% include callout.html type="caution" title="Analysis, not a tested setup" content="The options below were not run end to end. What they say about today's mcdev follows from how its documentation describes `createDeltaPkg` and the templating commands." %}

{% include diagram.html set="deployments" name="alternatives" caption="Solid boxes are stored in Git. Dashed boxes are built when needed and not stored." %}

### Option A: every BU in Git (the process above)

- ✅ Works with mcdev today and is widely used.
- ✅ A pull request shows the exact result for the target BU.
- ✅ Hand changes in any BU show up on the next retrieve.
- ❌ Many files, and the same change appears up to five times.

### Option B: only DEV and the parent BU in Git

Every step uses DEV as its source, with the parent pair added as above. SIT, UAT and PROD are built straight from DEV:

```json
"branchSourceTargetMapping": {
  "sit": { "dev": "sit", "dev-parent-source": "sit-parent" },
  "uat": { "dev": "uat", "dev-parent-source": "uat-parent" },
  "prod": { "dev": "prod", "dev-parent-source": "prod-parent" }
}
```

The parent source is always `dev-parent-source`, so its filter always picks the `_DEV` copies.

Two more settings make it work:

- `"directories": { "templateBuilds": ["deploy/"] }`. By default, `createDeltaPkg` also writes its output into `retrieve/`, which would bring the higher BU folders back into Git.
- `deploy/` goes into `.gitignore`. The pipeline builds the package and deploys it in one run.

`createDeltaPkg --range uat` then compares the DEV folder on `uat` with the DEV folder on the release branch. That shows everything that changed in DEV since the last promotion to UAT.

What it costs:

- ❌ Git no longer records what SIT, UAT and PROD contain. Reviewers see the DEV change, not the UAT result.
- ❌ Changes made by hand in a higher BU are invisible, unless a scheduled job retrieves the BU and reports differences.
- ❌ A hotfix made on UAT has to be copied back to DEV, for example with `mcdev build --buFrom MyCompany/UAT --marketFrom uat --buTo MyCompany/DEV --marketTo dev`, before the next release would overwrite it.
- ❌ Items that exist in only one environment, such as an automation that runs only in PROD, have no place to live.
- ⚠️ The parent folder still holds the shared items of all four environments, because that is what a retrieve of the parent BU returns.

### Option C: only templates in Git

Git would hold only the templates, with placeholders, and every BU would be built from them when needed. mcdev already has parts of this: a `template/` folder, and `buildDefinition` and `buildDefinitionBulk`, which build any market from a template. What is missing:

1. **Finding changes in templates.** `createDeltaPkg` compares BU folders under `retrieve/`. It would have to compare `template/` instead.
2. **Parent and child templates.** `template/` has no BU folders, so a template cannot say whether it belongs in the parent BU or in a child BU. Shared items only exist in the parent, so at least these two kinds are needed.
3. **A drift check.** To see hand changes, a job would retrieve a BU, template it with that BU's market and compare the result with Git. This can be scripted today, but it is not built in.
4. **A clean way back from DEV.** Developers still build in the DEV BU, so every change starts as a retrieve that must be turned back into a template. Templating replaces text, so a value like `_DEV` that appears by chance in unrelated text becomes a placeholder too. [Regex market variables](https://github.com/Accenture/sfmc-devtools/wiki/07.-Advanced-Configuration#regex-market-variables) narrow this down, but every change still needs a careful review.

### Which one to choose

- **Option A** is the safe default: everything is visible, and it works today.
- **Option B** works today with a configuration change. Choose it only if you accept losing the record of what each higher environment contains.
- **Option C** would need the mcdev changes listed above.

## Related

- [SFMC DevTools (mcdev)](/tools/mcdev/): the tool used on this page
- [SFMC DevTools Pipeline Builder](/tools/mcdev-pipeline-builder/): generates `branchSourceTargetMapping`, the parent filters and a matching `.mcdev-validations.js` from your `.mcdevrc.json`
- [CloudPages that are easy to deploy](/engagement/cloudpage-code-in-content-block/)
- mcdev wiki: [Git-based deployments and CI/CD](https://github.com/Accenture/sfmc-devtools/wiki/06.d-~-Git-based-deployments-and-CICD) and [Templating commands](https://github.com/Accenture/sfmc-devtools/wiki/06.c-~-Templating-Commands)

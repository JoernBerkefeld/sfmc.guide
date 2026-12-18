---
layout: page
title: "Deploying Engagement with SFMC DevTools: DEV, SIT, UAT and PROD"
description: "How a team moves Marketing Cloud Engagement changes from DEV through SIT and UAT to production with mcdev, Git and one branch per environment, why every business unit is stored in Git, how hotfixes work, and which alternatives exist."
parent: Engagement
parent_url: /engagement/
permalink: /engagement/deployments/
platforms:
  - engagement
post_image: /assets/images/deployments.jpg
post_image_alt: "Git-based deployments with SFMC DevTools: a fox in a conductor cap rides a cheetah up a track from DEV through SIT and UAT to PROD"
---

A change in Marketing Cloud Engagement is built in a development business unit (BU) and then has to reach production without anyone copying it by hand. This page shows one proven way to do that with [SFMC DevTools (`mcdev`)](/tools/mcdev/) and Git: from DEV to PROD, with any number of environments in between.

It first explains the process teams use today, and why it stores every BU in Git. The last section looks at ways to store less, and what each would need.

{% include callout.html type="note" title="What this page assumes" content="One Engagement instance with its parent BU, a Git host with pull requests, and mcdev 10 or later. GitHub and Bitbucket say pull request, GitLab says merge request: it is the same thing. The examples use four environments with one BU each, DEV, SIT, UAT and PROD, but that is only an example. The same process works with two, three or ten environments, and with any number of BUs per environment. The one limit: the first environment of a pipeline has exactly one BU, so a second DEV BU needs a second pipeline. See [More than one BU per environment](#more-than-one-bu-per-environment). The names `MyCompany`, `DailySync` and `Subscribers` are examples. Swap in your own." %}

## The environments in this example

| Environment | BU | Used for |
|---|---|---|
| DEV | `MyCompany/DEV` | Developers build and change things here, in the Marketing Cloud UI or with mcdev. |
| SIT | `MyCompany/SIT` | System integration test, for the development team only: the first deployment of a release, and every technical test. |
| UAT | `MyCompany/UAT` | User acceptance test: the business checks and signs off. |
| PROD | `MyCompany/PROD` | Live sends to real customers. |

Four environments are not set in stone. Many teams run only DEV and PROD, which is not advisable: every release then meets the business for the first time on production. Four make sense for these reasons:

- **SIT belongs to the development team:** the SI partner, developers and testers. The first deployment of a release, with all its hiccups, happens here, where the business does not see it. Testing here goes well beyond the integration with other systems.
- **UAT belongs to the business.** A release only reaches UAT once the development team has signed it off on SIT. Ideally, UAT finds no bugs, only flows the business does not like, requirements that were not written the way they were meant, or a build that does not meet the real need.

The parent BU, `_ParentBU_` in mcdev, sits above all of them. It should hold only what cannot live anywhere else: **shared Data Extensions**, **synchronized Data Extensions** from Marketing Cloud Connect, and **contact deletion**, which the platform only offers there. Nothing else belongs in it. Incoming integrations sometimes land in the parent BU too, with an automation there that writes into a shared Data Extension, but ideally they run on the environment BUs. When data passes between two pipelines, for example from a global to a regional setup, the automation sits on the BU that receives the data and writes into a shared Data Extension in the parent BU. A change moves one environment at a time, DEV → SIT → UAT → PROD, and never skips one.

{% include diagram.html set="deployments" name="environments" caption="Each BU has its own folder in the repository. `mcdev retrieve` downloads a BU into its folder." %}

### Don't work on the parent BU

Some companies build their campaigns in the parent BU to save the cost of extra BUs. That makes every deployment harder. Keep the parent BU for the items listed above, for three reasons:

- **Every environment shares it.** The shared and synchronized Data Extensions of all environments sit there side by side. Anything else you add needs the same suffixes and filters, and can be mixed up with the copy of another environment.
- **Access to the parent BU reaches every BU.** Someone who can work in the parent BU can change items in all child BUs. Keep that group small.
- **The parent BU cannot be replaced.** A child BU can be deleted and created again. That is about a week of work, including the Sender Authentication Package and support tickets, but it is possible. The parent BU and its ID stay until you leave the contract or pay for a new instance.

## Why every BU is stored in Git

In most Salesforce products, one copy of the source code is deployed to every org, because each org is separate. Engagement is different. All BUs live in **one instance**, and they share the parent BU. That has consequences:

- **Some keys must differ per environment, which is why keys get a suffix.** Most items only need a key that is unique within their BU, but three kinds do not:
  - **Items in the parent BU.** A shared Data Extension lives in the parent BU, which all four environments share. So DEV, SIT, UAT and PROD each need their own copy, for example `Subscribers_DEV`, `Subscribers_SIT`, `Subscribers_UAT` and `Subscribers_PRD`. Everything that uses it, such as a query, has to point to the right copy in each BU.
  - **Content Builder assets.** An asset key has to be unique on the whole server, not just within one BU. The same email cannot have the same key in DEV and in PROD.
  - **Synchronized Data Extensions.** Marketing Cloud Connect creates them in the parent BU, and nobody can choose their key. The first one is `Contact_Salesforce`, the next `Contact_Salesforce_1`, then `Contact_Salesforce_2`, and so on: one per connected BU, unique in the instance. Each time a BU is connected again, the old Data Extension is deleted and a new one is created. Map these keys for each environment as market variables, for Contact, Account, Lead and every other synchronized object. Otherwise queries and scripts read another environment's data, or fail.

  So give **every child BU its own suffix, PROD included,** and put it on every key, not only on these. The parent BU gets no suffix of its own. A key then always tells you which environment it belongs to. Without a PROD suffix, PROD could not be the source of a build, so nothing that is live on PROD could be deployed back down to a lower environment.

  Give all suffixes the **same length**, ideally three characters: `_DEV`, `_SIT`, `_UAT`, `_PRD`. Keys have a maximum length, so a key that fits on DEV then also fits on every other environment, and it stays the same apart from the suffix.
- **Other values differ too.** The MID is different in every BU, but code can use the `memberid` personalization string instead of a fixed number. Folder paths are the same everywhere, except for shared Data Extensions, which each environment keeps in its own folder of the parent BU.
- **A BU's folder is the truth for that BU.** `retrieve/MyCompany/UAT/` shows what UAT should contain. A pull request into `uat` shows exactly what changed on the UAT BU, line by line.
- **Each environment is the source of the next step.** `mcdev createDeltaPkg` finds what changed by comparing **one BU folder** between two branches: the SIT folder for the step to UAT, the UAT folder for the step to PROD. That folder must be in Git.
- **Hand changes stay visible.** If someone fixes something directly in a BU, the next retrieve shows it as a change, and it gets committed instead of being lost.

In this example, every branch therefore holds the same five folders, one per BU. On each environment branch, its own folder is always current, for example the UAT folder on `uat`. The other folders can lag behind until the next release passes through.

### Templating: how a change moves to the next BU

You build a change once, in DEV. After that, every environment's version is built from the environment below it: SIT from DEV, UAT from SIT, PROD from UAT. mcdev does this by templating:

1. `buildTemplate` takes the item from the source BU and replaces that BU's values with placeholders. You configure these values as **markets**, one per environment.
2. `buildDefinition` fills the placeholders with the values of the target market.

{% include diagram.html set="deployments" name="templating" caption="One step: the query `DailySync_SIT` becomes `DailySync_UAT` and reads the UAT copy of the shared Data Extension. Only the suffix changes. A change reaches PROD in three steps, each built from the BU below." %}

Because each step starts from what was checked on the level below, a release can take three deployments, and weeks or months, from DEV to PROD. Meanwhile, the next release is already on its way to SIT.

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

- **`branchSourceTargetMapping`** has one entry per environment you deploy to. The key of an entry is always that target environment, and each pair inside it names a source list and a target list. `"sit": { "dev": "sit" }` builds the SIT version from the DEV folder. `"uat": { "sit": "uat" }` builds the UAT version from what was checked on SIT. You choose the entry when you build a release, as shown [below](#promoting-a-release-step-by-step).
- **A second pair for the parent BU is needed only if you use shared or synchronized Data Extensions.** Most projects do, for example for the Data Extensions behind contact deletion, one per environment, or because Marketing Cloud Connect is connected. The parent BU is always deployed before the child BU: a child BU can use what is in the parent BU, never the other way round.
- **The parent pairs also need filters.** All four environments share the one parent folder, so it holds `Subscribers_DEV`, `Subscribers_SIT`, `Subscribers_UAT` and `Subscribers_PRD` side by side. Without a filter, the UAT build would take every changed item in that folder, including DEV and PROD copies, and build a UAT version of each. The `filter.include.key` on the source list keeps only the keys that match. Here, the UAT build only picks up keys that end in `_SIT`, plus the data verifications of automations whose key ends in `_SIT`. Nobody sets a verification's key: mcdev builds it from the automation key plus its step and position, for example `Daily_Import_SIT__s1.2`, so the suffix ends up in the middle. The second pattern, `%[_]SIT[_][_]s%`, catches exactly those. It still belongs in the config, but you never have to think about it: the Pipeline Builder adds it next to every suffix pattern for you. A broader `%[_]SIT[_]%` would also catch keys of other environments that merely contain `_SIT_`, such as `Load_SIT_Backfill_UAT`. `"*"` means "all types". The patterns work like SQL `LIKE`, ignoring upper and lower case: `%` matches any text.
  - Side note on `[_]`: in SQL `LIKE`, a bare `_` is a wildcard for exactly one character, so `%_SIT` would also match a key like `DEPOSIT`. Wrapping it in brackets, `[_]`, is how SQL escapes it to mean a real underscore. mcdev took this escaping from SQL as its blueprint.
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

{% include diagram.html set="deployments" name="branch-out" caption="Branch out: one build takes the UAT folder and writes a version for each of three PROD BUs, each with its own suffix." %}

Either way, every BU needs its own suffix of the same length, and each environment branch still holds the folders of all BUs.

## Branches

| Branch | Holds | Who writes to it |
|---|---|---|
| `feature/*` | One ticket's work | The developer, one branch per ticket, cut from `dev` |
| `dev` | What is in the DEV BU | Merged feature branches |
| `release/2026-12` | One release on its way up | Cut from `dev` at the end of a sprint or month |
| `sit`, `uat`, `prod` | What is in that BU | Only pull requests, opened after the release was deployed to that BU |
| `hotfix/*` | One urgent fix | Cut from the environment branch that has the problem |

{% include diagram.html set="deployments" name="release-flow" caption="A release climbs one branch at a time. After each step, the environment branch is merged down into `dev`, so the next release branch starts from everything that is live." %}

## Promoting a release, step by step

The same steps repeat for every environment: DEV → SIT, then SIT → UAT, then UAT → PROD. Here is the first step, to SIT:

{% include diagram.html set="deployments" name="promotion" caption="One promotion. The package in `deploy/` is never committed: what goes into Git is what the deployment saved into `retrieve/`. For UAT and PROD, replace `sit` with `uat` or `prod`." %}

1. **Pull the target branch.** `git switch sit` and `git pull`. `createDeltaPkg` compares against your **local** `sit` branch. If it is out of date, the package is wrong.
2. **Switch to the release branch.** Create it from `dev` if it is a new release, for example `git switch -c release/2026-12 dev`. Otherwise `git switch release/2026-12`.
3. **Build the package.** Run `mcdev createDeltaPkg --range sit --purge` while you are **on the release branch**. It writes the package into `deploy/` only, and `deploy/` is not committed. `--purge` empties the deploy folders first, so nothing from an earlier run slips into the package. That matters here, because each step can have two source → target pairs. Use the plain branch name. mcdev looks up exactly that text in `branchSourceTargetMapping`, so `sit..HEAD` would not find the `sit` entry. Running it while on `sit` itself would compare `sit` with itself and find nothing.
4. **Check the package.** Look at the files in `deploy/MyCompany/SIT/` and `deploy/MyCompany/_ParentBU_/`, and read the warnings and errors that the build printed. mcdev also prints a `mcdev delete …` command for items it believes were removed. Check it, because a renamed item shows up there too. Take extra care with the command for the parent BU: the include filter is not applied to this list, so a copy deleted in another environment can show up in it.
5. **Deploy.** If the release has [manual steps](#changes-mcdev-cannot-do-alone), run the "before the deployment" part on the SIT BU first. Then deploy each target BU of the `sit` mapping, the parent BU first, so shared Data Extensions exist: `mcdev deploy MyCompany/_ParentBU_`, then `mcdev deploy MyCompany/SIT`. Useful options are `--validate` to check deployed journeys without publishing them, `--publish` to publish them, `--schedule` to start deployed automations on their schedule, and `--refresh` to refresh triggered sends that use changed emails or content blocks. From mcdev 10.3.2, `--publish` and `--schedule` leave out every journey and automation that failed in this run, and every one that uses an item that failed in this run; the log names what was skipped. This check only covers one `mcdev deploy` run: if a shared Data Extension failed in the run for the parent BU, fix that before you deploy the next BU. Then work through the "after the deployment" part of the manual steps.
6. **Commit.** After a deployment, mcdev saves every deployed item into `retrieve/`, the way the BU now holds it. Commit those files to the release branch, not the package: the build leaves out fields that a retrieve keeps, so only the files saved after the deployment match the BU.
7. **Open a pull request** from `release/2026-12` into `sit`. Reviewers see exactly what changed on the SIT BU. Merge it once the review passes.
8. **Merge down into `dev`.** Merge `sit` into `dev` before the next release branch is cut from `dev`. For a release, that is enough: each step only compares the source folder, and the target branch gets that folder with the pull request itself. The next release then carries the latest state of every folder up through `sit`, `uat` and `prod`. Merging down through every lower branch, `prod` → `uat` → `sit` → `dev`, is only needed for [hotfixes](#hotfixes).

For the next environment, start again at step 1 with `uat`. The release branch now has the SIT folder as it was deployed, and the step to UAT compares the SIT folder.

Most projects work like this today: a developer runs `createDeltaPkg` and the deployment, and the pull request follows. In principle, a pipeline could take over: the pull request from the release branch into the target branch would come first, and once it is approved, CI/CD would run `createDeltaPkg` and the deployment itself. For that, mcdev would need to handle deletions and pre- and post-deployment steps better, and end with exit code 0 instead of 1 when nothing failed.

### Changes mcdev cannot do alone

Some changes need a manual step before or after the deployment. Keep **one file per release** in the repository, for example `manual-release-steps/2026-12.md`. Whenever a ticket needs such a step, the developer adds it to that file in the same pull request. The file is then worked through once per environment, with `<BU>` replaced by `MyCompany/SIT`, `MyCompany/UAT` and finally `MyCompany/PROD`.

In practice, most of the file is written during the first deployment, the one to SIT. That deployment is the dry run for UAT and PROD. If it goes well, the pipeline needs no changes and the file is complete. Usually it does not go perfectly: a step is missing, in the wrong order, or a BU differs from what was expected. Fix the file on the release branch each time, so the next environment gets the corrected version. Treat it as a living document until the release branch is merged into `prod`.

Typical reasons for an entry:

- **Changing a key.** Without help, mcdev sees a new item and a deleted one. Instead, rename the key in the target BU **before** the deployment with `--changeKeyValue`, so the deployment updates the item instead of creating a copy.
- **Deleting items and fields.** `createDeltaPkg` ends with a `mcdev delete …` command for items it believes were removed. Check it before running it, because a renamed item shows up there too. Fields of a Data Extension are deleted one by one with `-m dataExtensionField:<DE key>.<field name>`.
- **Renaming a field.** Add `"Name_new"` next to the field's `"Name"` in the deploy folder. mcdev renames the field during the deployment ([details](https://github.com/Accenture/sfmc-devtools/wiki/08.-Metadata-specific-settings-&-options#renaming-fields-of-a-data-extensions)).
- **Changes that need an empty Data Extension,** such as a new primary key field or a different field type. Export the data first, empty the Data Extension, deploy, then import the data again, for example with the [SFMC Data Loader](/tools/sfmc-dataloader/#empty-and-refill) (desktop app, VS Code extension or command line). On PROD, keep the export somewhere safe.
- **Things that are created in the UI.** Examples are file locations, attribute groups in Contact Builder, MobilePush apps, new CloudPages. Create them in the target BU, then retrieve and commit them. Keep CloudPage code in a content block, as shown in [CloudPages that are easy to deploy](/engagement/cloudpage-code-in-content-block/).
- **Sender Authentication Packages** are not part of a release. Setting one up belongs to setting up the BU, before its first deployment.
- **After the deployment:** refresh triggered sends so they use the new email content, and check the log for journeys and automations that `--publish` and `--schedule` skipped. Fix what failed, deploy those items again, or publish and schedule them one by one.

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
mcdev deploy <BU> --publish --schedule
  (needs mcdev 10.3.2 or newer: journeys and automations are skipped if they or anything they use failed in this run)

## After the deployment

TODO: only for items the deployment skipped, after fixing what failed
mcdev publish <BU> -m journey:Welcome_Journey<SFX> -m journey:Order_Confirmation<SFX>
mcdev schedule <BU> -m automation:Daily_Import<SFX>

mcdev refresh <BU> -m triggeredSend

TODO: on PROD only: import the exported rows back into dataExtension:Subscribers_PRD
```

The mcdev wiki has more cases in [components that need pre- or post-deployment steps](https://github.com/Accenture/sfmc-devtools/wiki/06.d-~-Git-based-deployments-and-CICD#components-that-require-pre--or-post-deployment-steps). Adding a new field to a Data Extension needs no entry.

## Hotfixes

Sometimes a problem in SIT, UAT or PROD cannot wait for the next release. A hotfix starts on the branch of the environment that has the problem, is fixed and tested there, and then flows **down** to the lower environments instead of up.

Hotfixes are a manual process until further notice. There are no validation deployments, so the developer deploys by hand, watches each deployment closely, and opens the pull request afterwards.

{% include diagram.html set="deployments" name="hotfix" caption="A hotfix for a production issue. Nobody edits production directly: the fix is made and tested on UAT first, then deployed by hand." %}

1. **Branch** `hotfix/1234-short-name` from the environment branch that has the problem.
2. **Fix and test** directly in the BU, then retrieve only the fixed items (`-m type:key`) and commit them to the hotfix branch. For a PROD issue, make the fix on UAT. Retrieving the whole UAT BU would also bring in work that is not released yet.
3. **Build the other versions.** Use `mcdev build` with a market list that holds the other BUs, for example:

   ```bash
   mcdev build --buFrom MyCompany/UAT --marketFrom uat --marketTo hotfix-from-uat --bulk -m query:DailySync_UAT
   ```

   Here `hotfix-from-uat` is a market list such as `{ "MyCompany/PROD": "prod", "MyCompany/SIT": "sit", "MyCompany/DEV": "dev" }`.
4. **Deploy by hand,** for example `mcdev deploy MyCompany/PROD -m query:DailySync_PRD`, then the lower BUs, such as `mcdev deploy MyCompany/SIT -m query:DailySync_SIT`. Watch each one: if a release in flight already changed the item on a lower environment, the files saved into `retrieve/` show that as an unexpected change in Git. Commit the saved files to the hotfix branch.
5. **Pull request** from the hotfix branch into the branch of the environment that has the problem, for example `prod`.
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

One more setting makes it work: the SIT, UAT and PROD folders under `retrieve/` go into `.gitignore`, because every deployment saves what it deployed there.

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

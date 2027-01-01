---
layout: page
title: "eslint-plugin-mcdev: project rules as a pull request check"
description: "Run your own mcdev validation rules on every pull request in GitHub, GitLab or Bitbucket, with 20+ rule ideas for journeys, data extensions, content and business units."
parent: Tools
parent_url: /tools/
permalink: /tools/eslint-plugin-mcdev/
logo: /assets/images/logos/eslint-plugin-mcdev.svg
platforms:
  - engagement
---

{% include video.html id="5uF9yrwtYfg" poster="eslint-plugin-mcdev-intro" title="eslint-plugin-mcdev: your Marketing Cloud house rules, checked" length="0:46" more_id="Jt1eIjdaGNA" more_length="3:27" %}

Every Marketing Cloud Engagement project has house rules. Keys end with the business unit's suffix. Sendable data extensions have a retention policy. Nobody references a content block by its ID. Most teams keep these rules in a wiki page and enforce them in code review, which means they are enforced when somebody remembers.

[mcdev](/tools/mcdev/) can check such rules for you, and `eslint-plugin-mcdev` runs the same rules on every pull request. This page explains why that matters, how to set it up, and what you can test for.

## Why it exists

mcdev has had validation rules for years:

- Three are built in: `noGuidKeys`, `noRootFolder` and `noAmpscriptHtmlTag`.
- You add your own in a file named `.mcdev-validations.js` in the project root.
- You set how strict each rule is in `.mcdevrc.json`: `off`, `warn`, `error` or `fix`.

The catch: mcdev runs them only while it works, during `retrieve`, `build` and `deploy`.

- A reviewer who opens a pull request sees none of it.
- A rule set to `warn` scrolls past in a terminal and is gone.
- A broken rule is found when a deployment stops, which is the most expensive moment to find it.

`eslint-plugin-mcdev` moves the same rules to where review happens:

- **In the pull request.** ESLint runs in your pipeline and the merge is blocked until the rules pass.
- **In the editor.** The standard ESLint extension for VS Code underlines the problem in the metadata file.
- **No second rule set.** The plugin reads your existing `.mcdev-validations.js` and `.mcdevrc.json`. You write a rule once and it guards retrieve, deploy, the editor and the pull request.

## How it works

ESLint normally checks source code. Your rules check metadata: the JSON files mcdev saves under `retrieve/`. The plugin bridges the two:

1. It picks up every `*-meta.json` file under `retrieve/` and `deploy/`.
2. It works out the type, the business unit and the key from the file path.
3. It reads the code files that belong to the item (HTML, AMPscript, SSJS, SQL).
4. It calls your `validation()` function exactly like mcdev does.
5. Every rule that returns `false` becomes one ESLint finding on that file.

## Set it up

You need Node.js 22.12 or newer, ESLint 9 or newer and mcdev 9 or newer.

**1. Install**

```bash
npm install --save-dev --save-exact mcdev@10.3.2
npm install --save-dev eslint eslint-plugin-mcdev
```

Replace `10.3.2` with the `version` from your `.mcdevrc.json`. The plugin uses the mcdev inside your project, not the one you installed globally. If the two versions differ, the check fails and shows the command that fixes it. Run the first command again after every `mcdev upgrade`.

**2. Add it to your ESLint config**

Projects created with `mcdev init` already have an `eslint.config.js`. Add two lines:

```js
import mcdev from 'eslint-plugin-mcdev';

export default [
    // ... what is already there
    ...mcdev.configs.recommended,
];
```

**3. Decide how strict each rule is**

The plugin uses the settings you already have under `options.validation.deploy` in `.mcdevrc.json`. Nothing to do if those are right.

If the pull request check should differ from the deploy check, add a block named `eslint`. When it exists, only that block counts.

```json
{
    "options": {
        "validation": {
            "deploy": {
                "noGuidKeys": "error",
                "noRootFolder": "error",
                "keySuffix": "error",
                "overrides": [
                    {
                        "type": ["journey"],
                        "options": { "journeyEntryMode": "error" }
                    }
                ]
            }
        }
    }
}
```

- `error` and `fix` fail the check.
- `warn` shows a warning.
- `off`, or no entry at all, means the rule does not run.

**4. Run it**

```bash
npx eslint "retrieve/**/*-meta.json" --max-warnings 0
```

Leave out `--max-warnings 0` if warnings should not block a merge.

## Run it on every pull request

Your Git server runs `npx eslint .` for every pull request and blocks the merge if it finds an error. Set it up together with [`eslint-plugin-sfmc`](/tools/eslint-plugin-sfmc/), so that the same check also covers your AMPscript and SSJS code.

**Start here: [prepare the project](https://github.com/JoernBerkefeld/eslint-plugin-mcdev/blob/main/docs/ci/README.md).** Then follow the guide for the system that runs your checks:

- **[GitHub](https://github.com/JoernBerkefeld/eslint-plugin-mcdev/blob/main/docs/ci/github.md)** (GitHub Actions)
- **[GitLab](https://github.com/JoernBerkefeld/eslint-plugin-mcdev/blob/main/docs/ci/gitlab.md)** (GitLab CI/CD)
- **[Bitbucket](https://github.com/JoernBerkefeld/eslint-plugin-mcdev/blob/main/docs/ci/bitbucket.md)** (Bitbucket Pipelines)
- **[Jenkins and others](https://github.com/JoernBerkefeld/eslint-plugin-mcdev/blob/main/docs/ci/jenkins.md)** (Jenkins, Azure Pipelines and more, for code on any Git server)

Anyone who can push can add the files. To make the check block a merge, you need:

- **GitHub:** an admin of the repository, and a paid plan if the repository is private.
- **GitLab:** a Maintainer of the project.
- **Bitbucket:** an admin of the repository and the Premium plan. Without Premium it only warns.
- **Jenkins and others:** the same as for your Git server, plus help from the team that runs the system.

Each guide has the file to copy, every step in the settings, a way to test the check, and help if something does not work. Most also have a ready message for your administrator.

Three things to know before you start:

- **Only rules set to `error` or `fix` block a merge.** New mcdev projects have all rules on `warn`.
- **Old findings do not have to stop you.** `npx eslint . --suppress-all` parks the existing errors, so only new ones fail the check.
- **Check the whole project, not only the changed files, and do not use ESLint's `--cache`.** A result also depends on the item's code files, on `.mcdev-validations.js` and on `.mcdevrc.json`.

## In the editor

Install the standard ESLint extension for VS Code and let it check JSON files. In `.vscode/settings.json`:

```json
{
    "eslint.validate": ["javascript", "json"]
}
```

Open any `*-meta.json` under `retrieve/` and the attribute that made a rule fail is underlined, for example `"entryMode": "NotSet"`. If it cannot be found, the item's key is underlined instead. After you edit `.mcdev-validations.js`, run "ESLint: Restart ESLint Server" once.

## Why `eslint --fix` does not fix these findings {#why-eslint---fix-does-not-fix-these-findings}

The plugin finds problems, but it never changes your files. That is on purpose:

- **The item lives in Marketing Cloud.** The files under `retrieve/` are only a copy of it. If ESLint changed the copy, the check would turn green while the business unit still has the problem. The next `mcdev retrieve` would bring the old version back.
- **ESLint cannot update Marketing Cloud.** It only reads and writes files on your computer. The problem is solved when the change is deployed, and that is mcdev's job.
- **A changed file is not always enough.** If you edit a key in the file and deploy it, mcdev creates a second item instead of renaming the first one.
- **Most fixes need a decision.** Only you know what a good key or the right folder is.

### How to fix a finding

1. Correct the item in Marketing Cloud and run `mcdev retrieve`, or correct the file and run `mcdev deploy`.
2. To change a key, leave the file as it is and let mcdev rename the item, for example `mcdev deploy MyProject/DEV -m dataExtension:oldKey --changeKeyValue=newKey`. The key of an existing journey cannot be changed.
3. Retrieve the item again and commit the files. The check is green because the problem is really gone.

### What `--fix` does in mcdev

mcdev has its own `--fix` option. It can do more, because it works with Marketing Cloud:

- **Built-in rules** do not repair anything. mcdev skips the item, so it is not saved or not deployed.
- **Your own rules** can have a `fix()` function that changes the item. With `mcdev deploy --fix` the corrected item goes to Marketing Cloud. With `mcdev retrieve --fix` only the file on your computer is corrected, and you still have to deploy it.

## How a rule is written

`.mcdev-validations.js` exports one function. It is called once per item and returns your rules:

```js
const buSuffix = { DEV: '_DEV', QA: '_QA', PROD: '' };

export function validation(definition, item, targetDir, codeExtractItemArr, Util) {
    const bu = targetDir.split(/[\\/]/).pop();
    const suffix = buSuffix[bu];

    return {
        keySuffix: {
            failedMsg: 'Key has to end with ' + suffix,
            passed: function () {
                if (definition.type !== 'dataExtension' || !suffix) {
                    return true;
                }
                return String(item[definition.keyField]).endsWith(suffix);
            },
        },
    };
}
```

| You get | What it is |
| --- | --- |
| `definition` | the type: `definition.type`, `definition.keyField`, `definition.nameField` |
| `item` | the metadata JSON of one item |
| `targetDir` | the folder of the business unit; its last part is the BU name |
| `codeExtractItemArr` | the item's code files, each with `fileName`, `fileExt` and `content` |
| `Util` | mcdev's helper functions |

Each rule has a `failedMsg` and a `passed()` function that returns `true` or `false`. Then give the rule a level in `.mcdevrc.json`. A rule without a level does not run; the plugin names such rules once in its output so none is forgotten.

## What you can test for

Projects that take this seriously collect rules quickly: 20 and more project rules on top of the three built-in ones are normal after a year. Below are the rules we see most, as ideas to copy. All of them go inside the object that `validation()` returns.

### Naming and keys

**Readable keys, with exceptions.** The built-in `noGuidKeys` flags keys that still are a GUID. A project version can allow exceptions, for example journeys in a test folder:

```js
noGuidKeysExceptTests: {
    failedMsg: 'Give this item a readable key instead of a GUID.',
    passed: function () {
        if (definition.type === 'journey' && item.r__folder_Path?.includes('/Test')) {
            return true;
        }
        const guid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        return !guid.test(String(item[definition.keyField]));
    },
},
```

**No leftover default names.** A journey saved as "New Journey - …" hands that name to its entry data extension:

```js
properJourneyDeName: {
    failedMsg: 'Rename this data extension. It still carries the default journey name.',
    passed: function () {
        if (definition.type !== 'dataExtension') {
            return true;
        }
        return (
            !String(item.Name).startsWith('New Journey - ') &&
            !String(item.CustomerKey).startsWith('New Journey - ')
        );
    },
},
```

More ideas in this group:

- Keys end with the BU suffix (the example above).
- Brand prefixes that do not belong on a business unit are rejected, for example items of brand A on the BU of brand B.
- Placeholder words such as "copy", "test" or "old" are not allowed in names on production.

### Journeys

**Re-entry mode.** One wrong setting and contacts silently stop entering:

```js
journeyEntryMode: {
    failedMsg: `Entry mode has to be 'MultipleEntries' but is '${item.entryMode}'.`,
    passed: function () {
        return definition.type !== 'journey' || item.entryMode === 'MultipleEntries';
    },
},
```

**Email activity settings.** Check a flag on every email activity of a journey:

```js
noMultipartEmails: {
    failedMsg: 'Switch off "multipart" on all email activities.',
    passed: function () {
        if (definition.type !== 'journey' || !Array.isArray(item.activities)) {
            return true;
        }
        return !item.activities.some(
            (activity) =>
                activity.type === 'EMAILV2' &&
                activity.configurationArguments?.triggeredSend?.isMultipart === true
        );
    },
},
```

**Send classification of transactional journeys.**

```js
transactionalSendClassification: {
    failedMsg: 'Transactional journeys have to use the send classification "Transactional".',
    passed: function () {
        if (definition.type !== 'journey' || item.definitionType !== 'Transactional') {
            return true;
        }
        const used = item.activities?.[0]?.configurationArguments?.triggeredSend
            ?.r__sendClassification_key;
        return !used || used === 'Transactional';
    },
},
```

More ideas in this group:

- The default email address of the journey comes from an approved list of fields.
- CC and BCC of every email activity point at the agreed content block.
- Wait activities use the real duration on production and a short one on test business units, so nobody deploys a one-hour test wait to production.

### Data extensions

**Retention on sendable data extensions.** A rule can also look at the business unit:

```js
sendableDeRetention: {
    failedMsg: 'Sendable data extensions need a retention of 3 months on individual records.',
    passed: function () {
        if (bu !== 'PROD' || definition.type !== 'dataExtension' || !item.IsSendable) {
            return true;
        }
        return (
            item.DataRetentionPeriodLength === 3 &&
            item.c__dataRetentionPeriodUnitOfMeasure === 'Months' &&
            item.ResetRetentionPeriodOnImport === false
        );
    },
},
```

**No primary keys where they break things.** `failedMsg` can be a getter, so the message names the exact fields:

```js
payloadDeNoPrimaryKey: {
    offenders: [],
    get failedMsg() {
        return 'Remove the primary key from: ' + this.offenders.join(', ');
    },
    passed: function () {
        if (definition.type !== 'dataExtension' || !String(item.Name).endsWith('_Payload')) {
            return true;
        }
        this.offenders = (item.Fields ?? [])
            .filter((field) => field.IsPrimaryKey === true)
            .map((field) => field.Name);
        return this.offenders.length === 0;
    },
},
```

More ideas in this group:

- Content data extensions carry a fixed set of fields with the right types.
- Shared data extensions follow a stricter naming scheme than local ones.

### Content and code

Rules can read the code of an item, not only its JSON.

**Content blocks by key only.** IDs and names differ between business units, keys do not:

```js
onlyContentBlockByKey: {
    failedMsg: 'Use ContentBlockByKey. ContentBlockById and ContentBlockByName break on other business units.',
    passed: function () {
        if (definition.type !== 'asset' || !Array.isArray(codeExtractItemArr)) {
            return true;
        }
        return !codeExtractItemArr.some((code) =>
            /contentblockby(id|name)/i.test(code.content)
        );
    },
},
```

**No hard-coded MIDs.**

```js
noHardCodedMid: {
    failedMsg: 'Do not compare against a fixed MID. Use a market variable instead.',
    passed: function () {
        if (!Array.isArray(codeExtractItemArr)) {
            return true;
        }
        const knownMids = ['1000001', '1000002'];
        return !codeExtractItemArr.some((code) =>
            knownMids.some((mid) => code.content.includes(mid))
        );
    },
},
```

**No shared assets.**

```js
noSharedAssets: {
    failedMsg: 'Shared assets are not used in this project. Clone the asset per business unit.',
    passed: function () {
        if (definition.type !== 'asset') {
            return true;
        }
        return !(
            item.sharingProperties ||
            item.r__folder_Path?.startsWith('Shared Content/')
        );
    },
},
```

More ideas in this group:

- Emails are built from one of the approved templates.
- The built-in `noAmpscriptHtmlTag` asks for `%%[ ]%%` instead of a script tag around AMPscript.
- Queries do not use `SELECT *`. The SQL arrives in `codeExtractItemArr` like any other code.

### Business units

- Automations of one region are not deployed to the business unit of another.
- Items in the root folder are rejected, with the built-in `noRootFolder`.
- A rule is switched on for some types only, with `overrides` in `.mcdevrc.json`.

## Tips from projects that use it

- **Start with `warn`.** Switch a new rule to `error` once the existing findings are cleaned up. The pull request check then keeps it clean.
- **Guard every rule.** Begin `passed()` with the cases the rule does not apply to, and return `true`. Use `?.` when you read nested fields. A rule that crashes on an unusual item fails the check for that item.
- **Keep per-BU values in one map** at the top of the file, and decide what happens for a business unit that is missing from it.
- **Write messages that say what to do**, not only what is wrong. Include the current value.
- **Keep rules synchronous.** mcdev accepts async rules, the ESLint plugin does not and reports them as an error.

## Good to know

- A rule set to `fix` shows up as an error, because the plugin [does not change files](#why-eslint---fix-does-not-fix-these-findings).
- A rules file that cannot be loaded fails the check on every file, with the reason. A broken rule set never looks like a clean project.
- Your rules always get the code files of an item, also in `deploy/` if you lint that folder. Older mcdev versions only did that during `retrieve`.
- The check works on the files in your repository. It needs no credentials and never contacts Marketing Cloud.

## Links

- [npm](https://www.npmjs.com/package/eslint-plugin-mcdev)
- [GitHub](https://github.com/JoernBerkefeld/eslint-plugin-mcdev)
- [SFMC DevTools (mcdev)](/tools/mcdev/)
- [SFMC DevTools Pipeline Builder](/tools/mcdev-pipeline-builder/)

[← All tools](/tools/)

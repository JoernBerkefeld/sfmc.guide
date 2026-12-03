---
layout: page
title: "CloudPages That Are Easy to Deploy: Keep the Code in a Content Block"
description: "Keep the code of a CloudPage in a Content Builder code snippet block and load it with ContentBlockByKey, so it can be versioned in Git and deployed without publishing the page again."
parent: Engagement
parent_url: /engagement/
permalink: /engagement/cloudpage-code-in-content-block/
platforms:
  - engagement
---

The code of a CloudPage normally lives inside the page. You can change that code in the CloudPages editor or with a deployment tool. Either way the change is only a draft: the live page keeps its old code until somebody opens CloudPages and presses **Publish**. A deployment that ends with "now log in and click Publish on every page" is not a deployment.

There is a simple way around this: put the code into a Content Builder block and let the CloudPage load that block. The page itself then holds one line and never changes again. A change to the block is live at once.

{% include callout.html type="note" title="What was tested" content="Statements marked as tested come from live tests on two business units between 1 and 3 December 2026, with three CloudPages built this way and one page with its code inside. Everything else is marked." %}

## The short answer

- **The CloudPage holds one line:** `%%=ContentBlockByKey("MyPage_Code")=%%`.
- **The code lives in a code snippet block** in Content Builder with that external key.
- **A change to the block is live at once.** The CloudPage does not have to be published again (tested).
- **The block is a normal file for your deployment tool.** It can sit in Git, be reviewed, and be deployed to DEV, QA and production with the same command.
- **The CloudPage is created by hand, once.** After that you only touch it to change its name or URL.

## How a CloudPage is stored

A landing page in CloudPages is not one thing. Behind it are two assets, and both show up when you retrieve the business unit with [mcdev](/tools/mcdev/) (asset subtype `webstudio`):

| Asset type | What it holds | In an mcdev project |
|---|---|---|
| `landingpage` | The name, the URL, the publish date and a link to the second asset. No code. | One `.json` file |
| `webpage` | The code of the page. | A folder with a `.json` file and the code as `views.html.content…html` |

Code resources (JavaScript, CSS, JSON, XML, RSS and text) are assets of their own types in the same subtype.

```bash
mcdev r <credential>/<businessUnit> -m asset-webstudio
```

What a deployment tool can do with these:

- **It cannot create a CloudPage.** The page has to be created in CloudPages by hand. That is what the mcdev documentation says; we did not try to create one.
- **It can update the code** (tested with mcdev 10.3.1). Deploying the `webpage` asset with changed code works. The `landingpage` asset with the URL is not what you update.
- **The update is a draft** (tested). After the deploy, the CloudPages editor showed the new code. The live page still answered with the old code, also a minute later. Only after **Schedule/Publish → Publish** in CloudPages did the live page show the change.

So the published page is a copy that is made when you press Publish. Changing the asset does not touch that copy. A block that the page loads with `ContentBlockByKey` is read at every request, which is why the setup on this page needs no publishing.

## Why not keep the code in the page

| | Code in the CloudPage | Code in a content block |
|---|---|---|
| Change the code | Editor or deployment, then **publish by hand** | Save or deploy the block. Live at once. |
| Git history and review | The `webpage` asset can be retrieved and versioned | The block is a file in your repository |
| Deploy with [mcdev](/tools/mcdev/) | Updates the code of an existing page as a draft | Creates and updates the block |
| Same code on several business units | One deployment and one manual publish per page | One deployment per business unit |
| Share code between pages | No | Yes, a page can load several blocks |

## Set it up

1. **Create the block.** In Content Builder, create a **Code Snippet** block. Give it a name and an external key you will recognise, for example `MyPage_Code`. Paste your page code: HTML, AMPscript, SSJS, whatever the page needs.

2. **Create the CloudPage.** In CloudPages, add a landing page with the blank layout. Switch to **Code View**, delete everything in the editor and enter this one line:

   ```
   %%=ContentBlockByKey("MyPage_Code")=%%
   ```

3. **Publish the page.** The preview in the publish dialog already runs the block, so you see your page there (tested).

4. **From now on, change the block.** Edit it in Content Builder or deploy it from your repository. Reload the CloudPage in the browser to see the change.

### A readable URL

If your business unit has its own domain for CloudPages, pick it in the **URL** field when you create the page. The **Site Key** field next to it then becomes the path, for example `MyPage_DEV` for `https://cloud.example.com/MyPage_DEV`. With the standard endpoint the path is a random string.

The URL of a published page can only be changed after you unpublish it (tested: the editor says so).

## Deploy the block with mcdev

A code snippet block is an asset of subtype `other`. In an mcdev project it consists of two files:

```
deploy/<credential>/<businessUnit>/asset/other/MyPage_Code.asset-other-meta.html
deploy/<credential>/<businessUnit>/asset/other/MyPage_Code.asset-other-meta.json
```

The `.html` file is your code. The `.json` file describes the block:

```json
{
    "customerKey": "MyPage_Code",
    "assetType": { "name": "codesnippetblock", "displayName": "Code Snippet Block" },
    "name": "MyPage_Code",
    "r__folder_Path": "Content Builder/MyPage"
}
```

Deploy it with:

```bash
mcdev d <credential>/<businessUnit> -m asset:MyPage_Code
```

mcdev creates the block and its folder on the first run and updates the block on every later run (tested). The CloudPage picks up the new code with the next request.

## Things to know

### A browser `<script>` tag is removed from the block

Content Builder removes a client-side `<script>` element from a block that is saved through the API, without an error (tested; see [Where AMPscript, SSJS and JavaScript can be saved](/engagement/code-persistence/)). Server-side code is not affected: `<script runat="server">` stays.

If your page needs JavaScript in the browser, let AMPscript write the tags when the page is rendered:

```html
%%=Concat("<", "script>")=%%
    console.log('this runs in the browser');
%%=Concat("<", "/script>")=%%
```

The block then contains no `<script>` element that could be removed, and the browser still receives one (tested).

Loading the JavaScript from a file does not get around this. A `<script src="…">` is removed from a block exactly like an inline script, and so are `type="module"` and `type="application/ld+json"` scripts (tested). If you keep your JavaScript in a file, for example a CloudPages code resource, write the tag that loads it with AMPscript too:

```html
%%=Concat("<", "script src=", Char(34), "https://example.com/app.js", Char(34), ">")=%%%%=Concat("<", "/script>")=%%
```

That expression is stored unchanged (tested). We did not test a page that loads its script this way.

### AMPscript and SSJS run as if they were in the page

All of this worked from inside a block (tested):

- AMPscript and `<script runat="server">` blocks.
- Reading form fields, query parameters and cookies, and setting cookies.
- `Platform.Response.Redirect`.
- Calls to the REST API and WSProxy.

### One page can load several blocks

A block can load other blocks with `ContentBlockByKey`. That lets several pages share code (tested):

- A function declared in an SSJS block is available in every SSJS block that comes later on the same page.
- A value set with `Platform.Variable.SetValue` in SSJS can be read by AMPscript further down.

So a shared library block, loaded first, works.

### There is no publish step any more

That is the point of this setup, and also its risk:

- Everyone who can edit the block in Content Builder changes the live page at once. The publish step in CloudPages no longer protects it.
- Everyone who can open the block can read its code. A client secret or password in the code is visible to all Content Builder users of that business unit.

### Values that differ per business unit

A MID, a subdomain or a client secret should not be written into the file you commit. A pattern that works:

1. Write placeholders such as `__MY_MID__` into the source file.
2. Let a small build script copy the file into the `deploy/` folder and replace the placeholders. It reads secrets from a file that Git ignores.
3. Deploy the result. mcdev's `deploy/` folder is usually ignored by Git as well, so the filled-in file never reaches the repository.

### Protecting the page

A published CloudPage is public. If it shows data, protect it in its code:

- **Marketing Cloud login (Web App).** For people who have a Marketing Cloud user. You choose per business unit which users may open the page, and you can take access away from one person. See [Who can open the tool](/engagement/journey-contacts/#who-can-open-the-tool).
- **A shared password.** For people without a Marketing Cloud user. Everyone who knows the password gets in, and you cannot take it away from one person. See the check page on [MobilePush setup](/engagement/mobilepush/).

### Keep the source readable: lint and format it

Code that only exists in Content Builder is never checked by a tool. Once the block is a file, you can check it like any other code. This is how the tools on this site are kept:

1. **Write the source with normal `<script>` tags.** Editors, [Prettier](https://prettier.io/) and [ESLint](https://eslint.org/) understand that. The `Concat` form above is hard to read and confuses formatters: Prettier treats the JavaScript between two AMPscript expressions as plain text and reflows it.
2. **Format it with [prettier-plugin-sfmc](/tools/prettier-plugin-sfmc/)** and **lint it with [eslint-plugin-sfmc](/tools/eslint-plugin-sfmc/).** The ESLint plugin knows what the server-side JavaScript of Marketing Cloud can and cannot do, and its README shows how to combine it with eslint-plugin-unicorn.
3. **Let a small build step write the stored form.** It replaces every browser `<script>` and `</script>` with the `Concat` expression and leaves `<script runat="server">` alone. The same step fills in the values per business unit.
4. **Deploy the result.**

The code shown on the pages listed below is the output of step 3: what you can paste into a block as it is.

### Not tested

- What a visitor sees when the block is missing or its key is misspelled.
- Blocks shared from another business unit.
- Microsites and interactive email pages. Only landing pages were tested.

## Where this is used

- [Who entered a journey, and which journeys a contact is in](/engagement/journey-contacts/) and [Finding failed journey sends](/engagement/journey-failed-sends/): two CloudPage tools with a shared library block and a Marketing Cloud login.
- [MobilePush](/engagement/mobilepush/): a check page for app developers.

## Credit

Keeping CloudPage code in a code snippet and loading it by key is the setup the [mcdev documentation on Git-based deployments](https://github.com/Accenture/sfmc-devtools/wiki/06.d-~-Git-based-deployments-and-CICD) recommends for CloudPages. This page adds what we found when we used it.

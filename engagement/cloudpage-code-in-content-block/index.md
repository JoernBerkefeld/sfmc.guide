---
layout: page
title: "CloudPages That Are Easy to Deploy: Keep the Code in a Content Block"
description: "Keep the code of a CloudPage in a Content Builder code snippet block and load it with ContentBlockByKey, so it can be versioned in Git and deployed without publishing the page again."
parent: Engagement
parent_url: /engagement/
permalink: /engagement/cloudpage-code-in-content-block/
post_image: /assets/images/cloudpage-code-in-content-block.jpg
post_image_alt: "Cartoon fox with a jetpack carries a code block straight to a live web page, past pages queueing at a Publish counter."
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

- **It cannot create a CloudPage.** The page has to be created in CloudPages by hand. There is no public API for it. CloudPages creates and saves its items through an internal endpoint of its own app, which mcdev does not use. An asset created through the public asset API is not a CloudPage: it gets no address, and CloudPages cannot open it (tested with code resources).
- **It can update the code** (tested with mcdev 10.3.1). Deploying the `webpage` asset with changed code works. The `landingpage` asset with the URL is not what you update.
- **The update is a draft** (tested). After the deploy, the CloudPages editor showed the new code. The live page still answered with the old code, also a minute later. Only after **Schedule/Publish → Publish** in CloudPages did the live page show the change.

So the published page is a copy that is made when you press Publish. Changing the asset does not touch that copy. A block that the page loads with `ContentBlockByKey` is read at every request, which is why the setup on this page needs no publishing.

Ivan Razine described this split in June 2024 on the blog ampscript.xyz, in the post [How to use Marketing Cloud API to interact with CloudPages](https://ampscript.xyz/how-tos/how-to-use-marketing-cloud-api-to-interact-with-cloudpages/): the API reaches the content of a CloudPage, which is an asset, but not the page itself. A changed page has to be republished in CloudPages, and there is no API call to publish, unpublish, delete or schedule one. Our tests in December 2026 found the same.

## What the move changes

Moving the code from the page into a block changes how you work with it:

- **A change goes live without publishing.** Code in the page stays a draft after every change, whether you typed it in the editor or deployed it, until somebody opens CloudPages and presses Publish on that page. A block is read at every request, so saving or deploying it is enough.
- **A release is one deployment per business unit.** With code in the pages, a release to DEV, QA and production ends with a round of clicks: one Publish per page and business unit. With blocks, the deployment is the release.
- **Pages can share code.** Code in a page belongs to that page. A block can be loaded by several pages, so a login check or a stylesheet exists once.
- **A deployment tool can create it.** [mcdev](/tools/mcdev/) creates and updates a block. It cannot create a CloudPage, so the page itself is still made by hand, once.

One thing does not change: version control. The code of a page can be retrieved and kept in Git too (the `webpage` asset above). So Git history alone is no reason to move; the publish step is.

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

**Short pieces stay inline, longer code goes into a file.** The inline form is fine for a few lines that belong right at that spot, such as a call or a small handler. For anything longer, prefer a CloudPages code resource of the type JavaScript and load it from the block:

```html
%%=Concat("<", "script src=", Char(34), "https://example.com/app.js", Char(34), ">")=%%%%=Concat("<", "/script>")=%%
```

Why a file for longer code:

- It is plain JavaScript. Editors, linters and formatters handle it without the caveats of the `Concat` form (see [the formatting warning](#keep-the-source-readable-lint-and-format-it) below).
- The block stays short and readable.

Two things to know:

- **The tag that loads the file needs `Concat` too.** A `<script src="…">` is removed from a block exactly like an inline script, and so are `type="module"` and `type="application/ld+json"` scripts (tested). The expression above is stored unchanged (tested).
- **You still need inline tags to call it.** A line that calls a function of the loaded file is a script of its own, so it needs the inline form from above.

What we tested with a JavaScript code resource, a block that loads it and a landing page that loads the block:

- **It works.** The published page contained the `<script src="…">` tag, the browser loaded the file (served as `application/javascript`) and ran it, and an inline script after it could use what the file had set.
- **A code resource has to be published.** Before its first Publish the address answered "Not found".
- **A change to it is a draft until you publish it again.** We updated the code over the API: the stored code and the CloudPages editor showed the new version at once, but the address kept serving the old one, also a minute later. After **Publish** in CloudPages the address served the new version.
- **It has to be created in CloudPages.** A code resource created over the API has no address and cannot be opened in CloudPages (see [Where AMPscript, SSJS and JavaScript can be saved](/engagement/code-persistence/)).

So the file brings the publish step back for the code that lives in it. That is the price for plain JavaScript. It fits code that changes rarely; code you change with every release is quicker to ship inline in the block.

Not tested: a save in the CloudPages editor without Publish, and how long browsers keep the file (it is served with `Cache-Control: private`).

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

A subdomain or a client secret should not be written into the file you commit. A pattern that works:

1. Write placeholders such as `__MY_SUBDOMAIN__` into the source file.
2. Let a small build script copy the file into the `deploy/` folder and replace the placeholders. It reads secrets from a file that Git ignores.
3. Deploy the result. mcdev's `deploy/` folder is usually ignored by Git as well, so the filled-in file never reaches the repository.

The MID needs no placeholder. The personalization string `%%memberid%%` gives the MID of the business unit the page runs in.

### Protecting the page

A published CloudPage is public. If it shows data, protect it in its code:

- **Marketing Cloud login (Web App).** For people who have a Marketing Cloud user. You choose per business unit which users may open the page, and you can take access away from one person. See [Who can open the tool](/engagement/journey-contacts/#who-can-open-the-tool).
- **A shared password.** For people without a Marketing Cloud user. Everyone who knows the password gets in, and you cannot take it away from one person. See the check page on [MobilePush setup](/engagement/mobilepush/).

### Keep the source readable: lint and format it

Code in a content block can be checked in two places: in Marketing Cloud's own editor while you type, and as a file before you deploy it.

**In the editor: [SFMC UX Tools](/tools/chrome-sfmc-ux-tools/).** This Chrome extension works inside the code editors of Content Builder and CloudPages:

- It shows AMPscript and SSJS in colour, suggests functions and explains them when you rest the mouse on one.
- It underlines mistakes before you save, such as a misspelt function or a missing bracket, and offers a fix where it knows one.
- It tidies the code with one click.
- It marks a browser `<script>` in a content block, because Marketing Cloud removes that script when the block is saved. That is the trap the `Concat` form above works around.

It needs no setup beyond installing it, so it also helps colleagues who never leave the browser.

{% include callout.html type="warning" title="Formatting a block that holds the Concat form" content="Older formatters do not know that the lines between the two `Concat` expressions are JavaScript. They treat them as running text and join them into long lines: with prettier-plugin-sfmc 2.3.3 a script of ten lines came back as two, and a `//` comment in it would then swallow everything after it on its line. **prettier-plugin-sfmc 2.4.0 fixes this:** it formats that code as JavaScript and leaves the two expressions as AMPscript. We ran it on the same example and on two real blocks of about a thousand lines; all came back correct, and a second run changed nothing. The tidy button and **Shift+Alt+F** of SFMC UX Tools 2.0.0 still use the older version, and so does the SFMC Language Service for VS Code until it is updated. So do not format such a block in Content Builder yet, and check which plugin version your editor uses." %}

What version 2.4.0 recognises: `Concat` with text arguments in any spelling, any split of the tag across the arguments, and attributes such as `type="module"`. It does not recognise a tag that comes from a variable, from several separate expressions or from another function; such a block is formatted as before. The full list is in the [README of prettier-plugin-sfmc](https://github.com/JoernBerkefeld/prettier-plugin-sfmc#script-tags-written-by-ampscript).

**As a file: lint and format.** Once the block is a file in your repository, you can check it like any other code. This is how the tools on this site are kept:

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

## Related

- [How to use Marketing Cloud API to interact with CloudPages](https://ampscript.xyz/how-tos/how-to-use-marketing-cloud-api-to-interact-with-cloudpages/) by Ivan Razine on ampscript.xyz: what the API can and cannot do with a CloudPage.
- [mcdev documentation on Git-based deployments](https://github.com/Accenture/sfmc-devtools/wiki/06.d-~-Git-based-deployments-and-CICD): the same setup for CloudPages, the code in a code snippet that is loaded by key, as part of a full deployment pipeline.

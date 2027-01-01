---
layout: page
title: "Writing Marketing Cloud Code with an AI Assistant: MCP Server for SFMC"
description: "How the MCP Server for SFMC keeps an AI assistant from guessing when it writes AMPscript, SSJS or Handlebars for Marketing Cloud Engagement and Next, shown on two real CloudPage tools."
parent: Tools
parent_url: /tools/
permalink: /tools/mcp-server-sfmc/
logo: /assets/images/logos/mcp-server-sfmc.svg
platforms:
  - engagement
  - next
---

{% include video.html id="V54HeK2t0sQ" poster="mcp-server-sfmc-intro" title="MCP Server for SFMC: your AI writes better Marketing Cloud code" length="0:39" more_id="DhmZXe0q12w" more_length="3:14" %}

An AI assistant writes JavaScript well. It writes Marketing Cloud code badly, because it fills gaps with what works in a browser. `mcp-server-sfmc` gives the assistant a place to look things up instead:

- the catalogues of AMPscript functions, SSJS functions and Handlebars helpers, with the differences we measured on real accounts
- a checker for AMPscript, SSJS and Handlebars
- converters between the three languages
- a search over bundled help for Marketing Cloud Engagement and Marketing Cloud Next

The catalogues are the same ones behind the [SFMC Language Service](/tools/vscode-sfmc-language/) for VS Code and [eslint-plugin-sfmc](/tools/eslint-plugin-sfmc/). The server runs on your computer. It reads no account, sends nothing to Marketing Cloud and runs no code.

This page shows how to set it up, what to ask for, and what it did while an assistant built two real CloudPage tools.

## Why an assistant needs it

- **Engagement, SSJS.** Server-side JavaScript runs on an old JavaScript engine. `let`, arrow functions and template literals do not work. `JSON.parse` does not exist. Many array methods are missing. Some functions that do exist return something else than the standard says.
- **Engagement, AMPscript.** An assistant invents function names and argument orders that look right.
- **Next.** There is no SSJS at all. Only a part of the AMPscript functions works, and a few of those behave differently. Handlebars is new, and its engine is locked down: no partials, no helpers of your own.

None of this is in the assistant's head reliably. All of it is in the catalogues.

## Set it up

You need Node.js. The server is started by the assistant's app, not by you.

**VS Code with GitHub Copilot.** Install the [SFMC Language Service](/tools/vscode-sfmc-language/). It registers the server by itself; there is nothing to configure.

**Claude Code.** Run this once, and the server is available in every project:

```sh
claude mcp add --transport stdio --scope user sfmc -- npx -y mcp-server-sfmc@latest
```

**Cursor, Claude Desktop, Windsurf and others.** Add the server to the app's MCP configuration file:

```json
{
  "mcpServers": {
    "sfmc": {
      "command": "npx",
      "args": ["-y", "mcp-server-sfmc@latest"]
    }
  }
}
```

Where that file lives for each app is in the [README](https://github.com/JoernBerkefeld/mcp-server-sfmc#connecting-ai-clients).

### Engagement or Next?

The server finds out by itself which platform a project is for:

- a `.mcdevrc.json` in the project folder (a [mcdev](/tools/mcdev/) project) means Engagement
- an `sfdx-project.json` (a Salesforce CLI project) means Next

In a folder with neither, tell the assistant which one you mean. One sentence is enough: "This is for Marketing Cloud Next."

## What to ask for

You do not call the tools yourself. You ask in plain words, and the assistant picks the tool. The table shows what is behind each request.

| You ask | The assistant uses | Engagement | Next |
|---|---|---|---|
| "Write SSJS that …" | `lookup_ssjs_function` for every function, then `validate_ssjs` | Yes | No SSJS on Next. The assistant is told to write AMPscript instead. |
| "Write AMPscript that …" | `lookup_ampscript_function`, then `validate_ampscript` | Yes | Yes, limited to the functions Next supports |
| "Write Handlebars that …" | `lookup_handlebars_helper`, then `validate_handlebars` | Not available | Yes |
| "Check this file" | `validate_sfmc_html` for HTML with AMPscript and SSJS in it | Yes | Yes |
| "Review my changes" | `review_change`, which checks only the lines a diff adds | Yes | Yes |
| "Will this email work on Next?" | `check_mcn_compatibility` | For code you want to move | |
| "Rewrite this for Next" | `rewrite_for_mcn` | For code you want to move | |
| "Turn this AMPscript into Handlebars" | `convertAmpscriptToHandlebars` and its siblings | | Yes |
| "How do I set up … ?" | `search_help` over the bundled help | Yes | Yes |

The full list of tools and prompts is in the [README](https://github.com/JoernBerkefeld/mcp-server-sfmc#tools).

## A real example: two CloudPage tools

The two tools on this site, [Who entered a journey](/engagement/journey-contacts/) and [Failed journey sends](/engagement/journey-failed-sends/), share a library of about 1,600 lines of SSJS: a Marketing Cloud login, sessions in a data extension, REST and SOAP calls, a cache. An AI assistant (Claude Code) wrote that code with this server connected.

Before it used a function, it looked the function up. These are the lookups from that work, and what each one led to in the code you can download:

| Looked up | What the server answered | In the finished code |
|---|---|---|
| `Platform.Function.LookupRows` | Returns `null`, not an empty list, when no row matches. At most 2,000 rows. | Every result is checked with `rows && rows.length > 0` before it is used. |
| `charAt` | Works, but an index behind the end of the text returns the **last** character instead of an empty text. | The CSV reader checks the length first: `named.length > 1 && named.charAt(0) == '"'`. |
| `encodeURIComponent` | Works, but a space becomes `+` instead of `%20`, and the hex digits are lower-case. | Used for the login redirect and for keys in REST addresses, knowing what it produces. |
| `Platform.Request.GetFormField` | Reads a field of a submitted form. On a CloudPage it does not fall back to the address parameters and returns `null`. | The browser part sends every request as a form post, and each value goes through a helper that turns `null` into an empty text. |
| `Platform.Request.GetPostData` | Returns the request body on the first call only. A second call returns nothing. | Not used. The code reads form fields instead. |
| `Platform.Function.ParseJSON` | The replacement for `JSON.parse`, which does not exist. Returns `null` for invalid input instead of failing. | Used for every REST answer and for the cache. |
| `Platform.Response.SetCookie` | Name, value, expiry and a "secure" switch. | The session cookie is set with an expiry and with "secure" on. |
| `Platform.Function.DeleteData`, `Platform.Request.RequestURL` | Parameters and return values. | Used as described. |
| `getNextBatch` (WSProxy) | Reads the next page of a SOAP result. | Not in the finished code. A live test showed a fault, see [below](#what-the-server-did-not-do). |
| `Platform.Function.SHA256` | **Not found.** "Treat it as unverified: do not assume it works." | The assistant did not try it. It used the AMPscript function `SHA256` from inside SSJS instead. |
| `Script.Util.HttpRequest` | **Not found**, with the same warning. This was a gap in the lookup, fixed in version 2.12.2. | See below. |

Three things in this list are worth a closer look.

### An answer that changes the code

The `charAt` answer is a line no general JavaScript knowledge contains. Code that reads a text character by character and trusts the standard runs without an error in Marketing Cloud and produces wrong data. The assistant read the answer and added the length check.

The same goes for `LookupRows`. This is the code that loads a session:

```javascript
var rows = Platform.Function.LookupRows(jtConfig.sessionDe, 'sid', sid);
if (!(rows && rows.length > 0)) {
    return undefined;
}
```

Written from memory it would read `if (rows.length === 0)`, and fail for every visitor without a session.

### An answer that says "I do not know"

SSJS has no function for a SHA-256 hash. An assistant without the server writes `Platform.Function.SHA256(…)`, because AMPscript has `SHA256` and most AMPscript functions exist under `Platform.Function`. The page then breaks when it runs.

With the server, the lookup came back as "not found, treat it as unverified". The assistant took the AMPscript function instead, which the AMPscript lookup confirms, and called it from SSJS:

```javascript
Platform.Variable.SetValue('@jtSignInput', session.secret + '|' + deKey);
return jtString(Platform.Function.TreatAsContent('%' + '%=SHA256(@jtSignInput)=%' + '%'));
```

### "Not found" is not "does not exist"

`Script.Util.HttpRequest` exists, and the tools depend on it for every REST call. When they were built, the lookup still said "not found": a gap in the lookup tool up to version 2.12.1, not in Marketing Cloud.

The warning did what it should. The assistant did not take the function for granted. It read the [reference on ssjs.guide](https://ssjs.guide), wrote the call, and ran it on a real CloudPage before building on it.

So a "not found" means: check before you rely on it. It does not mean: this cannot work.

Since version 2.12.2 the lookup knows `Script.Util.HttpRequest`, `Script.Util.HttpGet` and their methods. The gap was found while this page was written.

### What the server did not do

- **It did not test anything.** Every statement on the two tool pages comes from runs on real business units. The server knows the language. It does not know your account.
- **It was not the only check.** After writing, the code went through [eslint-plugin-sfmc and prettier-plugin-sfmc](/tools/language-service-eslint-prettier/). They use the same catalogues and check every line of a file, every time. The server is asked while the code is written. The linter checks what was written.
- **It did not find platform faults.** One example: reading further pages of a data extension with `getNextBatch` failed for data extensions with long keys. The lookup described the function correctly. The fault came out in a live test, and the tools now read the pages another way.

## Checking code

Ask the assistant to check a piece of code, or let it check its own draft. This SSJS looks fine to a JavaScript developer:

```javascript
<script runat="server">
Platform.Load("core", "1.1.5");
const rows = Platform.Function.LookupRows("Orders", "SubscriberKey", key);
let names = rows.map(row => row.FirstName);
var first = names.find(function (n) { return n.includes("a"); });
Write(`Hello ${first}`);
</script>
```

This is what `validate_ssjs` returns for it:

```text
[ERROR] line 3, col 1: 'let'/'const' declarations are not supported in SFMC SSJS. Use 'var' instead.
[ERROR] line 4, col 1: 'let'/'const' declarations are not supported in SFMC SSJS. Use 'var' instead.
[ERROR] line 6, col 7: Template literals are not supported in SFMC SSJS. Use string concatenation.
[ERROR] line 4, col 18: Array.prototype.map is not available in SFMC SSJS, but a polyfill exists. Insert the polyfill to use it safely.
[ERROR] line 5, col 19: Array.prototype.find is not available in SFMC SSJS, but a polyfill exists. Insert the polyfill to use it safely.
[ERROR] line 5, col 48: Array.prototype.includes is not available in SFMC SSJS, but a polyfill exists. Insert the polyfill to use it safely.
```

"A polyfill exists" means the server hands the assistant a small replacement function that works on the old engine. The assistant puts it at the top of the script once and then uses `map` or `find` as usual. For things with no replacement, such as `JSON.parse`, the lookup names what to use instead.

## Marketing Cloud Next

### AMPscript for Next

This AMPscript is valid on Engagement:

```ampscript
%%[
VAR @rows, @name, @date
SET @rows = LookupRows("Orders", "SubscriberKey", _subscriberkey)
SET @name = ProperCase(AttributeValue("FirstName"))
SET @date = FormatDate(Now(), "dd.MM.yyyy")
SET @url = CloudPagesURL(123, "id", _subscriberkey)
]%%
Hello %%=v(@name)=%%, your link: %%=RedirectTo(@url)=%%
```

Checked for Next, `validate_ampscript` returns:

```text
[ERROR] line 4, col 24: 'AttributeValue' is not supported in Marketing Cloud Next.
[ERROR] line 6, col 12: 'CloudPagesURL' is not supported in Marketing Cloud Next.
[ERROR] line 8, col 37: 'RedirectTo' is not supported in Marketing Cloud Next.
```

A lookup of a single function says whether Next supports it, since which API version, and what is different there. For `SHA256` the answer includes: Next refuses the character set "ASCII" when the email is saved.

For a whole folder of emails, ask "Will these work on Next?". `check_mcn_compatibility` sorts every function call into works, works differently or not supported, and rates each file from ready to not movable. `rewrite_for_mcn` then makes the changes that follow fixed rules and marks the rest for you or the assistant.

### From AMPscript to Handlebars

Ask the assistant to turn AMPscript into Handlebars. For this input:

```ampscript
Hello %%=ProperCase(FirstName)=%%, your order total is %%=FormatCurrency(@total, "en-US")=%%.
%%=ContentBlockByKey("footer_legal")=%%
```

`convertAmpscriptToHandlebars` returns:

{% raw %}
```handlebars
Hello {{propercase FirstName}}, your order total is {{!-- MANUAL_REWRITE_REQUIRED: FormatCurrency has no drop-in Handlebars helper; the closest is {{formatCurrency}}, but the call shape differs — rewrite by hand --}}.
{{!-- MANUAL_REWRITE_REQUIRED: ContentBlockByKey has no drop-in Handlebars helper; the closest is {{getContentBlock}}, but the call shape differs — rewrite by hand --}}
```
{% endraw %}

- `ProperCase` has an exact counterpart, so it is replaced.
- The other two have a similar helper with different arguments. The tool does not guess. It names the helper and leaves the rewrite to the assistant, which looks the helper up and finishes the line.

### Checking Handlebars

Handlebars on Next is not the Handlebars from the web. This template uses two things that work elsewhere:

{% raw %}
```handlebars
{{#if FirstName}}Hello {{uppercase FirstName}}{{else}}Hello there{{/if}}
{{> footer}}
{{formatDate OrderDate}}
{{#each items}}{{this.name}}{{/each}}
```
{% endraw %}

`validate_handlebars` returns:

{% raw %}
```text
[ERROR] line 2, col 1: Partials ({{> ...}}) are not supported in Handlebars for Marketing Cloud Next. The MCN engine is locked down and cannot register partials.
[WARNING] line 3, col 1: Unknown Handlebars helper 'formatDate'. It is not part of the Marketing Cloud Next catalog, and the MCN engine cannot register custom helpers.
```
{% endraw %}

The helpers that do exist are listed in the [Handlebars helper index](/next/handlebars/helpers/).

## Questions about setup and administration

The server also carries a searchable copy of Salesforce help for Engagement and of the developer documentation for Next. Ask a question such as "How do I create a child business unit?" and the assistant searches there first and says which product its answer is for.

Two things to know:

- The copy is a selection, not all of Salesforce Help. When it does not cover a question, the assistant is told to say so.
- It is as old as the server version you run. `@latest` in the setup above keeps it current.

## Prompts that work well

- **Say the platform and the place.** "SSJS for a CloudPage on Engagement", "AMPscript for an email on Next". Functions differ between an email and a page.
- **Ask for the lookups.** "Look up every function before you use it, and list what you looked up." You then see what the code stands on.
- **Ask for a check at the end.** "Validate the result and fix what it reports."
- **Ask what is unverified.** "Which parts did the server not know?" Those are the lines to test first.
- **Test on a real account.** The server prevents the known mistakes. Only a run shows the unknown ones.

## Limits

- The server knows the languages, not your account: no data extensions, no content, no journeys.
- It cannot run code. "Valid" means no known mistake, not "works".
- The catalogues are large but not complete. A "not found" is a prompt to check, as in the example above.
- It checks what the assistant sends it. For a guarantee on every file, add [ESLint and Prettier](/tools/language-service-eslint-prettier/) to the project, and to the pipeline that deploys it.

## Links

- [npm](https://www.npmjs.com/package/mcp-server-sfmc)
- [GitHub](https://github.com/JoernBerkefeld/mcp-server-sfmc)
- [Who entered a journey](/engagement/journey-contacts/) and [Failed journey sends](/engagement/journey-failed-sends/): the two tools from the example, with their code
- [ssjs.guide](https://ssjs.guide): the SSJS reference

[← All tools](/tools/)

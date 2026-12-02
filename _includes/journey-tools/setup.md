{% comment %}
  Shared "complete solution" chapter body of the two Journey Tools pages
  (/engagement/journey-contacts/ and /engagement/journey-failed-sends/).

  Parameters:
    tool_key  (string) - required. Key of the tool's code snippet block.
    tool_file (string) - required. File in _includes/journey-tools/ with that block's source.

  lib.html, client.html, journey-lookup.html and failed-sends.html are verbatim copies of
  the tested sources, wrapped in raw tags. Do not edit them by hand; replace the whole file.
{% endcomment %}
### How it is built

- **One code snippet block per tool.** The CloudPage itself holds a single `ContentBlockByKey` line. All code lives in Content Builder. [CloudPages that are easy to deploy](/engagement/cloudpage-code-in-content-block/) explains this setup on its own.
- **Two shared blocks.** `JourneyTools_Lib` is the server side (SSJS): login, session, REST and data extension access. `JourneyTools_Client` holds the styles and the browser helpers. Both tools load them.
- **The page answers its own requests.** The browser sends a `POST` with a form field `action` to the same URL. The page then returns JSON between two markers instead of HTML. Nothing reloads.
- **Small units of work.** A CloudPage request has to finish within about 30 seconds. So each request does one thing: one page of journeys, one journey, one batch of rows, one slice of history. The loops run in the browser.
- **Data access.** Data extension rows are read with WSProxy (`DataExtensionObject`). Journeys, event definitions and journey history are read over REST.
- **History one day at a time.** Thirty days of history of a busy journey do not fit into one request, so the browser asks for one day per request. When Marketing Cloud answers with HTTP 429 (too many requests), it waits and tries again.
- **Only the first batch of a large data extension.** A read returns up to 2,500 rows. In our tests Marketing Cloud refused to continue such a read in a second page request, so rows beyond the first batch are fetched by contact key instead, for the contacts found in the journey history.
- **Login.** An Installed Package with an API Integration of type Web App. The page sends a visitor without a session to `/v2/authorize`, exchanges the returned code at `/v2/token` and reads the user name from `/v2/userinfo` (OAuth authorization code flow).
- **Session.** The access token never reaches the browser. It is stored in a data extension row. The browser only gets a session cookie (`jt_sid`, valid for eight hours) and a CSRF token that every request must send back.
- **Only data extensions of journeys.** The request that reads rows accepts a data extension only together with a signature the server handed out when it read the journey. A logged-in user cannot point the tool at any other data extension.
- **No browser `<script>` tag in the blocks.** Content Builder removes a browser `<script>` element from blocks on save (see [Where AMPscript, SSJS and JavaScript can be saved](/engagement/code-persistence/)). The blocks therefore let AMPscript write the tags when the page is rendered: `%%=Concat("<", "script>")=%%`.

Protecting a CloudPage with a Web App login is not our idea. The approach comes from two public articles: [Securing Marketing Cloud apps hosted on CloudPages](https://sfmarketing.cloud/2021/08/09/securing-marketing-cloud-apps-hosted-on-cloudpages/) by Zuzanna Jarczynska on sfmarketing.cloud and [Solve with Cloud Page Apps](https://mateuszdabrowski.pl/docs/salesforce/marketing-cloud-engagement/ssjs/snippets/sfmc-cloud-page-apps/) by Mateusz Dąbrowski. Read them for the background.

{% include callout.html type="warning" title="What was tested, and what was not" content="The tool ran live with the Marketing Cloud login on a business unit with more than 300 running journeys, with one user. **Not** tested: a session that outlives its access token (the refresh), a user the package is not licensed to, and a journey whose newest version is a draft. Try it in a business unit without production data before you rely on it." %}

### Setup

1. **Create the session data extension.** Name and external key `JourneyTools_Session`, not sendable. All fields are of type Text:

   | Field | Length | Notes |
   |---|---|---|
   | `sid` | 100 | Primary key, required |
   | `csrf` | 50 | |
   | `secret` | 100 | |
   | `mode` | 10 | |
   | `token` | 4000 | |
   | `refreshToken` | 4000 | |
   | `tokenExpires` | 20 | |
   | `sessionExpires` | 20 | |
   | `userName` | 200 | |

   Add a retention policy that deletes individual rows after one day. A session ends after eight hours, and the code does not clean up rows of sessions that are never used again.

2. **Create three code snippet blocks** in Content Builder, with exactly these external keys, and paste the code from [The code](#the-code) below:
   - `JourneyTools_Lib`
   - `JourneyTools_Client`
   - `{{ include.tool_key }}`

   If you set up both tools, the first two blocks are created only once.

3. **Create the CloudPage.** A landing page whose whole content is this one line. Publish it and copy its URL.

   ```
   %%=ContentBlockByKey("{{ include.tool_key }}")=%%
   ```

4. **Create the Installed Package.** Setup → Apps → Installed Packages → New → Add Component → API Integration → Web App. Enter the CloudPage URL as redirect URI. If you run both tools, enter both URLs. Give it read access to journeys and to data extensions (Journeys: Read, Data Extensions: Read) and nothing else.

5. **Fill in the config** at the top of `JourneyTools_Lib`:

   | Setting | Value |
   |---|---|
   | `subdomain` | The tenant-specific part of your API URLs, in place of `__JT_SUBDOMAIN__` |
   | `mid` | The MID of the business unit the CloudPage belongs to, in place of `__JT_MID__`. The login asks for a token for this business unit and is refused when the user has no access to it. |
   | `webClientId`, `webClientSecret` | Client id and secret of the Web App integration, in place of `__JT_WEB_CLIENT_ID__` and `__JT_WEB_CLIENT_SECRET__` |
   | `testMode` | Replace `__JT_TEST_MODE__` with `off`. Any other value leaves the page in test mode. |

   The other values written as `__JT_...__` (`__JT_TEST_KEY__`, `__JT_S2S_CLIENT_ID__`, `__JT_S2S_CLIENT_SECRET__`) are only read in test mode: replace them with nothing. All of these are placeholders that our own build script fills in before it uploads the block. The code below contains no secrets.

6. **Open the CloudPage.** You are sent to the Marketing Cloud login and then back to the tool.

Two things to know before you go live:

- The client secret sits in a content block. Everyone who can open that block in Content Builder can read it.
- The session data extension holds access and refresh tokens in plain text. Limit who can see it.

**Test mode** is for a first try without an Installed Package of type Web App. In this mode the page ignores the Web App values. It opens only when the URL carries `?k=` followed by the value of `testKey` (at least 24 characters), and it gets its token with the client id and secret of a server-to-server integration for the business unit in `mid`. The page shows a red banner in this mode. Whoever has the link has access, so do not use it with production data.

### The code

Click a block key to show its code.

<details markdown="1">
<summary><code>JourneyTools_Lib</code>: shared server library (SSJS)</summary>

```html
{% include journey-tools/lib.html %}
```

</details>

<details markdown="1">
<summary><code>JourneyTools_Client</code>: shared styles and browser helpers</summary>

```html
{% include journey-tools/client.html %}
```

</details>

<details markdown="1">
<summary><code>{{ include.tool_key }}</code>: the tool</summary>

```html
{% include journey-tools/{{ include.tool_file }} %}
```

</details>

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
- **History in windows that fit.** Thirty days of history of a busy journey do not fit into one request. The browser reads the newest day first and then sizes each further request by the rows it has seen: a quiet journey needs four or five requests for 30 days, a busy one more. When Marketing Cloud answers with HTTP 429 (too many requests), the tool waits as long as the answer says and tries again.
- **Journeys are kept for 15 minutes.** The journey list and the details of each journey (email activities, entry source, version ids) are stored in a small data extension and read from there, so most page loads make no REST call for them. All users of the tool share this cache. Contacts, entry rows and journey history are never cached: they are read live every time. The cache data extension is optional: without it the tool works the same, with more REST calls.
- **Only the first batch of a large data extension.** A read returns up to 2,500 rows. In our tests Marketing Cloud refused to continue such a read in a second page request, so rows beyond the first batch are fetched by contact key instead, for the contacts found in the journey history.
- **Login.** An Installed Package with an API Integration of type Web App. The page sends a visitor without a session to `/v2/authorize`, exchanges the returned code at `/v2/token` and reads the user name from `/v2/userinfo` (OAuth authorization code flow).
- **Session.** The access token never reaches the browser. It is stored in a data extension row. The browser only gets a session cookie (`jt_sid`, valid for eight hours at most) and a CSRF token that every request must send back. A session can end earlier: the tool has to renew its access token every 20 minutes, and when Marketing Cloud refuses that, it sends the user to the login again. On an account with single sign-on we saw sessions end well before the eight hours; the exact cause is not tested. A link with a state after `#` survives the new login.
- **Only data extensions of journeys.** The request that reads rows accepts a data extension only together with a signature the server handed out when it read the journey. A logged-in user cannot point the tool at any other data extension.
- **Links you can share.** The tool writes what is on screen (journey, filter, search term, dates) into the address bar, in the part after `#`. Copy the address and send it: the link opens the same view and runs the search again. The receiver still has to log in. That part of an address is never sent to a server, so a contact key or email address in it does not end up in a log.
- **No browser `<script>` tag in the blocks.** Content Builder removes a browser `<script>` element from blocks on save (see [Where AMPscript, SSJS and JavaScript can be saved](/engagement/code-persistence/)). The blocks therefore let AMPscript write the tags when the page is rendered: `%%=Concat("<", "script>")=%%`.

Protecting a CloudPage with a Web App login is not our idea. The approach comes from two public articles: [Securing Marketing Cloud apps hosted on CloudPages](https://sfmarketing.cloud/2021/08/09/securing-marketing-cloud-apps-hosted-on-cloudpages/) by Zuzanna Jarczynska on sfmarketing.cloud and [Solve with Cloud Page Apps](https://mateuszdabrowski.pl/docs/salesforce/marketing-cloud-engagement/ssjs/snippets/sfmc-cloud-page-apps/) by Mateusz Dąbrowski. Read them for the background.

{% include callout.html type="warning" title="What was tested, and what was not" content="The tool ran live with the Marketing Cloud login on a business unit with more than 300 running journeys, with one user. Also tested: a shared link that passes through the login, and a login again after the package's permissions changed. **Not** tested: a session that outlives its access token (the refresh), a user the package is not licensed to, opening the tool while working in another business unit, and a journey whose newest version is a draft. Try it in a business unit without production data before you rely on it." %}

### How fresh the data is

The tool tells you how old the journey data on screen is. Under the form you read, for example, "338 running journeys. List read 7 minutes ago, kept for up to 15 minutes." When you pick a journey, its details carry the same kind of line.

What that means for you:

- A journey that was published or stopped in the last 15 minutes can be missing from the list, or still be in it.
- A journey whose entry source or email activities were changed in the last 15 minutes can still show the old ones.
- **Reload journey list** reads the list from Marketing Cloud right away. Every journey you open after that is read fresh too, until you close the page.
- Who entered, the entry rows and the failed sends are always current. They are never kept.

The 15 minutes are one setting, `cacheMinutes`, in the config of `JourneyTools_Lib`.

### Which business unit the tool works on

Always the business unit the CloudPage belongs to. It does not matter which business unit you are in when you open the link.

- The login asks Marketing Cloud for a token for one fixed business unit: the MID in the config of `JourneyTools_Lib`. The token request carries that MID as `account_id`, which the [token documentation](https://developer.salesforce.com/docs/marketing/marketing-cloud/guide/access-token-app.html) describes as the way to pick the target business unit.
- After the login the tool checks that the token really belongs to that MID. If not, it stops with an error.
- Data extension rows are read by the CloudPage itself, and a CloudPage runs in its own business unit.

So if you are working in production and open the link of a tool that lives on the development business unit, you see the journeys of the development business unit.

What follows from that:

- **One set-up per business unit.** To use the tool on three business units, create the blocks, the session data extension and a CloudPage on each of them, each with its own MID in the config. One Installed Package is enough if it is enabled for all of them and every CloudPage URL is in its redirect list.
- **You need access to that business unit.** A user without access to the business unit of the page cannot use it, even if the package is licensed to them.
- **Entry data extensions shared from the parent** are not read (not tested).

We tested the login from inside the same business unit only. Opening the tool while working in another business unit is not tested.

### Who can open the tool

The Web App login does more than keep strangers out. It lets you decide **which Marketing Cloud users** may use the tool, and you can change that at any time without touching the code.

The setting is on the Installed Package, on its **Access** tab. For each business unit you choose one of two things:

- **All users**, including users that are added later.
- **Selected users only.** You tick the people who may use the package.

A user who is not licensed to the package cannot complete the login, so the tool never gets a token for them. To take access away from one person, remove them from the list. Nobody else is affected and nothing has to be redeployed.

Compare that with a page that is protected by one shared password, like the check page on [MobilePush setup](/engagement/mobilepush/):

| | Web App login | Shared password |
|---|---|---|
| Who gets in | The users you licensed, per business unit | Everyone who knows the password |
| Take access away from one person | Remove them from the package | Not possible. You have to change the password for everyone. |
| You can see who used it | The tool knows the user name | No |
| Works for people without a Marketing Cloud user | No | Yes |

So use the Web App login whenever the people who need the page have a Marketing Cloud user. A shared password is the fallback for people who have none, such as app developers checking a push registration.

We set a package to selected users on one business unit. A user who was signed in to a different Marketing Cloud account got this far: Marketing Cloud stopped on its own login address with the plain answer `access_denied` and the text "You don't have a license, you don't have access to the account, or the app isn't installed in the account." The tool's page never opened, so the tool cannot show a friendlier message there (tested). By that wording a user without the licence sees the same; that case itself is not tested.

**After you change the package** (permissions or users), people who are already logged in keep their old session for up to eight hours. Opening the tool once with `?logout=1` at the end of its address ends the session and logs in again.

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

   Optional, to save REST calls: a second data extension with name and external key `JourneyTools_Cache`, not sendable, with the Text fields `cacheKey` (250, primary key, required), `payload` (4000) and `expires` (20), and the same one-day retention.

2. **Create three code snippet blocks** in Content Builder, with exactly these external keys, and paste the code from [The code](#the-code) below:
   - `JourneyTools_Lib`
   - `JourneyTools_Client`
   - `{{ include.tool_key }}`

   If you set up both tools, the first two blocks are created only once.

3. **Create the CloudPage.** A landing page whose whole content is this one line. Publish it and copy its URL.

   ```
   %%=ContentBlockByKey("{{ include.tool_key }}")=%%
   ```

4. **Create the Installed Package.** Setup → Apps → Installed Packages → New → Add Component → API Integration → Web App. Enter the CloudPage URL as redirect URI. If you run both tools, enter both URLs. Give it these three permissions and nothing else:

   | Permission | Needed for |
   |---|---|
   | Automation → Journeys: Read | Journey list, journey details and journey history |
   | Data → Data Extensions: Read | Entry events and their data extensions |
   | Contacts → List and Subscribers: Read | The contact keys in the journey history |

   The third one is easy to miss. Without it everything seems to work, but journey history returns the text `Contact Unknown` in place of every contact key (tested). The tool then stops with a message that names the missing permission. Then open the package's **Access** tab, enable the business unit of the CloudPage and choose who may use it (see [Who can open the tool](#who-can-open-the-tool)).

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

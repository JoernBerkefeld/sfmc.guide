{% comment %}
  Shared "get the tool" chapters of the two Journey Tools pages
  (/engagement/journey-contacts/ and /engagement/journey-failed-sends/).

  Parameters:
    tool_key  (string) - required. Key of the tool's code snippet block (way A).
    part      (string) - required. "get" for the chapters up to the data extensions,
                         "more" for everything after them.
    tool_file (string) - required. File in _includes/journey-tools/ with that block's source.
                         The one-piece code (way B) is the same name ending in -bundle.html.

  The .html files in this folder are written by scripts/build-code-samples.mjs from the
  sources in code-samples/. Do not edit them by hand.
{% endcomment %}
{% assign bundle_file = include.tool_file | replace: ".html", "-bundle.html" %}
{% if include.part == "get" %}
### Get the tool

There are two ways to set it up. Both end in the same tool.

| | Way A: SFMC DevTools package | Way B: one piece of code |
|---|---|---|
| For whom | You use [SFMC DevTools](https://github.com/Accenture/sfmc-devtools) (mcdev) | Everyone else |
| What you do | Deploy one package. The CloudPage holds a single line. | Paste one block of code into a CloudPage and create one data extension. |
| Later changes | Edit a content block and deploy it. No publishing. | Edit the CloudPage and publish it again. |

#### Way A: the SFMC DevTools package

1. Download [journey-tools-mcdev.zip](/assets/downloads/journey-tools/journey-tools-mcdev.zip) and unpack it into the folder `deploy/<credential>/<business unit>/` of your mcdev project. [What is in the package](#the-mcdev-package) is listed below.
2. Deploy it:

   ```sh
   mcdev deploy <credential>/<business unit> -m dataExtension asset
   ```

   This creates the data extensions and the code snippet blocks. The tool's code is in the block `{{ include.tool_key }}`.
3. **Create the CloudPage.** In CloudPages, add a landing page with the blank layout. Switch to **Code View**, delete everything in the editor and enter this one line. Publish the page and copy its URL.

   ```
   %%=ContentBlockByKey("{{ include.tool_key }}")=%%
   ```

   mcdev cannot create a CloudPage, so this step is manual. [CloudPages that are easy to deploy](/engagement/cloudpage-code-in-content-block/) explains the pattern.

Continue with [the login](#the-login-for-both-ways). The config you fill in there is at the top of the block `JourneyTools_Lib`.

#### Way B: one piece of code

1. **Create the session data extension** `JourneyTools_Session` by hand: see [the fields](#the-data-extensions) further down.
2. **Create the CloudPage.** In CloudPages, add a landing page with the blank layout. Switch to **Code View**, delete everything in the editor and paste the code below. Publish the page and copy its URL.

<details markdown="1">
<summary><strong>The code, in one piece</strong> (click to show, then copy all of it)</summary>

```html
{% include journey-tools/{{ bundle_file }} %}
```

</details>

Continue with the login. The config you fill in there is near the top of the code you pasted.

Would you rather read the code in parts? [The code in three parts](#the-code-in-three-parts) shows the same code as the three blocks it is made of.

#### The login, for both ways

1. **Create the Installed Package.** Setup → Apps → Installed Packages → New → Add Component → API Integration → Web App. Enter the CloudPage URL as redirect URI. Give it these three permissions and nothing else:

   | Permission | Needed for |
   |---|---|
   | Automation → Journeys: Read | Journey list, journey details and journey history |
   | Data → Data Extensions: Read | Entry events and their data extensions |
   | Contacts → List and Subscribers: Read | The contact keys in the journey history, and the lookup of the contact keys of an email address |

   The third one is easy to miss. Without it everything seems to work, but journey history returns the text `Contact Unknown` in place of every contact key. The tool then stops with a message that names the missing permission.

   Then open the package's **Access** tab, enable the business unit of the CloudPage and choose who may use it (see [Who can open the tool](#who-can-open-the-tool)).

2. **Fill in the config.** It is the block `jtConfig`. Replace these placeholders:

   | Placeholder | Value |
   |---|---|
   | `__JT_SUBDOMAIN__` | The tenant-specific part of your API URLs |
   | `__JT_MID__` | The MID of the business unit the CloudPage belongs to |
   | `__JT_WEB_CLIENT_ID__`, `__JT_WEB_CLIENT_SECRET__` | Client id and secret of the Web App integration |
   | `__JT_TEST_KEY__`, `__JT_S2S_CLIENT_ID__`, `__JT_S2S_CLIENT_SECRET__` | Nothing: delete the placeholder and leave the quotes empty. They are only read in [test mode](#test-mode), which is switched off (`testMode: false`). |

   - **Way A:** edit the file `asset/other/JourneyTools_Lib.asset-other-meta.html` in your mcdev project and deploy it with `mcdev deploy <credential>/<business unit> -m asset:JourneyTools_Lib`. The change is live at once. Keep that file out of a public repository once it holds your client secret.
   - **Way B:** edit the CloudPage and publish it again.

   The code contains no secrets until you enter yours.

3. **Open the CloudPage.** You are sent to the Marketing Cloud login and then back to the tool.

Two things to know before you go live:

- The client secret sits in the code: in the block `JourneyTools_Lib` (way A) or in the CloudPage (way B). Everyone who can open it in Marketing Cloud can read it.
- The session data extension holds access and refresh tokens in plain text. Limit who can see it.

Optional, to save API calls: the data extension `JourneyTools_Cache`. The package of way A creates it. For way B, see [the fields](#the-data-extensions). Without it the tool works the same, with more REST calls.

### The mcdev package

[journey-tools-mcdev.zip](/assets/downloads/journey-tools/journey-tools-mcdev.zip) holds everything [SFMC DevTools](https://github.com/Accenture/sfmc-devtools) can create, which is all but the CloudPage:

| Folder | Content | Needed for |
|---|---|---|
| `dataExtension` | `JourneyTools_Session`, `JourneyTools_Cache`, `JourneyTools_NotSent` | Login sessions, the optional cache, the optional reasons of skipped sends |
| `asset` | The code snippet blocks `JourneyTools_Lib`, `JourneyTools_Client`, `JourneyTools_JourneyLookup`, `JourneyTools_FailedSends` | The code of both tools |
| `dataExtract`, `fileTransfer`, `importFile`, `automation` | The automation `JourneyTools_NotSent` with its four steps: Extract Not Sent, move the file to the Enhanced FTP, unpack it, import it | The reasons of skipped sends in the tool for failed sends (optional) |

The package serves both tools. If you set up the second tool later, only its CloudPage is missing.

The optional automation is deployed on its own:

```sh
mcdev deploy <credential>/<business unit> -m dataExtract fileTransfer importFile automation
```

Things to know:

- **Do not overwrite your config.** The block `JourneyTools_Lib` in the package has a config with placeholders. Once you filled it in, a new download of the package deployed over it would put the placeholders back. Keep your filled-in file, or leave `asset:JourneyTools_Lib` out of later deploys.
- **Folders.** The data extensions go to the root folder "Data Extensions", the blocks to "Content Builder/JourneyTools", the automation to "my automations". For other folders, change `r__folder_Path` in the files first. Some mcdev projects refuse the root folder for data extensions.
- **The automation is created paused.** It has an hourly schedule that does not run yet. To start it, activate the schedule in Automation Studio (mcdev also has the option `--schedule`; we did not try it). The schedule in the file uses the time zone "W. Europe Standard Time"; change it in the automation file if you need another. See [Reasons for skipped sends](/engagement/journey-failed-sends/#reasons-for-skipped-sends).
- **Tracking Extract** must be enabled for your account, and the file transfers use the file location "ExactTarget Enhanced FTP". If yours has another name, change `r__fileLocation_name` in the two file transfer files and in the import file.
- The single data extension files are also available one by one: [JourneyTools_Session](/assets/downloads/journey-tools/JourneyTools_Session.dataExtension-meta.json), [JourneyTools_Cache](/assets/downloads/journey-tools/JourneyTools_Cache.dataExtension-meta.json), [JourneyTools_NotSent](/assets/downloads/journey-tools/JourneyTools_NotSent.dataExtension-meta.json).

### The data extensions

Both are not sendable, and all fields are of type Text. Name and external key are the same.

**`JourneyTools_Session`** (required):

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

**`JourneyTools_Cache`** (optional):

| Field | Length | Notes |
|---|---|---|
| `cacheKey` | 250 | Primary key, required |
| `payload` | 4000 | |
| `expires` | 20 | |

Give both a retention policy that deletes individual rows after one day. A session ends after eight hours, and the code does not clean up rows of sessions that are never used again. The mcdev files above already contain the retention policy.
{% else %}
### Using it

#### How fresh the data is

The journey list and the setup of each journey (its type, entry source, data extension, fields and activities) change rarely, so the tool keeps them for a day. That is what makes a search over hundreds of journeys fast: reading one setup from Marketing Cloud took about a quarter of a second in our test, reading it from the copy about a tenth of that.

The tool tells you how old the journey data on screen is. Under the form you read, for example, "338 running journeys. List read 3 hours ago, kept for up to 24 hours." When you pick a journey, its details carry the same kind of line.

- A journey that was published or stopped in the last 24 hours can be missing from the list, or still be in it.
- A journey whose entry source or activities were changed in the last 24 hours can still show the old ones.
- **Refresh journey data** reads the list from Marketing Cloud right away. Every journey you open or search after that is read fresh too.
- Who entered, the entry rows and the failed sends are always current. They are never kept.

The 24 hours are one setting, `cacheMinutes`, in the config.

#### Links you can share

The tool writes what is on screen (journey, filter, search term, dates) into the address bar, in the part after `#`. Copy the address and send it: the link opens the same view and runs the search again. The receiver still has to log in.

#### Which business unit the tool works on

Always the business unit the CloudPage belongs to. It does not matter which business unit you are in when you open the link. If you are working in production and open the link of a tool that lives on the development business unit, you see the journeys of the development business unit.

- **One set-up per business unit.** To use the tool on three business units, create the session data extension and a CloudPage on each of them, each with its own MID in the config. One Installed Package is enough if it is enabled for all of them and every CloudPage URL is in its redirect list.
- **You need access to that business unit.** A user without access to the business unit of the page cannot use it, even if the package is licensed to them.
- **Entry data extensions shared from the parent** are not read (not tested).

#### Who can open the tool

The login lets you decide **which Marketing Cloud users** may use the tool, and you can change that at any time without touching the code.

The setting is on the Installed Package, on its **Access** tab. For each business unit you choose one of two things:

- **All users**, including users that are added later.
- **Selected users only.** You tick the people who may use the package.

A user who is not licensed to the package cannot complete the login. To take access away from one person, remove them from the list. Nobody else is affected and nothing has to be changed on the page.

Compare that with a page that is protected by one shared password, like the check page on [MobilePush setup](/engagement/mobilepush/):

| | Web App login | Shared password |
|---|---|---|
| Who gets in | The users you licensed, per business unit | Everyone who knows the password |
| Take access away from one person | Remove them from the package | Not possible. You have to change the password for everyone. |
| You can see who used it | The tool knows the user name | No |
| Works for people without a Marketing Cloud user | No | Yes |

**After you change the package** (permissions or users), people who are already logged in keep their old session for up to eight hours. Opening the tool once with `?logout=1` at the end of its address ends the session and logs in again.

#### Test mode

Test mode is for a first try without an Installed Package of type Web App. Set `testMode` in the config to `true`. The page then ignores the Web App values. It opens only when the URL carries `?k=` followed by the value you entered for `__JT_TEST_KEY__` (at least 24 characters), and it gets its token with the client id and secret of a server-to-server integration (`__JT_S2S_CLIENT_ID__`, `__JT_S2S_CLIENT_SECRET__`) for the business unit in `mid`. The page shows a red banner in this mode. Whoever has the link has access, so do not use it with production data.

### The code in three parts

The tool is made of three code snippet blocks. Way A deploys them as they are; the one-piece code of way B is the same three blocks put together. Read them here if you want to understand or change the code.

- `JourneyTools_Lib`: the server side (SSJS). Login, session, REST and data extension access. It holds the config.
- `JourneyTools_Client`: styles and browser helpers.
- `{{ include.tool_key }}`: the tool itself. It loads the other two by their key.

Both tools share the first two blocks. Without mcdev you can also create the three blocks by hand in Content Builder, as code snippet blocks with exactly these external keys, and give the CloudPage the one line from way A. A change to a block is live at once; the CloudPage does not have to be published again.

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

### How it works

You do not need this chapter to use the tool. It is for those who want to change it or build something similar.

- **The page answers its own requests.** The browser sends a `POST` with a form field `action` to the same URL. The page then returns JSON between two markers instead of HTML. Nothing reloads.
- **Small units of work.** A CloudPage request has to finish within about 30 seconds. So each request does one thing: one page of journeys, one journey, one batch of rows, one slice of history. The loops run in the browser.
- **Data access.** Data extension rows are read with WSProxy (`DataExtensionObject`). Journeys, event definitions and journey history are read over REST.
- **History in windows that fit.** Thirty days of history of a busy journey do not fit into one request. The browser reads the newest day first and then sizes each further request by the rows it has seen. When Marketing Cloud answers with HTTP 429 (too many requests), the tool waits as long as the answer says and tries again.
- **Journeys are kept for 24 hours** in the cache data extension, shared by all users of the tool: the journey list and, per journey, its type, kinds of message, entry source, data extension with its fields, email activities and version ids. Contacts, entry rows and journey history are never cached.
- **A stopped search really stops.** Every request carries an abort signal of the browser, so "Cancel" ends the open requests at once.
- **Lost requests are sent again.** A request that gets no answer within 25 seconds, or whose connection fails, is repeated up to two times. One that ran longer hit the limit of a CloudPage request, and repeating it would only wait again.
- **Only the first batch of a large data extension.** A read returns up to 2,500 rows. In our tests Marketing Cloud refused to continue such a read in a second page request, so rows beyond the first batch are fetched by contact key instead, for the contacts found in the journey history.
- **Login.** The page sends a visitor without a session to `/v2/authorize`, exchanges the returned code at `/v2/token` and reads the user name from `/v2/userinfo` (OAuth authorization code flow). The token request carries the MID as `account_id`, which the [token documentation](https://developer.salesforce.com/docs/marketing/marketing-cloud/guide/access-token-app.html) describes as the way to pick the business unit. After the login the tool checks that the token really belongs to that MID.
- **Session.** The access token never reaches the browser. It is stored in a data extension row. The browser only gets a session cookie (`jt_sid`, valid for eight hours at most) and a CSRF token that every request must send back. The tool renews its access token every 20 minutes; when Marketing Cloud refuses that, it sends the user to the login again.
- **Only data extensions of journeys.** The request that reads rows accepts a data extension only together with a signature the server handed out when it read the journey. A logged-in user cannot point the tool at any other data extension.
- **State after `#`.** That part of an address is never sent to a server, so a contact key or email address in a shared link does not end up in a log. It survives the login.
- **No browser `<script>` tag in the code.** Content Builder removes a browser `<script>` element from blocks on save (see [Where AMPscript, SSJS and JavaScript can be saved](/engagement/code-persistence/)). The code therefore lets AMPscript write the tags when the page is rendered: `%%=Concat("<", "script>")=%%`.

Protecting a CloudPage with a Web App login is not our idea. Zuzanna Jarczynska described it on the blog sfmarketing.cloud, in the post [Securing Marketing Cloud Apps hosted on CloudPages](https://sfmarketing.cloud/2021/08/09/securing-marketing-cloud-apps-hosted-on-cloudpages/), and Mateusz Dąbrowski on mateuszdabrowski.pl in [Solve with Cloud Page Apps](https://mateuszdabrowski.pl/docs/salesforce/marketing-cloud-engagement/ssjs/snippets/sfmc-cloud-page-apps/). Read both for the background.

#### What was tested

- The tool ran live with the Marketing Cloud login on a business unit with more than 300 running journeys, with one user, as separate blocks deployed with mcdev (way A). The block files of the package are the ones we deploy; the package was deployed as a whole for its data extensions and the automation, not once more for the blocks.
- The one-piece code (way B) was pasted into the Code View of a new landing page (blank layout), saved and published, in test mode: the page rendered and answered. About 90,000 characters went in with one paste.
- A shared link passed through the login, and a login worked again after the package's permissions changed.
- A package set to selected users: a user signed in to a different Marketing Cloud account was stopped on Marketing Cloud's own login address with `access_denied` and the text "You don't have a license, you don't have access to the account, or the app isn't installed in the account." The tool's page never opened, so the tool cannot show a friendlier message there.
- On an account with single sign-on, sessions ended well before the eight hours. The exact cause is not tested.
- **Not** tested: a session that outlives its access token (the refresh), a user of the same account without the licence, opening the tool while working in another business unit, and a journey whose newest version is a draft.

Try it in a business unit without production data before you rely on it.
{% endif %}

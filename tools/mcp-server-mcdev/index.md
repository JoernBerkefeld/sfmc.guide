---
layout: page
title: "Running mcdev with an AI Assistant: MCP Server for mcdev"
description: "How the MCP Server for mcdev lets an AI assistant retrieve, build and deploy Marketing Cloud Engagement metadata, check your mcdev config and search the mcdev documentation."
parent: Tools
parent_url: /tools/
permalink: /tools/mcp-server-mcdev/
logo: /assets/images/logos/mcp-server-mcdev.svg
platforms:
  - engagement
---

{% include video.html id="q44tv3qcRAg" poster="mcp-server-mcdev-intro" title="MCP Server for mcdev: let your AI work with SFMC DevTools" length="0:39" more_id="Vj0ENtPTjvA" more_length="2:53" %}

[mcdev](/tools/mcdev/) has many commands, and even more options. With `mcp-server-mcdev` you do not have to know them all. You say what you want in your own words, and your AI assistant:

- runs mcdev for you: retrieve, build, deploy and more
- looks things up in the mcdev documentation, which comes with the server
- checks your mcdev config and names what is wrong

The server runs on your own computer and brings mcdev along.

## Set it up

You need Node.js 22.22.2 or newer in version 22, or 24.15 or newer, and a project that is set up for mcdev. The AI assistant's app starts the server, not you.

**Claude Code.** Run this once, and the server is available in every project:

```sh
claude mcp add --transport stdio --scope user mcdev -- npx -y mcp-server-mcdev@latest
```

**VS Code.** Save this as `.vscode/mcp.json` in your project:

```json
{
  "servers": {
    "mcdev": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "mcp-server-mcdev@latest"]
    }
  }
}
```

**Cursor, Claude Desktop, Windsurf and others.** Add the server to the app's MCP configuration file:

```json
{
  "mcpServers": {
    "mcdev": {
      "command": "npx",
      "args": ["-y", "mcp-server-mcdev@latest"]
    }
  }
}
```

Where that file lives for each app is in the [README](https://github.com/JoernBerkefeld/mcp-server-mcdev#connecting-ai-clients).

## What to ask for

You do not call the tools yourself. You ask in plain words, and the assistant picks the tool.

| You ask | What happens | Changes Marketing Cloud? |
|---|---|---|
| "How do I deploy a single journey?" | The assistant searches the mcdev documentation and names the page it used. | No |
| "Get the query welcome-query from DEV" | It runs `mcdev retrieve`. The query is then a file in your project. | No |
| "Build it for QA" | It runs `mcdev build` with your markets. The result is a set of files in your project. | No |
| "Deploy it to QA" | It runs `mcdev deploy`. | **Yes** |
| "My build fails. What is wrong?" | It checks `.mcdevrc.json`, for example for a market that does not exist. | No |
| "Which metadata types can I retrieve?" | It lists the types mcdev knows. | No |

The full list of tools is in the [README](https://github.com/JoernBerkefeld/mcp-server-mcdev#tools).

## Stay in control

- **Deploying is a step of its own.** The assistant is told that a request to retrieve or build is not a request to deploy.
- **Let your app ask you first.** Most AI apps ask before they run a tool. Keep that switched on for this server, and read what it is about to do.
- **Retrieve overwrites files.** As always with mcdev, it replaces the local copy. Commit your work first.
- **Look at the result.** A command that ended without an error is not a check of what is in Marketing Cloud now.

## What the assistant can read

- **Your whole `.mcdevrc.json`**, including everything you added to it yourself.
- **The metadata files you ask about**, such as the SQL of a query or the code of an email.
- **Not your credentials.** The file `.mcdev-auth.json` is not read for the chat. mcdev itself uses it to sign in, as it does without the server.

## Limits

- Commands that stop to ask you something only run when you give the answer up front.
- The bundled documentation is as old as the server version you run. `@latest` in the setup above keeps it current.
- It does not know AMPscript or SSJS. For that, add its sibling, the [MCP Server for SFMC](/tools/mcp-server-sfmc/). Both work side by side.

## Links

- [npm](https://www.npmjs.com/package/mcp-server-mcdev)
- [GitHub](https://github.com/JoernBerkefeld/mcp-server-mcdev)
- [SFMC DevTools (mcdev)](/tools/mcdev/)
- [SFMC DevTools for VS Code](/tools/vscode-sfmc-devtools/)

[← All tools](/tools/)

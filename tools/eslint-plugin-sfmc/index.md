---
layout: page
title: "eslint-plugin-sfmc"
description: "ESLint rules for AMPscript, SSJS, and Handlebars — shared team policy for editor and CI, including Next configs."
parent: Tools
parent_url: /tools/
permalink: /tools/eslint-plugin-sfmc/
logo: /assets/images/logos/eslint-plugin-sfmc.svg
platforms:
  - engagement
  - next
---

{% include video.html id="540jJuzC0Zo" poster="eslint-plugin-sfmc-intro" title="eslint-plugin-sfmc: mistakes in your AMPscript? Found." length="0:46" %}

Policy engine for SFMC code: unknown APIs, arity, Platform.Load order, ES3 limits, deprecated APIs, and `*-next` configs for Marketing Cloud Next migrations.

Pair with the Language Service and [prettier-plugin-sfmc](/tools/prettier-plugin-sfmc/). See the [toolchain article](/tools/language-service-eslint-prettier/).

## Run it on every pull request

Your Git server can run `npx eslint .` for every pull request and block the merge if it finds an error. These step-by-step guides also cover the access rights you need:

- **[Start here: prepare the project](https://github.com/JoernBerkefeld/eslint-plugin-mcdev/blob/main/docs/ci/README.md)**
- [GitHub](https://github.com/JoernBerkefeld/eslint-plugin-mcdev/blob/main/docs/ci/github.md)
- [GitLab](https://github.com/JoernBerkefeld/eslint-plugin-mcdev/blob/main/docs/ci/gitlab.md)
- [Bitbucket](https://github.com/JoernBerkefeld/eslint-plugin-mcdev/blob/main/docs/ci/bitbucket.md)
- [Jenkins, Azure Pipelines and others](https://github.com/JoernBerkefeld/eslint-plugin-mcdev/blob/main/docs/ci/jenkins.md)

The guides set up this plugin together with [eslint-plugin-mcdev](/tools/eslint-plugin-mcdev/), which checks the metadata of [mcdev](/tools/mcdev/) projects. If you do not use mcdev, prepare the project with [this short section](https://github.com/JoernBerkefeld/eslint-plugin-mcdev/blob/main/docs/ci/README.md#only-ampscript-and-ssjs-without-mcdev) instead. For Marketing Cloud Next, use the `*-next` configs there.

## Links

- [npm](https://www.npmjs.com/package/eslint-plugin-sfmc)
- [GitHub](https://github.com/JoernBerkefeld/eslint-plugin-sfmc)

[← All tools](/tools/)

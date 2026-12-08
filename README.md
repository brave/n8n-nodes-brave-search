![Banner image](https://user-images.githubusercontent.com/10284570/173569848-c624317f-42b1-45a6-ab09-f0ea3c247648.png)
# n8n-nodes-brave-search

This is an n8n community node. It lets you use the [Brave Search API](https://brave.com/search/api/) in your n8n workflows.

Power your search and AI apps with the fastest growing independent search engine since Bing. Access an index of billions of pages with a single call. Get started for free at https://brave.com/search/api/.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/reference/license/) workflow automation platform.

## Table of Contents

- [Installation](#installation)
- [Operations](#operations)
- [Credentials](#credentials)
- [Compatibility](#compatibility)
- [Usage](#usage)
- [Resources](#resources)
- [Development](#development)
- [Version history](#version-history)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation.

## Operations

Supported capabilities include _web_, _image_, _news_, and _video_ search, _place search_ for local points of interest, _spell check_, _query suggestions_, and pre-extracted _LLM context_ for AI agents and RAG pipelines.

## Credentials

An API key is required in order to issue calls to the Brave Search API. Get started for FREE with 1 query/second, and 2,000 queries/month. Sign up to retrieve your API key at https://brave.com/search/api/.

## Compatibility

Previously tested against n8n v1.93.0. The Docker dev setup tests the local build on n8n v3.5.4; see [Development](#development) for a known Community Nodes installation conflict.

## Usage

You should familarize yourself with the various _response objects_, to understand what data is provided by the API, and how to access individual insights. Response object formats are available in the Brave Search API documentation. For example, to understand how a standard Web Search response looks, you can visit https://api-dashboard.search.brave.com/app/documentation/web-search/responses.

## Resources

* [n8n community nodes documentation](https://docs.n8n.io/integrations/community-nodes/)
* [Brave Search API documentation](https://api-dashboard.search.brave.com/app/documentation/)

## Development

Build the node on your machine with pnpm and run n8n in Docker. Use Node.js 24 (as in CI), pnpm 11, and a running Docker engine with Docker Compose (included in Docker Desktop).

### Quick start

1. Install dependencies: `pnpm install`.
2. Build the node, start TypeScript watch mode, and launch the pinned n8n container: `pnpm run dev:full`.
3. Once n8n is ready, open http://localhost:5678. On first launch, create a local owner account, then add your [Brave Search credentials](#credentials).

`compose.yaml` pins the n8n version and mounts the built `dist/` directory read-only as a custom extension. To reload node or icon changes, press Ctrl+C in the `dev:full` terminal, rerun `pnpm run dev:full`, and refresh the editor once n8n is ready. This rebuilds both TypeScript and icons.

### Run the build and n8n separately

Run `pnpm build` once, then `pnpm dev` to watch TypeScript changes. In a separate terminal, choose how to run n8n:

- **Foreground:** Run `pnpm run dev:n8n` to start n8n and follow its logs. To reload changes, press Ctrl+C in that terminal and rerun the command.
- **Background:** Run `docker compose up -d`. Use `docker compose restart n8n` to reload changes and `docker compose stop` to stop n8n.

Before restarting n8n, wait for the TypeScript watcher to finish compiling, or run `pnpm build` if you changed an icon. Refresh the editor once n8n is ready.

The Compose volume retains workflows and credentials between runs. If port `5678` is already in use, set `N8N_DEV_PORT` to a free port before starting Compose and use that port in the editor URL.

If you already run n8n outside Docker, use `pnpm run dev:n8n:local` after building.

This setup uses SQLite and loads `CUSTOM.braveSearch` from the local build. You don't need to install the published package in this instance. On n8n 3.5.4, a fresh Community Nodes install of `@brave/n8n-nodes-brave-search` is rejected because n8n's bundled LangChain package already declares `braveSearchApi`. The local build still loads because custom extensions use a different loader.

To test community-package installation on PostgreSQL, use the Community Nodes manager in a separate PostgreSQL-backed n8n instance without the `dist/` mount. A successful search with the mounted node doesn't test package installation.

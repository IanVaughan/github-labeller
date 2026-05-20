# github-labeler

Simple Express app that manages QA labels on GitHub PRs via HTTP requests.

## Setup

```bash
npm install
```

## Usage

```bash
GITHUB_TOKEN=ghp_xxx PORT=3000 npm start
```

### Endpoint

```
GET /label?repo=owner/repo&pr=123&status=testing|ready|failed
```

### Status values

| Status | Adds | Removes |
|---------|------|---------|
| `testing` | `qa/testing` | `qa/failed` |
| `ready` | `qa/passed` | `qa/testing` |
| anything else | `qa/failed` | `qa/testing` |

### Examples

```bash
# PR enters QA
curl "localhost:3000/label?repo=myorg/myrepo&pr=42&status=testing"

# QA passed
curl "localhost:3000/label?repo=myorg/myrepo&pr=42&status=ready"

# QA failed
curl "localhost:3000/label?repo=myorg/myrepo&pr=42&status=failed"
```

## Environment variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GITHUB_TOKEN` | Yes | — | GitHub personal access token with repo scope |
| `PORT` | No | `3000` | Server port |

# AIRA Email Analyzer

Next.js testing UI for the AIRA email classification service. The browser sends
email metadata to this app's `POST /api/analyze` route; the route validates the
payload and calls AIRA `POST /v1/analyze/text` from the server.

This server-side bridge keeps the ML service URL and optional API key out of the
browser, and avoids browser CORS or mixed-content dependencies.

## Requirements

- Node.js 20.9 or newer
- A running AIRA ML service

## Local setup

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Environment variables:

| Variable | Required | Purpose |
|---|---|---|
| `AIRA_API_BASE_URL` | No | AIRA service URL; defaults to `http://127.0.0.1:8000` |
| `AIRA_API_KEY` | No | Server-only key forwarded as `X-API-Key` when configured |

## API flow

The form submits:

```json
{
  "from": "alice@company.com",
  "to": ["bob@company.com"],
  "cc": ["finance@company.com"],
  "subject": "Review proposal",
  "body": "Bob, please review the proposal and share feedback by Friday."
}
```

The UI renders AIRA's `overall` result and every row in
`participant_analysis`. The original AIRA response and legacy `signal` block are
also returned unchanged for backward compatibility.

## Quality gates

```bash
npm run lint
npm run build
```

## EC2 deployment

The checked-in files under `deploy/` run the standalone Next.js server on
`127.0.0.1:3000`. Nginx exposes it under the existing manager host at:

```text
http://dev-aira.novacommunicate.com/email-analyzer/
```

The service calls AIRA over localhost, so port 8000 remains private to the
machine. See [deploy/README.md](deploy/README.md) for installation and rollback.

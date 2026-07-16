# Poker Money Tracker

A statically exported Next.js dashboard hosted on GitHub Pages. A Cloudflare
Worker keeps the Monzo access token server-side and exposes only the transaction
data required by the dashboard.

## Security setup

Revoke every Monzo token previously committed to this repository before using
the application. Tokens in Git history and generated assets must be considered
compromised.

1. Install dependencies with `npm install`.
2. Confirm `ALLOWED_ORIGIN` in `worker/wrangler.jsonc`. It must not include the
   repository path because browser origins contain no path.
3. Authenticate Wrangler with `npx wrangler login`.
4. Add the Monzo token with
   `npx wrangler secret put MONZO_ACCESS_TOKEN --config worker/wrangler.jsonc`.
5. Generate a separate random dashboard token, for example with
   `openssl rand -base64 32`.
6. Store it with
   `npx wrangler secret put DASHBOARD_TOKEN --config worker/wrangler.jsonc`.
7. Deploy the proxy with `npm run worker:deploy`.
8. In the GitHub repository, add the Actions variable `NEXT_PUBLIC_API_URL` with
   `https://poker-money-tracker-api.derekwalton.workers.dev`.

The dashboard asks for `DASHBOARD_TOKEN` when opened. It keeps the value only in
React state, so refreshing or closing the tab clears it. The Monzo token is
never sent to the browser.

To rotate an expired Monzo access token, rerun step 4. No source-code change or
GitHub Pages deployment is required.

## Local development

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_API_URL` to the local or
deployed Worker URL. Create `worker/.dev.vars` containing:

```dotenv
MONZO_ACCESS_TOKEN="your-current-monzo-token"
DASHBOARD_TOKEN="your-dashboard-token"
```

Run the Worker and site in separate terminals:

```bash
npm run worker:dev
npm run dev
```

Localhost origins are accepted during development. Production requests are
restricted to `ALLOWED_ORIGIN` and require the dashboard bearer token.

## Deployment

Pushes to `main` build the static export and deploy it to GitHub Pages. The
workflow reads only the public Worker URL from the GitHub Actions variable;
neither secret is available during the frontend build.

Useful checks:

```bash
npm run lint
npm run build
npm run worker:deploy -- --dry-run
```

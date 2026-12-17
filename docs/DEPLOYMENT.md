# Deployment

The observatory is a static-first Next.js app. It ships as a build plus a
generated projection file; there is no runtime database or secret to configure.

## Prerequisites

- Node.js 20+
- Python 3.11+ (only to regenerate the projection snapshot)
- The private runtime database, if you are producing a fresh snapshot

## 1. Generate the projection snapshot

Run from the repository root. The exporter needs the private runtime, so point
`--config`, `--research` and `--evidence` at the private checkout as well:

```bash
python3 -m public_projection \
  --db <path-to-runtime.sqlite3> \
  --config <path-to-config.json> \
  --research <path-to-research-runs> \
  --evidence <path-to-evidence> \
  --out public/data
```

This writes `public/data/snapshot.json` and `manifest.json`. The
exporter opens the private database read-only and publishes only allowlisted
fields. If you do not have the database, copy an existing snapshot — but never
hand-edit published values to make a page look better.

## Current public projection (v2)

The legacy exporter above produces the archive contract, not the current dashboard. Follow [OBSERVATORY_V2.md](OBSERVATORY_V2.md) for the reviewed v2 publisher or digest-paired static artifact. Without either, the current dashboards explicitly show unavailable values. No runtime credentials or signing material are required or permitted.

## 2. Build

```bash
npm ci
npm run build
```

`next.config.ts` traces `public/data/**/*.json` into the build output, so the
snapshot is available to the server-rendered pages.

## 3. Verify before deploying

```bash
npm run typecheck     # tsc --noEmit
npm run test:unit     # contract tests against the published snapshot
npm run test:e2e      # Playwright smoke suite (desktop + mobile)
```

All three must pass. The contract suite is the security gate; a failure there
means the projection is publishing something it should not.

## 4. Deploy to Vercel

- Project root: repository root
- Framework preset: Next.js
- Build command: `npm run build`
- Output: `.next`
- Environment variables: none required for the site itself

The app is static-first; no server secrets are needed. If you later add a
`CONNECTED` read API, keep its credentials server-side only and never expose
them to the browser bundle.

## 5. Post-deploy checks

1. Load `/`, `/agents` and `/economy` and confirm the eight components, evidence mode, missing states and responsive navigation.
2. Confirm every `/desk`, `/explorer`, `/economy`, `/research`, `/system`,
   `/treasury`, `/docs` route responds.
3. Confirm response headers include the CSP from `next.config.ts`.
4. Confirm the published snapshot digest in `manifest.json` matches the file
   you intended to ship.
5. Confirm delivery consistency: `node scripts/verify-production.mjs --revision $(git rev-parse HEAD)` —
   performs multiple independent fetches of `/`, `/observatory` and `/docs` spread over
   minutes, requires a successful HTTP response and matching `iv-revision` on every
   fetch, and archives per-fetch headers (cache state, age, PoP) in timestamped JSON.
   For `STALE` or `MIXED`, compare the current production-domain assignment with the
   expected Ready deployment before attributing the discrepancy to edge caching.
   If the domain is still assigned to the previous deployment, promote the verified
   production deployment with release approval, then re-run the gate.
   [Vercel promotion and domain assignment](https://vercel.com/docs/deployments/promoting-a-deployment)

## Rollback

Deployments are immutable on Vercel. Roll back by promoting the previous
deployment. Because the site is static, a rollback also reverts the published
snapshot — so re-check the digest after rolling back.

## Observatory v2 Treasury Preview

Deploy the exact reviewed feature commit to **Preview**. Verify three public views with missing data, then exercise controlled PAPER cycle evidence using local browser interception or a separately authenticated read-only test publisher. The site accepts only the v2 projection or a matched immutable JSON/SHA-256 snapshot. Keep private ledgers and signing material outside the public tree. Production promotion and connecting a live publisher remain separate approvals.

## Connected Genesis Preview

Configure `OBSERVATORY_V2_READ_TOKEN` as a server-side secret. That is the only setting the connected read needs: the object key is a frozen constant in `lib/projection-store.ts` and the store is resolved from the credential by the official Vercel Blob SDK, so there is no URL to configure and no destination that can be pointed elsewhere. The credential is a read-write Blob token, which is the only static Blob credential Vercel issues; the store holds one sanitized projection object and nothing else. `OBSERVATORY_V2_READ_URL` is no longer read by the application and can be removed at the owner's discretion. The consumer requests a consistent Blob read. Keep these variables scoped to the feature branch's protected Preview during qualification. The private publisher overwrites one sanitized object every 45 seconds during the authorized window and records local checksums and interruption events. The storage token must be scoped to that dedicated store. Its write permissions never reach browser code or the private financial runtime.

Qualification follows an authenticated read of a terminal historical projection, rejection of a write to `/api/overview`, expiration of an interrupted active heartbeat, recovery after the next valid update and preservation of the final read-only snapshot. An expired active heartbeat is unavailable. A verified terminal field record stays historical even after the update loop ends. Keep the Treasury countdown disabled for historical data. [Vercel private Blob](https://vercel.com/docs/vercel-blob/private-storage) · [Consistent private reads](https://vercel.com/changelog/vercel-blob-now-supports-consistent-reads-on-private-storage)

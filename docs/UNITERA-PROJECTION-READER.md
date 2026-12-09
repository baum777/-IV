# UNITERA projection reader — IV-MASTER-CLOSURE-002

Status: implementation candidate, not operationally qualified. Base 4367857ac3fe25f384e5d761ba46209465dc095f.

The existing /api/overview validation and freshness contract remains authoritative. Select
`OBSERVATORY_V2_STORAGE_BACKEND=UNITERA` and configure only the dedicated read-only access
key and secret in the server-side Vercel Preview environment. Do not copy publisher keys.
The fixed path is https://blob.uniterasystems.com/iv-public-projection/observatory-v2.json
(region garage, SigV4, path-style); GET only, no redirect, no cache, 4.5-second deadline,
1 MB streaming bound. No automatic fallback to Blob or historical data on connected failure.
The response schema is still validated by readHostedProjection; this does not authenticate
the producer's payload independently of the storage identity. The next route poll is the
retry boundary, not a tight retry loop.

Explicit rollback: set VERCEL_BLOB with its existing dedicated projection-store token,
or select SNAPSHOT for a digest-paired static artifact. Retain the prior deployment and token.
Without selector, existing Blob/snapshot behavior is retained unless S3 variables are set.

Qualification gates (not executed here):
- npm ci, npm run test:unit, npm run typecheck, npm run build, npm run test:e2e.
- Preview: actual read-only credential; independent verify GET succeeds and writes/other
  buckets are denied; publish an operator-authorized distinctly synthetic fixture without
  overwriting production state; verify validated /api/overview and sanitized missing/invalid/
  interrupted states. No raw private payload in logs.
- Bind and verify publisher, production cutover and rollback only after owner-approved gates.
  Observe ten uninterrupted minutes of advancing timestamps (<120 s freshness); separately
  qualify failure and recovery. No claims of completed migration or field operation.


## Integrity and public readback qualification

The UNITERA writer supplies S3 metadata sha256; the reader requires x-amz-meta-sha256
and compares it with a streaming SHA-256 of the original bytes before JSON acceptance.
The gateway must preserve that response header. Existing objects without metadata fail
closed; do not repair them by arbitrary overwrite. This is integrity consistency, not
an independent producer signature. Vercel Blob rollback remains compatible.
The /api/overview response exposes X-IV-Projection-Backend, X-IV-Deployment-Revision
(when the deployment provides a valid commit SHA), and X-IV-Projection-SHA256 only for
accepted connected objects. These are service-reported observations, not independent
attestation. Match the raw digest with the private publisher journal and authenticated
storage readback, and match the deployment revision with provider metadata before declaring
cutover qualified. No new public body fields, credentials or private runtime records.

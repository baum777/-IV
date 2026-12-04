# Public / private publication boundary

This repository is the canonical public presentation and documentation layer. The private TATD runtime remains the authoritative source of operational and financial evidence.

## Responsibilities

| Public repository | Private runtime |
| --- | --- |
| Landing page, whitepaper, public roadmap, branding | Agent execution, provider access, private memory, governance |
| Read-only Observatory, consumer contracts, approved snapshots | Market ingestion, simulation, research, economic ledger |
| Public summaries and reviewed status | Raw records, credentials, financial authority, custody |

The existing exporter code may be retained as a public projection reference. Execute any export involving private inputs only in a trusted environment. Do not copy private source trees or data into the public repository.

## Publication lifecycle

Private runtime → allowlisted projection → validation and redaction → reviewed snapshot or qualified read-only endpoint → public consumer.

Only explicitly approved data crosses this boundary. Do not publish raw prompts, responses, private strategies, database files, secrets, provider receipts, signing material or sensitive custody information. Do not connect the website directly to a private database or expose write endpoints.

The [legacy Observatory contract](OBSERVATORY_V1.md) and [current v2 public contract](OBSERVATORY_V2.md) define the connected transport and stale/unavailable behavior. A live publisher binding and current operational evidence must be verified before an active state is shown. A valid static snapshot is historical evidence, not a live feed.

Public docs must distinguish architecture targets, implemented capabilities and field-qualified capabilities. No automatic synchronization of private source or unrestricted file copying. Review publication changes in a pull request before merging. Deployment and token launch remain separate actions.

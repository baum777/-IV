# Public Observatory v2

The public site is a read-only three-view presentation with seven primary sections:
Overview (identity, flywheel), Agents (four entities, comparative performance, cognitive activity), Economy (capital metabolism, token sustainability and health). The existing /desk and legacy snapshot remain accessible as archive surfaces. Do not mix their old USD-cent/Solana values with the Elysium/HYPE economic books.

## Target policy, not operational evidence

Planned trading fee 5%; actual eligible creator revenue split 20% developer, 56% trading, 16% intelligence, 8% operations. Eligible realized agent profit after costs and loss recovery: 40% retained, 10% reserve, 35% buyback/liquidity, 15% buyback/burn. W02 receives 60%; the direct token allocation is 50% of total eligible profit, not 50% of W02. The 90-day reserve is a protection threshold; earmarking does not authorize spending. Legacy surplus percentages apply only to genuinely unallocated surplus. No promised appreciation, token-holder profit rights, or return.

## Data boundary

Canonical consumer schema: [lib/public-v2.ts](../lib/public-v2.ts). Exact version tatd.public-observatory.v2. All unlisted fields are rejected, including raw prompt/response, keys and private memory. A valid schema does not attest truth: the private producer must separately review and authorize each public field. Only sanitized summaries and public identifiers are allowed. Never publish reasoning traces, request payloads, private keys or internal paths. Do not read the trading database from the website.

GET /api/overview accepts either:
* Reviewed immutable artifact public/data/observatory-v2.json and matching lowercase hex SHA-256 digest in public/data/observatory-v2.sha256.
* Operator-configured HTTPS read-only source via OBSERVATORY_V2_READ_URL and OBSERVATORY_V2_READ_TOKEN (server only; no redirects; 4s timeout; 1 MB maximum). The source returns the raw v2 projection object; the public route returns {mode,data} or {mode,reason}.

The browser polls every 15 seconds. A connected publication/active heartbeat expires after 120 seconds; an active session also expires at its declared endsAt. Historical snapshots never animate an active status. No silent fallback to the legacy snapshot or a fixture. Absent values remain null/omitted, shown as a dash; explicit zero is shown only when published. Empty arrays do not assert zero trades or outcomes. Timestamp and revision identify the projection; snapshot digest proves byte integrity, not origin.

## Producer handoff

The private runtime remains the authoritative source. Codex must implement or bind a reviewed projection adapter to the current canonical runtime, independent of this presentation branch. The current local trial.observatory.json shape is not assumed to be compatible. Do not copy raw reports or the private repository. Until a v2 publisher is approved and connected, the new dashboards intentionally show unavailable data.

- Four stable identities M01 FIRE, M02 WATER, M03 AIR, M04 EARTH. Model/provider are observed dynamic bindings, not identity.
- Portfolio scope is PAPER or REAL independently for each agent. HYPE atomic values are signed/unsigned base-10 strings (18 decimals); chart geometry is approximate but numeric readout is exact. Return and drawdown are integer basis points. The optional combined.paper/real.returnBps is the upstream flow-adjusted aggregate; individual returns are never averaged. Net PnL/return must be calculated upstream with deposits, withdrawals and treasury allocation treated consistently; do not infer performance from equity. Historical points must be real observations in the stated scope; gaps are not invented. UTC ISO timestamps.
- Economic aggregates are REAL only. Creator fees, eligible profit, treasury NAV and sustainability values are HYPE atomic strings; use null if asset conversion is unqualified. Operating inflows and actual expenditure are nonnegative USD cents over the same explicitly bounded period. ESSR = eligible unrestricted operating inflows / actual operating expenditure, undefined for zero or missing denominator. Restricted token budgets are excluded. Treasury NAV must be net of liabilities and include only qualified valuations. Reserve days are supplied by the ledger, not computed from assumed costs.
- Wallets use explicit chain IDs and only public addresses. Balance is native HYPE on the declared chain, not total portfolio NAV. Do not use Solana addresses in this contract.
- Sustainability allocation and execution are separate. Settled transactions require a chain transaction hash. Explorer links are optional, reviewed HTTPS links ending in the exact transaction hash or contract address; the producer must verify that the explorer actually belongs to the declared chain. IV decimals are explicit, not assumed. Report supply reduction only after verified permanent burn, not a transfer or LP lock. LP NAV is not LP revenue.
- Health and cognition events carry observation time. Only an independently validated shadow assessment is called accepted. SKIP is not a winning trade. Publish concise approved summaries only. Execution details and evidence state remain attributable.

Minimal blank example (not a production artifact):
```json
{"version":"tatd.public-observatory.v2","publishedAt":"2026-12-04T00:00:00.000Z","sourceRevision":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","agents":[],"events":[],"health":[]}
```

This branch does not authorize token launch, deployment, paid inference, real trades, burns, buybacks, wallet funding, publication of private data, or connection to an unreviewed publisher.

## Treasury cycle extension

Optional `treasury` carries a scoped UTC schedule, observation time, operational state, exact HYPE capital fields, lifetime evidence, and up to 48 cycle summaries. `intervalSeconds` is exactly 10800. Every scheduled timestamp aligns to a three-hour UTC boundary. PAPER cannot carry a real native wallet balance, verified on-chain cycle evidence or transaction references. Any published REAL transaction proof supplies a chain ID and matching hash.

An authenticated connected response and current Treasury observation are required for an active countdown. A snapshot retains history without an active timer. Future evaluation times describe scheduled checks only. Missing cycle or financial evidence remains unavailable.

An optional `agents[].paper.openPositions` array contains a public token address, attributable entry time, exact token quantity and decimals, and the fee-inclusive HYPE entry cost in wei. Interpreting market exposure, current equity or unrealized PnL requires an independently qualified mark. The position cost remains available when those marks are unavailable. A connected active session requires a fresh published snapshot and worker heartbeat. An authenticated terminal field projection can remain a historical snapshot after the publisher stops.

## Optional funded intelligence extension

The optional `intelligence` object records owner-approved public session aggregates, separately from actual or simulated market portfolios. All money fields ending in Nusd are nonnegative decimal integer strings representing nano-USD (9 decimals). Authorized budget is not the account balance. Reconciled costs, reservations, and unresolved requests must come from the authoritative ledger; do not infer missing values or mark unknown costs as zero. The public consumer calculates unallocated authorized budget only with all three values and zero unresolved requests, and clamps a negative display to zero while disclosing an overrun. This number confers no spending authority. Runway is optional, a producer estimate based on measured costs, and must be omitted when the funding state is not qualified or unknown obligations remain. Publish observation time, execution scope, profile, and financial state explicitly. D01/D02/D03 are shared decision resources, not agent identities or wallet owners. Their mode and qualification are observed, not preferred target bindings. No raw account balance, keys, individual provider receipts, or private prompts are required. Older projections without this extension remain valid. Coordinate with the private producer before enabling publication.

## Revenue bootstrap and launch record

Optional `intelligence.bootstrap` reports REAL eligible W01B creator receipts in nano-USD, gross checkout quote, attributable settled credits, state and up to four timestamped verified milestones. The threshold is exactly 5000000000 nano-USD. Amounts are not inferred from wallet balance, volume, or paper profit. The canonical private producer must convert its micro-USD advisory observations exactly (multiply by 1000), preserve finalized creator-receipt attribution, verify checkout costs and settlement, and emit the milestone history from persistent ledger evidence. Do not mark a permanent transition from an intended model or credit balance alone. Missing data remains unavailable; optional fields preserve existing producer compatibility. No payment or dispatch authority is conferred by this projection.

Optional `token.launch` and the separately reviewed static `lib/launch-record.json` support finalized chain 99901 Montra launch evidence: token address, launch transaction, finalized observation time, block, decimals, supply at observation, optional canonical v4 pool ID (bytes32), actual fee and verified explorer links. The static record starts as null and can be populated only after independent verification of the owner-supplied CA, chain, factory/launch event, bytecode, token metadata, receipt finality and pool/fee-recipient configuration. Never use a symbol lookup as proof, never fill guessed fields. The static record remains historical evidence when runtime publication is unavailable, not a heartbeat. A conflicting runtime token address suppresses the launch display. Before binding the CA in the private pipeline, use the same verified chain-specific token/pool evidence and retain self-trading and authorization controls. No production release or real transaction is authorized here.

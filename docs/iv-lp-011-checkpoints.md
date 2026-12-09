# IV-LP-011 / Living Economy — checkpoint ledger

Status: PHASE_3_EPISTEMIC_ADAPTER_UNIT_QUALIFIED / INTEGRATION_PENDING / NOT_RELEASE_QUALIFIED
Baseline: 8bdaf13c35c840b2cf7a4ea964b82981cc1ae88e
First integrated frontend candidate: 46444b27385faed3e345a11db4f714099a8619f3
Regression test commit: 9d3a8bf3e336af2342679d260042c196a4db0737
Phase 2 integrated code: f2cf7f60862fb9c348d387cb76ae0d8e1c738448
Phase 2 extended tests: 657fe2bd434993e1d66a032edc78e7c1e9f03da1
Phase 2 reviewed candidate: 09178d042b37c3cdc23c8d402d00dc6227f4a13e

## LE-00 reconciliation
- Vercel project forgedfromwood/tatd-observatory, Git source baum777/-IV; baseline preview 4E9YWMX5Xcu2PoBygkphkWnvdckG READY, not production.
- app/page.tsx renders components/public/narrative.tsx. Section flywheel is the integration point.
- lib/public-v2.ts exports identities, creatorPolicy, profitPolicy, lifecycleDisplay and validated PublicReading. M01 FIRE / M02 WATER / M03 AIR / M04 EARTH. Creator 20/56/16/8 and profit 40/10/35/15 agree with baum777/baum-os main: projects/TATD/docs/launch-readiness/iv/IV_TOKENOMICS_POLICY.md (qualification snapshot, not adoption). Use frontend policy exports; no independent percentage literals in new component.
- Existing projection includes bounded events (id, at, source, scope, stage, evidence) and independent lifecycle timestamps. It does not expose a complete causal event graph, per-event integrity proof or replay recording manifests. A current publication alone cannot authorize motion. PublicDataProvider handles invalid/stale/interrupted input. No new runtime or publisher interface required for L0.
- Design: monochrome, structural SVG + semantic HTML, conditional feedback dashed. Phase 2 uses finite CSS/SVG policy explanations; Canvas2D/WAAPI deferred to qualified event motion.
- Prior allocations initially retained; phase 2 consolidates the duplicate allocation panels into Living Economy, keeps the nominal fee caveat and SustainabilityChain, and derives the sustainability share from the existing profit policy exports.

## Tickets
LE-00 #11; LE-01 #12; LE-02 #13; LE-03 #14; LE-04 #15; LE-05 #16; LE-06 #17; LE-07 #18.

## Owner checkpoints
Do not check a box solely because code exists. Pending gates need tests/readback and exact candidate evidence.

### Structural
- [ ] All six organs understandable without animation — implemented, browser verification pending (#12)
- [ ] Both economic streams complete and separate — implemented, browser verification pending (#12)
- [ ] No paper-to-real-profit connection — implemented, visual review pending (#12)
- [ ] Canonical identity mapping preserved — imports verified, browser verification pending (#12)

### Epistemic
- [ ] Liveness independent per domain — seven lifecycle domains resolved independently using canonical helpers; isolated unit tests pass; UI integration/browser regression pending (#15)
- [ ] Duplicate events do not produce duplicate impulses — conservative candidate deduplication and watermark tested; not connected to a renderer, impulse regression pending (#15/#17)
- [ ] No automatic replay substitution offline — isolated intake regression passes for offline/invalid/stale/snapshot and reconnection; browser acceptance pending (#15/#16)
- [ ] Invalid and stale evidence handled correctly — resolver and intake unit tests pass using test doubles; canonical public-v2 browser integration regression added, unexecuted (#15)

### Interaction
- [ ] System Explorer fully operable — native buttons, five views and explicit policy walkthrough implemented; browser qualification pending (#14)
- [ ] Evidence Inspector shows provenance — source revision, publishedAt, domain timestamps, published event ID, original time, source, scope and recorded evidence status; no signature or causal lineage inferred; browser qualification pending (#14)
- [ ] Reduced motion and keyboard operation — CSS reduced-motion fallback and native buttons implemented; browser verification pending (#13/#14)
- [ ] No horizontal overflow at 320px — responsive CSS and test added, unexecuted (#14)

### Technical
- [x] Policy values from canonical source — new scene imports public-v2.ts policy arrays, totals derived; compared with repository policy snapshot; no changes to policy.
- [x] No runtime or authority change — exact GitHub compare at 09178d0: six files confined to frontend, tests, docs and branch-only CI; no runtime, financial authority, wallet or policy file changed (#18). Revalidate at final release.
- [ ] No idle rendering loops — phase 2 source review confirms no scene timers, requestAnimationFrame, effects, fetch writes or infinite CSS; browser measurement pending (#13)
- [ ] Performance and browser regression measured — not executed (#18)

### Release
- [ ] No synthetic demo telemetry in production — synthetic records confined to Playwright route fixtures; final bundle audit pending (#18)
- [ ] L1 and L2 independently qualified or clearly inactive — explicit inactive reasons in UI source; no replay manifest and no qualified per-event provenance; browser verification pending (#16/#17)
- [ ] Evidence-bound release report — this is preliminary, final report pending (#18)
- [ ] Owner review prepared — final review pending (#18)

## Evidence and limits
Phase 1 integrated code and ledger previews are READY. Phase 2 integrated UI commit f2cf7f60 is READY on Vercel (deployment dpl_Gh48hP4agAAxGSPua7ro3avvTnqZ). Vercel reports build readiness only; no rendered browser or performance qualification claimed. No production promotion, runtime activation, policy adoption, real settlement or economic result claimed.


## Phase 2 execution record — 2026-12-09
- LE-01: directional structural paths, reject branch, individual orbital outlines; duplicate allocation panels removed while retaining fee caveat and sustainability chain. Browser and visual acceptance remain open.
- LE-02: explicit Genesis point/line/triangle/tetrahedron, governed action, learning, creator allocation and profit allocation walkthroughs. Static structure remains visible. One-shot SVG/CSS overlays use 120/240/480 ms tokens, no automatic activity or idle scene render loop; reduced motion suppresses overlays. No global scroll-driven choreography or Canvas2D yet.
- LE-03: five focus views plus agent/stage-filtered inspection of OBSERVED or VERIFIED public event records. No synthetic production event, no inferred integrity or automatic replay. Native controls and responsive CSS; browser qualification open.
- LE-07: five Playwright cases (desktop/mobile configuration), including 320px, offline fallback, keyboard, finite motion, reduced motion and recorded event filtering. A branch-only secret-free GitHub Actions workflow runs typecheck, unit, build and browser regressions. Run 48227161789 reported FAILURE; job 148041631721 returned no steps; log retrieval failed with BlobNotFound. Root cause and actual test execution unknown. Container GitHub access also failed DNS. No passing test result inferred.
- Evidence: [Vercel integrated UI preview](https://tatd-observatory-a8p3e3j3a-forgedfromwood.vercel.app/), [build inspector](https://vercel.com/forgedfromwood/tatd-observatory/Gh48hP4agAAxGSPua7ro3avvTnqZ), [CI run](https://github.com/baum777/-IV/actions/runs/48227161789), [candidate diff](https://github.com/baum777/-IV/compare/8bdaf13c35c840b2cf7a4ea964b82981cc1ae88e...09178d042b37c3cdc23c8d402d00dc6227f4a13e).
- Formal ledger: 2/20 checked by source/diff review; remaining gates open. LE-01–03 remain open until browser acceptance. LE-04–06 remain scoped follow-up. No production release authorized.


## Phase 3 execution record — 2026-12-09
- LE-04: `lib/living-economy-evidence.mjs` and typed declaration implement seven independent published domain states. The UI resolver uses existing `lifecycleDisplay` and `freshAt`; no duplicate freshness policy, API or publisher. Domain strip and inspector distinguish current, historical, inactive, degraded, stale, unavailable, invalid, offline and unverified evidence. These labels do not imply execution or motion.
- Candidate intake is a pure, read-only module, not yet mounted on an event renderer. Initial/reconnected/revised publications are baseline only; domain resumption is quiet. Stable source IDs are deduplicated across polls and revisions; timestamp watermark is retained across outages and backward publications. A bounded 4096-ID ledger locks rather than evicts. Rejected/observed-only, REAL, stale, future, ambiguous EXECUTION/OUTCOME, or blocked-domain records cannot become motion candidates. No receipt, causal chain, authority result or knowledge revision is inferred from broad stages.
- Local isolated test execution: Node v22.16.0, `node --test tests/unit/living-economy-evidence.test.mjs`: **8 passed / 0 failed / 0 skipped**. Exact Git blobs verified after reconstructing the fetched files: adapter `8e599c0567ea55b95b78088e941783da63ff9d08`, tests `9068103566158752547a33e048588433da48e743`, candidate `a5f42a1995c09d0be1fff46dde2251ab9b2f4a28`. Test doubles cover resolver/intake logic only; no full repo test result asserted. Six Playwright cases exist; the added domain isolation/invalid-projection browser case is unexecuted.
- Vercel exact code/test candidate `a5f42a19` was READY (deployment `dpl_3NjVfPM553CpkhXaY2i9zaAZ9KrF`). Follow-up UI copy commit `f8c814605971c436c6558907ef9f73a10a795036` explains explicit L1/L2 blockers. This follow-up must receive its own build and browser evidence.
- CI runs `48227408316` and `48228692690` report FAILURE; job 148046755149 has no steps and log retrieval returns BlobNotFound. GitHub direct clone still fails DNS. No root cause inferred. Browser/whole-repo unit/typecheck/performance qualification remains blocked.
- LE-05/06: no qualified versioned recording manifest and no verified stable event identity/integrity contract for motion. Both remain intentionally inactive. The candidate intake does not authorize or play events. Financial or runtime authority is unchanged.
- Exact reviewed diff at a5f42a19: 19 commits ahead / 0 behind baseline; nine files confined to frontend library, component, tests, docs and branch-only CI. Formal owner checklist remains **2/20**; eight isolated logic tests are additional scoped evidence, not release gates.
- Evidence: [exact integrated preview](https://tatd-observatory-lctdc3rjp-forgedfromwood.vercel.app/#flywheel), [Vercel build](https://vercel.com/forgedfromwood/tatd-observatory/3NjVfPM553CpkhXaY2i9zaAZ9KrF), [CI run](https://github.com/baum777/-IV/actions/runs/48228692690), [candidate diff](https://github.com/baum777/-IV/compare/8bdaf13c35c840b2cf7a4ea964b82981cc1ae88e...a5f42a1995c09d0be1fff46dde2251ab9b2f4a28).

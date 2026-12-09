# IV-LP-011 / Living Economy — checkpoint ledger

Status: PHASE_5_RENDERER_SCOPED_QUALIFIED / TRUST_AND_FULL_BROWSER_QUALIFICATION_PENDING / NOT_RELEASE_QUALIFIED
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
- [ ] Duplicate events do not produce duplicate impulses — candidate intake, motion planner and renderer deduplication unit-tested; isolated DOM lifecycle checks pass; authentic-source and full page integration pending (#15/#17)
- [ ] No automatic replay substitution offline — isolated intake regression passes; playback requires explicit PLAY and independently trusted replay record; no replay-to-current conversion; browser acceptance pending (#15/#16)
- [ ] Invalid and stale evidence handled correctly — resolver and intake unit tests pass using test doubles; canonical public-v2 browser integration regression added, unexecuted (#15)

### Interaction
- [ ] System Explorer fully operable — native buttons, five views and explicit policy walkthrough implemented; browser qualification pending (#14)
- [ ] Evidence Inspector shows provenance — source revision, publishedAt, domain timestamps, published event ID, original time, source, scope and recorded evidence status; no signature or causal lineage inferred; browser qualification pending (#14)
- [ ] Reduced motion and keyboard operation — CSS reduced-motion fallback and native buttons implemented; browser verification pending (#13/#14)
- [ ] No horizontal overflow at 320px — responsive CSS and test added, unexecuted (#14)

### Technical
- [x] Policy values from canonical source — new scene imports public-v2.ts policy arrays, totals derived; compared with repository policy snapshot; no changes to policy.
- [x] No runtime or authority change — exact GitHub compare at 09178d0: six files confined to frontend, tests, docs and branch-only CI; no runtime, financial authority, wallet or policy file changed (#18). Revalidate at final release.
- [ ] No idle rendering loops — finite WAAPI renderer has no idle render loop; replay timer runs only during explicit visible playback; isolated browser cleanup passed, full landing-page measurement pending (#13)
- [ ] Performance and browser regression measured — not executed (#18)

### Release
- [ ] No synthetic demo telemetry in production — synthetic records confined to Playwright route fixtures; final bundle audit pending (#18)
- [ ] L1 and L2 independently qualified or clearly inactive — independent dormant replay/current renderer bridges implemented; no approved recording/batch source supplied by NarrativeLanding; isolated DOM regression passes, full landing-page verification pending (#16/#17)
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


## Phase 4 execution record — 2026-12-09
- LE-05/06: new `lib/living-economy-playback.mjs` plus type declaration. Versioned `iv.visual-recording.v1` contract, SHA-256 verification of exact UTF-8 bytes against a separately approved descriptor (never derived from the payload in production), strict event shape, unique IDs, ordered original UTC timestamps and a private in-memory verified-object brand. REPLAY accepts PAPER/LOCAL_FORK only; CURRENT_BATCH accepts PAPER only. Unsupported stages, synthetic/real scope, unverified events and tampered bytes rejected. This is a digest-binding primitive, not a deployed signer or trust registry.
- Replay primitives are explicit PLAY/PAUSE/RESET; no autoplay. Original times retained, hidden playback pauses, reduced-motion suppresses impulses but keeps records. Current motion planner separately matches every candidate to the verified batch (ID, timestamp, scope, revision, source, agent, stage and domain). Freshness/domain gate, deduplication, per-frame limit 12 (max 32), 480ms commands and bounded 4096-ID ledger; excess matching current candidates consumed rather than replayed. A future renderer must enforce concurrent particle budget, cancellation and visibility. No running timers or motion renderer integrated.
- New seven Node tests use actual WebCrypto SHA-256 against Node crypto test descriptors. Combined LE-04/05/06 exact-file execution under Node v22.16.0: **15 passed / 0 failed / 0 skipped**, 120.541195ms. Git blob readback matched adapter 8e599c0567ea55b95b78088e941783da63ff9d08, adapter tests 9068103566158752547a33e048588433da48e743, playback 9d89f98598f73d1d8ebaa1562177cf9b36811875, playback tests c77aea31d2bf0ae08a89a8d04be3211641baeb86. Synthetic fixtures confined to tests; no production descriptor/recording supplied.
- UI shows separate L0 available / L1 inactive / L2 inactive availability panel. No nonfunctional play controls, no fallback to historical motion. Seven Playwright scenarios now authored; still unexecuted. Global scroll choreography, live canvas/WAAPI rendering, trust source integration, seek/speed controls, accessibility and performance qualification remain open.
- Prior integrated preview ada0f620 READY; phase 4 primitive code 876b9aa6 READY. Latest UI/test candidate f7c166785364d37388944ba48e74b8e3ab310c10 was QUEUED at last observation (deployment dpl_F7wbnE1efRRSw1kF5Br88Euo5dc7). CI run 48228941401 failed, job 148047581761 had no steps and log retrieval returned BlobNotFound; latest CI run 48229874743 also reports FAILURE. Full browser/whole-repo test status not established.
- Candidate diff f7c16678: 28 commits ahead / 0 behind baseline; twelve files confined to frontend, tests, docs and branch-only CI. Formal owner checklist remains **2/20**; 15 isolated tests are scoped evidence only. No main merge, production promotion, runtime, financial authority or policy change.
- Evidence: [primitive build](https://vercel.com/forgedfromwood/tatd-observatory/A2cpwDRzJEpkHQMM2koRqQyXef4V), [new UI/test build](https://vercel.com/forgedfromwood/tatd-observatory/F7wbnE1efRRSw1kF5Br88Euo5dc7), [CI](https://github.com/baum777/-IV/actions/runs/48229874743), [candidate diff](https://github.com/baum777/-IV/compare/8bdaf13c35c840b2cf7a4ea964b82981cc1ae88e...f7c166785364d37388944ba48e74b8e3ab310c10).


## Phase 5 execution record — 2026-12-09
- Reconciliation: PR #19 had already been merged outside this phase. New main baseline `53e25ab14e18cbeb49c0817339c2f63118df7cdd`; Vercel production deployment `dpl_DbCwZLkgJQWRobGEw7ycQ3ASDH6y` reports READY. Phase 5 uses new branch `work/iv-lp-011-phase5-renderer` based on that exact merge. No main/production changes made in this phase.
- LE-05: explicit replay seek and 0.5x/1x/2x/4x speeds; seeking pauses, emits no skipped impulses, and retains source time. Conditional React replay control mounts only with a verified recording object, starts an active-only 120ms playback clock on explicit play, and pauses/clears on viewport exit, pause, reset or seek as applicable. No source is provided by the public landing page.
- LE-06: immutable planner-issued commands carry private object admission; the SVG/WAAPI renderer rejects forged commands and wrong modes. Finite 480ms local highlights do not imply causal execution or economic transfers. Concurrent active limit 12 at <=700px and 32 otherwise; overflow is consumed without backlog. IntersectionObserver, visibilitychange, reduced-motion and disposal stop effects; domain-specific cancellation is exposed. Current renderer has bounded 4096-ID dedupe. Passive React bridge requires independently verified CURRENT_BATCH plus exact connected projection revision/publication and current domain eligibility; first/reconnected publications remain quiet. Replay takes exclusive visual precedence. No new endpoint, trust descriptor, signed manifest, current-batch provider or runtime mutation.
- Exact local Node v22.16.0 regression: **21 passed / 0 failed / 0 skipped**, 103.358377ms. Compared local Git blob hashes with repository: playback `566de34c92f757a7493a64b65ee622f6d2db1dd6`, renderer `87c9b6361c5baafc83faab1135b291c6ddbe7d33`, renderer tests `34b6d89cf90649c2f6051f96cd3f7ed84aa57ecc`; prior adapter/test and playback-test blobs unchanged. The six new cases cover seek/speed, forged and duplicate commands, concurrent budget, cancellation/disposal and verified kind.
- Actual isolated Chromium 144.0.7559.96 offline DOM harness: **8/8 scoped checks** at 320px and 1440px (cap and finite cleanup, reduced-motion cancellation, offscreen cancellation, no backlog on return/disposal at each width). Network navigation to the local test server was blocked by the environment (ERR_BLOCKED_BY_ADMINISTRATOR), so the harness used about:blank setContent, the module source with a blob-URL import substitution, and a test-only SHA-256 bridge to Python hashlib because about:blank has no native WebCrypto. Genuine native WebCrypto is tested in Node. The equivalent Playwright harness is persisted in `tests/e2e/living-economy-renderer.spec.ts`; the repository's complete Playwright suite was not run here. These are isolated renderer checks, not whole-page overflow, WCAG, FPS or end-to-end source qualification.
- Vercel integrated UI/bridge candidate `f4a3f877ca18307c119d0cfca29e0e92dae7b874` reports READY as preview (target null). Test harness candidate `b5c512af359f2b76a6e91b15110ee0e66cb94329` was BUILDING at observation. New work-branch-only CI trigger and targeted renderer suite configured. CI run `48231799679` reports FAILURE; job 148057202203 has no accessible steps, logs return BlobNotFound. Root cause and full suite result unknown.
- Phase 5 code/test diff at b5c512af: 15 commits ahead / 0 behind new main baseline, eleven frontend/test/CI files. Both L1 and L2 remain explicitly inactive in actual landing integration; no synthetic production data, no authority or economic policy change. Formal owner checklist remains **2/20**; 21 unit and eight isolated browser checks are scoped evidence, not the formal release acceptance. Full page visual regression, keyboard/WCAG, 320px overflow, performance/FPS/bundle audit, independently qualified trusted replay and current batches, owner review and remaining scroll choreography are still open.
- Evidence: [production baseline](https://github.com/baum777/-IV/commit/53e25ab14e18cbeb49c0817339c2f63118df7cdd), [preview build](https://vercel.com/forgedfromwood/tatd-observatory/DNaLktcmpnFfsuBcAdoP8y2CAfNe), [preview](https://tatd-observatory-h0vs2z3i8-forgedfromwood.vercel.app/#flywheel), [CI](https://github.com/baum777/-IV/actions/runs/48231799679), [reviewed diff](https://github.com/baum777/-IV/compare/53e25ab14e18cbeb49c0817339c2f63118df7cdd...b5c512af359f2b76a6e91b15110ee0e66cb94329).

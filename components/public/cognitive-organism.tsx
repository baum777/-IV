"use client";
import Link from "next/link";
import { domainLabel, projectionLabel, projectionReason, evidenceTime } from "./landing-presentation";
import { useEffect, useId, useRef, useState } from "react";
import { createReplay, type VerifiedRecording } from "@/lib/living-economy-playback.mjs";
import { EvidenceReplayControls } from "./evidence-replay-controls";
import { useCurrentEvidenceMotion } from "./use-current-evidence-motion";
import { identities, lifecycleDisplay, freshAt, type PublicReading } from "@/lib/public-v2";
import styles from "./living-economy.module.css";
import { VISUAL_DOMAINS, resolveVisualDomains } from "@/lib/living-economy-evidence.mjs";

const organs = [
  { id: "perception", name: "Perception", description: "Market discovery, evidence and opportunity qualification.", x: 180, y: 29 },
  { id: "cognition", name: "Cognition", description: "Four equal identities interpret shared evidence independently.", x: 180, y: 126 },
  { id: "authority", name: "Authority", description: "Decision assessment is distinct from deterministic risk and financial admission. Rejected proposals stop at the gate.", x: 180, y: 222 },
  { id: "execution", name: "Execution", description: "Bounded paper orders, independent portfolios and reconciled outcomes.", x: 180, y: 285 },
  { id: "learning", name: "Learning", description: "Outcome attribution, reflection and revision of individual knowledge.", x: 57, y: 126 },
  { id: "economy", name: "Economy", description: "Separate conditional creator revenue and qualified external profit allocations. Policy detail lives under Economic Metabolism.", x: 303, y: 126 },
] as const;
type Organ = typeof organs[number]["id"];
const views = [
  { id: "system", name: "System", organs: ["perception", "cognition", "authority", "execution", "learning", "economy"] },
  { id: "cognition", name: "Cognition", organs: ["perception", "cognition", "authority"] },
  { id: "learning", name: "Learning", organs: ["cognition", "execution", "learning"] },
  { id: "economy", name: "Economy", organs: ["economy"] },
  { id: "evidence", name: "Evidence", organs: [] },
] as const;
const explanations = {
  genesis: "Point → line → triangle → tetrahedron. Four equivalent identities, not a hierarchy.",
  cognition: "Shared perception → independent cognition → assessment → authority → paper execution. Admission is mandatory; no action is implied.",
  learning: "Paper outcome → attribution → reflection → individual knowledge revision. This illustrates the target relationship, not a completed revision.",
} as const;
type Explanation = "genesis" | "cognition" | "learning";
const points = [[180, 77], [124, 162], [236, 162], [188, 130]] as const;
export function CognitiveOrganism({ reading, now, replay = null, currentBatch = null, walkthrough, onExplain, motionAllowed }: { reading: PublicReading | null; now: number; replay?: VerifiedRecording | null; currentBatch?: VerifiedRecording | null; walkthrough: { kind: string | null; animate: boolean } | null; onExplain: (kind: string | null) => void; motionAllowed: boolean }) {
  const evidenceLayer = useRef<SVGGElement>(null);
  const currentLayer = useRef<SVGGElement>(null);
  const qualifiedReplay = createReplay(replay) !== null;
  const [view, setView] = useState<typeof views[number]["id"]>("system");
  const [eventSelection, setEventSelection] = useState<{ id: string; fingerprint: string } | null>(null);
  const [agent, setAgent] = useState("ALL");
  const [stage, setStage] = useState("ALL");
  const arrowId = useId();
  const changeView = (next: typeof views[number]["id"]) => { setView(next); onExplain(null); };
  const selected = views.find((v) => v.id === view)!;
  const active = (id: Organ) => (selected.organs as readonly string[]).includes(id);
  const data = reading && reading.mode !== "UNAVAILABLE" ? reading.data : null;
  const domains = resolveVisualDomains(reading, now, lifecycleDisplay, freshAt);
  const qualifiedCurrent = useCurrentEvidenceMotion({ reading, now, domains, batch: currentBatch, layerRef: currentLayer, replayActive: qualifiedReplay });
  const events = (data?.events ?? []).filter((e) => e.evidence === "VERIFIED" || e.evidence === "OBSERVED").filter((e) => (agent === "ALL" || e.agent === agent) && (stage === "ALL" || e.stage === stage)).slice().sort((a, b) => Date.parse(b.at) - Date.parse(a.at) || a.id.localeCompare(b.id));
  const fingerprint = (event: typeof events[number]) => JSON.stringify([data?.sourceRevision, reading?.mode, event]);
  const event = events.find((e) => e.id === eventSelection?.id && fingerprint(e) === eventSelection.fingerprint);
  useEffect(() => {
    if (eventSelection && !event) setEventSelection(null);
  }, [eventSelection, event]);
  const selectEvent = (id: string) => {
    const row = events.find((e) => e.id === id);
    setEventSelection(row ? { id: row.id, fingerprint: fingerprint(row) } : null);
  };
  return (
    <section className={styles.scene} aria-label="The cognitive organism" data-replay-state={qualifiedReplay ? "available" : "inactive"} data-current-motion-state={qualifiedCurrent ? "gated" : "inactive"}>
      <p>Shared perception. Independent minds. Governed action. Empirical evolution. Defined architecture, not proof of operational activity.</p>
      <div className={styles.domainStrip} aria-label="Independent evidence freshness">{VISUAL_DOMAINS.map((key) => (
        <div key={key} data-domain={key} data-liveness={domains[key].status}>
          <span>{key}</span>
          <strong>{domainLabel(domains[key].status)}</strong>
        </div>
      ))}</div>
      <p className={styles.note}>Domain status describes published evidence, not motion or trading authority. Current evidence alone does not activate L2.</p>
      <nav aria-label="System explorer" className={styles.controls}>{views.map((v) => (
        <button type="button" key={v.id} aria-pressed={view === v.id} onClick={() => changeView(v.id)}>{v.name}</button>
      ))}</nav>
      <div className={styles.explainControls} role="group" aria-label="Explain policy relationships">
        <span>Architecture walkthrough · user-triggered, not runtime activity</span>
        {([["genesis", "Genesis geometry"], ["cognition", "Governed action"], ["learning", "Learning cycle"]] as const).map(([kind, label]) => (
          <button type="button" key={kind} aria-pressed={walkthrough?.kind === kind} onClick={() => onExplain(kind)}>{label}</button>
        ))}
        <p role="status" className={styles.explanation}>{walkthrough?.kind && walkthrough.kind in explanations ? explanations[walkthrough.kind as Explanation] : "Select a relationship to inspect its defined structure."}</p>
      </div>
      {/* N01/IV-LP-012 §03: the relationship list leads the diagram so the structure is understood before the picture. */}
      <div className="iv-audit-relationship-list">
        <h4>How the system works</h4>
        <ol>
          <li>Shared market perception → four independent cognitive identities.</li>
          <li>Assessment → deterministic risk and financial admission → governed paper execution.</li>
          <li>Paper outcomes → attribution → reflection → individual knowledge revision.</li>
          <li>Economic allocations follow separate conditional policies; paper outcomes do not enter the real economy.</li>
        </ol>
      </div>
      <div className={styles.layout}>
        <figure className={styles.figure}>
          <svg viewBox="0 0 360 330" role="img" aria-labelledby="le-svg-title" aria-describedby="le-svg-desc">
            <title id="le-svg-title">Six organs of the cognitive economy</title>
            <desc id="le-svg-desc">Perception leads to four independent minds, then authority and bounded paper execution. Learning feeds knowledge back to cognition. Economy is separate and conditional. No paper profit enters the real economy.</desc>
            <defs>
              <marker id={arrowId} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L8 4L0 8Z" fill="#aaa" /></marker>
            </defs>
            <g fill="none" stroke="#424242"><circle cx="180" cy="126" r="95" strokeDasharray="3 5" /><circle cx="180" cy="126" r="66" /></g>
            <g stroke="#aaa" fill="none" strokeWidth="1.3"><path d="M180 44V60" markerEnd={"url(#" + arrowId + ")"} /><path d="M180 175V208" markerEnd={"url(#" + arrowId + ")"} /><path d="M180 236V271" markerEnd={"url(#" + arrowId + ")"} /><path d="M180 77 124 162 236 162 180 77 188 130 124 162 236 162 188 130" /><path d="M130 285H57V141" markerEnd={"url(#" + arrowId + ")"} /><path d="M104 126H110" strokeDasharray="4 4" markerEnd={"url(#" + arrowId + ")"} /><path d="M256 126H250" strokeDasharray="4 4" markerEnd={"url(#" + arrowId + ")"} /></g>
            <g fill="#e8e8e8">{[[180, 64], [180, 208], [180, 271], [106, 126], [57, 141], [252, 126]].map(([x, y]) => (
              <circle key={x + ":" + y} cx={x} cy={y} r="2" />
            ))}</g>
            {organs.filter((o) => o.id !== "cognition").map((o) => (
              <g key={o.id} opacity={active(o.id) ? 1 : 0.65}>
                <rect x={o.x - 47} y={o.y - 14} width="94" height="28" rx="2" fill="#141414" stroke={o.id === "authority" ? "#eee" : "#777"} strokeDasharray={o.id === "economy" ? "4 3" : undefined} />
                <text x={o.x} y={o.y + 4} fontSize="10" textAnchor="middle" fill="#eee">{o.name.toUpperCase()}</text>
              </g>
            ))}
            <g opacity={active("cognition") ? 1 : 0.65}>{identities.map((a, i) => (
              <g key={a.id}>
                <circle cx={points[i][0]} cy={points[i][1]} r="17" stroke="#aaa" fill="#101010" />
                <text x={points[i][0]} y={points[i][1] + 3} fontSize="10" textAnchor="middle" fill="#eee">{a.id}</text>
              </g>
            ))}</g>
            <g aria-hidden="true" fill="none" stroke="#888" strokeWidth=".8" strokeDasharray="2 4">{points.map(([x, y]) => (
              <circle key={x + ":" + y} cx={x} cy={y} r="23" />
            ))}</g>
            <g aria-hidden="true" stroke="#ccc" fill="none"><path d="M227 222H253V243" /><path d="M249 239L257 247" /><path d="M257 239L249 247" /><text x="263" y="247" stroke="none" fill="#bbb" fontSize="8">REJECT</text></g>
            {motionAllowed && walkthrough?.animate && walkthrough.kind !== null && ["genesis", "cognition", "learning"].includes(walkthrough.kind) && (
              <g key="motion-overlay" aria-hidden="true" data-policy-motion="" className={styles.motionOverlay} fill="none" stroke="#fff" strokeWidth="2">
                {walkthrough.kind === "genesis" ? (
                  <>
                    <circle className={styles.genesisPoint} cx="180" cy="77" r="5" fill="#fff" />
                    <path className={styles.genesisLine} d="M180 77L124 162" pathLength="1" />
                    <path className={styles.genesisTriangle} d="M180 77L124 162L236 162Z" pathLength="1" />
                    <path className={styles.genesisSolid} d="M180 77L188 130L124 162M188 130L236 162" pathLength="1" />
                  </>
                ) : (
                  <path className={styles.trace} d={walkthrough.kind === "cognition" ? "M180 44V60M180 175V208M180 236V271" : "M130 285H57V141M104 126H110"} pathLength="1" />
                )}
              </g>
            )}
            <text x="180" y="195" textAnchor="middle" fontSize="9" fill="#ccc">INDEPENDENT COGNITION</text>
            <text x="180" y="317" textAnchor="middle" fontSize="10" fill="#ccc">PAPER ONLY · NO REAL PROFIT EDGE</text>
            <g ref={evidenceLayer} aria-hidden="true" pointerEvents="none" data-evidence-layer="replay" />
            <g ref={currentLayer} aria-hidden="true" pointerEvents="none" data-evidence-layer="current" />
          </svg>
          <figcaption>Solid: defined relationship. Dashed: conditional feedback. Authority: mandatory gate.</figcaption>
          {qualifiedReplay && replay && <EvidenceReplayControls key={replay.sha256} recording={replay} layerRef={evidenceLayer} />}
        </figure>
        <div className={styles.inspector} aria-label="System details">
          {view === "evidence" ? (
            <>
              <h4>Public evidence inspector</h4>
              <p>Validated projection metadata; not event-level receipts or proof of autonomous execution.</p>
              <dl className={styles.metadata}>
                <div>
                  <dt>Projection</dt>
                  <dd>{projectionLabel(reading)}{reading?.mode === "UNAVAILABLE" ? " · " + projectionReason(reading) : ""}</dd>
                </div>
                <div>
                  <dt>Source revision</dt>
                  <dd>{data?.sourceRevision ?? "Unavailable"}</dd>
                </div>
                <div>
                  <dt>Published at</dt>
                  <dd>{evidenceTime(data?.publishedAt) ?? "Unavailable"}</dd>
                </div>
              </dl>
              <dl className={styles.metadata}>{VISUAL_DOMAINS.map((key) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{domains[key].status}{domains[key].sourceState ? " · " + domains[key].sourceState : ""}<br /> {evidenceTime(domains[key].observedAt) ?? "No observation timestamp"}</dd>
                </div>
              ))}</dl>
              <h4>Published event records</h4>
              <p>Recorded scope and evidence status are shown as published. No event is played automatically, and no per-event signature or causal lineage is inferred.</p>
              <div className={styles.filters}>
                <label>Agent<select aria-label="Agent" value={agent} onChange={(e) => { setAgent(e.target.value); setEventSelection(null); }}>
                  <option value="ALL">All agents / system</option>
                  {identities.map((a) => <option key={a.id} value={a.id}>{a.id} · {a.name}</option>)}
                </select></label>
                <label>Stage<select aria-label="Stage" value={stage} onChange={(e) => { setStage(e.target.value); setEventSelection(null); }}>
                  <option value="ALL">All stages</option>
                  {["OBSERVATION", "HYPOTHESIS", "DECISION", "EXECUTION", "OUTCOME", "REFLECTION", "ASSESSMENT"].map((s) => <option key={s}>{s}</option>)}
                </select></label>
              </div>
              {events.length ? (
                <>
                  <label className={styles.eventPicker}>Event record<select aria-label="Event record" value={event?.id ?? ""} onChange={(e) => selectEvent(e.target.value)}>
                    <option value="">Select a published event</option>
                    {events.map((e) => <option key={e.id} value={e.id}>{e.at} · {e.agent ?? "System"} · {e.stage}</option>)}
                  </select></label>
                  {event && (
                    <dl className={styles.metadata}>
                      <div><dt>Event ID</dt><dd>{event.id}</dd></div>
                      <div><dt>Original observation</dt><dd>{event.at}</dd></div>
                      <div><dt>Record freshness</dt><dd>{reading?.mode === "SNAPSHOT" ? "Historical snapshot" : Date.parse(event.at) <= now && freshAt(event.at, now) ? "Within freshness window" : "Not current"} · No motion authorized</dd></div>
                      <div><dt>Source / scope</dt><dd>{event.source} · {event.scope}</dd></div>
                      <div><dt>Evidence status</dt><dd>{event.evidence}</dd></div>
                      <div><dt>Summary</dt><dd>{event.summary}</dd></div>
                      <div><dt>Projection revision</dt><dd>{data?.sourceRevision}</dd></div>
                    </dl>
                  )}
                </>
              ) : (
                <p>No eligible published event records for this selection.</p>
              )}
            </>
          ) : (
            <>
              <h4>{selected.name} / architecture</h4>
              <dl className={styles.details}>{organs.filter((o) => active(o.id)).map((o) => (
                <div key={o.id}><dt>{o.name}</dt><dd>{o.description}</dd></div>
              ))}</dl>
            </>
          )}
        </div>
      </div>
      <div className={styles.identities} role="region" aria-label="Four canonical identities">{identities.map((a) => (
        <div key={a.id}><span>{a.id}</span><strong>{a.name}</strong></div>
      ))}</div>
      <p className={styles.note}><Link href="/docs#playback">Evidence and playback methodology →</Link></p>
    </section>
  );
}

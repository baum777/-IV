"use client";
import Link from "next/link";
import { domainLabel, projectionLabel, evidenceTime } from "./landing-presentation";
import { useEffect, useRef, useState } from "react";
import { createReplay, type VerifiedRecording } from "@/lib/living-economy-playback.mjs";
import { EvidenceReplayControls } from "./evidence-replay-controls";
import { useCurrentEvidenceMotion } from "./use-current-evidence-motion";
import { identities, lifecycleDisplay, freshAt, type PublicReading } from "@/lib/public-v2";
import styles from "./living-economy.module.css";
import { VISUAL_DOMAINS, resolveVisualDomains } from "@/lib/living-economy-evidence.mjs";
import {organs,views,type Organ} from "./anatomy-model";
import {AnatomyDiagram} from "./anatomy-diagram";
import "./anatomy.css";

const explanations = {
 genesis:"Point → line → triangle → tetrahedron. Four equivalent identities, not a hierarchy.",
 cognition:"Shared perception → independent decision → deterministic admission → authorized PAPER or REAL. Meta-intelligence is advisory and non-blocking; no action is implied.",
 learning:"Observed PAPER or REAL outcome → attribution → reflection → individual knowledge revision. This illustrates the target relationship, not a completed revision.",
 trace:"Conceptual relationship trace only. No live activity is simulated."
} as const;
type Explanation=keyof typeof explanations;
function OrganFields({organ}:{organ:typeof organs[number]}){
 return <><p className="iv-anatomy-purpose">{organ.purpose}</p>{([["Inputs",organ.inputs],["Processes",organ.process],["Outputs",organ.outputs]] as const).map(([label,items])=><div key={label} className="iv-anatomy-field"><h4>{label}</h4><ul>{items.map(item=><li key={item}>{item}</li>)}</ul></div>)}<div className="iv-anatomy-field"><h4>Relationships</h4><p>{organ.links}</p></div><div className="iv-anatomy-boundary"><h4>Qualification boundary</h4><p>{organ.boundary}</p></div></>;
}
export function CognitiveOrganism({ reading, now, replay = null, currentBatch = null, walkthrough, onExplain, motionAllowed }: { reading: PublicReading | null; now: number; replay?: VerifiedRecording | null; currentBatch?: VerifiedRecording | null; walkthrough: { kind: string | null; animate: boolean } | null; onExplain: (kind: string | null) => void; motionAllowed: boolean }) {
  const evidenceLayer = useRef<SVGGElement>(null);
  const currentLayer = useRef<SVGGElement>(null);
  const qualifiedReplay = createReplay(replay) !== null;
  const [view, setView] = useState<typeof views[number]["id"]>("system");
  const [eventSelection, setEventSelection] = useState<{ id: string; fingerprint: string } | null>(null);
  const [agent, setAgent] = useState("ALL");
  const [stage, setStage] = useState("ALL");
  const [organ,setOrgan]=useState<Organ>("cognition");
  const [zoom,setZoom]=useState(false);
  // IV-WEB-003 P02: the anatomy diagram inherits the global theme instead of
  // carrying its own forced dark palette.
  const diagramTheme=typeof document!=="undefined"?(document.documentElement.dataset.theme==="light"?"light":"dark"):"dark";
  const [sequence,setSequence]=useState(0);
  const changeView = (next: typeof views[number]["id"]) => { setView(next); setOrgan(views.find(v=>v.id===next)!.defaultOrgan); onExplain(null); };
  const selected = views.find((v) => v.id === view)!;
  const focused=organs.find(o=>o.id===organ)!;
  const selectOrgan=(id:Organ)=>{setOrgan(id);if(view==="evidence")setView("system");onExplain(null);};
  const trace=(kind:Explanation)=>{if(view==="evidence"){setView("system");setOrgan("cognition");}setSequence(n=>n+1);onExplain(kind);};
  const motion=motionAllowed&&view!=="evidence"&&walkthrough?.animate&&walkthrough.kind&&walkthrough.kind in explanations?walkthrough.kind:null;
  const message=walkthrough?.kind&&walkthrough.kind in explanations?explanations[walkthrough.kind as Explanation]:"Select an organ or trace a relationship.";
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
  return <section className="iv-anatomy iv-reading-surface" aria-label="The cognitive organism" data-replay-state={qualifiedReplay?"available":"inactive"} data-current-motion-state={qualifiedCurrent?"gated":"inactive"}>
 <div className="iv-anatomy-intro"><div><p className="iv-anatomy-kicker">03 / THE COGNITIVE ORGANISM</p><h2 id="organism-title" data-iv-architecture-reveal="">Four minds.<br/><span>One interconnected system.</span></h2></div><div className="iv-anatomy-copy"><p>THE FOURTH is designed as a sovereign cognitive organism. Four persistent identities interpret shared market evidence independently, make their own decisions and evolve their strategies, models and tools within delegated authority.</p><p>Individual PAPER experiments and separately authorized REAL activity are intended to run in parallel. An independent meta-intelligence challenges hypotheses and abstracts shared knowledge without veto or command authority. Agents may evolve their use of resources and governance through evidence. Financial markets are the first application domain.</p><p className="iv-anatomy-qualification">Constitution v2 target architecture, not proof of autonomous operation. No model-weight training, validated trading edge or guaranteed performance improvement is implied.</p></div></div>
 <div className="iv-anatomy-how"><div><p className="iv-anatomy-kicker">READ THE STRUCTURE</p><h3>How the system works</h3></div>{[["Information","Perception → Cognition"],["Independent action","Decision → Admission → PAPER / REAL"],["Learning feedback","Outcomes → Learning → Cognition"],["Resource path","Qualified inflows → Economy → System"]].map(([label,value],i)=><div key={label}><p className="iv-anatomy-kicker">0{i+1} / {label}</p><p>{value}</p></div>)}</div>
 <div className="iv-anatomy-explorer">
 <div className="iv-anatomy-top"><p className="iv-anatomy-kicker">IV / ORGANISM EXPLORER</p><span className="iv-anatomy-model">CONSTITUTION V2 / TARGET</span></div>
 <nav className="iv-anatomy-tabs" aria-label="System explorer">{views.map(v=><button type="button" key={v.id} aria-pressed={view===v.id} onClick={()=>changeView(v.id)}>{v.name}</button>)}</nav>
 <div className="iv-anatomy-view-intro"><div><p className="iv-anatomy-kicker">{selected.caption}</p><h3>{selected.description}</h3></div>{view!=="evidence"&&<button type="button" className="iv-anatomy-trace" onClick={()=>trace("trace")}><span aria-hidden="true">▷ </span>Trace relationships</button>}</div>
 <details className="iv-anatomy-walkthrough"><summary>Architecture walkthrough</summary><div role="group" aria-label="Explain policy relationships">{([["genesis","Genesis geometry"],["cognition","Governed action"],["learning","Learning cycle"]] as const).map(([kind,label])=><button type="button" key={kind} aria-pressed={walkthrough?.kind===kind} onClick={()=>trace(kind)}>{label}</button>)}</div></details>
 <p className="iv-anatomy-feedback" role="status">{message}</p>
 <div className="iv-anatomy-workspace">
  <figure className="iv-anatomy-visual" data-diagram-theme={diagramTheme} suppressHydrationWarning>
  <div className="iv-anatomy-visual-head"><p className="iv-anatomy-kicker">SYSTEM ANATOMY / FIG. 03</p><div><button type="button" className="iv-anatomy-zoom" aria-pressed={zoom} onClick={()=>setZoom(!zoom)}>{zoom?"Fit diagram":"Zoom diagram"}</button></div></div>
  <div className={"iv-anatomy-scroll"+(zoom?" is-zoomed":"")} tabIndex={zoom?0:undefined} aria-label={zoom?"Scrollable enlarged diagram":undefined}><AnatomyDiagram active={selected.organs} activeEdges={selected.edges} selected={organ} onSelect={selectOrgan} paper={diagramTheme==="light"} motion={motion} sequence={sequence} evidenceLayer={evidenceLayer} currentLayer={currentLayer}/></div>
 <figcaption className="iv-anatomy-legend"><span><i/>Defined relationship</span><span><i className="conditional"/>Conditional relationship</span></figcaption><p className="iv-anatomy-diagram-note">Conceptual architecture. Meta-intelligence is optional advisory, not an admission gate. PAPER and REAL require separate authorization. No live activity is simulated.</p>
 {qualifiedReplay&&replay&&<div className="iv-anatomy-replay"><EvidenceReplayControls key={replay.sha256} recording={replay} layerRef={evidenceLayer}/></div>}
 </figure>
 <aside className="iv-anatomy-inspector" aria-label="Context inspector">
 {view==="evidence"?<><p className="iv-anatomy-kicker">CONTEXT INSPECTOR / EVIDENCE</p><h3>Public evidence inspector</h3>
              <p>Validated projection metadata; not event-level receipts or proof of autonomous execution.</p>
              <dl className={styles.metadata}>
                <div>
                  <dt>Projection</dt>
                  <dd>{projectionLabel(reading)}{reading?.mode === "UNAVAILABLE" ? " · " + reading.reason : ""}</dd>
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
                  <dd>{domainLabel(domains[key].status)}{domains[key].sourceState ? " · " + domains[key].sourceState : ""}<br /> {evidenceTime(domains[key].observedAt) ?? "No observation timestamp"}</dd>
                </div>
              ))}</dl>
              <h3>Published event records</h3>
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
 <p className="iv-anatomy-boundary">Historical Replay: {qualifiedReplay?"Qualified recording available":"No qualified recording"}. Verified Event Motion: {qualifiedCurrent?"Qualified current evidence; admission required":"No qualified current evidence"}.</p></>:<>
 <p className="iv-anatomy-kicker">CONTEXT INSPECTOR / {focused.n}</p><div className="iv-anatomy-picker" role="group" aria-label="Select organ">{organs.map(o=><button type="button" key={o.id} aria-pressed={o.id===organ} onClick={()=>selectOrgan(o.id)}><span>{o.n}</span> {o.name}</button>)}</div>
 <h3 className="iv-anatomy-organ-name">{focused.name}</h3><OrganFields organ={focused}/>
 </>}
 <div hidden={view!=="evidence"} className="iv-anatomy-domains"><h3>Independent domains</h3><div className={styles.domainStrip} aria-label="Independent evidence freshness">{VISUAL_DOMAINS.map(key=><div key={key} data-domain={key} data-liveness={domains[key].status}><span>{key}</span><strong>{domainLabel(domains[key].status)}</strong></div>)}</div><p>Domain status describes published evidence, not trading authority.</p></div>
 </aside>
 </div>
 <details className="iv-anatomy-alternative"><summary>Read the complete architecture / six-organ text alternative</summary><div className="iv-anatomy-text-grid">{organs.map(o=><article key={o.id}><p className="iv-anatomy-kicker">{o.n} / {o.name}</p><h3>{o.name}</h3><OrganFields organ={o}/></article>)}</div><div className={styles.identities} role="region" aria-label="Four canonical identities">{identities.map(a=><div key={a.id}><span>{a.id}</span><strong>{a.name}</strong></div>)}</div></details>
 <div className="iv-anatomy-foot"><span>ARCHITECTURAL MOTION · EXPLICIT, FINITE, NOT LIVE</span><Link href="/docs#playback">Evidence and playback methodology →</Link></div>
 </div>
 </section>;
}

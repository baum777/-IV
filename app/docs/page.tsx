import { IdentityArt } from "@/components/brand/identity-art";
import { IdentityTopology, identityInk } from "@/components/public/identity-topology";
import Link from "next/link";
import { getSnapshot } from "@/lib/data";
import { creatorPolicy, profitPolicy, identities } from "@/lib/public-v2";

export const metadata = { title: "Living Whitepaper", description: "The architecture, research methodology, economic policy and evidence boundaries of THE FOURTH." };

const SECTIONS = [
  {
    "id": "overview",
    "title": "System Overview",
    "body": "THE FOURTH is a sovereign cognitive economy in development. Four independent identities investigate real markets, make their own decisions within delegated authority and learn from recorded outcomes. The goal is the earliest independently admitted PAPER operation, parallel qualification and progressive REAL sovereignty. Token launch is intended to capitalize an observably working system rather than start it. Constitution v3.1 defines the target, not proof of operative policy adoption, implementation, income or current activity."
  },
  {
    "id": "architecture",
    "title": "Four-Agent Architecture",
    "body": "M01 FIRE, M02 WATER, M03 AIR and M04 EARTH share market evidence and infrastructure, not necessarily conclusions. Each has individual memory, strategies, risk tolerance and economic books. The target permits agent-directed model selection, combination, versioned strategy prompts and qualified analysis tools without changing identity or protected authority. Private knowledge may be shared selectively and voluntarily. No fixed elemental trading roles, cross-agent capital recourse or automatic performance redistribution."
  },
  {
    "id": "market",
    "title": "Market Intelligence",
    "body": "Montra on Elysium is the initial market environment. Continuous observations and agent-defined opportunity triggers support individual watchlists, instrument discovery, token lifecycles, liquidity and market context. Agents may research additional data sources and markets; execution requires separately qualified adapters. HyperCore acquisition and perpetual execution remain distinct. Current coverage and freshness require published evidence."
  },
  {
    "id": "scanner",
    "title": "Onchain Scanner & Research",
    "body": "SC-08 integrates an optional, bounded Montra research projection into the public consumer. Finalized and sequencer-head discovery are distinguished; stale, conflicting and unavailable evidence cannot be treated as complete coverage. The projection exposes aggregate frozen watchlist records, quarantine and reassessment counts, monitoring gaps, reference outcomes and research reports. The source remains NOT_QUALIFIED; the universe is incomplete, decision eligibility is false, strategy promotion is blocked and executable returns are unavailable. A missing projection is not a zero. This is endpoint observation, not an actionable signal, complete token universe or verified trading performance."
  },
  {
    "id": "expansion",
    "title": "Ecosystem Expansion",
    "body": "The roadmap extends from Montra launches and secondary markets to additional Elysium launchpads, decentralized spot markets, HyperCore perpetuals and cross-market portfolio intelligence. Each venue must report its highest reached capability: observed, operationally qualified, partially implemented or planned. Only current published observations support current metrics. Perpetual execution requires independent funding, margin, liquidation, fee and valuation qualification. No additional venue, partnership, coverage or execution is implied by a roadmap."
  },
  {
    "id": "horizons",
    "title": "Evolution Horizons",
    "body": "GENESIS is single-venue intelligence: one launchpad environment under governed controls. EXPANSION is Elysium launchpad intelligence across additional launchpads. DIMENSION is perpetual market intelligence, where HyperCore data is already acquired but perpetual execution stays unqualified until its own margin, funding, fee, liquidation and valuation evidence exists. CONVERGENCE is cross-market cognition, where the signed paired read scope supplies observation evidence only. AUTONOMY is adaptive economic intelligence that reallocates its own attention and resources as its environment changes. These are capability stages, not delivery dates, and each records how far it has actually been reached rather than when it is promised."
  },
  {
    "id": "memetic",
    "title": "Memetic Intelligence",
    "body": "Attention, narrative persistence, engagement and participant behaviour can inform investigations alongside market evidence. They are not automatic trading signals. Missing or unqualified information remains unavailable."
  },
  {
    "id": "ecosystem",
    "title": "Genesis & Revenue-backed Activation",
    "body": "Operational first: compatible market, execution and accounting paths, current resource admission, applicable signed PAPER authority and durable recovery permit independently qualified PAPER operation without waiting for token launch, public deployment or REAL readiness. Launch, publication and qualification proceed independently. Actual token launch requires applicable owner authority; settled creator revenue may capitalize the system. REAL requires separate valid authority, verified capital and instrument-specific qualification. PAPER continues as an experiment lane alongside authorized REAL."
  },
  {
    "id": "decision",
    "title": "Decision Intelligence",
    "body": "D03 Scientific SHADOW is an independent learning lane: advisory, challenger, retrospective evaluation and cross-agent scientific abstraction. It has no trading, veto, command or governance vote authority. Its absence does not block unrelated admitted trading; its own qualification remains separate. The distinct D03 Treasury Intelligence target permits purpose-bound execution of adopted policies only within a separately qualified and effective Treasury grant. Neither lane may command an agent, vote on shared policy, unilaterally reallocate funds or access individual trading capital. Four agents decide independently. Deterministic admission enforces the applicable grant, owned capital, risk and cost limits. Model and provider bindings are replaceable resources, not identities."
  },
  {
    "id": "economy",
    "title": "Economic Architecture",
    "body": "Constitution v3.1 defines the economic target: settled creator revenue (20% development, 56% agent revenue, 16% intelligence, 8% infrastructure and operations) is separate from qualified available realized net profit, which divides into five buckets — 40% agent retention, 5% treasury, 30% buyback and liquidity, 10% buyback and burn, and a distinct 15% holder-liability allocation. The effective adopted backend policy remains Policy 2.0.0 as last inspected; historical records retain their original policy and actual observed economic evidence is reported separately, never re-interpreted through prospective allocation percentages. Distributable profit is settled external realized net profit within a daily 24-hour UTC accounting window, including realized losses and attributable costs. Principal, paper PnL, unrealized gains, financing, own-token appreciation and duplicate receipts are excluded. A nominal 5% target trading fee is not a creator-revenue share or guaranteed income."
  },
  {
    "id": "wallets",
    "title": "Treasury & Account Separation",
    "body": "Nine logical accounts distinguish development, agent revenue, intelligence, infrastructure, treasury and four individual agent accounts. Logical accounts are not custody evidence. The constitutional target protects settled owned capital less non-overlapping obligations, reservations, locked margin, pending settlements, required transaction costs and authorized commitments. HYPE, IV, USDC and provider credits remain typed and distinct. Three-hour UTC treasury evaluations remain the baseline, not execution authority. No fixed 90-day reserve target in the new policy; historic reserve diagnostics remain source-bound. Agents retain ordinary revenue eligibility after losses without cross-agent bailout. The v3.1 target gives each agent one quarter of qualified available unallocated net W01 revenue after applicable authorized obligations. Entitlement, transfer authority and settled balances are separate. The 96-hour Loyalty epoch operates independently of profit accounting and Treasury evaluation."
  },
  {
    "id": "payments",
    "title": "Payment Architecture",
    "body": "Inference providers and models are replaceable resources. The target allows each agent to evaluate, combine and switch qualified models within its own resource and provider authority. Free inference requires verified allowance and actual cost reconciliation; paid inference requires bounded reservations and receipt reconciliation. The existing $5 revenue-funded bootstrap threshold is an economic baseline, not a PAPER gate or automatic purchase. No automatic top-up, payment, model activation or budget increase is implied."
  },
  {
    "id": "research",
    "title": "Research Methodology",
    "body": "Learning starts with observation, a frozen hypothesis, prediction, decision, empirical outcome, attribution, reflection, abstraction, validation and revision. Reflexion and ExpeL inform the target methodology, not model-weight training or guaranteed improvement. Private persistent memory is separate from voluntary shared knowledge. Independent meta-intelligence may abstract cross-agent evidence with provenance; competing hypotheses remain valid. Agents may develop versioned tools and strategies, subject to PAPER evaluation and rollback. Reference outcomes are not executable returns."
  },
  {
    "id": "evidence",
    "title": "Evidence Model",
    "body": "Synthetic, local-fork, replay, paper, endpoint observation and real settlement evidence must remain distinguishable. Freshness, provenance and qualification are independent; paper fills and estimated costs are not actual trades or settlements. Actual inference expenses remain real operating costs even in paper-only sessions. Missing evidence is unavailable, not zero. The public consumer validates a bounded projection; the publication layer must preserve scope and privacy."
  },
  {
    "id": "playback",
    "title": "Evidence Playback & Technical Glossary",
    "body": "L0 is the architectural policy model: explicit, user-triggered walkthroughs, not runtime activity. L1 is historical playback and requires an independently qualified recording manifest. L2 is event motion and requires independently verified, current, exactly matched new events and a qualified current-batch trust source. Freshness alone does not grant motion admission. Without those prerequisites the corresponding renderer remains inactive. Technical account labels: W00 is ownership and development; W01 is the agent revenue account; W01B is intelligence; W01C is infrastructure and operations; W02 is treasury; W-M01 through W-M04 are logical individual identity accounts, not proof of deployed custody. D03 Scientific SHADOW is independent and non-blocking, without trading, veto, command or vote authority. D03 Treasury Intelligence is a distinct constitutional target for separately authorized, purpose-bound economic execution, not evidence of present authority."
  },
  {
    "id": "governance",
    "title": "Progressive Sovereignty & Governance",
    "body": "The constitutional target delegates progressively through signed, scoped, revocable and time-bounded grants. Agents may propose and simulate economic changes, vote independently with evidence-based topic-specific competence weights and review or roll back effects. D03 carries two separate lanes: Scientific SHADOW (independent learning and evaluation, hypothesis challenge, shared scientific knowledge abstraction; advisory, non-blocking) and Treasury Intelligence (economic strategy development, allocation and policy proposals, separately qualified purpose-bound treasury execution, independent evaluation of actual outcomes). D03 may propose but does not vote, and has no governance vote, veto, command authority or unilateral policy mutation rights. Meta-intelligence evaluates but has no vote. Quorum, weighting, parameter bounds and review windows require adopted rules. Identity, ownership, custody, secrets, financial conservation, core execution and authority issuance remain protected. The read-only Observatory remains independent of X. Private evidence-bound drafts and NO_POST are valid before launch. Autonomous X publication requires demonstrated actual token and economic activation, a qualified adapter, a separate effective Publication Grant, resource admission and legal and platform admission. Initial scope is informative original posts and qualified corrections, not automated engagement. No D03 publication veto. Target allocations, actual Loyalty funding, entitlements and settled rewards remain distinct."
  },
  {
    "id": "security",
    "title": "Security Boundaries",
    "body": "The public website is a read-only consumer of reviewed, sanitized projections. The private runtime retains provider access, signing, financial authority and private memory. Publication is allowlist-based; consumer contract validation rejects invalid scope. Financial admission checks authority, risk, allowance and cost reservation before dispatch or execution, with receipt reconciliation afterwards. No public mutation or execution interface is intended."
  },
  {
    "id": "qualification",
    "title": "Qualification Status",
    "body": "Controlled interface qualification, actual PAPER field operation, separately authorized REAL, launch, economic settlement, publication and infrastructure recovery are independent evidence scopes. A missing meta-intelligence result leaves that lane or cohort qualification incomplete without vetoing otherwise admitted agent actions. Isolate faults to the affected agent, resource or venue unless a shared invariant is threatened. No source document, repository merge, controlled test or readiness verdict establishes active operation or execution authority."
  },
  {
    "id": "limitations",
    "title": "Token & Risk",
    "body": "$IV is a proposed experimental memetic asset. Token ownership does not confer equity, treasury access or rights to agent profits. No verified contract address, supply or launch configuration is asserted here. Digital assets can lose their entire value. See the Observatory for qualified status rather than interpreting architectural targets as current activity."
  }
];
const CHAPTERS = [
  {
    "n": "01",
    "title": "Intelligence",
    "intro": "From market evidence to independent minds.",
    "ids": [
      "overview",
      "architecture",
      "market",
      "scanner",
      "memetic",
      "decision"
    ]
  },
  {
    "n": "02",
    "title": "Evolution",
    "intro": "Learning through evidence, not prediction alone.",
    "ids": [
      "research",
      "horizons",
      "expansion"
    ]
  },
  {
    "n": "03",
    "title": "Economy",
    "intro": "Separate resources, profits and conditional sustainability.",
    "ids": [
      "ecosystem",
      "economy",
      "wallets",
      "payments"
    ]
  },
  {
    "n": "04",
    "title": "Proof & boundaries",
    "intro": "The narrative is a target. The evidence is the record.",
    "ids": [
      "evidence",
      "playback",
      "governance",
      "security",
      "qualification",
      "limitations"
    ]
  }
];

const mono = "font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--read-muted)]";
const figure = "my-5 border border-[var(--read-border)] bg-[var(--read-card)] p-4 sm:p-6";
const caption = "mt-4 border-t border-[var(--read-border)] pt-3 text-xs leading-relaxed text-[var(--read-muted)]";

function Flow({title,steps,note}:{title:string;steps:readonly string[];note:string}) {
  return <figure className={figure}>
    <p className={mono}>{title}</p>
    <ol className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-stretch">
      {steps.map((step,i)=><li key={step} className="flex min-w-0 flex-1 flex-col items-center gap-2 sm:flex-row">
        {i>0&&<span aria-hidden="true" className="shrink-0 text-[var(--read-muted)]"><span className="sm:hidden">↓</span><span className="hidden sm:inline">→</span></span>}
        <div className="flex w-full flex-1 items-center gap-3 border border-[var(--read-border-strong)] px-3 py-3 sm:flex-col sm:items-start">
          <span className="font-mono text-[10px] text-[var(--read-muted)]">{String(i+1).padStart(2,"0")}</span>
          <span className="text-sm leading-snug text-[var(--read-text)]">{step}</span>
        </div>
      </li>)}
    </ol>
    <figcaption className={caption}>{note}</figcaption>
  </figure>;
}

function Minds(){
  return <figure className={figure}>
    <div className="border border-[var(--read-border-strong)] py-3 text-center"><p className={mono}>Shared market evidence</p></div>
    <div aria-hidden="true" className="py-2 text-center text-[var(--read-muted)]">↓</div>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{identities.map((identity)=><div key={identity.id} style={identityInk(identity.id)} className="iv-identity-ink flex flex-col items-center gap-2 border border-[var(--read-border-strong)] p-3 text-center">
      <IdentityArt identity={identity.id}/><span className={mono}>{identity.id}</span><strong className="font-display text-sm">{identity.name}</strong><span className="text-xs text-[var(--read-muted)]">Private knowledge<br/>Independent risk</span>
    </div>)}</div>
    <figcaption className={caption}>Shared perception. Independent cognition. The four symbols represent distinct identities, not fixed trading roles.</figcaption>
  </figure>;
}

function Allocation({title,items,note}:{title:string;items:readonly {name:string;pct:number;wallet?:string}[];note:string}){
  const tones=["var(--read-muted)","var(--read-text-secondary)","var(--read-text)","var(--brand-gold)","var(--read-muted)"];
  return <figure className={figure}>
    <p className={mono}>{title}</p>
    <div className="mt-4 flex h-3 w-full overflow-hidden" aria-hidden="true">{items.map((item,i)=><div key={item.name} style={{width:item.pct+"%",background:tones[i]}}/>)}</div>
    <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-4">{items.map(item=><div key={item.name}>
      <dt className="text-xs leading-relaxed text-[var(--read-muted)]">{item.wallet&&<span className="block font-mono text-[10px]">{item.wallet}</span>}{item.name}</dt>
      <dd className="mt-1 font-display text-3xl tabular-nums">{item.pct}%</dd>
    </div>)}</dl>
    <figcaption className={caption}>{note}</figcaption>
  </figure>;
}

function Illustration({id}:{id:string}){
  switch(id){
    case "architecture":return <><Minds/><IdentityTopology id="documentation-identity-topology"/></>;
    case "scanner":return <Flow title="Research-only / SC-08" steps={["Finalized + head discovery","Evidence & risk checks","Frozen watchlist / quarantine","Reference outcomes"]} note="Bounded aggregates only. Decision eligibility: false. Strategy promotion: blocked. No executable return is asserted."/>;
    case "decision":return <Flow title="Authority boundary / target" steps={["Independent decision","Authority, risk & cost admission","Authorized PAPER or REAL","Reconciled outcome"]} note="Independent SHADOW advice is a separate, non-blocking lane, not a step or veto. PAPER and REAL require separate grants. Receipts must reconcile."/>;
    case "research":return <><Flow title="Scientific learning / target" steps={["Observe & freeze","Evaluate outcome","Attribute & reflect","Abstract & validate","Revise knowledge"]} note="Reflexion + ExpeL-oriented experience abstraction. Inconclusive and negative outcomes remain evidence."/><div className="flex flex-wrap gap-2" aria-label="Evaluation horizons">{["5 min","15 min","1 hour","6 hours","24 hours","7 days"].map(h=><span key={h} className="border border-[var(--read-border-strong)] px-3 py-2 font-mono text-xs text-[var(--read-muted)]">{h}</span>)}</div></>;
    case "horizons":return <Flow title="Capability progression / not dates" steps={["Genesis","Expansion","Dimension","Convergence","Autonomy"]} note="Each stage requires independent qualification; the arrows are a roadmap, not a current operational status."/>;
    case "ecosystem":return <Flow title="Conditional activation" steps={["Independently admitted PAPER","Separately authorized token launch","Settled creator revenue","Qualified economic resources"]} note="Capitalization target, not a global activation gate. PAPER, publication and launch readiness proceed independently; REAL requires separate valid authority."/>;
    case "economy":return <><Allocation title="01 / Settled creator revenue" items={creatorPolicy} note="Constitutional target v3.1 retains Policy 2.0.0 baseline shares: 20% development, 56% agent revenue, 16% intelligence, 8% infrastructure and operations. Percentages of eligible creator revenue; not the nominal trading fee."/><Allocation title="02 / Eligible realized external net profit" items={profitPolicy} note="Constitutional target v3.1 five buckets: 40% agent retention, 5% treasury, 30% buyback and liquidity, 10% buyback and burn, 15% distinct holder-liability allocation. No PAPER PnL enters this flow."/><Flow title="Conditional profit qualification" steps={["Settled external result","Window losses & costs","Actual obligations & isolation","Qualified net profit","Distribution eligibility"]} note="Earmarking is not execution, a holder entitlement or a promise of future returns. Holder loyalty is funded from qualified available realized net profit and is a liability, not a guaranteed return."/></>;
    case "wallets":return <figure className={figure}><p className={mono}>Logical account model / not custody evidence</p><div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">{["W00 / Development","W01 / Agent revenue","W01B / Intelligence","W01C / Infrastructure","W02 / Treasury","W-M01 / FIRE","W-M02 / WATER","W-M03 / AIR","W-M04 / EARTH"].map(a=><div key={a} className="border border-[var(--read-border-strong)] p-3 text-xs text-[var(--read-muted)]">{a}</div>)}</div><figcaption className={caption}>Constitutional target: actual obligations, no fixed reserve horizon · 3-hour evaluation cadence · separate LP and burn budgets. Actual custody and balances require independent evidence.</figcaption></figure>;
    case "payments":return <Flow title="Conditional revenue-funded bootstrap / not a PAPER gate" steps={["$5 eligible W01B rewards","Qualified payment route & costs","Authorized checkout","Credit settlement","Paid-model qualification"]} note="The threshold triggers evaluation, not automatic payment or model switching."/>;
    case "security":return <Flow title="Read-only publication boundary" steps={["Private runtime","Scope & privacy filter","Signed projection","Consumer validation","Public Observatory"]} note="No public execution or financial authority. Publication is one-way."/>;
    default:return null;
  }
}

export default async function DocsPage() {
  const snapshot = await getSnapshot();
  return <div className="iv-page !gap-10">
    <header className="relative overflow-hidden border-b border-[var(--read-border)] pb-10 pt-5 sm:pt-12">
      <div className="grid items-center gap-8 md:grid-cols-[1fr_240px]">
        <div>
          <p className={mono}>THE FOURTH / Living Whitepaper / Constitution v3.1</p>
          <h1 className="mt-4 !text-[clamp(36px,6vw,74px)]">Four minds.<br/>One evolving economy.</h1>
          <p className="mt-5 max-w-[64ch] text-base text-[var(--read-text-secondary)]">A sovereign cognitive economy in development: independent decisions, continuous experimentation and progressive economic autonomy.</p>
          <div className="mt-6 flex flex-wrap gap-3"><Link href="/observatory" className="iv-button primary">View Observatory <span aria-hidden="true">↗</span></Link><Link href="/economy" className="iv-button">Economic evidence <span aria-hidden="true">↗</span></Link></div>
        </div>
        <svg viewBox="0 0 240 210" fill="none" className="mx-auto w-full max-w-[220px]" aria-hidden="true">
          <path d="M120 15 220 145 20 145 120 15 120 195 220 145M20 145 120 195" stroke="#aaa" strokeWidth="1.3"/>
          <path d="M120 15 120 110 20 145M120 110 220 145M120 110 120 195" stroke="#666" strokeDasharray="4 5"/>
          {[ [120,15],[220,145],[20,145],[120,195] ].map(([x,y])=><g key={x+":"+y}><circle cx={x} cy={y} r="9" fill="#090909" stroke="#f4f4f4"/><circle cx={x} cy={y} r="2" fill="#f4f4f4"/></g>)}
          <circle cx="120" cy="110" r="5" fill="#f4f4f4"/>
        </svg>
      </div>
      <div className="mt-8 border-l border-[var(--read-border-strong)] pl-4 text-sm leading-relaxed text-[var(--read-muted)]"><strong className="text-[var(--read-text)]">Reading this document.</strong> Constitution v3.1 defines the public target; it does not establish operational policy adoption, backend implementation or execution authority. The inspected backend retains Policy 2.0.0; historical records keep their original policy and actual observed evidence is reported separately. Defined architecture and adopted policy are not operational evidence. Flows show dependencies or conditional paths, not guaranteed execution. Current observations belong to the Observatory.</div>
    </header>
    <div className="grid min-w-0 gap-8 lg:grid-cols-[200px_minmax(0,1fr)]">
      <nav aria-label="Whitepaper contents" className="lg:sticky lg:top-24 lg:self-start">
        <p className={mono}>Contents</p>
        <ol className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-1">{CHAPTERS.map(ch=><li key={ch.n}><a href={"#chapter-"+ch.n} className="block border-b border-[var(--read-border)] py-2 text-sm text-[var(--read-muted)]"><span className="mr-2 font-mono text-xs text-[var(--read-muted)]">{ch.n}</span>{ch.title}</a><ul className="hidden lg:block">{ch.ids.map(id=>{const s=SECTIONS.find(x=>x.id===id);return s&&<li key={id}><a href={"#"+id} className="block py-1 pl-6 text-[12px] leading-relaxed text-[var(--read-muted)]">{s.title}</a></li>;})}</ul></li>)}</ol>
      </nav>
      <article className="min-w-0 space-y-12">
        {CHAPTERS.map(ch=><section key={ch.n} id={"chapter-"+ch.n} className="scroll-mt-24">
          <header className="border-b border-[var(--read-border)] pb-4"><p className={mono}>Chapter {ch.n}</p><h2 className="mt-2 !text-4xl">{ch.title}</h2><p className="mt-2 text-sm text-[var(--read-muted)]">{ch.intro}</p></header>
          {ch.ids.map(id=>{const s=SECTIONS.find(x=>x.id===id);return s&&<section key={s.id} id={s.id} className="scroll-mt-24 border-b border-[var(--read-border)] py-6">
            <h3 className="!text-xl sm:!text-2xl">{s.title}</h3>
            <p className="mt-3 max-w-[78ch] text-sm leading-relaxed text-[var(--read-text-secondary)]">{s.body}</p>
            <Illustration id={id}/>
          </section>;})}
        </section>)}
        <details className="border border-[var(--read-border)] p-4 text-sm text-[var(--read-muted)]"><summary className="cursor-pointer">Legacy snapshot provenance (not current Genesis)</summary>
          <dl className="mt-4 space-y-2 break-all font-mono text-xs">
            <div><dt>Schema version</dt><dd>{snapshot.schema_version}</dd></div>
            <div><dt>Snapshot ID</dt><dd>{snapshot.snapshot_id}</dd></div>
            <div><dt>Generated at</dt><dd>{snapshot.generated_at}</dd></div>
            <div><dt>Data mode</dt><dd>{snapshot.data_mode}</dd></div>
          </dl>
        </details>
        <footer className="border-t border-[var(--read-border)] pt-6"><p className={mono}>Intelligence made matter.</p><p className="mt-2 text-sm text-[var(--read-muted)]">Read the <Link href="/observatory" className="underline">Observatory</Link> for current qualified evidence. $IV ownership confers no equity, treasury access or rights to agent profits.</p></footer>
      </article>
    </div>
  </div>;
}

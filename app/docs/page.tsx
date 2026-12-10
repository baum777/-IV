import Link from "next/link";
import { getSnapshot } from "@/lib/data";
import { creatorPolicy, profitPolicy, identities } from "@/lib/public-v2";

export const metadata = { title: "Living Whitepaper", description: "The architecture, research methodology, economic policy and evidence boundaries of THE FOURTH." };

const SECTIONS = [
  {
    "id": "overview",
    "title": "System Overview",
    "body": "THE FOURTH is an experimental cognitive economy: four independent identities investigate real markets, make governed paper decisions and learn from recorded outcomes. Genesis aims to qualify observable paper execution before a separately authorized $IV launch. Settled creator revenue may later fund permanent intelligence. Architecture and adopted policy are not evidence of an active session, income or self-sustainability."
  },
  {
    "id": "architecture",
    "title": "Four-Agent Architecture",
    "body": "M01 FIRE, M02 WATER, M03 AIR and M04 EARTH share market evidence and infrastructure, not necessarily conclusions. Each develops individual hypotheses, private persistent knowledge, strategies and economic books. Identity is independent of model, provider and wallet. All four have equal functional scope; there are no fixed trading specializations. Financial authority remains deterministic."
  },
  {
    "id": "market",
    "title": "Market Intelligence",
    "body": "Montra on Elysium is the initial market environment. Discovery, token lifecycle, liquidity, holder and creator context and competing opportunities inform research. Native evidence takes precedence over optional external enrichment. HyperCore read-only acquisition is a separate capability from perpetual execution. Current coverage, freshness and qualification must be established by the Observatory, not inferred from architecture."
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
    "body": "The intended sequence is functional zero-cost papertrading, a publicly observable runtime, a separately authorized $IV launch and progressive activation of permanent intelligence from reconciled creator revenue. No launch, income or activation is guaranteed. Funding and qualification determine which capabilities can operate."
  },
  {
    "id": "decision",
    "title": "Decision Intelligence",
    "body": "Genesis targets governed free native inference with verified allowance and a session-bound Perplexity Decider V1.3 Free in SHADOW mode via OpenRouter. Shadow assessments do not alter native decisions. The permanent target is four native models plus shared Groundhog (D01) and Bison (D02); D03 is a session-bound extension. Assessment is not financial authority. Bindings and operational states require independent qualification."
  },
  {
    "id": "economy",
    "title": "Economic Architecture",
    "body": "Adopted policy v2.0.0 separates settled creator revenue from qualified realized external net profit. The operating share of creator revenue is subdivided 70:20:10. Eligible capital and intelligence pools each protect a 70% equal base (17.5% per agent) and retain 30% for qualification-bound variable allocation. Net profit must clear costs, prior losses, the high-water mark, obligations, free capital and reserve requirements. W02 receives 60% of qualifying profit, including 50% earmarked for token sustainability. Paper PnL, unrealized appreciation, financing and own-token appreciation are not distributable external profit. The proposed nominal 5% total trading fee is not the creator-revenue split or guaranteed income."
  },
  {
    "id": "wallets",
    "title": "Treasury & Account Separation",
    "body": "Nine logical accounts separate ownership and development (W00), trading capital (W01), intelligence (W01B), infrastructure (W01C), protected treasury (W02) and four individual agent accounts (W-M01 through W-M04). Logical accounts are not proof of deployed custody. HYPE, IV, USDC collateral and provider credits must not be aggregated without explicit valuation. The treasury targets a 90-day operating reserve and evaluates every three hours; evaluation is not execution. Liquidity and burn budgets are segregated. The legacy 50/30/20 allocation applies only to reconciled unallocated surplus, never to already earmarked profits. Buybacks, LP positions, fees and burns require authorization and settlement evidence."
  },
  {
    "id": "payments",
    "title": "Payment Architecture",
    "body": "OpenRouter is the intended unified inference and billing gateway. The autonomous payment layer targets qualified conversion, credits and machine payments, subject to financial admission and receipt reconciliation. Real payment and conversion paths are not asserted operational. The initial revenue-funded milestone is $5 in finalized, unencumbered creator rewards allocated to W01B. It triggers funding evaluation, not a calendar-based model switch. The first target purchase is $5 of OpenRouter credits, with all additional costs covered separately. A supported payment route, attributed credit settlement, signed financial authorization and paid-model qualification are required before any transition. Automatic payment is not currently established. The preferred permanent native targets are DeepSeek V4 Flash 0731, Qwen3.6 Flash, Claude Haiku 5.5 and GLM 5.3 Flash, with Groundhog and Bison as shared decision resources. These are targets, not claims of live bindings."
  },
  {
    "id": "research",
    "title": "Research Methodology",
    "body": "Learning starts with an observation and a frozen hypothesis, followed by a recorded decision, empirical outcome, attribution, reflection, abstraction, validation and revision. Reflexion and ExpeL inform the target methodology; this is experience-based knowledge development, not a claim of model-weight training. Research references are evaluated at 5 minutes, 15 minutes, 1 hour, 6 hours, 24 hours and 7 days. Reference outcomes are not executable returns. Private knowledge remains isolated unless provenance and permission support selective transfer."
  },
  {
    "id": "evidence",
    "title": "Evidence Model",
    "body": "Synthetic, local-fork, replay, paper, endpoint observation and real settlement evidence must remain distinguishable. Freshness, provenance and qualification are independent; paper fills and estimated costs are not actual trades or settlements. Actual inference expenses remain real operating costs even in paper-only sessions. Missing evidence is unavailable, not zero. The public consumer validates a bounded projection; the publication layer must preserve scope and privacy."
  },
  {
    "id": "playback",
    "title": "Evidence Playback & Technical Glossary",
    "body": "L0 is the architectural policy model: explicit, user-triggered walkthroughs, not runtime activity. L1 is historical playback and requires an independently qualified recording manifest. L2 is event motion and requires independently verified, current, exactly matched new events and a qualified current-batch trust source. Freshness alone does not grant motion admission. Without those prerequisites the corresponding renderer remains inactive. Technical account labels: W00 is ownership and development; W01 is trading capital; W01B is intelligence; W01C is infrastructure and operations; W02 is treasury; W-M01 through W-M04 are logical individual identity accounts, not proof of deployed custody. D03 is the session-bound decision assessment extension; it is not financial authority."
  },
  {
    "id": "security",
    "title": "Security Boundaries",
    "body": "The public website is a read-only consumer of reviewed, sanitized projections. The private runtime retains provider access, signing, financial authority and private memory. Publication is allowlist-based; consumer contract validation rejects invalid scope. Financial admission checks authority, risk, allowance and cost reservation before dispatch or execution, with receipt reconciliation afterwards. No public mutation or execution interface is intended."
  },
  {
    "id": "qualification",
    "title": "Qualification Status",
    "body": "Structural integration, deterministic qualification and field qualification are different. The proposed Genesis field run remains an admission objective, not a claim of present activity. SC-08 integration is a public research consumer capability; its source and strategy promotion remain unqualified. Current agent activity, live market coverage, token deployment and economic results require valid current published evidence."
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

function Geometry({variant}:{variant:number}) {
  return <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.25" className="h-14 w-14 text-[#dedede]" aria-hidden="true">
    {variant===0?<><path d="M32 5 57 47 7 47 32 5 32 59 57 47M7 47 32 59"/><path d="M20 26 44 26 32 47Z"/></>:variant===1?<><path d="M8 32C8 2 56 2 56 32S8 62 8 32Z"/><path d="M8 32Q32 6 56 32Q32 58 8 32ZM32 9V55"/></>:variant===2?<><circle cx="32" cy="32" r="23"/><circle cx="32" cy="32" r="9"/><path d="M32 9V23M32 41V55M9 32H23M41 32H55M16 16 26 26M38 38 48 48M48 16 38 26M26 38 16 48"/></>:<><path d="M9 9H55V55H9ZM9 24H55M9 40H55M24 9V55M40 9V55"/><path d="M24 24H40V40H24Z" fill="#aaa"/></>}
  </svg>;
}

function Minds(){
  return <figure className={figure}>
    <div className="border border-[var(--read-border-strong)] py-3 text-center"><p className={mono}>Shared market evidence</p></div>
    <div aria-hidden="true" className="py-2 text-center text-[var(--read-muted)]">↓</div>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{identities.map((identity,i)=><div key={identity.id} className="flex flex-col items-center gap-2 border border-[var(--read-border-strong)] p-3 text-center">
      <Geometry variant={i}/><span className={mono}>{identity.id}</span><strong className="font-display text-sm">{identity.name}</strong><span className="text-xs text-[var(--read-muted)]">Private knowledge<br/>Independent book</span>
    </div>)}</div>
    <figcaption className={caption}>Shared perception. Independent cognition. The four symbols represent distinct identities, not fixed trading roles.</figcaption>
  </figure>;
}

function Allocation({title,items,note}:{title:string;items:readonly {name:string;pct:number;wallet?:string}[];note:string}){
  const tones=["#777","#aaa","#ddd","#f4f4f4"];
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
    case "architecture":return <Minds/>;
    case "scanner":return <Flow title="Research-only / SC-08" steps={["Finalized + head discovery","Evidence & risk checks","Frozen watchlist / quarantine","Reference outcomes"]} note="Bounded aggregates only. Decision eligibility: false. Strategy promotion: blocked. No executable return is asserted."/>;
    case "decision":return <Flow title="Authority boundary / target" steps={["Native proposal","Optional shadow assessment","Authority, risk & cost gate","Authorized paper action"]} note="A refused request stops at admission. Assessment cannot authorize dispatch or execution; receipts must reconcile."/>;
    case "research":return <><Flow title="Scientific learning / target" steps={["Observe & freeze","Evaluate outcome","Attribute & reflect","Abstract & validate","Revise knowledge"]} note="Reflexion + ExpeL-oriented experience abstraction. Inconclusive and negative outcomes remain evidence."/><div className="flex flex-wrap gap-2" aria-label="Evaluation horizons">{["5 min","15 min","1 hour","6 hours","24 hours","7 days"].map(h=><span key={h} className="border border-[var(--read-border-strong)] px-3 py-2 font-mono text-xs text-[var(--read-muted)]">{h}</span>)}</div></>;
    case "horizons":return <Flow title="Capability progression / not dates" steps={["Genesis","Expansion","Dimension","Convergence","Autonomy"]} note="Each stage requires independent qualification; the arrows are a roadmap, not a current operational status."/>;
    case "ecosystem":return <Flow title="Conditional activation" steps={["Qualified paper field run","Authorized token launch","Settled creator rewards","Funded intelligence"]} note="Each transition requires its own evidence and authorization. A launch or revenue is not guaranteed."/>;
    case "economy":return <><Allocation title="01 / Settled creator revenue" items={creatorPolicy} note="Policy v2.0.0. Percentages of eligible creator revenue; not the nominal total trading fee."/><Allocation title="02 / Eligible realized external net profit" items={profitPolicy} note="Policy v2.0.0. 60% goes to W02, including 50% earmarked for conditional sustainability. No paper PnL enters this flow."/><Flow title="Conditional profit qualification" steps={["Realized external result","Costs & loss recovery","High-water mark","Free capital & reserve","Distribution eligibility"]} note="Earmarking is not execution, a holder entitlement or a promise of future returns."/></>;
    case "wallets":return <figure className={figure}><p className={mono}>Logical account model / not custody evidence</p><div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">{["W00 / Development","W01 / Trading","W01B / Intelligence","W01C / Infrastructure","W02 / Treasury","W-M01 / FIRE","W-M02 / WATER","W-M03 / AIR","W-M04 / EARTH"].map(a=><div key={a} className="border border-[var(--read-border-strong)] p-3 text-xs text-[var(--read-muted)]">{a}</div>)}</div><figcaption className={caption}>90-day reserve target · 3-hour evaluation cadence · separate LP and burn budgets. Actual custody and balances require independent evidence.</figcaption></figure>;
    case "payments":return <Flow title="Conditional revenue-funded bootstrap" steps={["$5 eligible W01B rewards","Qualified payment route & costs","Authorized checkout","Credit settlement","Paid-model qualification"]} note="The threshold triggers evaluation, not automatic payment or model switching."/>;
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
          <p className={mono}>THE FOURTH / Living Whitepaper / v4.0</p>
          <h1 className="mt-4 !text-[clamp(36px,6vw,74px)]">Four minds.<br/>One evolving economy.</h1>
          <p className="mt-5 max-w-[64ch] text-base text-[var(--read-text-secondary)]">An experimental architecture for independent cognition, empirical learning and bounded economic capability.</p>
          <div className="mt-6 flex flex-wrap gap-3"><Link href="/observatory" className="iv-button primary">View Observatory <span aria-hidden="true">↗</span></Link><Link href="/economy" className="iv-button">Economic evidence <span aria-hidden="true">↗</span></Link></div>
        </div>
        <svg viewBox="0 0 240 210" fill="none" className="mx-auto w-full max-w-[220px]" aria-hidden="true">
          <path d="M120 15 220 145 20 145 120 15 120 195 220 145M20 145 120 195" stroke="#aaa" strokeWidth="1.3"/>
          <path d="M120 15 120 110 20 145M120 110 220 145M120 110 120 195" stroke="#666" strokeDasharray="4 5"/>
          {[ [120,15],[220,145],[20,145],[120,195] ].map(([x,y])=><g key={x+":"+y}><circle cx={x} cy={y} r="9" fill="#090909" stroke="#f4f4f4"/><circle cx={x} cy={y} r="2" fill="#f4f4f4"/></g>)}
          <circle cx="120" cy="110" r="5" fill="#f4f4f4"/>
        </svg>
      </div>
      <div className="mt-8 border-l border-[var(--read-border-strong)] pl-4 text-sm leading-relaxed text-[var(--read-muted)]"><strong className="text-[var(--read-text)]">Reading this document.</strong> Defined architecture and adopted policy are not operational evidence. Flows show dependencies or conditional paths, not guaranteed execution. Current observations belong to the Observatory.</div>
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

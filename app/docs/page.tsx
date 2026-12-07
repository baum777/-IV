import { Panel, SectionHeading, StatusPill } from "@/components/ui/primitives";
import { getSnapshot } from "@/lib/data";

export const metadata = { title: "Living Whitepaper" };

const SECTIONS = [
  {
    "id": "overview",
    "title": "System Overview",
    "body": "THE FOURTH is an experimental cognitive economy: four independent AI entities observe markets, investigate hypotheses, make governed paper decisions and learn from recorded outcomes. The Genesis objective is observable papertrading before the proposed $IV launch. Actually received creator fees may subsequently finance permanent intelligence. This is a target, not a claim of operational success."
  },
  {
    "id": "architecture",
    "title": "Four-Agent Architecture",
    "body": "The target identities are M01 FIRE, M02 WATER, M03 AIR and M04 EARTH. Each develops its own private memory, research agenda, decisions and simulated portfolio. No fixed trading specialization is assigned. All four propose their own actions; deterministic financial and risk controls retain authority. Older snapshots may describe historical roles."
  },
  {
    "id": "market",
    "title": "Market Intelligence",
    "body": "The Genesis field scope is Montra spot on Elysium, which is the starting environment and not the architectural boundary. HyperCore perpetual market data is acquired read-only alongside it. Native market data provides the primary evidence; Bitquery, Nansen and LunarCrush are selective target enrichment providers, not required for Genesis. Quotes, costs, freshness and outcome provenance must remain explicit."
  },
  {
    "id": "expansion",
    "title": "Ecosystem Expansion",
    "body": "The architecture is built to address a wider market universe than one launchpad: Montra launches and their secondary markets, additional Elysium launchpads, Elysium decentralized spot markets, HyperCore perpetual markets, cross-market opportunity discovery and multi-venue portfolio intelligence. Every venue is published with its highest reached capability stage. Currently observed means a live published observation exists now and only those venues display current numbers. Operationally qualified means a controlled, independently qualification-tested scope; qualification is neither a field result nor a live metric. Partially implemented means acquisition or structural integration exists while execution and field qualification remain outstanding. Planned means an architectural target with no integration, coverage, activity or metric asserted. HyperCore acquisition is live, but perpetual execution is not operationally qualified and no position, funding, margin, liquidation or PnL is claimed. No launchpad integration, partnership, market coverage or trading activity is asserted beyond what the published projection shows."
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
    "body": "Genesis uses a governed dynamic pool of qualified free native models, with Baidu ERNIE 5.5 Flash Free a previously successful resource, and a shared Perplexity Decider V1.3 Free in SHADOW mode via OpenRouter. Agent identity, knowledge and portfolios persist across model changes. Shadow assessments do not alter native decisions. The permanent target includes four native models plus Groundhog and Bison via OpenRouter. These bindings and operational states are independently qualified; none is declared active by this document."
  },
  {
    "id": "economy",
    "title": "Economic Architecture",
    "body": "The adopted target allocation of eligible creator revenue is 20% developer, 56% trading, 16% intelligence and 8% operations. The operating share is split 70:20:10. Authorized agent resource pools use 70% protected equal base and 30% qualified variable allocation. Eligible realized, settled and reconciled net agent profits, after prior loss recovery and obligations, are allocated 40% individual compounding, 10% treasury reserve, 35% $IV buyback and protocol-owned liquidity, and 15% buyback and verified permanent supply reduction. W02 receives 60% of eligible profit, including the 50% direct token sustainability allocation. Paper profits are not revenue. The proposed 5% trading fee and 20/56/16/8 creator revenue split are separate target policies. The wider compounding flywheel runs from creator revenue to infrastructure funding, market expansion, diverse learning environments, agent evolution, public evidence and organic awareness. It is a causal target, not a forecast: no revenue, profitability, token appreciation or self-sustainability is guaranteed or implied."
  },
  {
    "id": "wallets",
    "title": "Treasury & Account Separation",
    "body": "The target treasury protects a minimum of 90 days of essential operating expenditure before discretionary surplus allocation. The legacy 50/30/20 surplus policy applies only to genuinely unallocated eligible surplus, never to already earmarked profit budgets. Buyback and liquidity budgets may accrue without execution until reserves, custody and authorization are qualified. These are policy categories, not actual balances or authorized token transactions. Logical accounts are separated; productive custody requires separate qualification."
  },
  {
    "id": "payments",
    "title": "Payment Architecture",
    "body": "OpenRouter is the intended unified inference and billing gateway. The autonomous payment layer targets qualified conversion, credits and machine payments, subject to financial admission and receipt reconciliation. Real payment and conversion paths are not asserted operational. The initial revenue-funded milestone is $5 in finalized, unencumbered creator rewards allocated to W01B. It triggers funding evaluation, not a calendar-based model switch. The first target purchase is $5 of OpenRouter credits, with all additional costs covered separately. A supported payment route, attributed credit settlement, signed financial authorization and paid-model qualification are required before any transition. Automatic payment is not currently established. The preferred permanent native targets are DeepSeek V4 Flash 0731, Qwen3.6 Flash, Claude Haiku 5.5 and GLM 5.3 Flash, with Groundhog and Bison as shared decision resources. These are targets, not claims of live bindings."
  },
  {
    "id": "research",
    "title": "Research Methodology",
    "body": "Independent agents develop hypotheses and strategies through observation, prospective experiments, paper outcomes and reflection. Historical replay, synthetic, counterfactual and observed evidence remain separate. Individual knowledge is private by default; selective transfer requires provenance and permission."
  },
  {
    "id": "evidence",
    "title": "Evidence Model",
    "body": "Paper, live, replay and fixture data must remain distinct. Evidence quality, freshness and qualification are independent. Simulated orders and estimated costs must not be presented as real trades or actual settlement. Missing data is not fabricated."
  },
  {
    "id": "security",
    "title": "Security Boundaries",
    "body": "The public website is a read-only presentation of reviewed and sanitized projections. The private runtime retains provider access, signing, financial authority and private memory. No public mutation or execution interface is intended. Publication is allowlist-based."
  },
  {
    "id": "qualification",
    "title": "Qualification Status",
    "body": "The architecture is a target and structural integration is distinct from field qualification. The proposed two-hour Genesis field run remains an operational admission objective. An active session, actual profits, token launch or production-grade capability must be supported by published evidence."
  },
  {
    "id": "limitations",
    "title": "Token & Risk",
    "body": "$IV is a proposed experimental memetic asset. Token ownership does not confer equity, treasury access or rights to agent profits. No verified contract address, supply or launch configuration is asserted here. Digital assets can lose their entire value. See the Observatory for qualified status rather than interpreting architectural targets as current activity."
  }
];

export default async function DocsPage() {
  const snapshot = await getSnapshot();
  return (
    <div className="space-y-4 p-4 md:p-6">
      <SectionHeading
        eyebrow="Living Whitepaper"
        title="THE FOURTH — Living Whitepaper"
        description="The adopted target architecture, Genesis launch objective and observed qualification are distinct."
        action={<StatusPill tone="border-border text-text-muted">v3.1</StatusPill>}
      />

      <div className="grid gap-4 xl:grid-cols-[240px_1fr]">
        <nav className="hidden xl:block">
          <ul className="sticky top-20 space-y-1 border-l border-border pl-3">
            {SECTIONS.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="block py-1 text-[11px] text-text-muted hover:text-brand-gold">
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-3">
          {SECTIONS.map((section) => (
            <Panel key={section.id} className="scroll-mt-20 p-4" as="section">
              <div id={section.id} />
              <h2 className="font-display text-base text-text-primary">{section.title}</h2>
              <p className="mt-2 text-[12px] leading-relaxed text-text-secondary">{section.body}</p>
            </Panel>
          ))}

          <Panel className="p-4">
            <h2 className="font-display text-base text-text-primary">Legacy snapshot provenance (not current Genesis)</h2>
            <dl className="mt-2 grid gap-2 font-mono text-[10px] sm:grid-cols-2">
              <div className="flex justify-between gap-3">
                <dt className="text-text-muted">Schema version</dt>
                <dd className="text-text-secondary">{snapshot.schema_version}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-text-muted">Snapshot ID</dt>
                <dd className="truncate text-text-secondary">{snapshot.snapshot_id}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-text-muted">Generated at</dt>
                <dd className="text-text-secondary">{snapshot.generated_at}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-text-muted">Data mode</dt>
                <dd className="text-text-secondary">{snapshot.data_mode}</dd>
              </div>
            </dl>
          </Panel>
        </div>
      </div>
    </div>
  );
}

"use client";
import Link from "next/link";
import { creatorPolicy, profitPolicy } from "@/lib/public-v2";
import styles from "./living-economy.module.css";

const total = (items: readonly { pct: number }[]) => items.reduce((sum, row) => sum + row.pct, 0);
const operating = creatorPolicy.filter((a) => a.wallet !== "W00");
const retained = profitPolicy.filter((a) => a.name === "Agent Retention");
const loyalty = profitPolicy.filter((a) => a.name === "Holder Loyalty");
const treasuryLpBurn = profitPolicy.filter((a) => a.name !== "Agent Retention" && a.name !== "Holder Loyalty");
function PolicyBar({ items }: { items: readonly { name: string; pct: number }[] }) {
  return (
    <div className="iv-reference-policy-bar" aria-hidden="true">
      <div data-iv-reference-allocation="">{items.map((item, i) => (
        <span key={item.name} style={{ flexGrow: item.pct, background: ["var(--iv-policy-tone-1,#e5e5e5)", "var(--iv-policy-tone-2,#a0a0a0)", "var(--iv-policy-tone-3,#77787b)", "var(--iv-policy-tone-4,#505156)"][i % 4] }} />
      ))}</div>
    </div>
  );
}
function Rows({ items }: { items: readonly { name: string; pct: number }[] }) {
  return (
    <dl className={styles.allocations}>{items.map((row) => (
      <div key={row.name}><dt>{row.name}</dt><dd>{row.pct}%</dd></div>
    ))}</dl>
  );
}
// IV-LP-012 §04 / Spec §8.3: the economic metabolism is public policy only.
// No logical account codes (W00–W02) are shown on the reading surface.
export function EconomicMetabolism({ walkthrough, onExplain, motionAllowed }: { walkthrough: { kind: string | null; animate: boolean } | null; onExplain: (kind: string | null) => void; motionAllowed: boolean }) {
  const focus = (kind: string) => walkthrough?.kind === kind;
  return (
    <section className={styles.scene+" iv-economy-policy"} aria-label="Economic metabolism">
      <p className={styles.note}><strong>Constitution v3.1 · Economic Policy target.</strong> Qualified available realized net profit divides into five published buckets: agent retention, treasury, buyback and liquidity, buyback and burn, and a distinct holder-liability allocation. The backend policy inspected on 11 December 2026 still describes the prior policy; implementation of the revised rules is not established by this page. Historical records retain their original policy.</p>
      <div className={styles.explainControls} role="group" aria-label="Explain policy relationships">
        <span>Policy relationships · user-triggered, not runtime activity</span>
        {([["creator", "Creator allocation"], ["profit", "Profit allocation"]] as const).map(([kind, label]) => (
          <button type="button" key={kind} aria-pressed={walkthrough?.kind === kind} onClick={() => onExplain(kind)}>{label}</button>
        ))}
        <p role="status" className={styles.explanation}>
          {walkthrough?.kind === "creator" ? "Eligible settled creator revenue → developer and operating pool. Allocation is conditional on settlement." : walkthrough?.kind === "profit" ? "Qualified external net profit → agent retention and treasury. Paper PnL is excluded." : "Select a relationship to inspect its defined structure."}
        </p>
      </div>
      <section aria-labelledby="em-creator" data-policy-focus={focus("creator") ? "true" : undefined}>
        {motionAllowed && walkthrough?.animate && walkthrough.kind === "creator" && <span key="focus" aria-hidden="true" data-policy-motion="" className={styles.laneTrace} />}
        <span className="iv-kicker">STREAM A · POLICY</span>
        <h3 id="em-creator">Eligible creator revenue</h3>
        <p>The 80% operating share covers agent revenue, intelligence and infrastructure. Constitution v3.1 gives each of the four agents 25% of qualified available unallocated net W01 revenue after applicable authorized obligations. Entitlement, transfer authorization and settled balances are separate.</p>
        <PolicyBar items={creatorPolicy} />
        <Rows items={creatorPolicy.filter((a) => a.wallet === "W00")} />
        <div className={styles.pool}><strong>{total(operating)}% · Operating pool</strong><Rows items={operating} /></div>
        <p className={styles.feedback}>Conditional feedback: Agent revenue → individually governed resources; Intelligence → cognition; Operations → infrastructure and perception.</p>
        <p>Total allocation: {total(creatorPolicy)}%.</p>
      </section>
      <section aria-labelledby="em-profit" data-policy-focus={focus("profit") ? "true" : undefined}>
        {motionAllowed && walkthrough?.animate && walkthrough.kind === "profit" && <span key="focus" aria-hidden="true" data-policy-motion="" className={styles.laneTrace} />}
        <span className="iv-kicker">STREAM B · POLICY</span>
        <h3 id="em-profit">Qualified external net profit</h3>
        <p className={styles.gate}>Target qualification: settled external realized net profit in a daily 24-hour UTC accounting window, including realized losses and attributable fees, funding and gas. Protect actual obligations, pending settlements, margin and authorized reservations without double counting. No historical high-water-mark gate, mandatory prior-loss catch-up or fixed reserve horizon in the target.</p>
        <PolicyBar items={profitPolicy} />
        <Rows items={retained} />
        <div className={styles.pool}><strong>{total(treasuryLpBurn)}% · Treasury, liquidity and burn</strong><Rows items={treasuryLpBurn} /></div>
        <div className={styles.pool}><strong>{total(loyalty)}% · Holder loyalty (distinct liability)</strong><Rows items={loyalty} /></div>
        <p>Total allocation: {total(profitPolicy)}%. Paper PnL, principal, unrealized gains, external financing and own-token appreciation never qualify. Holder loyalty is funded from qualified available realized net profit and is a liability, not a guaranteed return.</p>
      </section>
      <p className={styles.note}>All percentages refer to the respective source total. Treasury evaluates every three hours, and Loyalty has a separate 96-hour epoch. Evaluation, execution authority, funding and settlement are distinct states. Baseline parameters may change only through valid delegated governance or owner authority. Neither lane asserts current receipts, allocations or transfers.</p>
      <p className={styles.note}><Link href="/docs#playback">Evidence and playback methodology →</Link></p>
    </section>
  );
}

"use client";
import Link from "next/link";
import { creatorPolicy, profitPolicy } from "@/lib/public-v2";
import styles from "./living-economy.module.css";

const total = (items: readonly { pct: number }[]) => items.reduce((sum, row) => sum + row.pct, 0);
const operating = creatorPolicy.filter((a) => a.wallet !== "W00");
const retained = profitPolicy.filter((a) => a.name === "Agent compounding");
const treasury = profitPolicy.filter((a) => a.name !== "Agent compounding");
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
        <p>Only eligible settled creator revenue. The operating share is subdivided 70:20:10 across development, trading capital, intelligence and operations; 30% stays qualification-bound.</p>
        <PolicyBar items={creatorPolicy} />
        <Rows items={creatorPolicy.filter((a) => a.wallet === "W00")} />
        <div className={styles.pool}><strong>{total(operating)}% · Operating pool</strong><Rows items={operating} /></div>
        <p className={styles.feedback}>Conditional feedback: Trading capital → execution capital; Intelligence → cognition; Operations → infrastructure and perception.</p>
        <p>Total allocation: {total(creatorPolicy)}%.</p>
      </section>
      <section aria-labelledby="em-profit" data-policy-focus={focus("profit") ? "true" : undefined}>
        {motionAllowed && walkthrough?.animate && walkthrough.kind === "profit" && <span key="focus" aria-hidden="true" data-policy-motion="" className={styles.laneTrace} />}
        <span className="iv-kicker">STREAM B · POLICY</span>
        <h3 id="em-profit">Qualified external net profit</h3>
        <p className={styles.gate}>Mandatory qualification: realized external profit, costs, loss recovery, high-water mark, obligations and reserve checks.</p>
        <PolicyBar items={profitPolicy} />
        <Rows items={retained} />
        <div className={styles.pool}><strong>60% · Treasury &amp; Sustainability Allocation</strong><Rows items={treasury} /></div>
        <p>Total allocation: {total(profitPolicy)}%. Paper PnL never qualifies.</p>
      </section>
      <p className={styles.note}>All percentages refer to the respective source total. Neither lane asserts current receipts, allocations or transfers.</p>
      <p className={styles.note}><Link href="/docs#playback">Evidence and playback methodology →</Link></p>
    </section>
  );
}

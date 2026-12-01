import Link from "next/link";

import { usd } from "@/lib/format";
import type { PublicSnapshot } from "@/lib/types";

const TREASURY_CATEGORIES = [
  "Buyback & Burn",
  "Buyback & Liquidity",
  "Buyback & Holder Airdrop",
  "Hold Reserve",
] as const;

export function Metabolism({ snapshot }: { snapshot: PublicSnapshot }) {
  const economy = snapshot.economy;
  const fee = economy.fee_policy;
  const transfers = economy.transfers.length;
  const operating = economy.wallets.filter((wallet) => wallet.id !== "W00");

  return (
    <section id="metabolism" className="scroll-mt-28">
      <div className="border-b border-[var(--brand-stone)] pb-4">
        <p className="landing-eyebrow">Section IV · The Metabolism</p>
        <h2 className="landing-display mt-2 text-3xl font-medium text-[var(--brand-ivory)]">
          A MEME WITH METABOLISM.
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-muted)]">
          Revenue-backed sustainability is the target, not an established revenue stream. Historical configured creator-fee allocations and published capital flows remain distinct from the unadopted Elysium policy.
        </p>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded border border-[var(--brand-stone)] bg-[#0B0B0C]/60 p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--brand-alchemical)]">
            Historical configured fee split
          </p>
          <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full border border-[var(--brand-stone)]">
            <div className="bg-[var(--brand-alchemical)]" style={{ width: `${fee.creator_dev_pct}%` }} />
            <div className="bg-[#508FCF]" style={{ width: `${fee.creator_operating_pct}%` }} />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[var(--brand-ivory)]">
            <span>W00 Developer · {fee.creator_dev_pct}%</span>
            <span>W01 Operating · {fee.creator_operating_pct}%</span>
          </div>
          <p className="mt-4 text-[11px] leading-relaxed text-[var(--text-muted)]">{fee.note}</p>

          <dl className="mt-5 space-y-1.5 border-t border-[var(--brand-stone)] pt-3 font-mono text-[11px]">
            {economy.allocation.map((entry) => (
              <div key={entry.wallet} className="flex items-center justify-between gap-2">
                <dt className="text-[var(--text-muted)]">
                  {entry.wallet} · {entry.domain}
                </dt>
                <dd className="text-[var(--brand-ivory)]">{entry.pct}%</dd>
              </div>
            ))}
          </dl>

          <p className="mt-4 text-[10px] leading-relaxed text-[var(--text-muted)]">
            Transfers in this published snapshot: {transfers}. Configuration is not a settlement record or an active Montra fee configuration.
          </p>
        </div>

        <div className="rounded border border-[var(--brand-stone)] bg-[#0B0B0C]/60 p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--brand-alchemical)]">
            Historical operating architecture
          </p>
          <ul className="mt-3 space-y-2 text-sm text-[var(--brand-ivory)]">
            <li>W01 · Trading Capital</li>
            <li>W01B · Intelligence Funding</li>
            <li>W01C · Operational Funding · qualified payment modes</li>
            <li>W02 · Profit Treasury</li>
          </ul>

          <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--brand-alchemical)]">
            Historical treasury action categories
          </p>
          <ul className="mt-2 space-y-1 text-sm text-[var(--text-muted)]">
            {TREASURY_CATEGORIES.map((category) => (
              <li key={category}>{category}</li>
            ))}
          </ul>

          <p className="mt-4 text-[11px] leading-relaxed text-[var(--text-muted)]">
            The historical policy targets positive realized net trading profits for W02. The Elysium candidate does not grant transfer, payment, buyback, burn, liquidity or distribution authority.
          </p>

          <dl className="mt-4 space-y-1.5 border-t border-[var(--brand-stone)] pt-3 font-mono text-[11px]">
            {operating.map((wallet) => (
              <div key={wallet.id} className="flex items-center justify-between gap-2">
                <dt className="text-[var(--text-muted)]">
                  {wallet.id} · {wallet.role}
                </dt>
                <dd className="text-[var(--brand-ivory)]">{usd(wallet.balance_cents)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="mt-6 rounded border border-[var(--brand-stone)] p-5">
        <p className="landing-eyebrow">Target · Revenue-backed sustainability</p>
        <h3 className="mt-2 font-display text-xl text-[var(--brand-ivory)]">Earn. Verify. Reserve. Reinvest.</h3>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[["01 / Revenue", "Creator fees if launched; external net realized trading results and reconciled service receipts."], ["02 / Reconcile", "Deduct verified costs. Internal transfers, issuance and unrealized gains are not revenue."], ["03 / Protect", "Preserve capital floors, operating runway and risk limits before any allocation."], ["04 / Sustain", "Fund qualified research and operations only after authorization; use outcomes to improve future decisions."]].map(([title, detail]) => <li key={title} className="rounded border border-[var(--brand-stone)] p-3"><h4 className="font-mono text-xs text-[var(--brand-alchemical)]">{title}</h4><p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">{detail}</p></li>)}
        </ol>
        <p className="mt-4 text-xs text-[var(--text-muted)]">Elysium sustainability policy: NOT_ADOPTED · PAPER_RESEARCH_ONLY. Creator terms require requalification; own-token contract, profit participation, capital floor and runway parameters remain unset in the candidate. A self-financing system has not been demonstrated.</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[11px]">
        <Link href="/economy" className="text-[var(--brand-alchemical)] hover:underline">
          Economic Observatory →
        </Link>
        <Link href="/treasury" className="text-[var(--brand-alchemical)] hover:underline">
          Profit Treasury →
        </Link>
      </div>
    </section>
  );
}

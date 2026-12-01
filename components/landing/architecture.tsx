import Link from "next/link";

const STEPS = [
  ["01", "Observe", "Chain, market, cultural and ecosystem evidence; retain identity, time and provenance."],
  ["02", "Hypothesize", "Independent perspectives and private experience; shared references where qualified."],
  ["03", "Evaluate", "Predictions, outcome windows, support and counterexamples; revise against evidence."],
  ["04", "Authorize", "Deterministic policy, capital and cost reservations; fail closed on missing authority."],
  ["05", "Execute & reconcile", "Paper simulation or separately authorized execution; exact accounting and settlement gates."],
  ["06", "Learn", "Retain observed outcomes and compare methods on held-out evidence before adoption."],
] as const;
const VENUES = [
  ["Elysium / HYPE", "Candidate settlement unit · exact 18-decimal paper accounting. Parent settlement and full costs remain qualification gates."],
  ["Montra / Uniswap v4", "Documented single persistent pool, locked liquidity and in-pool graduation. Dynamic fees, early-buy premiums and registry identity require venue-specific evidence."],
  ["HyperCore / broader markets", "Research expansion is a target, not a claim of active coverage or execution."],
] as const;
export function Architecture() {
  return (
    <section id="architecture" className="scroll-mt-28">
      <p className="landing-eyebrow">Section III · Hybrid Intelligence</p>
      <h2 className="landing-display mt-2 text-3xl font-medium text-[var(--brand-ivory)]">EXPERIENCE BECOMES EVIDENCE.</h2>
      <p className="landing-prose mt-3">The architecture separates research intelligence, decision support, financial authority and execution. Models may develop their own methods through outcomes; no model output or confidence score grants trading authority.</p>
      <ol className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {STEPS.map(([n,title,body]) => <li key={n} className="rounded border border-[var(--brand-stone)] bg-[#0B0B0C]/60 p-5"><p className="font-mono text-xs text-[var(--brand-alchemical)]">{n}</p><h3 className="mt-2 font-display text-lg text-[var(--brand-ivory)]">{title}</h3><p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{body}</p></li>)}
      </ol>
      <div className="mt-6 rounded border border-[var(--brand-stone)] p-5">
        <h3 className="font-display text-lg text-[var(--brand-ivory)]">Market environment / candidate scope</h3>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">{VENUES.map(([name,body]) => <article key={name}><h4 className="text-sm font-medium text-[var(--brand-ivory)]">{name}</h4><p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">{body}</p></article>)}</div>
        <p className="mt-5 text-xs leading-relaxed text-[var(--text-muted)]">The supplied Montra source matches the candidate manifest. Source identity is not on-chain contract verification. Operational Montra integration and live autonomy are not established.</p>
        <div className="mt-3 flex flex-wrap gap-4 text-xs text-[var(--brand-alchemical)]"><Link href="/research">Research evidence →</Link><Link href="/docs#architecture">Technical description →</Link><Link href="/system">Qualification →</Link></div>
      </div>
    </section>
  );
}

import Link from "next/link";
import { AgentGlyph } from "@/components/brand/glyphs";
import { QualificationIndicator, StatusPill } from "@/components/ui/primitives";
import { ARCHETYPES } from "@/lib/archetypes";
import type { PublicSnapshot } from "@/lib/types";

const PERSPECTIVES = [
  { id: "M01", element: "FIRE", name: "The Catalyst", detail: "Emergence, exploration and acceleration. Tests unexpected change." },
  { id: "M02", element: "WATER", name: "The Adaptive Mind", detail: "Transformation, context, liquidity and interactions when evidenced." },
  { id: "M03", element: "AIR", name: "The Interpreter", detail: "Meaning, abstraction, narratives and alternative explanations." },
  { id: "M04", element: "EARTH", name: "The Foundation", detail: "Substance, verification and material consequences." },
] as const;

export function Instances({ snapshot }: { snapshot: PublicSnapshot }) {
  return (
    <section id="instances" className="scroll-mt-28">
      <p className="landing-eyebrow">Section II · Cognitive Identity v1</p>
      <h2 className="landing-display mt-2 text-3xl font-medium text-[var(--brand-ivory)]">FOUR PERSPECTIVES. NO PRESCRIBED STRATEGY.</h2>
      <p className="landing-prose mt-3">The Genesis candidate gives each instance a distinct starting perspective and a common research constitution. These are not fixed strategies, measured abilities or execution permissions. The historical observatory roles below remain snapshot-derived.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {PERSPECTIVES.map((p) => {
          const agent = snapshot.agents.find((item) => item.id === p.id);
          const legacy = ARCHETYPES.find((item) => item.id === p.id);
          return (
            <article key={p.id} className="flex min-w-0 flex-col rounded border border-[var(--brand-stone)] bg-[#0B0B0C]/60 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {legacy && <span className="text-[var(--brand-ivory)]" aria-hidden="true"><AgentGlyph glyph={legacy.glyph} size={30} /></span>}
                <StatusPill tone="border-[var(--brand-stone)] text-[var(--text-muted)]">{agent?.runtime_state ?? "UNKNOWN"}</StatusPill>
              </div>
              <p className="mt-4 font-mono text-[10px] tracking-[0.18em] text-[var(--brand-alchemical)]">{p.id} / {p.element}</p>
              <h3 className="landing-display mt-1 text-xl text-[var(--brand-ivory)]">{p.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{p.detail}</p>
              <div className="mt-auto pt-5">
                <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Published snapshot role</p>
                <p className="mt-1 break-words text-xs text-[var(--brand-ivory)]">{agent?.role ?? "Unavailable"}</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--brand-stone)] pt-3">
                  <QualificationIndicator state={agent?.qualification_state ?? "UNVERIFIED"} />
                  {legacy && <Link href={legacy.route} className="text-xs text-[var(--brand-alchemical)] hover:underline">View records →</Link>}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <p className="mt-4 text-xs leading-relaxed text-[var(--text-muted)]">Genesis identity is a candidate; independent memory, selective knowledge transfer and empirical revision are research mechanisms, not proof of superior performance. Historical glyphs and routes represent the published legacy domains, not the cognitive elements.</p>
    </section>
  );
}

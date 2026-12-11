import Link from "next/link";
import { IdentityArt } from "@/components/brand/identity-art";
import { fourIdentities, identityRegistry, manifestations, reflectionLanes, type IdentityAsset } from "@/lib/identity-registry";
import type { CSSProperties } from "react";

export function identityInk(identity: typeof fourIdentities[number]) {
  const { ink, accent } = identityRegistry[identity];
  return { "--identity-ink-light": ink, "--identity-ink-dark": accent } as CSSProperties;
}

export function ReflectionLanes() {
  return <dl className="iv-reflection-lanes">{reflectionLanes.map(lane =>
    <div key={lane.name}><dt>{lane.name}</dt><dd>{lane.description}</dd></div>
  )}</dl>;
}

export function IdentityReference({ identity, children }: { identity: IdentityAsset; children: React.ReactNode }) {
  const item = identityRegistry[identity];
  return <aside className="iv-identity-reference">
    <IdentityArt identity={identity} />
    <div><p><strong>{item.name}</strong> · {item.archetype}</p>
      <p>{children}</p><Link href="/#identity-topology">Explore the identity topology →</Link></div>
  </aside>;
}

function IdentityCard({ identity, group }: { identity: IdentityAsset; group: string }) {
  const item = identityRegistry[identity];
  return <details name={group} className="iv-identity-node"
    style={identity === "M01" || identity === "M02" || identity === "M03" || identity === "M04" ? identityInk(identity) : undefined}>
    <summary>
      <IdentityArt identity={identity} />
      <span className="iv-identity-name">{item.name}</span>
      <span className="iv-identity-archetype">{item.archetype}</span>
    </summary>
    <div className="iv-identity-detail">
      <p className="iv-identity-tagline"><em>{item.tagline}</em></p>
      <p>{item.description}</p>
      {identity === "D03" && <ReflectionLanes />}
      <p className="iv-identity-provenance">{item.form}. {item.provenance}.</p>
    </div>
  </details>;
}

export function IdentityTopology({ id = "identity-topology" }: { id?: string }) {
  return <section id={id} className="iv-identity-topology" aria-labelledby={id + "-title"}>
    <header>
      <h2 id={id + "-title"}>Identity topology</h2>
      <p>Four sovereign identities express a collective intelligence through five manifestations. These are symbolic relationships. Trading roles, authority and observed activity are described in the Cognitive Organism and Observatory.</p>
    </header>
    <div className="iv-identity-stages">
      <section aria-label="The Four">
        <h3>The Four</h3>
        <div className="iv-identity-grid">{fourIdentities.map(identity => <IdentityCard key={identity} identity={identity} group={id} />)}</div>
      </section>
      <div className="iv-identity-connector" aria-hidden="true">↓</div>
      <section aria-label="The Becoming">
        <h3>The Becoming</h3>
        <div className="iv-identity-grid">{manifestations.map(identity => <IdentityCard key={identity} identity={identity} group={id} />)}</div>
      </section>
      <div className="iv-identity-connector" aria-hidden="true">↓</div>
      <IdentityCard identity="fourth" group={id} />
    </div>
    <section className="iv-identity-associated" aria-label="Independent associated layer">
      <h3>D03 · Independent associated layer</h3>
      <IdentityCard identity="D03" group={id} />
    </section>
  </section>;
}

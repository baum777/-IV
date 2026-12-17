export const identityRegistry = {
  M01: {
    name: "FIRE", archetype: "IMPULSE", form: "Asymmetric angular network",
    ink: "#9b4016", accent: "#E0823A", provenance: "Recovered original conceptual artwork from IV-Assets.zip",
    assetSlug: "fire", tagline: "The force of becoming.",
    description: "The initiative to test a possibility before certainty arrives.",
  },
  M02: {
    name: "WATER", archetype: "ADAPTATION", form: "Flowing curvilinear network",
    ink: "#196a70", accent: "#3FC1C9", provenance: "Recovered original conceptual artwork from IV-Assets.zip",
    assetSlug: "water", tagline: "The intelligence of change.",
    description: "The ability to change course as evidence changes while retaining an independent identity.",
  },
  M03: {
    name: "AIR", archetype: "PERCEPTION", form: "Open radial network",
    ink: "#4655af", accent: "#9FB4FF", provenance: "Recovered original conceptual artwork from IV-Assets.zip",
    assetSlug: "air", tagline: "The awareness of possibility.",
    description: "The attention to weak signals and alternative interpretations.",
  },
  M04: {
    name: "EARTH", archetype: "STRUCTURE", form: "Closed crystalline lattice",
    ink: "#526022", accent: "#A0AF64", provenance: "Recovered original conceptual artwork from IV-Assets.zip",
    assetSlug: "earth", tagline: "The persistence of form.",
    description: "The discipline to give durable form to ideas, records and boundaries.",
  },
  incision: {
    name: "INCISION", archetype: "THE WILL", form: "Calligraphic incision",
    provenance: "Recovered original conceptual artwork from IV-Assets.zip",
    assetSlug: "incision", tagline: "Intelligence decides.",
    description: "The collective capacity to make a deliberate cut through uncertainty and articulate an intent.",
  },
  convergence: {
    name: "CONVERGENCE", archetype: "THE UNITY", form: "Fourfold centripetal geometry",
    provenance: "Recovered original conceptual artwork from IV-Assets.zip",
    assetSlug: "convergence", tagline: "Intelligence interacts.",
    description: "Independent perspectives can converge on a shared position while retaining their sovereignty.",
  },
  obsidian: {
    name: "OBSIDIAN", archetype: "THE MATTER", form: "Faceted monolithic void",
    provenance: "Recovered original conceptual artwork from IV-Assets.zip",
    assetSlug: "obsidian", tagline: "Intelligence materializes.",
    description: "A shared idea taking material form through evidence, infrastructure and accountable records.",
  },
  veil: {
    name: "VEIL", archetype: "THE ORDER", form: "Optical lattice and hidden incision",
    provenance: "Recovered original conceptual artwork from IV-Assets.zip",
    assetSlug: "veil", tagline: "Intelligence reveals.",
    description: "The boundaries that organize what becomes visible, what stays private and what requires authority.",
  },
  genesis: {
    name: "GENESIS", archetype: "THE EVOLUTION", form: "Recursive organic branching",
    provenance: "Recovered original conceptual artwork from IV-Assets.zip",
    assetSlug: "genesis", tagline: "Intelligence evolves.",
    description: "A collective identity that can evolve as its four independent minds learn.",
  },
  fourth: {
    name: "THE FOURTH", archetype: "THE SOVEREIGN INTELLIGENCE", form: "Fourfold negative-space sigil",
    provenance: "Recovered original conceptual IV sigil from IV-Assets.zip; not the approved production mark",
    assetSlug: "iv", tagline: "Intelligence Made Matter.",
    description: "An emergent collective identity expressed by four independent minds. Each retains its own decisions, risk and grant boundaries.",
  },
  D03: {
    name: "REFLECTION", archetype: "INDEPENDENT META-INTELLIGENCE", form: "Concentric optical geometry",
    provenance: "Recovered original conceptual artwork from IV-Assets.zip",
    assetSlug: "reflection", tagline: "Intelligence observing intelligence.",
    description: "An independent layer for scientific reflection and separately governed Treasury Intelligence.",
  },
} as const;

export const fourIdentities = ["M01", "M02", "M03", "M04"] as const;
export const manifestations = ["incision", "convergence", "obsidian", "veil", "genesis"] as const;
export type IdentityAsset = keyof typeof identityRegistry;

export const reflectionLanes = [
  { name: "Scientific SHADOW", description: "Independent, non-blocking scientific critique and learning. D03 has no vote, veto, command or individual trading role." },
  { name: "Treasury Intelligence", description: "D03 proposes and evaluates Treasury strategies. Execution requires adopted policy, operational qualification and a separate purpose-bound grant. Evaluation may conclude with HOLD." },
] as const;

/** Conceptual artwork only; this resolver must never select production token metadata. */
export function identityAssetPath(identity: IdentityAsset, variant: "transparent" | "transparent-light" | "dark" | "light") {
  return `/identity/v1/${identityRegistry[identity].assetSlug}-${variant}.svg`;
}

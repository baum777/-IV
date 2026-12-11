export const identityRegistry = {
  M01: {
    name: "FIRE", archetype: "IMPULSE", form: "Asymmetric angular network",
    ink: "#9b4016", accent: "#E0823A", provenance: "Concept adapted from the recovered Fire triangle family",
    description: "The initiative to test a possibility before certainty arrives.",
  },
  M02: {
    name: "WATER", archetype: "ADAPTATION", form: "Flowing curvilinear network",
    ink: "#196a70", accent: "#3FC1C9", provenance: "Recovered landing wave geometry",
    description: "The ability to change course as evidence changes while retaining an independent identity.",
  },
  M03: {
    name: "AIR", archetype: "PERCEPTION", form: "Open radial network",
    ink: "#4655af", accent: "#9FB4FF", provenance: "Concept adapted from the recovered Air orbital family",
    description: "The attention to weak signals and alternative interpretations.",
  },
  M04: {
    name: "EARTH", archetype: "STRUCTURE", form: "Closed crystalline lattice",
    ink: "#526022", accent: "#A0AF64", provenance: "Recovered landing nested-square geometry",
    description: "The discipline to give durable form to ideas, records and boundaries.",
  },
  incision: {
    name: "INCISION", archetype: "THE WILL", form: "Split angular planes",
    provenance: "New conceptual geometry",
    description: "The collective capacity to make a deliberate cut through uncertainty and articulate an intent.",
  },
  convergence: {
    name: "CONVERGENCE", archetype: "THE UNITY", form: "Four inward axes",
    provenance: "Recovered Hand / convergence seal from WO-012-A",
    description: "Independent perspectives can converge on a shared position while retaining their sovereignty.",
  },
  obsidian: {
    name: "OBSIDIAN", archetype: "THE MATTER", form: "Faceted monolith",
    provenance: "New conceptual geometry",
    description: "A shared idea taking material form through evidence, infrastructure and accountable records.",
  },
  veil: {
    name: "VEIL", archetype: "THE ORDER", form: "Interleaved screens",
    provenance: "New conceptual geometry",
    description: "The boundaries that organize what becomes visible, what stays private and what requires authority.",
  },
  genesis: {
    name: "GENESIS", archetype: "THE EVOLUTION", form: "Point, line, triangle and tetrahedron",
    provenance: "Concept adapted from the recovered Anatomy Genesis trace",
    description: "A collective identity that can evolve as its four independent minds learn.",
  },
  fourth: {
    name: "THE FOURTH", archetype: "THE SOVEREIGN INTELLIGENCE", form: "Four open facets around a central IV",
    provenance: "New conceptual IV sigil",
    description: "An emergent collective identity expressed by four independent minds. Each retains its own decisions, risk and grant boundaries.",
  },
  D03: {
    name: "REFLECTION", archetype: "INDEPENDENT META-INTELLIGENCE", form: "Concentric optical geometry",
    provenance: "New conceptual geometry",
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

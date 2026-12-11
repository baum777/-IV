import type { PublicProjectionV2 } from "./public-v2";

// Ecosystem expansion narrative. This module is deliberately separate from the projection
// contract in public-v2.ts: the contract validates what the private producer may publish,
// this file only describes what the project intends to become.
//
// The two states must never collapse into one another. A capability class is a claim about
// what is operationally true today; a reading is a number that the canonical public
// projection actually published. Only OBSERVED venues may carry readings, and every reading
// is read from the validated projection, never from a constant in this file. A planned
// capability therefore cannot display a metric even by mistake: the type below makes a
// reader on a PLANNED venue a compile error, and readVenue enforces the same rule at runtime.
export type CapabilityClass = "OBSERVED" | "QUALIFIED" | "PARTIAL" | "PLANNED";

export const CAPABILITY_CLASS_ORDER = ["OBSERVED", "QUALIFIED", "PARTIAL", "PLANNED"] as const;

export const CAPABILITY_CLASS_LABEL: Record<CapabilityClass, string> = {
  OBSERVED: "Observation scope",
  QUALIFIED: "Operationally qualified",
  PARTIAL: "Partially implemented",
  PLANNED: "Planned",
};

// Compact form for the venue picker, where the full label would not fit.
export const CAPABILITY_CLASS_SHORT: Record<CapabilityClass, string> = {
  OBSERVED: "Observation scope",
  QUALIFIED: "Qualified",
  PARTIAL: "Partial",
  PLANNED: "Planned",
};

// Shown verbatim next to the map so a reader can never mistake the ring position for a
// performance ranking, and never reads a target as an operating capability.
export const CAPABILITY_CLASS_DEFINITION: Record<CapabilityClass, string> = {
  OBSERVED: "Observation-capable scope. Current observations require a fresh published source; historical readings remain historical.",
  QUALIFIED: "Inside a controlled, independently qualification-tested operational scope. Qualification is not a field result and not a live metric.",
  PARTIAL: "Acquisition or structural integration exists; execution and field qualification are outstanding.",
  PLANNED: "Architectural target. No integration, coverage, activity or metric is asserted.",
};

export type VenueReading = { label: string; value: string; note?: string };

type VenueBase = {
  id: string;
  name: string;
  scope: string;
  // Exactly what the class rests on, and exactly what is not claimed.
  basis: string;
  boundary: string;
};

type PlannedVenue = VenueBase & { class: "PLANNED"; read?: never };
type EvidencedVenue = VenueBase & {
  class: "OBSERVED" | "QUALIFIED" | "PARTIAL";
  read: (market: PublishedMarket) => VenueReading[];
};

export type EcosystemVenue = PlannedVenue | EvidencedVenue;

type PublishedMarket = NonNullable<PublicProjectionV2["market"]>;

function lane(market: PublishedMarket, name: string): number | null {
  return market.acquisition?.kinds.find((kind) => kind.name === name)?.value ?? null;
}

// The market universe: what the project intends to span, with the highest capability stage
// each venue has actually reached. Montra is the genesis environment, not the boundary.
export const VENUES: readonly EcosystemVenue[] = [
  {
    id: "montra",
    name: "Montra launches & secondary markets",
    class: "OBSERVED",
    scope: "Montra launches on Elysium and the secondary market that forms around them. The Genesis field scope.",
    basis: "The architecture includes independent launch and chain acquisition lanes. Current acquisition requires fresh public evidence.",
    boundary: "A published launch lead is sequencer evidence, not a qualified trade. Coverage is limited to what the lanes actually observe; no listing, liquidity or volume claim is made.",
    read: (market) => {
      const readings: VenueReading[] = [];
      const observed = lane(market, "montra_launch");
      if (observed !== null) readings.push({ label: "Launch observations", value: String(observed), note: "Acquisition lane counter" });
      const finalized = market.launches.filter((row) => row.evidence === "FINALIZED").length;
      readings.push({ label: "Published launch leads", value: String(market.launches.length), note: finalized + " finalized, rest provisional" });
      const chain = market.chain;
      if (chain?.finalizedHeight != null) {
        readings.push({
          label: "Elysium finalized head",
          value: String(chain.finalizedHeight),
          note: chain.lagBlocks == null ? "Finality lag unavailable" : chain.lagBlocks + " blocks behind head",
        });
      }
      return readings;
    },
  },
  {
    id: "elysium-spot",
    name: "Elysium decentralized spot markets",
    class: "QUALIFIED",
    scope: "Elysium spot markets as a venue class. Montra is the qualified genesis environment inside it.",
    basis: "The exact-HYPE Montra spot lifecycle is structurally integrated and controlled-qualification tested under the native CONTROL gate, with four independently scheduled identities.",
    boundary: "Qualification is controlled, not field: four permanent native route grants, Montra full cost and finality readback, and the two-hour field run remain pending. No other Elysium spot venue is integrated, observed or claimed.",
    // A qualified scope is not a live metric. This venue intentionally publishes no reading.
    read: () => [],
  },
  {
    id: "elysium-launchpads",
    name: "Additional Elysium launchpads",
    class: "PLANNED",
    scope: "Launchpad intelligence beyond Montra, as an architectural target.",
    basis: "Planned capability.",
    boundary: "No launchpad integration, adapter or coverage exists, and no launchpad is named because none is implemented. No partnership is asserted.",
  },
  {
    id: "hypercore",
    name: "HyperCore perpetual markets",
    class: "PARTIAL",
    scope: "HyperCore perpetual market data today, and perpetual execution only if it is separately qualified later.",
    basis: "Read-only HyperCore acquisition is structurally integrated alongside chain and launch lanes; current activity requires fresh evidence.",
    boundary: "Acquisition is not execution. Live-data HyperCore paper orders remain unimplemented in the signed paired field scope, and perpetual execution is not operationally qualified. No position, funding, margin, liquidation or PnL is claimed.",
    read: (market) => {
      const readings: VenueReading[] = [];
      const hypercore = market.hypercore;
      if (hypercore) {
        readings.push({
          label: "Perpetual market contexts",
          value: String(hypercore.contexts),
          note: hypercore.assets + " assets observed",
        });
      }
      const observed = lane(market, "hypercore");
      if (observed !== null) readings.push({ label: "Acquisition lane counter", value: String(observed), note: "Read-only observations" });
      return readings;
    },
  },
  {
    id: "cross-market",
    name: "Cross-market opportunity discovery",
    class: "PARTIAL",
    scope: "Comparing observations across venues instead of inside a single one.",
    basis: "Several independent acquisition lanes are structurally integrated; the signed paired read scope covers an additional HyperCore read alongside Montra.",
    boundary: "A paired observation run supplies observation evidence only. No cross-market cognition, arbitrage, routing or execution is qualified.",
    read: (market) => {
      const acquisition = market.acquisition;
      if (!acquisition) return [];
      return [
        { label: "Acquisition lanes", value: String(acquisition.lanes), note: acquisition.degradedLanes + " degraded" },
        { label: "Observations across venues", value: String(acquisition.observations), note: "Sum over all lanes" },
      ];
    },
  },
  {
    id: "multi-venue",
    name: "Multi-venue portfolio intelligence",
    class: "PLANNED",
    scope: "One portfolio view spanning several venues.",
    basis: "Planned capability.",
    boundary: "Portfolios are published per identity and per scope only. No multi-venue portfolio, aggregated exposure or cross-venue valuation is computed, published or claimed.",
  },
];

// Ring geometry is derived from the class, so the map cannot place a target capability on an
// inner ring or a live venue on the outer one.
export function ringFor(venue: EcosystemVenue): 1 | 2 | 3 {
  if (venue.class === "OBSERVED") return 1;
  if (venue.class === "PLANNED") return 3;
  return 2;
}

export function readVenue(venue: EcosystemVenue, data: PublicProjectionV2 | undefined): VenueReading[] {
  if (venue.class === "PLANNED") return [];
  const market = data?.market;
  if (!market) return [];
  return venue.read(market);
}

// Capability horizons. These are stages, never delivery dates, and the class records how far
// each one has actually been reached.
export type EvolutionHorizon = { id: string; title: string; class: CapabilityClass; position: string };

export const EVOLUTION_HORIZONS: readonly EvolutionHorizon[] = [
  {
    id: "GENESIS",
    title: "Single-Venue Intelligence",
    class: "QUALIFIED",
    position: "One launchpad environment under governed controls: Montra spot on Elysium, with deterministic financial and risk authority retained.",
  },
  {
    id: "EXPANSION",
    title: "Elysium Launchpad Intelligence",
    class: "PLANNED",
    position: "Additional launchpads as first-class discovery surfaces. No launchpad is integrated today, so none is named.",
  },
  {
    id: "DIMENSION",
    title: "Perpetual Market Intelligence",
    class: "PARTIAL",
    position: "HyperCore perpetual market acquisition is structurally integrated. Perpetual execution stays unqualified until its own margin, funding, fee, liquidation and valuation evidence exists.",
  },
  {
    id: "CONVERGENCE",
    title: "Cross-Market Cognition",
    class: "PARTIAL",
    position: "Reasoning across venues rather than inside one. The paired read scope supplies observation evidence only; no cross-market cognition is qualified.",
  },
  {
    id: "AUTONOMY",
    title: "Adaptive Economic Intelligence",
    class: "PLANNED",
    position: "Agent-directed resources, independent PAPER and separately authorized REAL, progressive delegated governance and evidence-driven strategy evolution. A constitutional target, not a scheduled or verified capability.",
  },
];

// The sustainability flywheel: creator revenue funds infrastructure, which widens the market
// surface, which diversifies learning, which evolves the agents, which produces public
// evidence, which earns attention. A causal target, not a forecast.
export const SUSTAINABILITY_CHAIN = [
  "Creator Revenue",
  "Infrastructure Funding",
  "Market Expansion",
  "Diverse Learning Environments",
  "Agent Evolution",
  "Public Evidence",
  "Organic Awareness",
] as const;

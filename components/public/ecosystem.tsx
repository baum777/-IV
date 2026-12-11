"use client";
import { useState } from "react";
import {
  CAPABILITY_CLASS_DEFINITION, CAPABILITY_CLASS_LABEL, CAPABILITY_CLASS_ORDER, CAPABILITY_CLASS_SHORT,
  EVOLUTION_HORIZONS, SUSTAINABILITY_CHAIN, VENUES, readVenue, ringFor, type CapabilityClass, type EcosystemVenue,
} from "@/lib/ecosystem";
import type { PublicProjectionV2 } from "@/lib/public-v2";

// The market universe map is a capability horizon, not a performance chart. Distance from the
// core encodes how far a venue has actually been reached, and it is derived from the venue's
// class, so a target can never be drawn as an operating capability.
const CENTRE = { x: 390, y: 160 };
const RADIUS: Record<1 | 2 | 3, number> = { 1: 58, 2: 104, 3: 150 };
const ORBIT = RADIUS[3] + 12;
// The frame is derived from the geometry, so the map stays square and fully visible at any
// width instead of relying on a scroll container or a fixed aspect that crops a node.
const FRAME = ORBIT + 6;
const ANGLE: Record<string, number> = {
  montra: -90, "elysium-spot": 190, hypercore: -12, "cross-market": 92,
  "elysium-launchpads": 148, "multi-venue": 32,
};
// Every venue is placed explicitly, and an unplaced one still lands on its ring instead of
// rendering at NaN, so a future venue can never silently disappear from the map.
const angleFor = (id: string, index: number) => ANGLE[id] ?? -90 + (360 / VENUES.length) * index;
const at = (venue: EcosystemVenue, index: number) => {
  const radians = (angleFor(venue.id, index) * Math.PI) / 180, radius = RADIUS[ringFor(venue)];
  return { x: CENTRE.x + radius * Math.cos(radians), y: CENTRE.y + radius * Math.sin(radians) };
};

function classCounts() {
  const counts = new Map<CapabilityClass, number>();
  for (const venue of VENUES) counts.set(venue.class, (counts.get(venue.class) ?? 0) + 1);
  return CAPABILITY_CLASS_ORDER.filter((value) => counts.has(value))
    .map((value) => counts.get(value) + " " + CAPABILITY_CLASS_LABEL[value].toLowerCase())
    .join(", ");
}

function Readings({ readings }: { readings: ReturnType<typeof readVenue> }) {
  if (readings.length === 0) {
    return <p className="iv-note">No current published observation for this venue. Qualification and intent are not metrics.</p>;
  }
  return <dl>{readings.map((reading) => (
    <div className="iv-pair" key={reading.label}>
      <dt>{reading.label}</dt>
      <dd>{reading.value}{reading.note && <small>{reading.note}</small>}</dd>
    </div>
  ))}</dl>;
}

function VenueDetail({ venue, data, current }: { venue: EcosystemVenue; data: PublicProjectionV2 | undefined; current:boolean }) {
  return <div className="iv-venue">
    <div className="iv-venue-head">
      <h3>{venue.name}</h3>
      <span className="iv-class" data-class={venue.class}>{venue.class==="OBSERVED"?(current?"Current observation":"Observation scope · not current"):CAPABILITY_CLASS_LABEL[venue.class]}</span>
    </div>
    <p className="iv-venue-scope">{venue.scope}</p>
    <p className="iv-note">{current?"Published market evidence; venue-specific source times apply.":"No current venue observation verified. Any numbers below are historical published evidence."}</p><Readings readings={readVenue(venue, data)} />
    <dl className="iv-venue-basis">
      <div className="iv-pair"><dt>Basis</dt><dd>{venue.basis}</dd></div>
      <div className="iv-pair"><dt>Not claimed</dt><dd>{venue.boundary}</dd></div>
    </dl>
  </div>;
}

export function EcosystemExpansion({ data, current=false }: { data: PublicProjectionV2 | undefined; current?:boolean }) {
  const [selected, setSelected] = useState<string>(VENUES[0].id);
  const venue = VENUES.find((row) => row.id === selected) ?? VENUES[0];
  const venueCurrent=(row:EcosystemVenue)=>current&&row.id==="montra"&&!!data&&Boolean(data.market?.acquisition?.laneDetail?.some(l=>l.lane==="montra_launch"&&l.state==="ACTIVE"&&l.lastAt&&Date.parse(l.lastAt)<=Date.parse(data.publishedAt)&&Date.parse(data.publishedAt)-Date.parse(l.lastAt)<=120000));
  return <>
    <p className="iv-expansion-statement">Montra is our genesis. <em>Not our boundary.</em></p>
    <p className="iv-note">Capability rings describe architecture, not current activity. One launchpad is where the intelligence starts, not what it is built to see. The map below separates observation scope from what is qualified, partially implemented or still only planned. Position is a capability horizon, never a ranking, and a planned venue carries no numbers at all.</p>
    <div className="iv-class-key" role="list" aria-label="Capability classes">
      {CAPABILITY_CLASS_ORDER.map((value) => (
        <div className="iv-class-item" role="listitem" key={value}>
          <span className="iv-class" data-class={value}>{CAPABILITY_CLASS_LABEL[value]}</span>
          <p>{CAPABILITY_CLASS_DEFINITION[value]}</p>
        </div>
      ))}
    </div>
    <div className="iv-legend iv-venue-picker" role="group" aria-label="Market universe venues">
      {VENUES.map((row) => (
        <button key={row.id} aria-pressed={row.id === venue.id} data-class={row.class}
          onClick={() => setSelected(row.id)}>
          <span>{row.name}</span>
          <small>{row.class==="OBSERVED"?(venueCurrent(row)?"Current":"Not current"):CAPABILITY_CLASS_SHORT[row.class]}</small>
        </button>
      ))}
    </div>
    <div className="iv-venues">
      <div className="iv-map" data-current={current} role="img" aria-label={"Market universe capability map: " + classCounts() + "."}>
        <svg viewBox={[CENTRE.x - FRAME, CENTRE.y - FRAME, FRAME * 2, FRAME * 2].join(" ")} aria-hidden="true">
          {([1, 2, 3] as const).map((ring) => (
            <circle key={ring} className="iv-map-ring" data-ring={ring}
              cx={CENTRE.x} cy={CENTRE.y} r={RADIUS[ring]}
              fill="none" stroke="#3a3a3a" strokeWidth="1"
              strokeDasharray={ring === 1 ? undefined : ring === 2 ? "4 7" : "1 9"} />
          ))}
          <circle className="iv-map-orbit" cx={CENTRE.x} cy={CENTRE.y} r={ORBIT} fill="none" stroke="#2b2b2b" strokeWidth="1" strokeDasharray="2 22" />
          {VENUES.map((row, index) => {
            const position = at(row, index);
            return <g key={row.id} className="iv-map-link" data-class={row.class} data-active={row.id === venue.id || undefined}>
              <line x1={CENTRE.x} y1={CENTRE.y} x2={position.x} y2={position.y} stroke="#4a4a4a" strokeWidth="1" strokeDasharray="3 6" />
            </g>;
          })}
          {VENUES.map((row, index) => {
            const position = at(row, index);
            const active = row.id === venue.id;
            return <g key={row.id} className="iv-map-node" data-class={row.class} data-active={active || undefined}
              transform={"translate(" + position.x + " " + position.y + ")"}>
              <rect x="-7" y="-7" width="14" height="14" transform="rotate(45)" fill="#090909" stroke="currentColor" strokeWidth="1" />
              <circle r="2.6" fill="currentColor" />
              {active && <circle className="iv-map-pulse" r="15" fill="none" stroke="currentColor" strokeWidth="1" />}
            </g>;
          })}
          <svg className="iv-map-core" x={CENTRE.x - 26} y={CENTRE.y - 18} width="52" height="36" viewBox="0 0 300 210">
            <path fill="#ededed" d="M16 171 106 23 138 8 56 160 79 160 66 191 6 191ZM143 27 173 12 164 138 268 13 297 0 183 190 135 210Z" />
          </svg>
        </svg>
      </div>
      <VenueDetail venue={venue} data={data} current={venueCurrent(venue)}/>
    </div>
    <div className="iv-horizon-block">
      <h3>Evolution horizons</h3>
      <p className="iv-note">Capability stages, not delivery dates. Each horizon records how far it has actually been reached, and nothing here schedules a release.</p>
      <ol className="iv-horizons" aria-label="Evolution horizons">
        {EVOLUTION_HORIZONS.map((horizon) => (
          <li key={horizon.id} data-class={horizon.class}>
            <span className="iv-kicker">{horizon.id}</span>
            <h4>{horizon.title}</h4>
            <span className="iv-class" data-class={horizon.class}>{CAPABILITY_CLASS_LABEL[horizon.class]}</span>
            <p>{horizon.position}</p>
          </li>
        ))}
      </ol>
    </div>
    <p className="iv-note">Venue names describe market classes the architecture is built to address. No launchpad integration, partnership, market coverage or trading activity is asserted beyond what the published projection shows.</p>
  </>;
}

export function SustainabilityChain() {
  return <div className="iv-chain-block">
    <h3>Compounding flywheel</h3>
    <ol className="iv-chain" aria-label="Sustainability flywheel">
      {SUSTAINABILITY_CHAIN.map((stage) => <li key={stage}>{stage}</li>)}
    </ol>
    <p className="iv-note">A causal target, not a forecast: qualified revenue can fund agent-directed resources and infrastructure, broader markets can diversify learning, and authentic performance and evidence may earn organic attention. Reconciled external profit may support conditional liquidity and burn. No revenue, profitability, token appreciation or self-sustainability is guaranteed or implied.</p>
  </div>;
}

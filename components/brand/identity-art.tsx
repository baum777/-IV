import { HandGlyph } from "./glyphs";
import type { IdentityAsset } from "@/lib/identity-registry";

export function IdentityArt({ identity }: { identity: IdentityAsset }) {
  return <svg className="iv-identity-art" viewBox="0 0 100 100" aria-hidden="true">
    <IdentityGeometry identity={identity} />
  </svg>;
}

const geometry = {
    M01: <><path d="M12 79 31 21 51 9 44 43 84 26 70 60 91 72 51 88 60 52 12 79M31 21 44 43 12 79M44 43 60 52 70 60 51 88M84 26 60 52 91 72"/><path opacity=".5" d="M20 74 37 36 42 21M56 77 79 70 66 64M51 43 76 33"/></>,
    M02: <>{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M13 ${24+i*5.8} C34 ${8+i*5.8} 66 ${40+i*5.8} 87 ${24+i*5.8}`}/>)}</>,
    M03: <><circle cx="50" cy="50" r="7"/><path d="M50 36V12M50 64v24M36 50H12M64 50h24M40 40 22 22m38 38 18 18M60 40l18-18M40 60 22 78"/><path opacity=".55" d="M25 42a26 26 0 0 1 17-17m16 0a26 26 0 0 1 17 17m0 16a26 26 0 0 1-17 17m-16 0a26 26 0 0 1-17-17M36 18l14-6 14 6m18 18 6 14-6 14M64 82l-14 6-14-6M18 64l-6-14 6-14"/></>,
    M04: <>{Array.from({ length: 9 }, (_, i) => <rect key={i} x={15+i*3.8} y={15+i*3.8} width={70-i*7.6} height={70-i*7.6} transform={`rotate(${i*5.5} 50 50)`}/>)}</>,
    incision: <><path d="M18 22h48L28 80H18ZM82 20v58H34L72 20Z"/><path opacity=".55" d="M24 28h30L24 74ZM76 26v46H46ZM72 13 27 87"/></>,
    convergence: <HandGlyph x="0" y="0" width="100" height="100"/>,
    obsidian: <><path d="M34 12 71 20 85 48 68 82 32 88 16 59Z M34 12 41 45 71 20M41 45 85 48M41 45 68 82M41 45 32 88M41 45 16 59"/><path opacity=".45" d="M71 20 62 47 68 82 49 69 32 88"/></>,
    veil: <><path d="M12 28h58v44H12ZM21 20h58v44H21ZM30 12h58v44H30Z"/><path opacity=".55" d="M12 72l18-16h58M12 28l18-16M70 72l18-16M21 80h58M30 88h58"/></>,
    genesis: <><circle cx="16" cy="84" r="2.5"/><path opacity=".5" d="M17 76 38 67m-5-7 11 5-6 10"/><path d="M50 12 20 65 80 65Z M50 12 50 41 20 65 M50 41 80 65 M50 41v42L20 65m30 18 30-18"/><circle cx="50" cy="41" r="3"/></>,
    fourth: <><path d="M44 12 12 12 12 44M56 12h32v32m0 12v32H56m-12 0H12V56"/><path opacity=".48" d="M44 22H22v22m34-22h22v22m0 12v22H56m-12 0H22V56"/><path strokeWidth="2.2" d="M32 37v26m12-26 10 26 14-26"/></>,
    D03: <><circle cx="50" cy="50" r="36"/><circle cx="50" cy="50" r="27" opacity=".55"/><path d="M17 50q33-37 66 0-33 37-66 0Z"/><circle cx="50" cy="50" r="12"/><circle cx="50" cy="50" r="4"/><path opacity=".55" d="M50 8v6m0 72v6M8 50h6m72 0h6"/></>,
} satisfies Record<IdentityAsset, React.ReactNode>;

export function IdentityGeometry({ identity }: { identity: IdentityAsset }) {
  return <g className="iv-identity-geometry" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">{geometry[identity]}</g>;
}

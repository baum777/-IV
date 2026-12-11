import { identityAssetPath, type IdentityAsset } from "@/lib/identity-registry";

/** Original artwork rendered as isolated SVG images to preserve masks and avoid duplicate IDs. */
export function IdentityArt({ identity }: { identity: IdentityAsset }) {
  return <svg className="iv-identity-art" viewBox="0 0 100 100" aria-hidden="true" data-identity={identity}>
    <IdentityGeometry identity={identity} />
  </svg>;
}

/** Retain the 100-unit coordinate contract used by the functional Anatomy diagram. */
export function IdentityGeometry({ identity }: { identity: IdentityAsset }) {
  return <g className="iv-identity-geometry" aria-hidden="true" pointerEvents="none">
    <image className="iv-identity-image-light" href={identityAssetPath(identity, "transparent-light")} x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid meet" />
    <image className="iv-identity-image-dark" href={identityAssetPath(identity, "transparent")} x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid meet" />
  </g>;
}

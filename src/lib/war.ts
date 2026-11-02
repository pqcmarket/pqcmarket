/**
 * War mode: bunker-proof coins. A war coin's identity is signed by four
 * independent post-quantum algorithms from two different families of hard
 * problems, so forging its provenance means breaking SHA-256 *and* lattices:
 *
 *   WOTS + Merkle   hash-based, one-time      (the primary attestation, burns a leaf)
 *   SLH-DSA-128s    hash-based, stateless     FIPS 205
 *   ML-DSA-65       lattice, Module-LWE       FIPS 204
 *   Falcon-512      lattice, NTRU             FIPS 206 (draft)
 *
 * The dev buy also goes into the creator's quantum vault, like a Quantum launch.
 */
import type { SchemeId } from "./pq/scheme-info";

/** The armor on top of the WOTS attestation, each signing the coin's scheme-specific digest. */
export const WAR_SCHEMES = ["slh-dsa-128s", "ml-dsa-65", "falcon-512"] as const satisfies readonly Exclude<SchemeId, "wots">[];
export type WarScheme = (typeof WAR_SCHEMES)[number];

/** One armor plate as stored with the launch (and re-verified on the coin page). */
export type ArmorPlate = { scheme: WarScheme; signature: string; publicKey: string; binding: unknown };

export const PLATES: { id: SchemeId; name: string; family: string }[] = [
  { id: "wots", name: "WOTS + Merkle", family: "hash-based" },
  { id: "slh-dsa-128s", name: "SLH-DSA-128s", family: "hash-based" },
  { id: "ml-dsa-65", name: "ML-DSA-65", family: "lattice" },
  { id: "falcon-512", name: "Falcon-512", family: "lattice" },
];

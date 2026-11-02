"use client";

import { Body, DIM, DigestCells, FG, Frame, Headline, LINE, LINE_STRONG, MUTED, Ok, RED, TopBar, useSample } from "./graphics";
import { MONO, SANS } from "./fonts";
import { Scene, Shade } from "./scene-graphics";

/**
 * War mode: bunker-proof coins, signed by four post-quantum algorithms from two
 * families (hash-based and lattice), dev funds in a quantum vault.
 */

const HAZARD = "repeating-linear-gradient(135deg, rgba(242,85,90,0.9) 0 14px, transparent 14px 28px)";
const PLATES = [
  { name: "WOTS + Merkle", family: "hash-based", std: "RFC 8391 style" },
  { name: "SLH-DSA-128s", family: "hash-based", std: "FIPS 205" },
  { name: "ML-DSA-65", family: "lattice", std: "FIPS 204" },
  { name: "Falcon-512", family: "lattice", std: "FIPS 206" },
];

/** The bunker composition, like "Bunker mode is live". */
export function SceneWarMode() {
  return (
    <Frame w={1600} h={900} plain>
      <Scene w={1600} h={900} scale={1.16} x={0.5} y={0} />
      <Shade style={{ background: "linear-gradient(180deg, rgba(18,17,16,0.92) 0%, rgba(18,17,16,0.6) 22%, rgba(18,17,16,0) 45%, rgba(18,17,16,0) 72%, rgba(18,17,16,0.96) 100%)" }} />
      <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 0, height: 10, backgroundImage: HAZARD }} />
      <TopBar pad={96} right="status: war" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <Headline size={104}>
          Coins built for <span style={{ fontStyle: "italic", color: RED, whiteSpace: "nowrap" }}>war</span>.
        </Headline>
        <Body size={26} style={{ marginTop: 22, color: "#d8d2ca" }}>
          War mode: four post-quantum algorithms sign every coin. Break SHA-256 and lattices, or it stands.
        </Body>
      </div>
      <div
        style={{
          position: "absolute",
          left: 96,
          right: 96,
          bottom: 64,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: "'PQC Mono', monospace",
          fontSize: 18,
          borderTop: `1px solid ${LINE_STRONG}`,
          paddingTop: 22,
        }}
      >
        <Ok>wots + merkle</Ok>
        <Ok>slh-dsa-128s</Ok>
        <Ok>ml-dsa-65</Ok>
        <Ok>falcon-512</Ok>
      </div>
    </Frame>
  );
}

/** Plain explainer: the coin in the middle, two hash plates and two lattice plates around it. */
function Plate({ p, i }: { p: (typeof PLATES)[number]; i: number }) {
  const lattice = p.family === "lattice";
  return (
    <div style={{ width: 330, border: `1px solid ${lattice ? "rgba(242,85,90,0.55)" : LINE_STRONG}`, background: "rgba(13,12,11,0.94)", borderRadius: 14, padding: "18px 22px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 13, color: DIM }}>
        <span>plate 0{i + 1}</span>
        <span style={{ color: lattice ? RED : MUTED }}>{p.family}</span>
      </div>
      <div style={{ marginTop: 10, fontFamily: SANS, fontSize: 24, fontWeight: 700, color: FG }}>{p.name}</div>
      <div style={{ marginTop: 4, fontFamily: MONO, fontSize: 14, color: MUTED }}>{p.std}</div>
    </div>
  );
}

function WarExplainer({ scene }: { scene?: boolean }) {
  const s = useSample();
  return (
    <Frame w={1600} h={900} plain>
      {scene ? (
        <>
          <Scene w={1600} h={900} scale={1.15} x={0.5} y={0.25} />
          <Shade style={{ background: "linear-gradient(180deg, rgba(18,17,16,0.72) 0%, rgba(18,17,16,0.9) 30%, rgba(18,17,16,0.95) 100%)" }} />
        </>
      ) : (
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(800px 460px at 50% 62%, rgba(242,85,90,0.08), transparent 70%)" }} />
      )}
      <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 0, height: 8, backgroundImage: HAZARD }} />
      <TopBar pad={88} right="pqc.market/launch" />

      <div style={{ position: "absolute", left: 88, top: 150 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: MONO, fontSize: 15, letterSpacing: 3, color: RED }}>
          <span style={{ width: 9, height: 9, background: RED, display: "inline-block" }} /> NEW LAUNCH MODE
        </div>
        <div style={{ marginTop: 14, fontFamily: SANS, fontWeight: 700, fontSize: 60, letterSpacing: -1.6, color: FG }}>War mode</div>
        <div style={{ marginTop: 12, fontFamily: SANS, fontSize: 21, color: MUTED }}>
          Bunker-proof coins: four algorithms, two families of math. Break them all, or it stands.
        </div>
      </div>

      {/* hash plates left, coin center, lattice plates right */}
      <div style={{ position: "absolute", left: 88, right: 88, top: 390, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Plate p={PLATES[0]} i={0} />
          <Plate p={PLATES[1]} i={1} />
        </div>

        <div style={{ width: 400, border: `2px solid ${RED}`, background: "rgba(13,12,11,0.96)", borderRadius: 18, padding: "24px 26px", position: "relative", boxShadow: "0 30px 60px -30px rgba(0,0,0,0.9)" }}>
          <span style={{ position: "absolute", top: -12, right: 22, background: RED, color: "#121110", fontFamily: MONO, fontSize: 12, fontWeight: 700, letterSpacing: 2, padding: "2px 9px" }}>
            WAR · 4/4
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <img src="/logo-mark.png" alt="" style={{ width: 56, height: 56, borderRadius: 12, border: `1px solid ${LINE}`, background: "#1a1918", padding: 6 }} />
            <div>
              <div style={{ fontFamily: SANS, fontSize: 24, fontWeight: 700, color: FG }}>Bunker Coin</div>
              <div style={{ marginTop: 3, fontFamily: MONO, fontSize: 14, color: MUTED }}>$BNKR · dev funds in vault</div>
            </div>
          </div>
          <div style={{ marginTop: 18, padding: 14, border: `1px solid ${LINE}`, borderRadius: 12, background: "#121110" }}>
            <DigestCells digits={s.digits} cell={8} gap={2.5} cols={34} />
          </div>
          <div style={{ marginTop: 14, display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 13, color: DIM }}>
            <span>armored · 4 algorithms</span>
            <span style={{ display: "flex", gap: 4 }}>
              {[0, 1, 2, 3].map((i) => (
                <span key={i} style={{ width: 9, height: 14, background: i < 2 ? FG : RED, display: "inline-block" }} />
              ))}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Plate p={PLATES[2]} i={2} />
          <Plate p={PLATES[3]} i={3} />
        </div>
      </div>
    </Frame>
  );
}

export const WarTweet = () => <WarExplainer />;
export const WarScene = () => <WarExplainer scene />;

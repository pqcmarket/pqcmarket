"use client";

import { AMBER, DIM, FG, Frame, GREEN, Headline, LINE, LINE_STRONG, MUTED, RED, TopBar } from "./graphics";
import { MONO, SANS } from "./fonts";
import { Scene, Shade } from "./scene-graphics";
import { SCHEMES } from "@/lib/pq/scheme-info";

/**
 * Platform update: the four launch modes on top, every signature scheme on
 * the platform underneath, grouped by the family of math it rests on.
 */

const VIOLET = "#c9a8ff";

const MODES = [
  { name: "Standard", tag: "dev buy → wallet", line: "Classic launch on pump.fun. Pair with SOL, stocks, majors or memes.", color: "#a8a19a" },
  { name: "Quantum", tag: "dev buy → vault", line: "Signed with a WOTS proof of origin. Dev buy held behind a hash-based key.", color: "#3fb950" },
  { name: "Encrypted", tag: "sealed 60s", line: "Coin details stay encrypted for 60 seconds, then reveal. CYPH · SOL · ZEC.", color: VIOLET },
  { name: "War", tag: "4 algorithms", line: "WOTS, SLH-DSA, ML-DSA and Falcon sign one coin. Two families of math.", color: "#f2555a" },
];

const FAMILIES = [
  { name: "hash-based", note: "rests on SHA-256 / SHA-3", color: "#3fb950", ids: ["wots", "slh-dsa-128s", "slh-dsa-shake-128f"] },
  { name: "lattice", note: "Module-LWE · NTRU", color: "#e3b341", ids: ["ml-dsa-65", "ml-dsa-87", "falcon-512", "falcon-1024"] },
  { name: "hybrid", note: "both must verify", color: VIOLET, ids: ["ed25519-ml-dsa-65"] },
] as const;

function ModeCard({ m, i }: { m: (typeof MODES)[number]; i: number }) {
  return (
    <div style={{ flex: 1, border: `1px solid ${LINE_STRONG}`, borderTop: `3px solid ${m.color}`, background: "rgba(13,12,11,0.94)", padding: "20px 22px 22px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 13, color: DIM }}>
        <span>mode 0{i + 1}</span>
        <span style={{ color: m.color }}>{m.tag}</span>
      </div>
      <div style={{ marginTop: 10, fontFamily: SANS, fontSize: 30, fontWeight: 700, letterSpacing: -0.6, color: FG }}>{m.name}</div>
      <div style={{ marginTop: 8, fontFamily: SANS, fontSize: 16, lineHeight: 1.5, color: MUTED }}>{m.line}</div>
    </div>
  );
}

function Chip({ id, color }: { id: string; color: string }) {
  const s = SCHEMES[id as keyof typeof SCHEMES];
  return (
    <div style={{ border: `1px solid ${LINE}`, background: "rgba(11,10,10,0.92)", padding: "10px 14px", minWidth: 0 }}>
      <div style={{ fontFamily: MONO, fontSize: 16, fontWeight: 700, color: FG, whiteSpace: "nowrap" }}>{s.name}</div>
      <div style={{ marginTop: 3, display: "flex", justifyContent: "space-between", gap: 12, fontFamily: MONO, fontSize: 12.5, color: DIM, whiteSpace: "nowrap" }}>
        <span style={{ color }}>{s.standard.replace(" (draft)", "")}</span>
        <span>{s.sigBytes.toLocaleString("en-US")} B sig</span>
      </div>
    </div>
  );
}

function Update({ scene }: { scene?: boolean }) {
  const pad = 88;
  return (
    <Frame w={1600} h={900} plain={scene}>
      {scene ? (
        <>
          <Scene w={1600} h={900} scale={1.15} x={0.5} y={0.2} />
          <Shade style={{ background: "linear-gradient(180deg, rgba(18,17,16,0.7) 0%, rgba(18,17,16,0.88) 28%, rgba(18,17,16,0.95) 45%, rgba(18,17,16,0.97) 100%)" }} />
        </>
      ) : (
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(900px 420px at 50% 40%, rgba(63,185,80,0.07), transparent 70%)" }} />
      )}
      <TopBar pad={pad} right="pqc.market/launch" />

      {/* header */}
      <div style={{ position: "absolute", left: pad, right: pad, top: 138, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: MONO, fontSize: 15, letterSpacing: 3, color: GREEN }}>
            <span style={{ width: 9, height: 9, borderRadius: "50%", background: GREEN, display: "inline-block", boxShadow: "0 0 0 5px rgba(63,185,80,0.15)" }} />
            PLATFORM UPDATE
          </div>
          <Headline size={64} style={{ marginTop: 14 }}>
            Four ways to launch. <span style={{ fontStyle: "italic", color: GREEN }}>Eight</span> algorithms.
          </Headline>
        </div>
      </div>

      {/* launch modes */}
      <div style={{ position: "absolute", left: pad, right: pad, top: 300, display: "flex", gap: 18 }}>
        {MODES.map((m, i) => (
          <ModeCard key={m.name} m={m} i={i} />
        ))}
      </div>

      {/* algorithms by family */}
      <div style={{ position: "absolute", left: pad, right: pad, top: 524 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 14, color: DIM, letterSpacing: 2 }}>
          <span>SIGNATURE SCHEMES</span>
          <span>NIST FIPS 204 · 205 · 206</span>
        </div>
        <div style={{ marginTop: 14, display: "flex", gap: 18 }}>
          {FAMILIES.map((f) => (
            <div key={f.name} style={{ flex: f.ids.length === 1 ? 1 : 2, minWidth: 0, borderLeft: `2px solid ${f.color}`, paddingLeft: 14 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "baseline", fontFamily: MONO }}>
                <span style={{ fontSize: 16, fontWeight: 700, color: f.color }}>{f.name}</span>
                <span style={{ fontSize: 13, color: DIM }}>{f.note}</span>
              </div>
              <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: `repeat(${f.ids.length === 1 ? 1 : 2}, minmax(0, 1fr))`, gap: 10 }}>
                {f.ids.map((id) => (
                  <Chip key={id} id={id} color={f.color} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* footer */}
      <div
        style={{
          position: "absolute",
          left: pad,
          right: pad,
          bottom: 50,
          display: "flex",
          justifyContent: "space-between",
          fontFamily: MONO,
          fontSize: 16,
          color: DIM,
          borderTop: `1px solid ${LINE_STRONG}`,
          paddingTop: 18,
        }}
      >
        <span>
          <span style={{ color: GREEN }}>+</span> holder rewards <span style={{ color: LINE_STRONG }}>·</span> quantum vaults{" "}
          <span style={{ color: LINE_STRONG }}>·</span> post-quantum pools <span style={{ color: LINE_STRONG }}>·</span> custom pairs
        </span>
        <span style={{ color: FG }}>pqc.market/launch</span>
      </div>
    </Frame>
  );
}

export const UpdateScene = () => <Update scene />;
export const UpdateTweet = () => <Update />;

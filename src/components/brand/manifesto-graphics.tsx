"use client";

import { Body, DIM, FG, Frame, GREEN, Headline, LINE, LINE_STRONG, MUTED, RED, Terminal, TopBar } from "./graphics";
import { MONO } from "./fonts";
import { Scene, Shade } from "./scene-graphics";

/**
 * The post-quantum threat: the signatures crypto runs on today fall to Shor's
 * algorithm on Q-day; the hash-based and lattice schemes pqc.market signs with hold.
 */

const EXPOSED = [
  { who: "bitcoin", sig: "ecdsa · secp256k1" },
  { who: "ethereum", sig: "ecdsa · secp256k1" },
  { who: "solana", sig: "ed25519" },
  { who: "the web", sig: "rsa-2048" },
];

const HOLDS = [
  { sig: "wots + merkle", std: "hash-based" },
  { sig: "slh-dsa", std: "FIPS 205" },
  { sig: "ml-dsa", std: "FIPS 204" },
  { sig: "falcon", std: "FIPS 206" },
];

function Row({ a, b, ok }: { a: string; b: string; ok: boolean }) {
  return (
    <div style={{ display: "flex", whiteSpace: "nowrap" }}>
      <span style={{ width: 150, color: ok ? FG : MUTED }}>{a}</span>
      <span style={{ width: 230, color: ok ? MUTED : DIM }}>{b}</span>
      <span style={{ marginLeft: "auto", color: ok ? GREEN : RED, fontWeight: 700 }}>{ok ? "[ HOLDS ]" : "[ BROKEN ]"}</span>
    </div>
  );
}

function QdayScan() {
  return (
    <Terminal title="pqc@bunker: ~" meta="simulation" width={640} style={{ background: "rgba(11,10,10,0.94)" }}>
      <div>
        <span style={{ color: GREEN }}>pqc@bunker</span>
        <span style={{ color: DIM }}>:~$ </span>
        <span style={{ color: FG }}>qday --run shor</span>
      </div>
      <div style={{ marginTop: 12, fontSize: 17, lineHeight: 1.95 }}>
        <div style={{ color: DIM }}># signatures securing crypto today</div>
        {EXPOSED.map((r) => (
          <Row key={r.who} a={r.who} b={r.sig} ok={false} />
        ))}
        <div style={{ margin: "10px 0", borderTop: `1px dashed ${LINE}` }} />
        <div style={{ color: DIM }}># pqc.market</div>
        {HOLDS.map((r) => (
          <Row key={r.sig} a={r.sig} b={r.std} ok />
        ))}
      </div>
    </Terminal>
  );
}

function Threat({ scene }: { scene?: boolean }) {
  const pad = 96;
  return (
    <Frame w={1600} h={900} plain={scene}>
      {scene ? (
        <>
          <Scene w={1600} h={900} scale={1.22} x={0.15} y={0.45} />
          <Shade style={{ background: "linear-gradient(90deg, rgba(18,17,16,0.97) 0%, rgba(18,17,16,0.93) 40%, rgba(18,17,16,0.55) 62%, rgba(18,17,16,0.35) 100%)" }} />
          <Shade style={{ background: "linear-gradient(180deg, rgba(18,17,16,0.6) 0%, rgba(18,17,16,0) 24%, rgba(18,17,16,0) 70%, rgba(18,17,16,0.85) 100%)" }} />
        </>
      ) : (
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(760px 520px at 76% 52%, rgba(242,85,90,0.07), transparent 70%)" }} />
      )}
      <TopBar pad={pad} />

      <div style={{ position: "absolute", left: pad, top: 214, width: 760 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: MONO, fontSize: 17, letterSpacing: 3, color: RED }}>
          <span style={{ width: 9, height: 9, borderRadius: "50%", background: RED, display: "inline-block", boxShadow: "0 0 0 5px rgba(242,85,90,0.15)" }} />
          THE QUANTUM THREAT
        </div>
        <Headline size={68} style={{ marginTop: 22 }}>
          Every key in crypto
          <br />
          has an <span style={{ fontStyle: "italic", color: RED, whiteSpace: "nowrap" }}>expiry date</span>.
        </Headline>
        <Body size={22} style={{ marginTop: 26, maxWidth: 640, color: "#cfc8c0" }}>
          A large enough quantum computer breaks ECDSA, ed25519 and RSA. Billions in assets sit behind them. Post-quantum signatures don&apos;t break.
        </Body>

        <div style={{ marginTop: 38, display: "flex", alignItems: "center", gap: 28, fontFamily: MONO, fontSize: 18 }}>
          <div style={{ padding: "14px 22px", background: GREEN, color: "#0b0a0a", fontWeight: 700 }}>pqc.market/launch →</div>
          <div style={{ color: DIM, lineHeight: 1.5 }}>
            Launch coins that
            <br />
            <span style={{ color: GREEN }}>survive Q-day</span>.
          </div>
        </div>
      </div>

      <div style={{ position: "absolute", right: pad, top: 176 }}>
        <QdayScan />
      </div>

      <div
        style={{
          position: "absolute",
          left: pad,
          right: pad,
          bottom: 56,
          display: "flex",
          justifyContent: "space-between",
          fontFamily: MONO,
          fontSize: 16,
          color: DIM,
          borderTop: `1px solid ${LINE_STRONG}`,
          paddingTop: 20,
        }}
      >
        <span>shor&apos;s algorithm · 1994. the hardware is catching up.</span>
        <span>WOTS · ML-DSA · SLH-DSA · Falcon</span>
      </div>
    </Frame>
  );
}

export const ManifestoScene = () => <Threat scene />;
export const ManifestoTweet = () => <Threat />;

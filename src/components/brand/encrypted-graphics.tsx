"use client";

import { useEffect, useState } from "react";
import { DIM, DigestCells, FG, Frame, GREEN, LINE, LINE_STRONG, MUTED, TopBar, useSample } from "./graphics";
import { MONO, SANS } from "./fonts";
import { Scene, Shade } from "./scene-graphics";

/**
 * Encrypted launches: a sealed launch counting down (only its fingerprint is
 * public), then the revealed coin, whose key opens the sealed details.
 */

const SEAL = "#c9a8ff";
const CARD = "rgba(13,12,11,0.94)";

function Lock({ size = 14, color = SEAL }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

function SealedCard({ digits }: { digits: number[] }) {
  return (
    <div style={{ width: 520, border: `1.5px dashed ${SEAL}88`, background: CARD, borderRadius: 18, padding: "26px 28px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: MONO, fontSize: 15, letterSpacing: 2.5, color: SEAL, fontWeight: 600 }}>
          <Lock size={15} /> ENCRYPTED
        </span>
        <span style={{ fontFamily: MONO, fontSize: 17, color: FG }}>
          reveals in <span style={{ fontSize: 22 }}>0:42</span>
        </span>
      </div>
      <div style={{ marginTop: 20, padding: 16, border: `1px solid ${LINE}`, borderRadius: 12, background: "#121110" }}>
        <DigestCells digits={digits} cell={9} gap={3} cols={34} />
      </div>
      <div style={{ marginTop: 16, display: "grid", gap: 9, fontFamily: MONO, fontSize: 14, color: DIM }}>
        {[
          ["name", "████████"],
          ["ticker", "$█████"],
          ["mint", "███████…████"],
        ].map(([k, v]) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between" }}>
            <span>{k}</span>
            <span style={{ color: MUTED, letterSpacing: 1 }}>{v}</span>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 16, fontFamily: MONO, fontSize: 13, color: DIM }}>sha-256 commitment · aes-256-gcm</div>
    </div>
  );
}

function RevealedCard({ digits }: { digits: number[] }) {
  return (
    <div style={{ width: 520, border: `1px solid ${LINE_STRONG}`, background: CARD, borderRadius: 18, padding: "26px 28px", position: "relative" }}>
      <span style={{ position: "absolute", top: -11, right: 24, background: SEAL, color: "#121110", fontFamily: MONO, fontSize: 12, fontWeight: 700, letterSpacing: 2, padding: "2px 9px", display: "flex", alignItems: "center", gap: 6 }}>
        <Lock size={11} color="#121110" /> ENCRYPTED
      </span>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <img src="/brand/cypherpunk-inu.png" alt="" style={{ width: 64, height: 64, borderRadius: 12, border: `1px solid ${LINE}`, objectFit: "cover" }} />
        <div>
          <div style={{ fontFamily: SANS, fontSize: 24, fontWeight: 700, color: FG }}>Encrypted Inu</div>
          <div style={{ marginTop: 4, fontFamily: MONO, fontSize: 15, color: MUTED }}>$EI / CYPH · live on pump.fun</div>
        </div>
      </div>
      <div style={{ marginTop: 20, padding: 16, border: `1px solid ${LINE}`, borderRadius: 12, background: "#121110" }}>
        <DigestCells digits={digits} cell={9} gap={3} cols={34} />
      </div>
      <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 10, padding: "11px 14px", border: `1px solid ${GREEN}55`, borderRadius: 10, background: "rgba(63,185,80,0.08)" }}>
        <span style={{ width: 22, height: 22, borderRadius: "50%", background: "rgba(63,185,80,0.18)", color: GREEN, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>✓</span>
        <span style={{ fontFamily: SANS, fontSize: 16, color: FG }}>key revealed · opens to exactly this coin</span>
      </div>
    </div>
  );
}

const PAIRS = [
  { mint: "CYPHuMmCL1GxJWa2tsPhLKykC7GrHJTCHwbXD4g5uawK", label: "$CYPH" },
  { mint: "So11111111111111111111111111111111111111112", label: "SOL" },
  { mint: "A7bdiYdS5GjqGFtxf17ppRHtDKPkkRqbKtR27dxvQXaS", label: "$ZEC" },
];

async function dataUrl(src: string) {
  const blob = await fetch(src).then((r) => r.blob());
  return new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(blob);
  });
}

/** Pair logos from our image proxy, as data URLs so the PNG export keeps them. */
function usePairLogos() {
  const [logos, setLogos] = useState<Record<string, string>>({});
  useEffect(() => {
    let cancelled = false;
    fetch("/api/quotes?proxy=1")
      .then((r) => r.json())
      .then(async (j) => {
        const out: Record<string, string> = {};
        for (const q of (j.quotes ?? []) as { mint: string; symbol: string; image: string | null }[]) {
          const want = PAIRS.find((p) => p.mint === q.mint || (p.label === "SOL" && q.symbol.trim() === "SOL"));
          if (want && q.image) out[want.mint] = await dataUrl(q.image).catch(() => q.image!);
        }
        if (!cancelled) setLogos(out);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  return logos;
}

function Encrypted({ scene }: { scene?: boolean }) {
  const s = useSample();
  const logos = usePairLogos();
  return (
    <Frame w={1600} h={900} plain>
      {scene ? (
        <>
          <Scene w={1600} h={900} scale={1.15} x={0.5} y={0.2} />
          <Shade style={{ background: "linear-gradient(180deg, rgba(18,17,16,0.7) 0%, rgba(18,17,16,0.9) 30%, rgba(18,17,16,0.95) 100%)" }} />
        </>
      ) : (
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(900px 500px at 30% 60%, rgba(201,168,255,0.09), transparent 70%)" }} />
      )}
      <TopBar pad={88} right="pqc.market/launch" />

      <div style={{ position: "absolute", left: 88, top: 150 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: MONO, fontSize: 15, letterSpacing: 3, color: SEAL }}>
          <Lock size={15} /> NEW LAUNCH MODE
        </div>
        <div style={{ marginTop: 14, fontFamily: SANS, fontWeight: 700, fontSize: 60, letterSpacing: -1.6, color: FG }}>Encrypted launches</div>
        <div style={{ marginTop: 14, fontFamily: SANS, fontSize: 21, color: MUTED, maxWidth: 1400 }}>
          Cypherpunk-class crypto: sealed like a Zcash shielded note. Only the fingerprint is public until it reveals.
        </div>
        <div style={{ marginTop: 22, display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontSize: 15, color: DIM }}>
          paired with
          {PAIRS.map((p) => (
            <span key={p.mint} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 12px 6px 6px", border: `1px solid ${LINE_STRONG}`, borderRadius: 999, color: FG }}>
              {logos[p.mint] ? (
                <img src={logos[p.mint]} alt="" style={{ width: 24, height: 24, borderRadius: "50%" }} />
              ) : (
                <span style={{ width: 24, height: 24, borderRadius: "50%", background: "#1a1918" }} />
              )}
              {p.label}
            </span>
          ))}
        </div>
      </div>

      <div style={{ position: "absolute", left: 88, right: 88, top: 420, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <SealedCard digits={s.digits} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, fontFamily: MONO, fontSize: 14, color: DIM }}>
          <svg width="150" height="24" viewBox="0 0 150 24">
            <line x1="0" y1="12" x2="136" y2="12" stroke={SEAL} strokeWidth="2" strokeDasharray="3 6" />
            <path d="M134 5 L146 12 L134 19" fill="none" stroke={SEAL} strokeWidth="2" />
          </svg>
          60 seconds
        </div>
        <RevealedCard digits={s.digits} />
      </div>
    </Frame>
  );
}

export const EncryptedScene = () => <Encrypted scene />;
export const EncryptedTweet = () => <Encrypted />;

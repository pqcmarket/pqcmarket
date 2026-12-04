"use client";

import { useEffect, useState } from "react";
import { DIM, FG, Frame, GREEN, Headline, LINE, LINE_STRONG, MUTED, TopBar } from "./graphics";
import { MONO, SANS } from "./fonts";
import { Scene, Shade } from "./scene-graphics";
import { BASKETS, type BasketToken } from "@/lib/baskets";

/**
 * The Quantum basket: launch paired with SOL, tagged with eight quantum names.
 * Logos come through /api/baskets (our own origin) so the PNG export includes them.
 */

const GOLD = "#e3b341";
const BASKET = BASKETS.quantum;

function useIcons() {
  const [icons, setIcons] = useState<Record<string, string | null>>({});
  useEffect(() => {
    fetch("/api/baskets")
      .then((r) => r.json())
      .then((j: { baskets?: { id: string; tokens: BasketToken[] }[] }) => {
        const b = j.baskets?.find((x) => x.id === BASKET.id);
        if (b) setIcons(Object.fromEntries(b.tokens.map((t) => [t.mint, t.icon])));
      })
      .catch(() => {});
  }, []);
  return icons;
}

function Row({ t, icon }: { t: BasketToken; icon: string | null | undefined }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "13px 18px", borderBottom: `1px solid ${LINE}` }}>
      {icon ? (
        <img src={icon} alt="" style={{ width: 38, height: 38, borderRadius: 19, flexShrink: 0, background: FG }} />
      ) : (
        <div style={{ width: 38, height: 38, borderRadius: 19, flexShrink: 0, background: "#2a2725", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 16, color: MUTED }}>
          {t.label[0]}
        </div>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: SANS, fontSize: 20, fontWeight: 700, color: FG }}>{t.label}</div>
        <div style={{ marginTop: 2, fontFamily: SANS, fontSize: 14, color: MUTED, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.note}</div>
      </div>
      <div style={{ flexShrink: 0, fontFamily: MONO, fontSize: 19, color: GOLD }}>{t.weightBps / 100}%</div>
    </div>
  );
}

function BasketGraphic({ scene }: { scene?: boolean }) {
  const icons = useIcons();
  const pad = 88;
  const left = BASKET.tokens.slice(0, 4);
  const right = BASKET.tokens.slice(4);
  return (
    <Frame w={1600} h={900} plain={scene}>
      {scene ? (
        <>
          <Scene w={1600} h={900} scale={1.15} x={0.5} y={0.2} />
          <Shade style={{ background: "linear-gradient(180deg, rgba(18,17,16,0.7) 0%, rgba(18,17,16,0.9) 28%, rgba(18,17,16,0.96) 45%, rgba(18,17,16,0.97) 100%)" }} />
        </>
      ) : (
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(900px 440px at 50% 62%, rgba(227,179,65,0.07), transparent 70%)" }} />
      )}
      <TopBar pad={pad} right="pqc.market/launch" />

      <div style={{ position: "absolute", left: pad, right: pad, top: 140, display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 40 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: MONO, fontSize: 15, letterSpacing: 3, color: GOLD }}>
            <span style={{ width: 9, height: 9, background: GOLD, display: "inline-block" }} />
            NEW · BASKET LAUNCHES
          </div>
          <Headline size={68} style={{ marginTop: 14 }}>
            The <span style={{ fontStyle: "italic", color: GOLD }}>Quantum</span> basket.
          </Headline>
          <div style={{ marginTop: 12, fontFamily: SANS, fontSize: 21, color: MUTED }}>
            Launch a coin paired with SOL, backed by eight names building the quantum future.
          </div>
        </div>
        <div style={{ flexShrink: 0, border: `1px solid ${GOLD}`, padding: "10px 16px", fontFamily: MONO, fontSize: 15, fontWeight: 700, letterSpacing: 2.5, color: "#121110", background: GOLD }}>
          {BASKET.ticker} BASKET
        </div>
      </div>

      <div style={{ position: "absolute", left: pad, right: pad, top: 352, display: "flex", gap: 24 }}>
        {[left, right].map((col, i) => (
          <div key={i} style={{ flex: 1, minWidth: 0, border: `1px solid ${LINE_STRONG}`, background: "rgba(13,12,11,0.94)" }}>
            {col.map((t) => (
              <Row key={t.mint} t={t} icon={icons[t.mint]} />
            ))}
          </div>
        ))}
      </div>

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
          <span style={{ color: GREEN }}>●</span> trades against SOL · every coin post-quantum signed
        </span>
        <span style={{ color: FG }}>Launch → Pair with → Quantum basket</span>
      </div>
    </Frame>
  );
}

export const BasketScene = () => <BasketGraphic scene />;
export const BasketTweet = () => <BasketGraphic />;

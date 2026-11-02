"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import type { LaunchItem, MarketItem } from "@/lib/types";
import { PLATES } from "@/lib/war";
import { cn } from "@/lib/format";
import { CoinCard, CoinCardSkeleton } from "./coin-card";

/** Diagonal hazard stripes along the top of the section. */
const HAZARD = "repeating-linear-gradient(135deg, rgba(242,85,90,0.85) 0 10px, transparent 10px 20px)";

/**
 * Home page "War room": the bunker-proof coins, armored by four post-quantum
 * algorithms. Top three by market cap, or a call to arms while there are none.
 */
export function WarRoom() {
  const [coins, setCoins] = useState<LaunchItem[] | null>(null);
  const [market, setMarket] = useState<Record<string, MarketItem> | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/launches?kind=war&sort=mcap")
      .then((r) => r.json())
      .then(async (j) => {
        const top = ((j.launches ?? []) as LaunchItem[]).slice(0, 3);
        if (cancelled) return;
        setCoins(top);
        if (!top.length) return;
        const m = await fetch(`/api/market?mints=${top.map((c) => c.mint).join(",")}`).then((r) => r.json());
        if (!cancelled) setMarket(m.tokens ?? {});
      })
      .catch(() => !cancelled && setCoins([]));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="relative mb-14 overflow-hidden border border-down/30 bg-surface">
      <div aria-hidden className="h-1.5 w-full" style={{ backgroundImage: HAZARD }} />
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.18em] text-down">
              <span className="h-1.5 w-1.5 animate-pulse bg-down" /> WAR ROOM
            </div>
            <h2 className="mt-2 font-serif text-[26px] font-bold leading-tight sm:text-[30px]">Bunker-proof coins</h2>
            <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-muted">
              Signed by four post-quantum algorithms from two different families of math. To forge one, you&apos;d have to break SHA-256{" "}
              <span className="text-fg">and</span> lattices. Dev funds sit in a quantum vault.
            </p>
          </div>
          <Link
            href="/launch"
            className="inline-flex cursor-pointer items-center gap-1.5 border border-down/60 px-4 py-2 font-mono text-[12px] text-down transition-colors hover:bg-down/10"
          >
            Launch a war coin <ArrowRight size={13} />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PLATES.map((p, i) => (
            <div key={p.id} className="flex items-center gap-3 border border-line bg-bg px-3 py-2.5">
              <span className="font-mono text-[11px] text-dim">0{i + 1}</span>
              <div className="min-w-0">
                <div className="truncate text-[12.5px] font-medium text-fg">{p.name}</div>
                <div className={cn("font-mono text-[10.5px]", p.family === "lattice" ? "text-down" : "text-muted")}>{p.family}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5">
          {coins === null ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <CoinCardSkeleton key={i} />
              ))}
            </div>
          ) : coins.length === 0 ? (
            <div className="border border-dashed border-line px-4 py-8 text-center">
              <div className="font-serif text-[18px] font-bold">No war coins yet</div>
              <p className="mx-auto mt-1.5 max-w-md text-[12.5px] text-muted">
                Pick War on the launch form: your coin is signed four times over and the dev buy goes straight into your vault.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {coins.map((c) => (
                <CoinCard key={c.mint} launch={c} market={market?.[c.mint]} marketLoading={market === null} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

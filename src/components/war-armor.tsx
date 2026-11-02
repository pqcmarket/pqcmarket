"use client";

import { useState } from "react";
import { Check, ShieldCheck, X } from "lucide-react";
import { launchDigest } from "@/lib/pq/messages";
import { SCHEMES } from "@/lib/pq/scheme-info";
import { verifyAttestation, verifyLaunch, type IdentityKey, type LaunchFields } from "@/lib/pq/verify-launch";
import { PLATES, type ArmorPlate } from "@/lib/war";
import { cn } from "@/lib/format";
import { Button, Panel } from "./ui";

/** A war coin's attestation: the WOTS signature plus its armor. */
type WarAttestation = { war?: boolean; armor?: ArmorPlate[] };

export function isWarLaunch(attestation: unknown): boolean {
  return Boolean(attestation && typeof attestation === "object" && (attestation as WarAttestation).war === true);
}

/**
 * Coin page: the four plates a war coin is signed with, and a check that runs
 * entirely in your browser: each signature over this coin, and each key's
 * certificate back to the creator's WOTS root.
 */
export function ArmorPanel({ launch, identity }: { launch: LaunchFields; identity: IdentityKey }) {
  const armor = (launch.attestation as WarAttestation).armor ?? [];
  const [results, setResults] = useState<Record<string, boolean> | null>(null);
  const [busy, setBusy] = useState(false);

  async function verifyAll() {
    setBusy(true);
    try {
      const out: Record<string, boolean> = {};
      out.wots = (await verifyLaunch({ ...launch, scheme: "wots" }, identity)).valid;
      const base = { mint: launch.mint, creator: launch.creator, name: launch.name, symbol: launch.symbol, image: launch.image_url };
      for (const plate of armor) {
        const v = await verifyAttestation(() => launchDigest({ ...base, scheme: plate.scheme }), plate.scheme, plate, identity).catch(() => null);
        out[plate.scheme] = Boolean(v?.valid);
      }
      setResults(out);
    } finally {
      setBusy(false);
    }
  }

  const sizeOf = (id: string) => (id === "wots" ? SCHEMES.wots.sigBytes : (armor.find((p) => p.scheme === id)?.signature.length ?? 0) / 2);
  const allOk = results && PLATES.every((p) => results[p.id]);

  return (
    <Panel className="relative overflow-hidden border-down/40 p-5">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-1"
        style={{ backgroundImage: "repeating-linear-gradient(135deg, rgba(242,85,90,0.85) 0 8px, transparent 8px 16px)" }}
      />
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-down">WAR ARMOR · 4/4</span>
        <span className="font-mono text-[11px] text-dim">2 hash · 2 lattice</span>
      </div>
      <div className="mt-3 space-y-1.5">
        {PLATES.map((p) => {
          const r = results?.[p.id];
          return (
            <div key={p.id} className="flex items-center justify-between gap-3 border border-line bg-bg px-3 py-2">
              <div className="min-w-0">
                <div className="truncate text-[12.5px] font-medium text-fg">{p.name}</div>
                <div className="font-mono text-[10.5px] text-dim">
                  {p.family} · {sizeOf(p.id).toLocaleString("en-US")} B
                </div>
              </div>
              {results ? (
                r ? <Check size={14} className="shrink-0 text-up" /> : <X size={14} className="shrink-0 text-down" />
              ) : (
                <span className={cn("h-2 w-2 shrink-0", p.family === "lattice" ? "bg-down" : "bg-fg")} />
              )}
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-muted">
        Each algorithm signed this exact coin, and each key is certified by the creator&apos;s WOTS root. Forging it means breaking
        SHA-256 and lattices at once.
      </p>
      <Button size="sm" className="mt-3 w-full" disabled={busy} onClick={() => void verifyAll()}>
        <ShieldCheck size={13} /> {busy ? "Checking 4 signatures…" : "Verify all four in your browser"}
      </Button>
      {results && (
        <div className={cn("mt-3 rounded-md border px-3 py-2 text-[12px]", allOk ? "border-up/40 text-up" : "border-down/40 text-down")}>
          {allOk ? "All four plates verify." : "A plate failed to verify."}
        </div>
      )}
    </Panel>
  );
}

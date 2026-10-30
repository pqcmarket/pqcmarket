"use client";

import { useEffect, useState } from "react";
import { Check, KeyRound, Lock, ShieldCheck, X } from "lucide-react";
import { cn, short } from "@/lib/format";
import { open, mismatches, commitmentOf, type SealedRecord } from "@/lib/sealed";
import { DigestGrid } from "./digest-grid";
import { Button, Panel } from "./ui";

const SEAL = "#c9a8ff";

/** Re-renders every `ms` so countdowns tick. */
function useNow(ms = 250) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

type Sealed = { id: string; wallet: string; pqAddress: string | null; commitment: string; sealedAt: string; revealAt: string; status: "sealed" | "revealed"; mint: string | null };

/**
 * Encrypted launches counting down, shown on the Encrypted tab as cards shaped
 * like coin cards. When one reveals, its card goes away and the real coin
 * arrives as a full card (the live feed, plus `onReveal` as a safety net).
 */
export function SealedStrip({ onReveal }: { onReveal?: () => void }) {
  const [sealed, setSealed] = useState<Sealed[]>([]);
  const now = useNow(100);

  useEffect(() => {
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const seen = new Map<string, Sealed["status"]>();
    const load = () =>
      fetch("/api/sealed", { cache: "no-store" })
        .then((r) => r.json())
        .then((j) => {
          if (cancelled || !Array.isArray(j.sealed)) return;
          const list = j.sealed as Sealed[];
          // Just revealed: let the coin land on-chain, then pull it into the grid.
          if (list.some((e) => e.status === "revealed" && seen.get(e.id) === "sealed")) {
            timers.push(setTimeout(() => onReveal?.(), 4_000), setTimeout(() => onReveal?.(), 15_000));
          }
          for (const e of list) seen.set(e.id, e.status);
          setSealed(list.filter((e) => e.status === "sealed"));
        })
        .catch(() => {});
    load();
    const t = setInterval(load, 3_000);
    return () => {
      cancelled = true;
      clearInterval(t);
      timers.forEach(clearTimeout);
    };
  }, [onReveal]);

  if (!sealed.length) return null;
  return (
    <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {sealed.map((s) => (
        <SealedCard key={s.id} s={s} now={now} />
      ))}
    </div>
  );
}

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#$%&*+=/<>?";

/** Characters that keep re-rolling: what the coin's name looks like while it's sealed. */
function Scramble({ length, now, seed }: { length: number; now: number; seed: number }) {
  const tick = Math.floor(now / 90);
  let out = "";
  for (let i = 0; i < length; i++) {
    const h = Math.imul((tick + i * 7919 + seed) ^ 0x9e3779b9, 2654435761) >>> 0;
    out += GLYPHS[h % GLYPHS.length];
  }
  return <span className="font-mono tracking-wider">{out}</span>;
}

const DOTS = "radial-gradient(rgba(201,168,255,0.06) 1px, transparent 1px)";
const HATCH = "repeating-linear-gradient(135deg, rgba(201,168,255,0.04) 0 1px, transparent 1px 7px)";

function SealedCard({ s, now }: { s: Sealed; now: number }) {
  const total = Date.parse(s.revealAt) - Date.parse(s.sealedAt);
  const left = Date.parse(s.revealAt) - now;
  const done = left <= 0;
  const seed = parseInt(s.commitment.slice(0, 6), 16);
  const nameLen = 7 + (seed % 5);
  const tickerLen = 3 + (seed % 3);

  return (
    <article className="fade-up relative flex flex-col border bg-surface p-4" style={{ borderColor: `${SEAL}55`, backgroundImage: DOTS, backgroundSize: "12px 12px" }}>
      <span
        className="absolute -top-2 right-5 z-10 flex items-center gap-1.5 px-1.5 font-mono text-[9.5px] font-semibold leading-4 tracking-[0.14em] text-bg"
        style={{ background: SEAL }}
      >
        <Lock size={9} /> ENCRYPTED
      </span>

      <header className="flex items-start gap-3">
        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden border bg-bg" style={{ borderColor: `${SEAL}44`, backgroundImage: HATCH }}>
          <Lock size={18} style={{ color: SEAL }} className={done ? "animate-pulse" : undefined} />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[15px] font-semibold text-fg">
            <Scramble length={nameLen} now={now} seed={seed} />
          </h3>
          <div className="mt-0.5 truncate font-mono text-[12px] text-muted">
            $<Scramble length={tickerLen} now={now} seed={seed + 99} />
          </div>
          <div className="mt-1.5 truncate font-mono text-[11px] text-dim">sealed by {s.pqAddress ? short(s.pqAddress, 6, 4) : short(s.wallet, 4, 4)}</div>
        </div>
        <div className="font-mono text-[13px] tabular-nums" style={{ color: SEAL }}>
          {done ? "…" : clock(left)}
        </div>
      </header>

      <div className="relative mt-4 overflow-hidden border border-line bg-bg px-2.5 pb-2.5 pt-2" style={{ backgroundImage: HATCH }}>
        <div className="mb-1.5 flex justify-between font-mono text-[10px] text-dim">
          <span>sealed commitment</span>
          <span style={{ color: SEAL }}>aes-256-gcm</span>
        </div>
        <DigestGrid digest={s.commitment} cellClass="h-3.5" />
      </div>

      <div className="mt-auto">
        <dl className="mt-4 grid grid-cols-3 gap-3">
          {["Market cap", "Volume 24h", "Holders"].map((k) => (
            <div key={k} className="min-w-0">
              <dt className="text-[11px] text-dim">{k}</dt>
              <dd className="mt-1.5 h-2.5 w-14 rounded-sm" style={{ background: `${SEAL}22` }} />
            </div>
          ))}
        </dl>
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
            <span className="text-muted">{done ? "Revealing…" : "Reveals in"}</span>
            <span className="font-mono text-muted tabular-nums">{done ? "signing" : clock(left)}</span>
          </div>
          <div className="h-1 overflow-hidden bg-surface-3">
            <div className={cn("h-full", done && "animate-pulse")} style={{ width: `${done ? 100 : Math.max(1, (left / total) * 100)}%`, background: SEAL }} />
          </div>
        </div>
      </div>
    </article>
  );
}

/** The launch form while a coin is sealed: the countdown and the public fingerprint. */
export function SealedCountdown({ commitment, revealAt }: { commitment: string; revealAt: number }) {
  const now = useNow(250);
  const left = revealAt - now;
  return (
    <Panel className="p-5" >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider" style={{ color: SEAL }}>
            <Lock size={12} /> sealed with AES-256
          </div>
          <div className="mt-1 text-[13px] text-muted">
            {left > 0 ? "Only the fingerprint below is public. Keep this tab open: it reveals and launches when the timer ends." : "Revealing: confirm the launch in your wallet."}
          </div>
        </div>
        <div className="font-mono text-[34px] leading-none text-fg tabular-nums">{clock(left)}</div>
      </div>
      <div className="mt-4 rounded-md border border-line bg-bg p-3">
        <DigestGrid digest={commitment} cellClass="h-3" />
      </div>
      <div className="mt-2 font-mono text-[11px] text-dim">commitment sha-256 {commitment}</div>
    </Panel>
  );
}

/** Coin page: the sealed ciphertext, the revealed key, and an in-browser check that they open to this exact coin. */
export function EncryptedProof({
  sealed,
  coin,
}: {
  sealed: SealedRecord;
  coin: { mint: string; wallet: string; name: string; symbol: string; description: string; image: string; quote: string };
}) {
  const [result, setResult] = useState<{ ok: boolean; detail: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const sealedFor = Math.max(0, Math.round((Date.parse(sealed.revealedAt) - Date.parse(sealed.sealedAt)) / 1000));

  async function verify() {
    setBusy(true);
    try {
      if ((await commitmentOf(sealed.iv, sealed.ciphertext)) !== sealed.commitment) throw new Error("the ciphertext doesn't match its commitment");
      const payload = await open(sealed);
      const off = mismatches(payload, coin, ["mint", "wallet", "name", "symbol", "description", "image", "quote"]);
      setResult(off.length ? { ok: false, detail: `differs in ${off.join(", ")}` } : { ok: true, detail: "the key opens the sealed ciphertext to exactly this coin" });
    } catch (err) {
      setResult({ ok: false, detail: err instanceof Error ? err.message : "could not decrypt" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel className="relative overflow-hidden p-5" >
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-dim">
          <Lock size={11} style={{ color: SEAL }} /> Encrypted launch
        </span>
        <span className="font-mono text-[11px]" style={{ color: SEAL }}>
          sealed {sealedFor}s
        </span>
      </div>
      <div className="mt-3 rounded-md border border-line bg-bg p-2.5">
        <DigestGrid digest={sealed.commitment} cellClass="h-2.5" />
      </div>
      <dl className="mt-3 space-y-1.5 font-mono text-[11px]">
        <Row k="commitment" v={short(sealed.commitment, 10, 8)} />
        <Row k="ciphertext" v={`${Math.round((sealed.ciphertext.length * 3) / 4)} bytes · aes-256-gcm`} />
        <Row k="key" v={<span className="flex items-center gap-1"><KeyRound size={10} /> revealed at launch</span>} />
      </dl>
      <p className="mt-3 text-[12px] leading-relaxed text-muted">
        Before it launched, only this fingerprint was public. The key came out with the launch, so anyone can decrypt the sealed
        details and check them against the coin.
      </p>
      <Button size="sm" className="mt-3 w-full" disabled={busy} onClick={() => void verify()}>
        <ShieldCheck size={13} /> {busy ? "Verifying…" : "Verify in your browser"}
      </Button>
      {result && (
        <div className={cn("mt-3 flex items-start gap-2 rounded-md border px-3 py-2 text-[12px]", result.ok ? "border-up/40 text-up" : "border-down/40 text-down")}>
          {result.ok ? <Check size={13} className="mt-0.5 shrink-0" /> : <X size={13} className="mt-0.5 shrink-0" />}
          <span>{result.ok ? "Matches:" : "Mismatch:"} {result.detail}</span>
        </div>
      )}
    </Panel>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-dim">{k}</dt>
      <dd className="text-muted">{v}</dd>
    </div>
  );
}

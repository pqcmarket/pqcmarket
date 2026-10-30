import "server-only";
import { REVEAL_DELAY_MS, SEALED_TTL_MS, commitmentOf, mismatches, open, type SealedPayload, type SealedRecord } from "@/lib/sealed";
import { getStored, store } from "./cache";
import { db } from "./supabase";

/**
 * Sealed launches waiting to reveal. They live ~a minute, so they sit in Redis,
 * not the database; only the revealed proof is stored, on the launch row.
 */

export type SealedEntry = {
  id: string;
  wallet: string;
  pqAddress: string | null;
  commitment: string;
  iv: string;
  ciphertext: string;
  sealedAt: string;
  revealAt: string;
  status: "sealed" | "revealed";
  mint: string | null;
};

const ENTRY = (id: string) => `sealed:entry:${id}`;
const LIST = "sealed:active:v1";
const MAX_CIPHERTEXT = 4096; // base64 chars; the payload is a few hundred bytes

async function list(): Promise<string[]> {
  return (await getStored<string[]>(LIST).catch(() => undefined)) ?? [];
}

export async function createSealed(input: { wallet: string; iv: string; ciphertext: string; commitment: string }): Promise<SealedEntry> {
  if (typeof input.ciphertext !== "string" || input.ciphertext.length > MAX_CIPHERTEXT || typeof input.iv !== "string" || input.iv.length > 32) throw new Error("Bad sealed payload");
  if ((await commitmentOf(input.iv, input.ciphertext)) !== input.commitment) throw new Error("Commitment does not match the ciphertext");
  const { data: identity } = await db.from("pqc_identities").select("pq_address").eq("wallet", input.wallet).maybeSingle();
  if (!identity) throw new Error("Register a post-quantum identity first");

  // One live sealed launch per wallet: sealing again (say, after editing the coin) replaces the old one.
  const ids = await list();
  const live = ((await Promise.all(ids.map((id) => getStored<SealedEntry>(ENTRY(id)).catch(() => undefined)))).filter(Boolean) as SealedEntry[]).filter(
    (e) => !(e.wallet === input.wallet && e.status === "sealed"),
  );

  const now = Date.now();
  const entry: SealedEntry = {
    id: input.commitment.slice(0, 16),
    wallet: input.wallet,
    pqAddress: identity.pq_address as string,
    commitment: input.commitment,
    iv: input.iv,
    ciphertext: input.ciphertext,
    sealedAt: new Date(now).toISOString(),
    revealAt: new Date(now + REVEAL_DELAY_MS).toISOString(),
    status: "sealed",
    mint: null,
  };
  store(ENTRY(entry.id), entry, SEALED_TTL_MS);
  store(LIST, [entry.id, ...ids.filter((id) => live.some((e) => e.id === id))].slice(0, 50), SEALED_TTL_MS);
  return entry;
}

/** Sealed launches still counting down, and ones revealed in the last few minutes (no keys: those come with the launch). */
export async function activeSealed(): Promise<SealedEntry[]> {
  const entries = (await Promise.all((await list()).map((id) => getStored<SealedEntry>(ENTRY(id)).catch(() => undefined)))).filter(Boolean) as SealedEntry[];
  const now = Date.now();
  return entries.filter((e) => (e.status === "sealed" ? now - Date.parse(e.sealedAt) < SEALED_TTL_MS : now - Date.parse(e.revealAt) < 5 * 60_000));
}

/**
 * Opens a sealed launch at reveal time: the key must decrypt the ciphertext the
 * creator published, and every field must match the coin being launched.
 */
export async function revealSealed(id: string, key: string, coin: Omit<SealedPayload, "v">): Promise<SealedRecord> {
  const entry = await getStored<SealedEntry>(ENTRY(id)).catch(() => undefined);
  if (!entry) throw new Error("This sealed launch expired. Seal it again.");
  if (entry.status !== "sealed") throw new Error("This sealed launch was already revealed");
  if (entry.wallet !== coin.wallet) throw new Error("Sealed by a different wallet");
  if (Date.now() < Date.parse(entry.revealAt) - 2_000) throw new Error("Still sealed: wait for the countdown");
  let payload: SealedPayload;
  try {
    payload = await open({ key, iv: entry.iv, ciphertext: entry.ciphertext });
  } catch {
    throw new Error("That key does not open the sealed launch");
  }
  const off = mismatches(payload, coin);
  if (off.length) throw new Error(`The coin doesn't match what was sealed (${off.join(", ")})`);
  return { ciphertext: entry.ciphertext, iv: entry.iv, key, commitment: entry.commitment, sealedAt: entry.sealedAt, revealedAt: new Date().toISOString() };
}

/** Flips the home page card to the live coin. */
export async function markRevealed(id: string, mint: string) {
  const entry = await getStored<SealedEntry>(ENTRY(id)).catch(() => undefined);
  if (!entry) return;
  store(ENTRY(id), { ...entry, status: "revealed", mint, revealAt: new Date().toISOString() }, SEALED_TTL_MS);
}

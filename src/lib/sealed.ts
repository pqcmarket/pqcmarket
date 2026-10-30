/**
 * Encrypted (sealed) launches. Before the coin exists, the creator's browser
 * encrypts its details with AES-256-GCM under a fresh random key and publishes
 * only the ciphertext and its SHA-256 (the commitment). After the reveal delay
 * the key is published with the launch, so anyone can decrypt the ciphertext and
 * check it is exactly the coin that went live. AES-256 keeps ~128-bit security
 * even against Grover's quantum search.
 *
 * WebCrypto only, so the same code seals in the browser and opens on the server.
 */

export const REVEAL_DELAY_MS = 60_000;

/** What an encrypted coin can trade against: Cypherpunk Technologies' tokenized stock, SOL, or Zcash. */
export const SOL_MINT = "So11111111111111111111111111111111111111112";
export const CYPH_MINT = "CYPHuMmCL1GxJWa2tsPhLKykC7GrHJTCHwbXD4g5uawK";
export const ZEC_MINT = "A7bdiYdS5GjqGFtxf17ppRHtDKPkkRqbKtR27dxvQXaS";
export const ENCRYPTED_PAIRS = [CYPH_MINT, SOL_MINT, ZEC_MINT];
/** A sealed launch the creator never revealed is dropped after this long. */
export const SEALED_TTL_MS = 15 * 60_000;

export type SealedPayload = {
  v: 1;
  mint: string;
  wallet: string;
  name: string;
  symbol: string;
  description: string;
  image: string;
  twitter: string;
  /** The pair's mint (SOL's wrapped mint for SOL). */
  quote: string;
};

/** What a launch row stores in `sealed`, and what the coin page re-verifies. */
export type SealedRecord = { ciphertext: string; iv: string; key: string; commitment: string; sealedAt: string; revealedAt: string };

const toB64 = (b: Uint8Array) => btoa(String.fromCharCode(...b));
const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const toHex = (b: ArrayBuffer | Uint8Array) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");

/** SHA-256(iv ‖ ciphertext), hex: the public fingerprint shown while sealed. */
export async function commitmentOf(ivB64: string, ciphertextB64: string): Promise<string> {
  const iv = fromB64(ivB64);
  const ct = fromB64(ciphertextB64);
  const buf = new Uint8Array(iv.length + ct.length);
  buf.set(iv);
  buf.set(ct, iv.length);
  return toHex(await crypto.subtle.digest("SHA-256", buf));
}

export async function seal(payload: SealedPayload): Promise<{ key: string; iv: string; ciphertext: string; commitment: string }> {
  const keyBytes = crypto.getRandomValues(new Uint8Array(32));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await crypto.subtle.importKey("raw", keyBytes, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(payload))));
  const out = { key: toB64(keyBytes), iv: toB64(iv), ciphertext: toB64(ct) };
  return { ...out, commitment: await commitmentOf(out.iv, out.ciphertext) };
}

/** Decrypts a sealed launch with its revealed key; throws if the key or ciphertext is wrong. */
export async function open(s: { key: string; iv: string; ciphertext: string }): Promise<SealedPayload> {
  const key = await crypto.subtle.importKey("raw", fromB64(s.key), "AES-GCM", false, ["decrypt"]);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(s.iv) }, key, fromB64(s.ciphertext));
  return JSON.parse(new TextDecoder().decode(plain)) as SealedPayload;
}

const FIELDS = ["mint", "wallet", "name", "symbol", "description", "image", "twitter", "quote"] as const;
type Field = (typeof FIELDS)[number];

/**
 * Which revealed fields don't match the coin (empty when it's exactly what was
 * sealed). The server checks every field at reveal; the coin page leaves out
 * `twitter`, which is stored normalized (a handle becomes a link).
 */
export function mismatches(p: SealedPayload, coin: Partial<Record<Field, string>>, fields: readonly Field[] = FIELDS): string[] {
  return fields.filter((k) => (p[k] ?? "") !== (coin[k] ?? ""));
}

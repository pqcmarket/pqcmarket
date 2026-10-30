import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cached } from "./cache";

const PIN_FILE = "https://api.pinata.cloud/pinning/pinFileToIPFS";
const PIN_JSON = "https://api.pinata.cloud/pinning/pinJSONToIPFS";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

async function pin(url: string, body: BodyInit, headers: HeadersInit = {}) {
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.PINATA_JWT}`, ...headers },
    body,
  });
  if (!res.ok) throw new Error(`Pinata ${res.status}: ${await res.text()}`);
  return ((await res.json()) as { IpfsHash: string }).IpfsHash;
}

/**
 * Links that go on-chain (metadata URI, metadata image) use the public IPFS
 * gateway, like pump.fun's own coins. Every wallet, explorer and bot loads them,
 * and through our dedicated Pinata gateway that traffic is billed to us (it was
 * ~15M requests / 2.4 TB in launch week). Our own pages still show images
 * through the dedicated gateway (see thumb() in lib/format.ts).
 */
const PUBLIC_IPFS = "https://ipfs.io/ipfs/";
const publicUrl = (cid: string) => `${PUBLIC_IPFS}${cid}`;

export async function pinImage(file: File) {
  const form = new FormData();
  form.append("file", file, file.name);
  form.append("pinataMetadata", JSON.stringify({ name: `pqc-img-${Date.now()}` }));
  return publicUrl(await pin(PIN_FILE, form));
}

export async function pinMetadata(metadata: object, name: string) {
  const cid = await pin(
    PIN_JSON,
    JSON.stringify({ pinataContent: metadata, pinataMetadata: { name: `pqc-meta-${name}` } }),
    { "Content-Type": "application/json" },
  );
  return publicUrl(cid);
}

/** An image we pinned: the public link, or our gateway's (uploads made before the switch). */
export function isGatewayUrl(url: string) {
  return url.startsWith(PUBLIC_IPFS) || url.startsWith(`https://${process.env.NEXT_PUBLIC_PINATA_GATEWAY}/ipfs/`);
}

/** public/logo.png pinned once; the gateway URL is cached for a month. */
export async function pinnedLogo() {
  return cached("pinata:logo-url:v2", 30 * 24 * 3600_000, async () => {
    const bytes = await readFile(join(process.cwd(), "public", "logo.png"));
    return pinImage(new File([bytes], "pqc-logo.png", { type: "image/png" }));
  });
}

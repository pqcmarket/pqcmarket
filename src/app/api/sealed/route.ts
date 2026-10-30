import { activeSealed, createSealed } from "@/lib/server/sealed";
import { bad, isPubkey } from "@/lib/server/validate";

/** Sealed launches counting down (and just revealed), for the home page. Keys are never included. */
export async function GET() {
  try {
    const sealed = (await activeSealed()).map(({ ciphertext: _ct, iv: _iv, ...e }) => e);
    return Response.json({ sealed });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : "sealed launches unavailable" }, { status: 500 });
  }
}

/** Publishes a sealed launch: the ciphertext and its commitment, never the key. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || !isPubkey(body.wallet)) return bad("Connect a wallet first");
  try {
    const e = await createSealed({ wallet: body.wallet, iv: body.iv, ciphertext: body.ciphertext, commitment: body.commitment });
    return Response.json({ id: e.id, revealAt: e.revealAt, commitment: e.commitment });
  } catch (err) {
    return bad(err instanceof Error ? err.message : "Could not seal");
  }
}

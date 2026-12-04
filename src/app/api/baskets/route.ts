import { BASKETS } from "@/lib/baskets";
import { proxiedImage } from "@/lib/server/img";

/** Every basket a coin can launch with, logos served from our own origin. */
export function GET() {
  const baskets = Object.values(BASKETS).map((b) => ({
    ...b,
    tokens: b.tokens.map((t) => ({ ...t, icon: proxiedImage(t.icon) })),
  }));
  return Response.json({ baskets }, { headers: { "Cache-Control": "public, max-age=300" } });
}

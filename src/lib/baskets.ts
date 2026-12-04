/**
 * Basket launches: the coin still trades against SOL on pump.fun, but it's
 * branded with a basket of tokens its holders are rewarded in, one basket token
 * at a time on a rotation.
 *
 * Creator fees go to the treasury exactly like every other coin; nothing about
 * the launch transaction changes. The launch only records which basket the coin
 * picked, in its stored attestation (pqc_launches.attestation->>basket), the same
 * way war mode is recorded, so it combines freely with holder rewards.
 * Payouts are manual for now: nothing here sends anything.
 *
 * TODO(basket rewards): payouts are not built yet. The plan:
 *   1. Per basket coin, read the creator fees it generated (coin-fees.ts, like
 *      holder rewards) and take `shareBps` of them, minus what was already spent.
 *      If the coin also has holder rewards on, decide how the two shares split.
 *   2. Every `rotateMinutes`, buy the next token in the rotation with that SOL
 *      (Jupiter). `rotation()` below spreads the turns to match each weight.
 *   3. Drop what was bought to the coin's holders pro-rata (skip the bonding
 *      curve / PumpSwap pool and the treasury; mind the ATA rent per holder,
 *      so likely a minimum holding or the top N holders).
 *   4. Log every buy and drop with a memo naming the coin, like holder rewards.
 * Liquidity check (Dec 2026, Jupiter): GOOGLx, NVDAx, wNEAR, ZEC and QTC route
 * fine; IBMx has ~$2K of liquidity and IONQx / QUBTx none, so their turns
 * would need a fallback (skip, or roll into the next token) until pools exist.
 */

export type BasketToken = {
  symbol: string;
  /** Ticker shown to visitors (the underlying name, not the xStock wrapper). */
  label: string;
  mint: string;
  weightBps: number;
  note: string;
  icon: string;
};

export type Basket = {
  id: string;
  name: string;
  ticker: string;
  /** Share of the coin's creator fees that buys the basket (TODO, see above). */
  shareBps: number;
  rotateMinutes: number;
  tokens: BasketToken[];
};

const JUP = "https://static.datapi.jup.ag/token-icons/";
const XSTOCKS = "https://xstocks-metadata.backed.fi/logos/tokens/";

export const BASKETS: Record<string, Basket> = {
  quantum: {
    id: "quantum",
    name: "Quantum basket",
    /** Shown on card tags ("QUANTUM BASKET"). */
    ticker: "QUANTUM",
    shareBps: 5000,
    rotateMinutes: 30,
    tokens: [
      { symbol: "GOOGLx", label: "GOOGL", mint: "XsCPL9dNWBMvFtTmwcCA5v3xWPSMEBCszbQdiLLq6aN", weightBps: 1250, note: "Google Quantum AI, maker of the Willow chip", icon: `${JUP}12d3b57880ed15dda32a5f89564aa9adf6e30f5dd8a44d1a645b3dc00f7e45be.webp` },
      { symbol: "NVDAx", label: "NVDA", mint: "Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh", weightBps: 1250, note: "GPUs and CUDA-Q, the classical engine behind quantum research", icon: `${JUP}5550a81a36c9cce2af5d8b738bcf665c7b4da250a4652dd025107a5d6f0b9458.webp` },
      { symbol: "wNEAR", label: "NEAR", mint: "3ZLekZYq2qkZiSpnSvabjit34tUkjSwD1JFuW9as9wBG", weightBps: 1250, note: "AI-focused chain, post-quantum keys live on mainnet", icon: `${JUP}29d166e9674c83c35ee37a1eef72c9b68f0efe216cfa3afe761de318990b104d.webp` },
      { symbol: "ZEC", label: "ZEC", mint: "A7bdiYdS5GjqGFtxf17ppRHtDKPkkRqbKtR27dxvQXaS", weightBps: 1250, note: "privacy coin with a post-quantum upgrade underway", icon: `${JUP}5ee583f3a90e08b9daab08fb05bf0a1b86e6c7692eb876ef9f0ea10bf684ae39.webp` },
      { symbol: "QTC", label: "QTC", mint: "Bn9oW3GVKQdgNJG5w5P53dbuZfUtAehwFAniZYry68T8", weightBps: 1250, note: "Quantus, a Layer 1 secured by post-quantum signatures from block one", icon: `${JUP}0d58709eb553999608b6d798b17018d4974eb86a3eaa68a4f05614056fb9e9bd.webp` },
      { symbol: "IBMx", label: "IBM", mint: "XspwhyYPdWVM8XBHZnpS9hgyag9MKjLRyE3tVfmCbSr", weightBps: 1250, note: "quantum processors, open to the public in the cloud since 2016", icon: `${XSTOCKS}IBMx.png` },
      { symbol: "IONQx", label: "IONQ", mint: "XsqFgFeprZEpayi92MTQGheZiNFmTi2TRJRmrHjCzMx", weightBps: 1250, note: "pure-play trapped-ion quantum computers", icon: `${XSTOCKS}IONQx.png` },
      { symbol: "QUBTx", label: "QUBT", mint: "XsRJiWgqGJrDaidERfWfdZkaxdA4VPjVEqN6XFctpp3", weightBps: 1250, note: "photonic quantum machines", icon: `${XSTOCKS}QUBTx.png` },
    ],
  },
};

export const BASKET_IDS = Object.keys(BASKETS);

/** A coin's basket from its stored id (attestation->>basket); unknown ids are ignored. */
export function basketOf(id: string | null | undefined): Basket | null {
  return id ? (BASKETS[id] ?? null) : null;
}

/**
 * One full rotation: each token gets turns in proportion to its weight (one
 * turn per greatest-common-divisor of the weights, so an equal-weight basket is
 * a plain round robin), spread out so heavier tokens don't come up back to back.
 * For the TODO payout loop.
 */
export function rotation(basket: Basket): BasketToken[] {
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  const unitBps = basket.tokens.reduce((g, t) => gcd(g, t.weightBps), 0) || 1;
  const turns = basket.tokens.map((t) => ({ t, left: Math.round(t.weightBps / unitBps), credit: 0 }));
  const total = turns.reduce((s, x) => s + x.left, 0);
  const out: BasketToken[] = [];
  for (let i = 0; i < total; i++) {
    // Smooth weighted round robin.
    for (const x of turns) if (x.left > 0) x.credit += x.t.weightBps;
    const pick = turns.filter((x) => x.left > 0).reduce((a, b) => (b.credit > a.credit ? b : a));
    pick.credit -= turns.reduce((s, x) => s + (x.left > 0 ? x.t.weightBps : 0), 0);
    pick.left--;
    out.push(pick.t);
  }
  return out;
}

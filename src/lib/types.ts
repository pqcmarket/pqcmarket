export type LaunchItem = {
  mint: string;
  name: string;
  symbol: string;
  description: string | null;
  image_url: string | null;
  creator: string;
  pq_address: string;
  leaf_index: number;
  message_hash?: string;
  scheme?: string;
  dev_buy_sol: number;
  /** Quantum launches: the pqc-vault the dev buy was delivered into. */
  dev_vault?: string | null;
  /** Coins paired with a token other than SOL (USDC, tokenized stocks, ...). */
  quote_mint?: string | null;
  quote_symbol?: string | null;
  quote_image?: string | null;
  /** Quantum holder rewards: 'holders' when a share of the creator fees goes to vault holders. */
  reward_mode?: string | null;
  reward_share_bps?: number | null;
  /** Encrypted launches: the SHA-256 commitment published while the coin was sealed. */
  sealed_commitment?: string | null;
  /** War mode: armored by four post-quantum algorithms ("true" from the attestation). */
  war?: string | boolean | null;
  /** Basket launches: the basket id from the attestation (see lib/baskets.ts). */
  basket?: string | null;
  created_at: string;
  launched_at: string | null;
  twitter: string | null;
  telegram: string | null;
  website: string | null;
  hardened: boolean;
  anchored: boolean;
};

export type CurveState = { progress: number; complete: boolean; marketCapSol: number | null; quoteMint?: string | null; marketCapQuoteRaw?: number | null };

export type MarketItem = {
  price: number | null;
  change24h: number | null;
  marketCap: number | null;
  volume24h: number | null;
  holders: number | null;
  curve: CurveState | null;
  indexed: boolean;
};

-- Encrypted (sealed) launches. Idempotent.
-- Before an encrypted launch goes out, the creator's browser encrypts the coin's
-- details (name, ticker, image, mint) with AES-256-GCM and publishes only the
-- ciphertext and its SHA-256 for ~60 seconds. At launch the key is revealed and
-- the server checks the coin matches the ciphertext. All of it is kept here so
-- anyone can re-verify: { ciphertext, iv, key, commitment, sealedAt, revealedAt }.
alter table pqc_launches add column if not exists sealed jsonb;
